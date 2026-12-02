import { entrar } from "../api.js";
import { mostrarMensagem } from "../ui.js";

export function telaLogin(app, aoEntrar) {
  app.innerHTML = `
    <section class="login">
      <h1>Ponte Voluntária</h1>
      <form id="form-login" class="cartao">
        <label>
          E-mail
          <input name="email" type="email" required autocomplete="username" />
        </label>
        <label>
          Senha
          <input name="senha" type="password" required autocomplete="current-password" />
        </label>
        <p id="msg-login" class="mensagem" role="status" hidden></p>
        <button type="submit">Entrar</button>
      </form>
    </section>
  `;
  const form = app.querySelector("#form-login");
  const msg = app.querySelector("#msg-login");

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const botao = form.querySelector("button");
    botao.disabled = true; // evita dois cliques enquanto a API responde
    mostrarMensagem(msg, "Entrando...", "info");
    try {
      await entrar(form.elements.email.value, form.elements.senha.value);
      aoEntrar();
    } catch (erro) {
      mostrarMensagem(msg, erro.message, "erro");
      form.elements.senha.value = "";
      form.elements.senha.focus();
    } finally {
      botao.disabled = false;
    }
  });
}
