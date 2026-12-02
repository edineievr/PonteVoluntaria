// Cada função devolve a mensagem do primeiro erro encontrado, ou null se estiver tudo certo.

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

export function validarVoluntario(dados = {}) {
  const { nome, email, telefone } = dados;
  if (typeof nome !== "string" || nome.trim() === "") return "Nome é obrigatório";
  if (nome.length > 150) return "Nome deve ter no máximo 150 caracteres";
  if (typeof email !== "string" || email.trim() === "") return "E-mail é obrigatório";
  if (!FORMATO_EMAIL.test(email)) return "E-mail inválido";
  if (email.length > 100) return "E-mail deve ter no máximo 100 caracteres";
  if (telefone && String(telefone).length > 20) return "Telefone deve ter no máximo 20 caracteres";
  return null;
}

export function validarInscricao(dados = {}) {
  const { id_voluntario, data_inicio, observacao, atividades } = dados;
  if (!Number.isInteger(id_voluntario)) return "Voluntário é obrigatório";
  if (typeof data_inicio !== "string" || !FORMATO_DATA.test(data_inicio)) {
    return "Data de início inválida (use AAAA-MM-DD)";
  }
  if (observacao && String(observacao).length > 255) {
    return "Observação deve ter no máximo 255 caracteres";
  }
  if (!Array.isArray(atividades) || atividades.length === 0) {
    return "Informe pelo menos uma atividade";
  }
  for (const atividade of atividades) {
    if (!Number.isInteger(atividade?.id_atividade)) return "Atividade inválida";
    const horas = atividade.horas_semanais;
    if (!Number.isInteger(horas) || horas < 1 || horas > 40) {
      return "Horas semanais devem ser um número inteiro de 1 a 40";
    }
  }
  return null;
}

export function validarLogin(dados = {}) {
  const { email, senha } = dados;
  if (typeof email !== "string" || typeof senha !== "string" || !email || !senha) {
    return "Informe e-mail e senha";
  }
  return null;
}
