import {
  listarAtividades,
  listarInscricoes,
  listarVoluntarios,
  registrarInscricao,
} from "../api.js";
import { el, esconderMensagem, estado, formatarData, hoje, mostrarMensagem } from "../ui.js";

// Tela: registrar inscrição
export async function telaNovaInscricao(app) {
  app.innerHTML = `
    <h1>Nova inscrição</h1>
    <form id="form-inscricao" class="cartao formulario-inscricao">
      <label>
        Voluntário
        <select name="id_voluntario" required>
          <option value="">Carregando...</option>
        </select>
      </label>
      <label>
        Data de início
        <input name="data_inicio" type="date" required />
      </label>
      <label>
        Observação <span class="opcional">(opcional)</span>
        <textarea name="observacao" maxlength="255" rows="2"></textarea>
      </label>
      <fieldset>
        <legend>Atividades</legend>
        <div id="linhas-atividades"></div>
        <button type="button" id="adicionar-atividade" class="secundario">+ Adicionar atividade</button>
      </fieldset>
      <div class="acoes">
        <button type="submit">Registrar inscrição</button>
        <a href="#/inscricoes">Ver inscrições registradas</a>
      </div>
      <p id="msg" class="mensagem" role="status" hidden></p>
    </form>
  `;

  const form = app.querySelector("#form-inscricao");
  const selectVoluntario = form.elements.id_voluntario;
  const linhasAtividades = app.querySelector("#linhas-atividades");
  const botaoSalvar = form.querySelector('button[type="submit"]');
  const msg = app.querySelector("#msg");
  let catalogo = [];

  form.elements.data_inicio.value = hoje();

  // Cada linha tem um select com o catálogo, agrupado por projeto, e as horas por semana
  function adicionarLinha() {
    const grupos = new Map();
    for (const atividade of catalogo) {
      if (!grupos.has(atividade.projeto)) {
        grupos.set(atividade.projeto, el("optgroup", { label: atividade.projeto }));
      }
      grupos
        .get(atividade.projeto)
        .append(el("option", { value: atividade.id_atividade }, atividade.nome));
    }

    const linha = el(
      "div",
      { class: "linha-atividade" },
      el(
        "label",
        {},
        "Atividade",
        el(
          "select",
          { required: "" },
          el("option", { value: "" }, "Selecione"),
          ...grupos.values(),
        ),
      ),
      el(
        "label",
        {},
        "Horas por semana",
        el("input", { type: "number", min: "1", max: "40", step: "1", value: "1", required: "" }),
      ),
      el(
        "button",
        { type: "button", class: "secundario", onclick: () => removerLinha(linha) },
        "Remover",
      ),
    );
    linhasAtividades.append(linha);
  }

  function removerLinha(linha) {
    if (linhasAtividades.children.length === 1) {
      mostrarMensagem(msg, "A inscrição precisa de pelo menos uma atividade.", "erro");
      return;
    }
    linha.remove();
  }

  app.querySelector("#adicionar-atividade").addEventListener("click", adicionarLinha);

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const linhas = [...linhasAtividades.querySelectorAll(".linha-atividade")];

    // A API espera números inteiros: o valor dos campos é sempre texto, por isso o Number()
    const inscricao = {
      id_voluntario: Number(form.elements.id_voluntario.value),
      data_inicio: form.elements.data_inicio.value,
      observacao: form.elements.observacao.value.trim(),
      atividades: linhas.map((linha) => ({
        id_atividade: Number(linha.querySelector("select").value),
        horas_semanais: Number(linha.querySelector("input").value),
      })),
    };

    botaoSalvar.disabled = true;
    esconderMensagem(msg);
    try {
      const nova = await registrarInscricao(inscricao);
      mostrarMensagem(
        msg,
        `Inscrição nº ${nova.id_inscricao} registrada com ${inscricao.atividades.length} atividade(s).`,
      );
      form.reset();
      form.elements.data_inicio.value = hoje();
      linhasAtividades.replaceChildren();
      adicionarLinha();
    } catch (erro) {
      mostrarMensagem(msg, erro.message, "erro");
    } finally {
      botaoSalvar.disabled = false;
    }
  });

  // Carrega voluntários e catálogo ao mesmo tempo
  try {
    const [voluntarios, atividades] = await Promise.all([listarVoluntarios(), listarAtividades()]);
    catalogo = atividades;
    if (voluntarios.length === 0) {
      selectVoluntario.replaceChildren(el("option", { value: "" }, "Nenhum voluntário cadastrado"));
      mostrarMensagem(msg, "Cadastre um voluntário antes de registrar uma inscrição.", "erro");
      botaoSalvar.disabled = true;
      return;
    }
    selectVoluntario.replaceChildren(
      el("option", { value: "" }, "Selecione o voluntário"),
      ...voluntarios.map((voluntario) =>
        el("option", { value: voluntario.id_voluntario }, voluntario.nome),
      ),
    );
    adicionarLinha();
  } catch (erro) {
    mostrarMensagem(msg, erro.message, "erro");
    botaoSalvar.disabled = true;
  }
}

// Tela: listagem de inscrições
export async function telaInscricoes(app) {
  app.innerHTML = `
    <div class="titulo-tela">
      <h1>Inscrições</h1>
      <a class="botao" href="#/inscricoes/nova">+ Nova inscrição</a>
    </div>
    <p id="resumo" class="resumo"></p>
    <p id="msg" class="mensagem" role="status" hidden></p>
    <ul id="lista-inscricoes" class="lista"></ul>
  `;

  const lista = app.querySelector("#lista-inscricoes");
  const resumo = app.querySelector("#resumo");
  const msg = app.querySelector("#msg");

  lista.replaceChildren(estado("Carregando..."));
  try {
    const inscricoes = await listarInscricoes();
    if (inscricoes.length === 0) {
      lista.replaceChildren(estado("Nenhuma inscrição registrada ainda."));
      return;
    }
    resumo.textContent = `${inscricoes.length} inscrição(ões) registrada(s)`;
    lista.replaceChildren(...inscricoes.map(cartaoInscricao));
  } catch (erro) {
    lista.replaceChildren();
    mostrarMensagem(msg, erro.message, "erro");
  }
}

function cartaoInscricao(inscricao) {
  return el(
    "li",
    { class: "cartao inscricao" },
    el(
      "div",
      { class: "inscricao-topo" },
      el("strong", {}, inscricao.voluntario),
      el("time", { datetime: inscricao.data_inicio }, formatarData(inscricao.data_inicio)),
    ),
    el(
      "ul",
      { class: "atividades" },
      ...inscricao.atividades.map((atividade) =>
        el(
          "li",
          {},
          el("span", { class: "horas" }, String(atividade.horas_semanais)),
          el("span", {}, atividade.atividade),
          el("span", { class: "unidade" }, "h/semana"),
        ),
      ),
    ),
    inscricao.observacao ? el("p", { class: "observacao" }, inscricao.observacao) : null,
  );
}
