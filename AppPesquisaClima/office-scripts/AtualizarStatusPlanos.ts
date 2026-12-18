interface Alteracao {
  idAcao: string;
  statusAnterior: string;
  novoStatus: string;
}
interface RespostaEscrita {
  ok: boolean;
  codigo?: string;
  atualizadas?: number;
  semAlteracao?: number;
}
function main(workbook: ExcelScript.Workbook, matricula: string, alteracoesJson: string, abaNome: string,
  abaOpcoes: string, limiteLinhas: number, limiteLote: number): string {
  return JSON.stringify(atualizar(workbook, matricula, alteracoesJson, abaNome, abaOpcoes, limiteLinhas, limiteLote));
}
function atualizar(workbook: ExcelScript.Workbook, matricula: string, alteracoesJson: string, abaNome: string,
  abaOpcoes: string, limiteLinhas: number, limiteLote: number): RespostaEscrita {
  if (!matricula || !matricula.trim()) return {ok:false, codigo:"IDENTIDADE_NAO_RESOLVIDA"};
  let alteracoes: Alteracao[];
  try {
    if (alteracoesJson.length > 65536 || !Number.isInteger(limiteLote) || limiteLote < 1 || limiteLote > 100)
      return {ok:false, codigo:"ENTRADA_INVALIDA"};
    alteracoes = JSON.parse(alteracoesJson) as Alteracao[];
    if (!Array.isArray(alteracoes) || !alteracoes.length || alteracoes.length > limiteLote ||
      alteracoes.some(a => !a || Object.keys(a).length !== 3 ||
        typeof a.idAcao !== "string" || !a.idAcao || a.idAcao !== a.idAcao.trim() ||
        typeof a.statusAnterior !== "string" || typeof a.novoStatus !== "string") ||
      new Set(alteracoes.map(a => a.idAcao)).size !== alteracoes.length) return {ok:false, codigo:"ENTRADA_INVALIDA"};
  } catch {
    return {ok:false, codigo:"ENTRADA_INVALIDA"};
  }
  if (alteracoes.some(a => !STATUS.includes(a.novoStatus))) return {ok:false, codigo:"STATUS_INVALIDO"};
  let iniciouEscrita = false;
  try {
    const {aba, linhas} = abrir(workbook, abaNome, limiteLinhas);
    const opcoes = workbook.getWorksheet(abaOpcoes);
    const valores = opcoes?.getRange("I2:I6").getValues().map(linha => linha[0]);
    if (!valores || STATUS.some(s => !valores.includes(s))) return {ok:false, codigo:"ESQUEMA_INVALIDO"};
    const ids = indexar(linhas);
    const escritas: {celula: ExcelScript.Range; novoStatus: string}[] = [];
    for (const {idAcao,statusAnterior,novoStatus} of alteracoes) {
      const posicoes = ids.get(idAcao);
      if (posicoes?.length !== 1) return {ok:false, codigo:"SEM_PERMISSAO"};
      const i = posicoes[0];
      const linha = linhas[i];
      if (!texto(linha[6]) || !autorizado(linha, matricula.trim())) return {ok:false, codigo:"SEM_PERMISSAO"};
      if (linha[19] === novoStatus) continue;
      if (linha[19] !== statusAnterior) return {ok:false, codigo:"CONFLITO_STATUS"};
      const celula = aba.getCell(i + 2, 20);
      if (celula.getFormula().startsWith("=")) return {ok:false, codigo:"ESQUEMA_INVALIDO"};
      escritas.push({celula, novoStatus});
    }
    iniciouEscrita = escritas.length > 0;
    for (const {celula, novoStatus} of escritas) celula.setValue(novoStatus);
    for (const {celula, novoStatus} of escritas) {
      if (celula.getValue() !== novoStatus) return {ok:false, codigo:"GRAVACAO_NAO_CONFIRMADA"};
    }
    return {ok:true, atualizadas:escritas.length, semAlteracao:alteracoes.length-escritas.length};
  } catch (erro) {
    return {ok:false, codigo:iniciouEscrita ? "GRAVACAO_NAO_CONFIRMADA" : erroLeitura(erro)};
  }
}

const STATUS: string[] = ["Não iniciada", "Em andamento", "Realizada", "Atrasada", "Cancelada"];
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
  // H, J, U e AC:AD bastam para localizar e validar a escrita.
  const faixas = [[7,1], [9,1], [20,1], [28,2]];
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
