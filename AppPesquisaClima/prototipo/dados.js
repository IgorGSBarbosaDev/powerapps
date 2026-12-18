(function (root) {
  const status = Object.freeze(["Não iniciada", "Em andamento", "Realizada", "Atrasada", "Cancelada"]);
  const perfis = [
    { id: "ana", nome: "Ana Martins", papel: "Gestora", email: "ana@example.test", chave: "amartins", matricula: "00123" },
    { id: "bruno", nome: "Bruno Costa", papel: "Gestor", email: "bruno@example.test", chave: "bcosta", matricula: "001234" },
    { id: "carla", nome: "Carla Lima", papel: "Embaixadora", email: "carla@example.test", chave: "clima", matricula: "00456" },
    { id: "diego", nome: "Diego Alves", papel: "Gestor", email: "diego@example.test", chave: "dalves", matricula: "00789" },
    { id: "sem-vinculo", nome: "Perfil sem vínculo", papel: "Demonstração", email: "sem-vinculo@example.test", chave: "", matricula: "" }
  ];
  const acoes = [
    ["PA-000001","Melhorar a comunicação de turno","Padronizar a passagem de turno e testar um quadro com prioridades operacionais.","Operações","Comunicação","BC","2026-08-17","2026-12-18","Em andamento","00123"," 00456;00456 "],
    ["PA-000002","Revisar a trilha de integração","Atualizar o roteiro de boas-vindas e acompanhar a experiência das novas equipes.","Operações","Desenvolvimento","BC","2026-09-01","2026-12-22","Não iniciada","00123",""],
    ["PA-000003","Melhorar a comunicação de turno","Revisar os pontos de contato com a equipe de manutenção e validar a nova rotina.","Manutenção","Comunicação","BC","2026-10-05","2026-12-15","Atrasada","00123",""],
    ["PA-000004","Criar um canal de escuta","Organizar rodas de conversa e consolidar temas recorrentes para acompanhamento.","Operações","Escuta","WC","2026-09-15","2026-12-21","","","00456"],
    ["PA-000005","Revisar a rotina de feedback","Aplicar uma rotina quinzenal de feedback e colher retorno sobre a mudança.","Administrativo","Liderança","WC","2026-08-10","2026-11-30","Realizada","001234",""],
    ["PA-000006","Atualizar materiais de apoio","Conferir materiais e alinhar a disponibilização nos canais internos.","Operações","Desenvolvimento","BC","2026-09-21","2026-12-10","Cancelada","","001234"],
    ["PA-000007","Revisar indicadores de acompanhamento","Conferir indicadores antes de definir uma pessoa responsável.","Operações","Gestão","BC","","","Não iniciada","",""],
    ["PA-000008","Organizar o calendário de desenvolvimento","Consolidar as agendas das equipes e validar as datas com as lideranças.","Operações","Desenvolvimento","WC","2026-11-01","2026-12-28","Realizada","00123",""]
  ].map(([idAcao,nomeAcao,detalheAcao,macroArea,categoria,publico,dataInicio,dataFim,status,responsavel,autorizados]) =>
    ({idAcao,nomeAcao,detalheAcao,macroArea,categoria,publico,dataInicio,dataFim,status,responsavel,autorizados}));
  const autorizado = (acao, matricula) => Boolean(matricula) &&
    (acao.responsavel.trim() === matricula || acao.autorizados.split(";").some(token => token.trim() === matricula));

  function criarServico(carregar, gravar) {
    const falha = codigo => ({ok: false, codigo});
    function identidade(id) {
      const matches = perfis.filter(p => p.id === id && p.matricula);
      return matches.length === 1 ? matches[0].matricula : "";
    }
    async function consultar(id) {
      const matricula = identidade(id);
      if (!matricula) return falha("IDENTIDADE_NAO_RESOLVIDA");
      try {
        const base = await carregar();
        const unicas = base.filter(a => a.idAcao && base.filter(b => b.idAcao === a.idAcao).length === 1);
        const acoes = unicas.filter(a => autorizado(a, matricula))
          .map(({responsavel, autorizados, ...acao}) => acao);
        return {ok: true, acoes};
      } catch {
        return falha("FONTE_INDISPONIVEL");
      }
    }
    async function salvar(id, alteracoes) {
      const matricula = identidade(id);
      if (!matricula) return falha("IDENTIDADE_NAO_RESOLVIDA");
      if (!Array.isArray(alteracoes) || !alteracoes.length ||
          alteracoes.some(a => !a || Object.keys(a).length !== 3 ||
            typeof a.idAcao !== "string" || !a.idAcao.trim() || typeof a.statusAnterior !== "string") ||
          new Set(alteracoes.map(a => a.idAcao)).size !== alteracoes.length) return falha("ENTRADA_INVALIDA");
      const lote = alteracoes.map(({idAcao,statusAnterior,novoStatus}) => ({idAcao,statusAnterior,novoStatus}));
      if (lote.some(a => !status.includes(a.novoStatus))) return falha("STATUS_INVALIDO");
      let base;
      try {
        base = await carregar();
      } catch {
        return falha("FONTE_INDISPONIVEL");
      }
      const escritas = new Map();
      for (const {idAcao,statusAnterior,novoStatus} of lote) {
        const candidatas = base.filter(a => a.idAcao === idAcao);
        if (candidatas.length !== 1 || !autorizado(candidatas[0], matricula)) return falha("SEM_PERMISSAO");
        const atual = candidatas[0].status;
        if (atual === novoStatus) continue;
        if (atual !== statusAnterior) return falha("CONFLITO_STATUS");
        escritas.set(idAcao, novoStatus);
      }
      if (escritas.size) {
        try {
          await gravar(base.map(a => escritas.has(a.idAcao) ? {...a, status: escritas.get(a.idAcao)} : a));
          const confirmacao = await carregar();
          if ([...escritas].some(([id, novo]) => confirmacao.filter(a => a.idAcao === id && a.status === novo).length !== 1))
            return falha("GRAVACAO_NAO_CONFIRMADA");
        } catch {
          return falha("GRAVACAO_NAO_CONFIRMADA");
        }
      }
      return {ok:true, atualizadas:escritas.size, semAlteracao:lote.length-escritas.size};
    }
    let fila = Promise.resolve();
    return {
      consultar,
      salvar(id, alteracoes) {
        const operacao = fila.then(() => salvar(id, alteracoes));
        fila = operacao.catch(() => {});
        return operacao;
      }
    };
  }

  const dados = {status, perfis, acoes, criarServico};
  if (typeof module === "object") module.exports = dados;
  else root.PesquisaClima = dados;
})(globalThis);
