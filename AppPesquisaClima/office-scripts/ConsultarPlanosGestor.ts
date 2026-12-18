interface Acao {
  idAcao: string;
  nomeAcao: string;
  detalheAcao: string;
  macroArea: string;
  categoria: string;
  publico: string;
  dataInicio: string;
  dataFim: string;
  status: string;
}
interface RespostaConsulta {
  ok: boolean;
  acoes?: Acao[];
  codigo?: string;
}
function main(workbook: ExcelScript.Workbook, matricula: string, abaNome: string, limiteLinhas: number): string {
  let resposta: RespostaConsulta;
  if (!matricula || !matricula.trim()) return JSON.stringify({ok:false, codigo:"IDENTIDADE_NAO_RESOLVIDA"});
  try {
    const {linhas} = abrir(workbook, abaNome, limiteLinhas);
    const ids = indexar(linhas);
    const acoes: Acao[] = [];
    linhas.forEach(linha => {
      const nomeAcao = texto(linha[6]);
      const idAcao = texto(linha[27]);
      if (!nomeAcao || typeof linha[27] !== "string" || ids.get(idAcao)?.length !== 1 ||
        !autorizado(linha, matricula.trim())) return;
      acoes.push({idAcao, nomeAcao, detalheAcao:texto(linha[7]), macroArea:texto(linha[2]),
        categoria:texto(linha[4]), publico:texto(linha[0]), dataInicio:dataIso(linha[17]),
        dataFim:dataIso(linha[18]), status:String(linha[19])});
    });
    resposta = {ok:true, acoes};
  } catch (erro) {
    resposta = {ok:false, codigo:erroLeitura(erro)};
  }
  return JSON.stringify(resposta);
}

function dataIso(valor: Valor): string {
  if (typeof valor === "number" && valor >= 61 && valor < 2958466)
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(valor) * 86400000).toISOString().slice(0, 10);
  const data = texto(valor);
  const pt = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data);
  const iso = pt ? [pt[3], pt[2], pt[1]].join("-") : data;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const instante = new Date(iso + "T00:00:00Z");
  return Number.isFinite(instante.valueOf()) && instante.toISOString().slice(0, 10) === iso ? iso : "";
}

const CABECALHOS: string[] = ["Público", "MacroÁrea", "Categoria", "Nome da Ação", "Detalhe da Ação",
  "Matrícula Responsável", "Data Início", "Data Fim", "Status", "ID_Acao", "Matriculas_Autorizadas"];
const POSICOES: number[] = [1, 3, 5, 7, 8, 9, 18, 19, 20, 28, 29];

type Valor = string | number | boolean;
interface Base {
  aba: ExcelScript.Worksheet;
  linhas: Valor[][];
}
function texto(valor: Valor): string {
  return String(valor).trim();
}
function abrir(workbook: ExcelScript.Workbook, abaNome: string, limiteLinhas: number): Base {
  const aba = workbook.getWorksheet(abaNome);
  if (!aba || !Number.isInteger(limiteLinhas) || limiteLinhas < 1 || limiteLinhas > 10000)
    throw new Error("ESQUEMA_INVALIDO");
  const faixaCabecalhos = aba.getRange("2:2").getUsedRange(true);
  if (!faixaCabecalhos) throw new Error("ESQUEMA_INVALIDO");
  const cabecalhos = faixaCabecalhos.getValues()[0].map(texto);
  const inicio = faixaCabecalhos.getColumnIndex();
  for (let i = 0; i < CABECALHOS.length; i++) {
    const nome = CABECALHOS[i];
    if (cabecalhos[POSICOES[i] - inicio] !== nome || cabecalhos.filter(c => c === nome).length !== 1)
      throw new Error("ESQUEMA_INVALIDO");
  }
  const usados = aba.getRange("H:H").getUsedRange(true);
  const quantidade = usados ? Math.max(0, usados.getRowIndex() + usados.getRowCount() - 2) : 0;
  if (quantidade > limiteLinhas) throw new Error("LIMITE_DE_LINHAS");
  if (!quantidade) return {aba, linhas: []};
  // B, D, F, H:J, S:U e AC:AD são os únicos valores necessários à consulta.
  const faixas = [[1,1], [3,1], [5,1], [7,3], [18,3], [28,2]];
  const lotes = faixas.map(([coluna, largura]) => aba.getRangeByIndexes(2, coluna, quantidade, largura).getValues());
  const linhas = lotes[0].map((_, linha) => {
    const valores: Valor[] = Array(29).fill("");
    faixas.forEach(([coluna], faixa) => {
      lotes[faixa][linha].forEach((valor, deslocamento) => { valores[coluna - 1 + deslocamento] = valor; });
    });
    return valores;
  });
  return {aba, linhas};
}
function autorizado(linha: Valor[], matricula: string): boolean {
  return matricula === texto(linha[8]) || texto(linha[28]).split(";").some(token => token.trim() === matricula);
}
function indexar(linhas: Valor[][]): Map<string, number[]> {
  const indice = new Map<string, number[]>();
  linhas.forEach((linha, i) => {
    const id = linha[27];
    if (typeof id === "string" && id.trim()) {
      const posicoes = indice.get(id.trim()) || [];
      posicoes.push(i);
      indice.set(id.trim(), posicoes);
    }
  });
  return indice;
}
function erroLeitura(erro: unknown): string {
  if (erro instanceof Error && ["ESQUEMA_INVALIDO", "LIMITE_DE_LINHAS"].includes(erro.message)) return erro.message;
  return "FONTE_INDISPONIVEL";
}
