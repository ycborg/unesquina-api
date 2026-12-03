// Validação do corpo do POST /eventos.
// Segue as colunas da tabela do enunciado:
//   titulo VARCHAR(150) NOT NULL, descricao TEXT, data_evento VARCHAR(10) NOT NULL ("dd/mm/aaaa"), local VARCHAR(100) NOT NULL

const LIMITE_DESCRICAO = 2000;

function texto(valor) {
  return typeof valor === "string" ? valor.trim() : "";
}

// "dd/mm/aaaa" e precisa ser uma data que existe (31/02 é recusado)
export function dataValida(valor) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
  if (!m) return false;
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (ano < 2000 || ano > 2100) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

export function validarEvento(corpo) {
  const dados = {
    titulo: texto(corpo?.titulo),
    descricao: texto(corpo?.descricao),
    data_evento: texto(corpo?.data_evento),
    local: texto(corpo?.local),
  };
  const erros = {};

  if (!dados.titulo) erros.titulo = "Informe o título.";
  else if (dados.titulo.length > 150) erros.titulo = "O título pode ter no máximo 150 caracteres.";

  if (dados.descricao.length > LIMITE_DESCRICAO)
    erros.descricao = `A descrição pode ter no máximo ${LIMITE_DESCRICAO} caracteres.`;

  if (!dados.data_evento) erros.data_evento = "Informe a data.";
  else if (!dataValida(dados.data_evento)) erros.data_evento = "Use uma data válida no formato dd/mm/aaaa.";

  if (!dados.local) erros.local = "Informe o local.";
  else if (dados.local.length > 100) erros.local = "O local pode ter no máximo 100 caracteres.";

  return { dados: { ...dados, descricao: dados.descricao || null }, erros };
}
