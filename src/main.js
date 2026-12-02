import "./style.css";
import { verificarSaude } from "./api.js";
import { telaInscricoes, telaNovaInscricao } from "./pages/inscricoes.js";
import { telaVoluntarios } from "./pages/voluntarios.js";

const app = document.querySelector("#app");

// Cada endereço depois do # mostra uma tela
const rotas = {
  "#/voluntarios": telaVoluntarios,
  "#/inscricoes/nova": telaNovaInscricao,
  "#/inscricoes": telaInscricoes,
};

function navegar() {
  const rota = rotas[location.hash] ? location.hash : "#/voluntarios";
  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === rota) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  rotas[rota](app);
}

window.addEventListener("hashchange", navegar);
navegar();

// Indicador no rodapé, herdado da Aula 1
const statusApi = document.querySelector("#status-api");
verificarSaude()
  .then((saude) => (statusApi.textContent = `${saude.status}, banco: ${saude.banco}`))
  .catch(() => (statusApi.textContent = "fora do ar"));
