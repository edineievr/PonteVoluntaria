// Todas as chamadas à API passam por aqui. As telas nunca usam fetch diretamente.

async function requisicao(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      ...opcoes,
      headers: { "Content-Type": "application/json", ...opcoes.headers },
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
