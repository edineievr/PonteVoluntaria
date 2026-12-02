import "./style.css";
import { lerNomeUsuario, lerToken, sair, verificarSaude } from "./api.js";
import { telaInscricoes, telaNovaInscricao } from "./pages/inscricoes.js";
import { telaLogin } from "./pages/login.js";
import { telaVoluntarios } from "./pages/voluntarios.js";

const app = document.querySelector("#app");
const menu = document.querySelector("#menu");
const sessao = document.querySelector("#sessao");

// Cada endereço depois do # mostra uma tela
const rotas = {
  "#/voluntarios": telaVoluntarios,
  "#/inscricoes/nova": telaNovaInscricao,
  "#/inscricoes": telaInscricoes,
};

function navegar() {
  // Sem token guardado, qualquer endereço mostra o login
  if (!lerToken()) {
    menu.hidden = true;
    sessao.hidden = true;
    telaLogin(app, navegar);
    return;
  }
  menu.hidden = false;
  sessao.hidden = false;
  document.querySelector("#usuario").textContent = lerNomeUsuario();

  const rota = rotas[location.hash] ? location.hash : "#/voluntarios";
  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === rota) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  rotas[rota](app);
}

// Sair apaga o token: no JWT, o logout acontece no navegador
document.querySelector("#sair").addEventListener("click", () => {
  sair();
  navegar();
});

window.addEventListener("hashchange", navegar);
navegar();

// Indicador no rodapé, herdado da Aula 1
const statusApi = document.querySelector("#status-api");
verificarSaude()
  .then((saude) => (statusApi.textContent = `${saude.status}, banco: ${saude.banco}`))
  .catch(() => (statusApi.textContent = "fora do ar"));
