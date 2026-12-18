const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {stripTypeScriptTypes} = require("node:module");
const {join} = require("node:path");
const {runInNewContext} = require("node:vm");
const demo = require("../prototipo/dados.js");

function servicoDemo() {
  const estado = {base: structuredClone(demo.acoes)};
  estado.servico = demo.criarServico(() => structuredClone(estado.base), base => { estado.base = base; });
  return estado;
}
const mudanca = (id, antes, depois) => ({idAcao:id, statusAnterior:antes, novoStatus:depois});
test("consulta isola gestores, embaixadora, conta sem ações e sem vínculo", async () => {
  const {servico} = servicoDemo();
  for (const [perfil, ids] of Object.entries({
    ana: [1,2,3,8], bruno:[5,6], carla:[1,4], diego:[]
  })) {
    const {ok, acoes} = await servico.consultar(perfil);
    assert.equal(ok, true);
    assert.deepEqual(acoes.map(a => Number(a.idAcao.slice(3))), ids);
    assert.ok(acoes.every(a => !("autorizados" in a || "responsavel" in a)));
  }
  assert.equal((await servico.consultar("sem-vinculo")).codigo, "IDENTIDADE_NAO_RESOLVIDA");
});
test("lote salva somente status, mantém IDs de nomes repetidos e confirma a leitura", async () => {
  const estado = servicoDemo();
  const antes = structuredClone(estado.base);
  const alteracoes = [
    mudanca("PA-000001","Em andamento","Realizada"),
    mudanca("PA-000002","Não iniciada","Atrasada"),
    mudanca("PA-000003","Atrasada","Cancelada")
  ];
  assert.deepEqual(await estado.servico.salvar("ana", alteracoes), {ok:true, atualizadas:3, semAlteracao:0});
  assert.deepEqual(estado.base, antes.map(a => ({...a, status: alteracoes.find(x => x.idAcao === a.idAcao)?.novoStatus ?? a.status})));
  assert.equal((await estado.servico.salvar("ana", alteracoes)).semAlteracao, 3);
  assert.equal((await estado.servico.salvar("carla", [mudanca("PA-000001","Em andamento","Cancelada")])).codigo, "CONFLITO_STATUS");
  assert.equal((await estado.servico.salvar("carla", [mudanca("PA-000004","","Em andamento")])).atualizadas, 1);
});
test("rejeita lote inteiro com ID alheio, valor inválido ou campo extra", async () => {
  const estado = servicoDemo();
  const um = mudanca("PA-000001","Em andamento","Realizada");
  const antes = structuredClone(estado.base);
  assert.equal((await estado.servico.salvar("ana", [um, mudanca("PA-000005","Realizada","Cancelada")])).codigo, "SEM_PERMISSAO");
  assert.equal((await estado.servico.salvar("ana", [um, mudanca("PA-000002","Não iniciada","")])).codigo, "STATUS_INVALIDO");
  assert.equal((await estado.servico.salvar("ana", [{...um, matricula:"001234"}])).codigo, "ENTRADA_INVALIDA");
  assert.deepEqual(estado.base, antes);
});
test("falha de persistência nunca confirma sucesso", async () => {
  const servico = demo.criarServico(() => structuredClone(demo.acoes), () => {});
  assert.equal((await servico.salvar("ana", [mudanca("PA-000001","Em andamento","Realizada")])).codigo, "GRAVACAO_NAO_CONFIRMADA");
});

function script(nome) {
  const b = readFileSync(join(__dirname,"..","office-scripts",nome+".ts"),"utf8");
  return runInNewContext(stripTypeScriptTypes(b) + "\nmain");
}
const consultar = script("ConsultarPlanosGestor");
const atualizar = script("AtualizarStatusPlanos");
function workbook() {
  const h = Array(30).fill("");
  const colunas = {1:"Público",3:"MacroÁrea",5:"Categoria",7:"Nome da Ação",8:"Detalhe da Ação",
    9:"Matrícula Responsável",18:"Data Início",19:"Data Fim",20:"Status",28:"ID_Acao",29:"Matriculas_Autorizadas"};
  for (const [idx, nome] of Object.entries(colunas)) h[idx] = nome;
  const linhas = demo.acoes.map(a => {
    const linha = Array(30).fill("");
    [linha[1],linha[3],linha[5],linha[7],linha[8],linha[9],linha[18],linha[19],linha[20],linha[28],linha[29]] =
      [a.publico,a.macroArea,a.categoria,a.nomeAcao,a.detalheAcao,a.responsavel,a.dataInicio,a.dataFim,a.status,a.idAcao,a.autorizados];
    return linha;
  });
  const formulas = new Set();
  const opcoes = [...demo.status];
  const escritas = [];
  const falhas = {depois: Infinity};
  const aba = {
    getRange: faixa => ({getUsedRange: () => faixa === "2:2" ? {getValues:() => [h], getColumnIndex:() => 0} :
      {getRowIndex:() => 1, getRowCount:() => linhas.length+1}}),
    getRangeByIndexes: (r,c,q,w) => ({getValues:() => linhas.slice(r-2,r-2+q).map(l => l.slice(c,c+w))}),
    getCell: (r,c) => ({
      getFormula: () => formulas.has(r) ? "=CONCAT()" : String(linhas[r-2][c]),
      setValue(valor) {
        if (escritas.length >= falhas.depois) throw new Error("bloqueio simulado");
        linhas[r-2][c] = valor;
        escritas.push([r,c]);
      },
      getValue: () => linhas[r-2][c]
    })
  };
  const book = {getWorksheet: nome => nome === "Dados" ? aba : nome === "Opções" ?
    {getRange:() => ({getValues:() => opcoes.map(s => [s])})} : undefined};
  return {
    h, linhas, escritas, formulas, opcoes, falhas,
    ler: matricula => JSON.parse(consultar(book,matricula,"Dados",1000)),
    salvar: (matricula, alteracoes) => JSON.parse(atualizar(book,matricula,JSON.stringify(alteracoes),"Dados","Opções",1000,30))
  };
}
test("Office Scripts leem projeção mínima e preservam zeros e tokens exatos", () => {
  const base = workbook();
  assert.deepEqual(base.ler("00123").acoes.map(a => a.idAcao), ["PA-000001","PA-000002","PA-000003","PA-000008"]);
  assert.deepEqual(base.ler("00456").acoes.map(a => a.idAcao), ["PA-000001","PA-000004"]);
  assert.equal(base.ler("001234").acoes.length, 2);
  assert.equal(base.ler("123").acoes.length, 0);
  assert.equal(base.ler("").codigo, "IDENTIDADE_NAO_RESOLVIDA");
  assert.equal(base.ler("00123").acoes[0].dataInicio, "2026-08-17");
  assert.equal("autorizados" in base.ler("00123").acoes[0], false);
});
test("Office Scripts localizam ID após ordenar, alteram exclusivamente U e tratam repetição", () => {
  const base = workbook();
  base.linhas.reverse();
  const antes = structuredClone(base.linhas);
  const alteracoes = [
    mudanca("PA-000001","Em andamento","Realizada"),
    mudanca("PA-000002","Não iniciada","Atrasada")
  ];
  assert.deepEqual(base.salvar("00123",alteracoes), {ok:true, atualizadas:2, semAlteracao:0});
  assert.deepEqual(base.escritas, [[9,20],[8,20]]);
  assert.deepEqual(base.linhas, antes.map(l => l.map((v,i) => i === 20 ? alteracoes.find(a => a.idAcao === l[28])?.novoStatus ?? v : v)));
  assert.equal(base.salvar("00123",alteracoes).semAlteracao, 2);
  assert.equal(base.salvar("00456",[mudanca("PA-000001","Em andamento","Cancelada")]).codigo,"CONFLITO_STATUS");
});
test("Office Scripts recusam autorização revogada, registro alheio e ID duplicado antes de gravar", () => {
  const base = workbook();
  const um = mudanca("PA-000001","Em andamento","Realizada");
  assert.equal(base.salvar("00123",[um,mudanca("PA-000005","Realizada","Cancelada")]).codigo,"SEM_PERMISSAO");
  base.linhas[0][29] = "";
  assert.equal(base.salvar("00456",[um]).codigo,"SEM_PERMISSAO");
  base.linhas[2][28] = "PA-000001";
  assert.equal(base.salvar("00123",[um]).codigo,"SEM_PERMISSAO");
  assert.equal(base.ler("00123").acoes.some(a => a.idAcao === "PA-000001"),false);
  assert.equal(base.escritas.length,0);
});
test("Office Scripts recusam divergência de cabeçalho, lista canônica, fórmula e carga inválida", () => {
  const base = workbook();
  const um = mudanca("PA-000001","Em andamento","Realizada");
  assert.equal(base.salvar("00123",[{...um, detalheAcao:"alterado"}]).codigo,"ENTRADA_INVALIDA");
  assert.equal(base.salvar("00123",[{...um, novoStatus:"realizada"}]).codigo,"STATUS_INVALIDO");
  base.formulas.add(2);
  assert.equal(base.salvar("00123",[um]).codigo,"ESQUEMA_INVALIDO");
  base.formulas.clear();
  base.opcoes[0] = "Outro valor";
  assert.equal(base.salvar("00123",[um]).codigo,"ESQUEMA_INVALIDO");
  base.h[20] = "Alterado";
  assert.equal(base.ler("00123").codigo,"ESQUEMA_INVALIDO");
  assert.equal(base.escritas.length,0);
});
test("Office Scripts indicam gravação indeterminada se a falha ocorrer após a primeira escrita", () => {
  const base = workbook();
  base.falhas.depois = 1;
  const retorno = base.salvar("00123",[
    mudanca("PA-000001","Em andamento","Realizada"),
    mudanca("PA-000002","Não iniciada","Atrasada")
  ]);
  assert.deepEqual(retorno,{ok:false,codigo:"GRAVACAO_NAO_CONFIRMADA"});
  assert.equal(base.escritas.length,1);
});
