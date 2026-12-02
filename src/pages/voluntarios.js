import {
  atualizarVoluntario,
  criarVoluntario,
  excluirVoluntario,
  listarVoluntarios,
} from "../api.js";
import { el, esconderMensagem, estado, mostrarMensagem } from "../ui.js";

export async function telaVoluntarios(app) {
  app.innerHTML = `
    <h1>Voluntários</h1>
    <div class="layout-voluntarios">
      <form id="form-voluntario" class="cartao">
        <h2 id="titulo-form">Novo voluntário</h2>
        <label>
          Nome
          <input name="nome" required maxlength="150" autocomplete="name" />
        </label>
        <label>
          E-mail
          <input name="email" type="email" required maxlength="100" autocomplete="email" />
        </label>
        <label>
          Telefone <span class="opcional">(opcional)</span>
          <input name="telefone" type="tel" maxlength="20" autocomplete="tel" />
        </label>
        <div class="acoes">
          <button type="submit">Salvar</button>
          <button type="button" id="cancelar" class="secundario" hidden>Cancelar edição</button>
        </div>
        <p id="msg-form" class="mensagem" role="status" hidden></p>
      </form>

      <section>
        <h2>Cadastrados</h2>
        <p id="msg-lista" class="mensagem" role="status" hidden></p>
        <ul id="lista-voluntarios" class="lista"></ul>
      </section>
    </div>
  `;

  const form = app.querySelector("#form-voluntario");
  const titulo = app.querySelector("#titulo-form");
  const botaoSalvar = form.querySelector('button[type="submit"]');
  const botaoCancelar = app.querySelector("#cancelar");
  const msgForm = app.querySelector("#msg-form");
  const msgLista = app.querySelector("#msg-lista");
  const lista = app.querySelector("#lista-voluntarios");
  let editandoId = null; // null: cadastrando. Um número: editando esse voluntário.

  async function carregar() {
    lista.replaceChildren(estado("Carregando..."));
    try {
      const voluntarios = await listarVoluntarios();
      if (voluntarios.length === 0) {
        lista.replaceChildren(estado("Nenhum voluntário cadastrado ainda."));
        return;
      }
      lista.replaceChildren(...voluntarios.map(cartaoVoluntario));
    } catch (erro) {
      lista.replaceChildren();
      mostrarMensagem(msgLista, erro.message, "erro");
    }
  }

  function cartaoVoluntario(voluntario) {
    return el(
      "li",
      { class: "cartao" },
      el("strong", {}, voluntario.nome),
      el("span", { class: "detalhe" }, voluntario.email),
      el("span", { class: "detalhe" }, voluntario.telefone ?? "sem telefone"),
      el(
        "div",
        { class: "acoes" },
        el(
          "button",
          { type: "button", class: "secundario", onclick: () => editar(voluntario) },
          "Editar",
        ),
        el(
          "button",
          { type: "button", class: "perigo", onclick: () => excluir(voluntario) },
          "Excluir",
        ),
      ),
    );
  }

  function editar(voluntario) {
    editandoId = voluntario.id_voluntario;
    form.elements.nome.value = voluntario.nome;
    form.elements.email.value = voluntario.email;
    form.elements.telefone.value = voluntario.telefone ?? "";
    titulo.textContent = `Editar ${voluntario.nome}`;
    botaoCancelar.hidden = false;
    esconderMensagem(msgForm);
    form.scrollIntoView({ behavior: "smooth" });
    form.elements.nome.focus();
  }

  function limparFormulario() {
    editandoId = null;
    form.reset();
    titulo.textContent = "Novo voluntário";
    botaoCancelar.hidden = true;
  }

  async function excluir(voluntario) {
    if (!confirm(`Excluir ${voluntario.nome}?`)) return;
    esconderMensagem(msgLista);
    try {
      await excluirVoluntario(voluntario.id_voluntario);
      mostrarMensagem(msgLista, `Cadastro de ${voluntario.nome} excluído.`);
      if (editandoId === voluntario.id_voluntario) limparFormulario();
      await carregar();
    } catch (erro) {
      mostrarMensagem(msgLista, erro.message, "erro");
    }
  }

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault(); // sem isso, o navegador recarrega a página
    const dados = Object.fromEntries(new FormData(form)); // { nome, email, telefone }

    botaoSalvar.disabled = true; // evita cadastro duplicado por clique duplo
    esconderMensagem(msgForm);
    try {
      if (editandoId) {
        await atualizarVoluntario(editandoId, dados);
        mostrarMensagem(msgForm, "Voluntário atualizado.");
      } else {
        const novo = await criarVoluntario(dados);
        mostrarMensagem(msgForm, `Cadastro de ${novo.nome} concluído.`);
      }
      limparFormulario();
      await carregar();
    } catch (erro) {
      mostrarMensagem(msgForm, erro.message, "erro");
    } finally {
      botaoSalvar.disabled = false;
    }
  });

  botaoCancelar.addEventListener("click", () => {
    limparFormulario();
    esconderMensagem(msgForm);
  });

  await carregar();
}
