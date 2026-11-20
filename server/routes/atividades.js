import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET /api/atividades
router.get("/", async (req, res) => {
  const [atividades] = await db.execute(
    `SELECT a.id_atividade, a.nome, a.descricao, p.nome AS projeto
       FROM atividade a JOIN projeto p ON p.id_projeto = a.id_projeto
      ORDER BY p.nome, a.nome`,
  );
  res.json(atividades);
});

export default router;
