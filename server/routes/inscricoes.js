import { Router } from "express";
import db from "../db.js";
import { validarInscricao } from "../validacao.js";

const router = Router();

// GET /api/inscricoes
// O JOIN devolve uma linha por atividade; o laço junta as linhas da mesma inscrição.
router.get("/", async (req, res) => {
  const [linhas] = await db.execute(
    `SELECT i.id_inscricao, i.data_inicio, i.observacao, v.nome AS voluntario,
            a.nome AS atividade, ia.horas_semanais
       FROM inscricao i
       JOIN voluntario v ON v.id_voluntario = i.id_voluntario
       JOIN inscricao_atividade ia ON ia.id_inscricao = i.id_inscricao
       JOIN atividade a ON a.id_atividade = ia.id_atividade
      ORDER BY i.data_inicio DESC, i.id_inscricao DESC, a.nome`,
  );
  const inscricoes = [];
  for (const l of linhas) {
    let inscricao = inscricoes.find((i) => i.id_inscricao === l.id_inscricao);
    if (!inscricao) {
      inscricao = {
        id_inscricao: l.id_inscricao,
        data_inicio: l.data_inicio,
        observacao: l.observacao,
        voluntario: l.voluntario,
        atividades: [],
      };
      inscricoes.push(inscricao);
    }
    inscricao.atividades.push({ atividade: l.atividade, horas_semanais: l.horas_semanais });
  }
  res.json(inscricoes);
});

// POST /api/inscricoes
// Transação: a inscrição e as atividades são gravadas juntas, ou nada é gravado.
router.post("/", async (req, res) => {
  const erro = validarInscricao(req.body);
  if (erro) return res.status(400).json({ erro });
  const { id_voluntario, data_inicio, atividades } = req.body;
  const observacao = req.body.observacao || null;

  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();
    const [resultado] = await conexao.execute(
      "INSERT INTO inscricao (id_voluntario, data_inicio, observacao) VALUES (?, ?, ?)",
      [id_voluntario, data_inicio, observacao],
    );
    for (const atividade of atividades) {
      await conexao.execute(
        "INSERT INTO inscricao_atividade (id_inscricao, id_atividade, horas_semanais) VALUES (?, ?, ?)",
        [resultado.insertId, atividade.id_atividade, atividade.horas_semanais],
      );
    }
    await conexao.commit();
    res.status(201).json({ id_inscricao: resultado.insertId });
  } catch (e) {
    await conexao.rollback();
    if (e.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ erro: "Voluntário ou atividade inexistente" });
    }
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ erro: "A mesma atividade foi informada duas vezes" });
    }
    if (e.code === "ER_TRUNCATED_WRONG_VALUE") {
      return res.status(400).json({ erro: "Data de início inexistente" });
    }
    throw e;
  } finally {
    conexao.release();
  }
});

export default router;
