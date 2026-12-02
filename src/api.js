// Todas as chamadas à API passam por aqui. As telas nunca usam fetch diretamente.
const CHAVE_TOKEN = "pontevoluntaria_token";
const CHAVE_NOME = "pontevoluntaria_usuario";

export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function lerNomeUsuario() {
  return localStorage.getItem(CHAVE_NOME);
}

export function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_NOME);
}

async function requisicao(caminho, opcoes = {}) {
  const token = lerToken();
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      ...opcoes,
      headers: {
        "Content-Type": "application/json",
        // O token do login vai em todas as requisições, no formato que o middleware espera
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opcoes.headers,
      },
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique se o frontend está rodando.");
  }

  if (resposta.status === 204) return null; // excluído: resposta sem corpo

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    // A API sempre responde erros no formato { "erro": "mensagem" }
    throw new Error(
      dados?.erro ?? `A API não respondeu (erro ${resposta.status}). Ela está rodando?`,
    );
  }
  return dados;
}

// Login: se der certo, guarda o token e o nome no navegador
export async function entrar(email, senha) {
  const dados = await requisicao("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
  localStorage.setItem(CHAVE_TOKEN, dados.token);
  localStorage.setItem(CHAVE_NOME, dados.usuario.nome);
  return dados.usuario;
}

// Voluntários
export const listarVoluntarios = () => requisicao("/voluntarios");

export const criarVoluntario = (voluntario) =>
  requisicao("/voluntarios", { method: "POST", body: JSON.stringify(voluntario) });

export const atualizarVoluntario = (id, voluntario) =>
  requisicao(`/voluntarios/${id}`, { method: "PUT", body: JSON.stringify(voluntario) });

export const excluirVoluntario = (id) => requisicao(`/voluntarios/${id}`, { method: "DELETE" });

// Atividades e inscrições
export const listarAtividades = () => requisicao("/atividades");

export const listarInscricoes = () => requisicao("/inscricoes");

export const registrarInscricao = (inscricao) =>
  requisicao("/inscricoes", { method: "POST", body: JSON.stringify(inscricao) });

// Saúde da API e do banco
export const verificarSaude = () => requisicao("/health");
