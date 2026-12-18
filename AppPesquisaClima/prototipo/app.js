const {status, perfis, acoes, criarServico} = PesquisaClima;
const chave = "pesquisa-clima-2026-demo-v1";
const carregar = () => {
  const registrados = JSON.parse(localStorage.getItem(chave) ?? "{}");
  return acoes.map(acao => ({...acao, status: registrados[acao.idAcao] ?? acao.status}));
};
const servico = criarServico(carregar, base => {
  localStorage.setItem(chave, JSON.stringify(Object.fromEntries(base.map(a => [a.idAcao,a.status]))));
});
const el = id => document.getElementById(id);
const perfil = el("perfil");
const busca = el("busca");
const filtro = el("filtro");
const salvar = el("salvar");
const atualizar = el("atualizar");
const dialogo = el("descarte");
const lista = el("acoes");
const pendentes = new Map();
let identidade = "";
let registros = [];
let ocupado = false;
let erroConsulta = "";
let depoisDoDescarte;

const mensagens = {
  IDENTIDADE_NAO_RESOLVIDA: "Perfil sem vínculo de matrícula. Em operação, procure o RH.",
  FONTE_INDISPONIVEL: "A fonte de demonstração está indisponível. Tente atualizar a consulta.",
  SEM_PERMISSAO: "Uma das ações não está disponível para este perfil. Atualize a consulta.",
  ENTRADA_INVALIDA: "As alterações não puderam ser validadas.",
  STATUS_INVALIDO: "Selecione um dos cinco status permitidos.",
  CONFLITO_STATUS: "O status mudou desde a última consulta. Confira os valores atuais antes de editar novamente.",
  GRAVACAO_NAO_CONFIRMADA: "A gravação não pôde ser confirmada. Confira os status consultados antes de tentar novamente."
};
const normalizar = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
const data = s => s ? s.split("-").reverse().join("/") : "—";
function opcao(valor, texto = valor) {
  return new Option(texto, valor);
}
function feedback(texto = "", erro = false) {
  const aviso = el("feedback");
  aviso.hidden = !texto;
  aviso.dataset.erro = erro;
  aviso.textContent = texto;
}
function elemento(tag, texto, classe) {
  const item = document.createElement(tag);
  if (classe) item.className = classe;
  item.textContent = texto;
  return item;
}
function atualizarBotoes() {
  const total = pendentes.size;
  el("pendencias").textContent = total === 0 ? "Nenhuma alteração pendente" :
    total === 1 ? "1 alteração pendente" : total + " alterações pendentes";
  salvar.disabled = ocupado || !total || Boolean(erroConsulta);
  perfil.disabled = atualizar.disabled = busca.disabled = filtro.disabled = ocupado;
  lista.querySelectorAll("select").forEach(seletor => { seletor.disabled = ocupado; });
}
function cartao(acao) {
  const item = elemento("article", "", "acao");
  item.dataset.pendente = pendentes.has(acao.idAcao);
  const info = elemento("div", "");
  info.append(elemento("h3", acao.nomeAcao),
    elemento("p", [acao.idAcao, acao.macroArea, acao.categoria, acao.publico].join(" · "), "meta"),
    elemento("p", "Início " + data(acao.dataInicio) + " · Término " + data(acao.dataFim), "meta"));
  const detalhe = elemento("details", "");
  detalhe.append(elemento("summary", "Detalhes da ação"), elemento("p", acao.detalheAcao || "Sem detalhes registrados."));
  info.append(detalhe);
  const campo = elemento("div", "");
  const label = elemento("label", "Alterar status");
  const seletor = document.createElement("select");
  seletor.setAttribute("aria-label", "Status de " + acao.nomeAcao + " (" + acao.idAcao + ")");
  if (!status.includes(acao.status)) seletor.append(opcao(acao.status, acao.status || "Sem status"));
  seletor.append(...status.map(s => opcao(s)));
  seletor.value = pendentes.get(acao.idAcao)?.novoStatus ?? acao.status;
  seletor.addEventListener("change", () => {
    if (seletor.value === acao.status) pendentes.delete(acao.idAcao);
    else pendentes.set(acao.idAcao, {idAcao: acao.idAcao, statusAnterior: acao.status, novoStatus: seletor.value});
    item.dataset.pendente = pendentes.has(acao.idAcao);
    atualizarBotoes();
  });
  label.append(seletor);
  campo.append(label, elemento("p", "Registrado: " + (acao.status || "Sem status"), "status-original"));
  item.append(info, campo);
  return item;
}
function renderizar() {
  const termo = normalizar(busca.value.trim());
  const visiveis = registros.filter(a => normalizar(a.nomeAcao).includes(termo) &&
    (filtro.value === "*" || filtro.value === a.status));
  el("resumo").textContent = erroConsulta ? "Consulta indisponível" :
    registros.length === 1 ? "1 ação autorizada" : registros.length + " ações autorizadas";
  el("resultado-filtro").textContent = visiveis.length !== registros.length ? visiveis.length + " no filtro" : "";
  lista.replaceChildren(...visiveis.map(cartao));
  if (!visiveis.length && !erroConsulta) {
    lista.append(elemento("p", registros.length ? "Nenhuma ação corresponde à busca ou ao filtro." : "Este perfil não tem ações atribuídas.", "vazio"));
  }
  atualizarBotoes();
}
async function consultar({mensagem = "", erro = false, preservar = false} = {}) {
  ocupado = true;
  atualizarBotoes();
  feedback("Carregando ações…");
  const resposta = await servico.consultar(identidade);
  erroConsulta = resposta.ok ? "" : resposta.codigo;
  registros = resposta.ok ? resposta.acoes : [];
  if (resposta.ok) {
    if (!preservar) pendentes.clear();
    else for (const [id, mudanca] of pendentes) {
      const atual = registros.find(a => a.idAcao === id);
      if (!atual || atual.status !== mudanca.statusAnterior) pendentes.delete(id);
    }
  }
  ocupado = false;
  renderizar();
  feedback(resposta.ok ? mensagem : [mensagem, mensagens[erroConsulta]].filter(Boolean).join(" "), erro || !resposta.ok);
}
function trocar(id) {
  identidade = id;
  perfil.value = id;
  const atual = perfis.find(p => p.id === id);
  el("identidade").textContent = atual.nome + " · " + atual.papel;
  pendentes.clear();
  busca.value = "";
  filtro.value = "*";
  consultar();
}
function confirmarDescarte(continuar) {
  if (!pendentes.size) return continuar();
  depoisDoDescarte = continuar;
  dialogo.returnValue = "";
  dialogo.showModal();
}
dialogo.addEventListener("close", () => {
  const continuar = depoisDoDescarte;
  depoisDoDescarte = undefined;
  if (dialogo.returnValue === "descartar") continuar?.();
});
perfil.append(...perfis.map(p => opcao(p.id, p.nome + " · " + p.papel)));
filtro.append(opcao("*", "Todos os status"), opcao("", "Sem status"), ...status.map(s => opcao(s)));
perfil.addEventListener("change", () => {
  const destino = perfil.value;
  perfil.value = identidade;
  confirmarDescarte(() => trocar(destino));
});
atualizar.addEventListener("click", () => confirmarDescarte(() => consultar()));
busca.addEventListener("input", renderizar);
filtro.addEventListener("change", renderizar);
salvar.addEventListener("click", async () => {
  if (ocupado || !pendentes.size || erroConsulta) return;
  ocupado = true;
  atualizarBotoes();
  feedback("Salvando alterações…");
  const resultado = await servico.salvar(identidade, [...pendentes.values()]);
  if (resultado.ok) {
    pendentes.clear();
    const mensagem = resultado.atualizadas === 0 ? "Os status já estavam atualizados." :
      resultado.atualizadas === 1 ? "1 status salvo na demonstração." : resultado.atualizadas + " status salvos na demonstração.";
    await consultar({mensagem});
  } else if (["CONFLITO_STATUS", "GRAVACAO_NAO_CONFIRMADA", "SEM_PERMISSAO"].includes(resultado.codigo)) {
    await consultar({mensagem: mensagens[resultado.codigo], erro:true, preservar:true});
  } else {
    ocupado = false;
    atualizarBotoes();
    feedback(mensagens[resultado.codigo] || "Não foi possível salvar. Tente novamente.", true);
  }
});
trocar("ana");
