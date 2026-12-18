# PRD — Atualização de Planos de Ação da Pesquisa de Clima

**Versão:** 1.0  
**Data:** 17/12/2026  
**Produto:** aplicativo corporativo de atualização dos planos de ação BC e WC  
**Status:** especificação para desenvolvimento e homologação  
**Área demandante:** RH / Talent Development  
**Stack:** Power Apps (Canvas App), Power Automate, Office Scripts, Excel Online (Business), SharePoint e Microsoft Entra ID.

---

## 1. Contexto e problema

O RH administra uma planilha central de planos de ação da Pesquisa de Clima, hospedada no SharePoint, que alimenta o Power BI. Atualmente, precisa separar as ações de cada responsável em arquivos XLSX individuais, enviá-los aos gestores e consolidar manualmente as respostas. O processo envolve mais de 100 gestores no contexto operacional.

Compartilhar a planilha central com todos os gestores não é aceitável, pois permitiria consultar ações de outras áreas e modificações indevidas na estrutura da base.

O produto deverá oferecer um único aplicativo corporativo que permita aos gestores e embaixadores consultar apenas ações autorizadas e atualizar exclusivamente seu status, sem acesso à planilha central. A alteração deverá ser aplicada automaticamente na fonte oficial, sem etapa de aprovação do RH.

## 2. Objetivo e indicadores de sucesso

- Eliminar a criação, o envio e a consolidação manual de planilhas individuais para atualização de status.
- Disponibilizar um único link para os gestores e embaixadores.
- Preservar o XLSX atual como fonte oficial e a integração existente com o Power BI.
- Garantir autorização por ação tanto na consulta quanto na gravação.
- Reduzir o esforço operacional do RH sem criar uma infraestrutura adicional desnecessária.

**Indicadores de homologação:** 100% dos testes críticos de autorização e integridade aprovados; nenhuma alteração indevida em registros, colunas ou fórmulas; nenhuma exposição de dados de terceiros; atualizações bem-sucedidas refletidas na fonte e no próximo refresh existente do BI. Medir também tempo de consulta e de gravação em um piloto representativo, registrando os tempos observados antes da publicação.

## 3. Escopo do MVP

### 3.1 Incluído

- Canvas App responsivo, utilizável pelo navegador e no aplicativo móvel Power Apps.
- Autenticação pela conta organizacional Microsoft 365 já conectada.
- Associação da identidade autenticada à matrícula do colaborador.
- Consulta de todas as ações atribuídas ou explicitamente autorizadas ao usuário.
- Exibição do nome da ação, detalhes, área, categoria, prazo e status atual, conforme campos existentes.
- Alteração de um ou mais status em uma sessão, com confirmação explícita.
- Gravação automática no Excel, validação de permissões no fluxo e confirmação de resultado ao usuário.
- Tratamento de erros, conflitos e registros sem identificação.
- Administração da base pelo RH no Excel e manutenção da atualização atual do Power BI.

### 3.2 Fora do escopo

- Dataverse, banco de dados externo, SharePoint Lists como base transacional ou migração do XLSX.
- Criação, exclusão ou edição de planos pelos gestores/embaixadores.
- Alteração de observações, detalhes, prazos, responsáveis, áreas, categorias ou qualquer campo diferente de Status pelo aplicativo.
- Aprovação manual, notificações automáticas, rankings, dashboards administrativos próprios do app e redesenho do BI.
- Controle automático de permissões por hierarquia ou área sem uma regra e uma fonte de mapeamento homologadas.
- Publicação em produção, mudanças no tenant ou concessão de acesso antes da aprovação do RH e das validações técnicas.

## 4. Base oficial e diagnóstico

Arquivo de referência anonimizado: Planos de Ação - Pesquisa de Clima BC e WC 2026 - Anonimizado.xlsx. Aba operacional: **Planos de Ação 2026**. A planilha original está no SharePoint corporativo; URL, biblioteca e nome efetivo devem ser confirmados no ambiente de implantação.

Diagnóstico observado na cópia recebida:

| Evidência | Resultado |
|---|---|
| Cabeçalhos | Linha 2 |
| Início dos dados | Linha 3 |
| Ações com nome preenchido | 399 |
| Ações com matrícula preenchida | 380 |
| Matrículas distintas | 81 |
| Matrículas com múltiplas ações | 62 |
| Ações sem matrícula | 19 |
| Maior quantidade de ações para uma matrícula | 16 |
| Tabela estruturada do Excel | Não identificada |
| Colunas com cabeçalho | A:AB (28) |

Os números referem-se à versão anonimizada analisada, não são limites do produto e devem ser revalidados no arquivo real. Há filtros e formatação que se estendem muito além do intervalo de dados; a lógica não deverá carregar toda a grade do Excel.

### 4.1 Campos relevantes

| Coluna | Cabeçalho atual | Tratamento |
|---|---|---|
| B | Público | Leitura, quando útil |
| D | MacroÁrea | Leitura |
| F | Categoria | Leitura |
| H | Nome da Ação | Leitura; define registro de negócio junto do esquema validado |
| I | Detalhe da Ação | Leitura |
| J | Matrícula Responsável | Responsável principal; autorização |
| K | Responsável | Leitura |
| S | Data Início | Leitura |
| T | Data Fim | Leitura |
| U | Status | Único campo editável no aplicativo |
| V | Observações | Preservar; não necessário no app na V1 |
| G, L:P, W:AB | Resultado, hierarquia e indicadores auxiliares | Preservar fórmulas, dados e dependências |

### 4.2 Adequação mínima do Excel

Adicionar ao final dos cabeçalhos existentes, inicialmente AC e AD, após confirmar que o arquivo de produção não possui conteúdo conflitante:

| Novo campo | Tipo | Regra |
|---|---|---|
| ID_Acao (AC) | Texto | Obrigatório, único, permanente e administrado pelo RH. Ex.: PA-000001. |
| Matriculas_Autorizadas (AD) | Texto | Matrículas adicionais autorizadas, separadas por ponto e vírgula. Ex.: 12345;67890. |

- Manter J com uma única matrícula, pois a hierarquia atual utiliza consultas de efetivo baseadas nesse campo.
- Uma ação pode ter um responsável principal e zero ou mais responsáveis adicionais/embaixadores, inclusive sem matrícula principal quando o RH define autorizações adicionais.
- A coluna AD é um controle administrativo; não será editável nem exposta pelo app.
- O ID não será o número da linha, matrícula ou nome da ação. Não recalcular IDs após ordenação, movimentação ou inserção. Não reutilizar IDs de ações excluídas.
- Gerar IDs para todos os registros existentes em cópia de teste e preparar procedimento administrativo para novas ações. Ausência ou duplicidade de ID impede atualização do registro até correção.
- Não transformar a aba em tabela sem avaliação e aprovação explícita. Não alterar nomes atuais, posições de A:AB, validações, fórmulas, outras abas ou o caminho do arquivo.
- Verificar no Power BI a dependência do intervalo, dos nomes e da ordem das colunas antes de promover as alterações.

## 5. Identidade e controle de acesso

### 5.1 Identificação

1. O colaborador acessa o aplicativo com sua conta organizacional.
2. O app pode usar User().FullName e User().Email para saudação e apresentação; esses valores não são evidência suficiente para autorizar operações.
3. Em cada chamada, o fluxo identifica o usuário por uma conexão corporativa do próprio invocador (Office 365 Users, ação Get my profile (V2), configurada como fornecida pelo usuário de execução), ou mecanismo corporativo equivalente validado no tenant.
4. O fluxo utiliza o UPN/identificador corporativo confirmado para obter a matrícula em fonte autorizada mantida pelo RH. A identidade do usuário nunca deve ser escolhida por ele ou aceita como parâmetro confiável vindo da interface.
5. Caso o Microsoft Entra disponibilize a matrícula de forma confiável, é possível utilizá-la após homologação da correspondência e dos atributos acessíveis. Caso contrário, utilizar a base já existente que relaciona matrícula e chave de rede/e-mail.
6. Normalizar UPN e chave conforme a regra corporativa; tratar matrículas como texto, respeitando o formato oficial e eventuais zeros à esquerda. Não usar nome como chave.
7. Se a associação estiver ausente, ambígua, inativa quando essa informação estiver disponível, ou o perfil não puder ser confirmado, negar acesso aos dados e orientar contato com o RH. Não atribuir permissões por aproximação.

A aba Efetivo da planilha analisada possui as matrículas, mas não apresenta coluna de e-mail ou chave de rede. O RH confirmou a existência de uma base de identidade; seu caminho, campos e disponibilidade ainda precisam ser informados.

### 5.2 Regras de autorização

| Perfil | Acesso pelo aplicativo |
|---|---|
| Gestor | Ações cuja matrícula corresponda exatamente à de J ou a uma autorização válida em AD. |
| Embaixador | Ações explicitamente autorizadas em AD pelo RH, de acordo com sua área de responsabilidade. |
| RH | Administração e manutenção do Excel por acesso corporativo próprio; não há painel administrativo no MVP. |

Usuários podem acumular autorizações de gestor e embaixador. A mesma regra é aplicada a ambos, sem necessidade de tabela de perfis separada no MVP.

- Ações sem matrícula em J e sem autorização válida em AD são exclusivas do RH.
- As 19 ações inicialmente sem matrícula poderão receber responsáveis e/ou embaixadores quando o RH definir as atribuições; até então não devem ser exibidas ao público do app.
- Para AD, separar tokens por ponto e vírgula, normalizar espaços e eliminar duplicidades. Comparar tokens inteiros, jamais usar busca por substring (123 não equivale a 1234).
- Qualquer autorização de embaixador por mapeamento automático de área deverá ser definida e validada separadamente antes de ser ativada. A mera coincidência de nome ou área não concede acesso.
- Revalidar autorização na gravação, mesmo que o usuário tenha aberto a tela antes de uma mudança de responsável.
- Compartilhar a aplicação e os fluxos somente com o grupo corporativo autorizado. Usuários não devem ser proprietários ou coautores dos fluxos. Nunca compartilhar o Excel central nem a base de identidade com os gestores devido ao app.
- A conexão Excel deverá usar uma identidade operacional aprovada pela TI/RH, com acesso mínimo necessário e continuidade de manutenção. A conexão de perfil deve representar o invocador, não a identidade operacional do Excel.

## 6. Arquitetura funcional e técnica

```text
Gestor / Embaixador
        │ Microsoft 365 / Entra ID
        ▼
Power Apps (Canvas App)
        │ consulta / atualização
        ▼
Power Automate (fluxos com execução autorizada)
        ├── Identidade autenticada → matrícula
        └── Office Scripts (conexão operacional)
                    │
                    ▼
            Excel no SharePoint
                    │
                    ▼
            Power BI (refresh atual)
```

O aplicativo não terá uma conexão de dados direta com o arquivo. O Power Automate será a camada de autorização e o Excel permanecerá restrito ao RH. Utilizar, sempre que suportados pelas políticas e licenças do tenant, conectores padrão e Office Scripts. Validar em prova de conceito com dois usuários diferentes antes de desenvolver toda a interface.

### 6.1 Fluxo ConsultarPlanosGestor

**Gatilho:** Power Apps (V2), sem parâmetro de matrícula/e-mail confiável.

1. Identificar invocador e resolver matrícula.
2. Executar script de consulta sobre a aba configurada, utilizando conexão operacional.
3. Validar cabeçalhos necessários e identificar linhas efetivas de ações; procurar J/AD por correspondência exata.
4. Retornar somente registros autorizados e os campos necessários à interface. Não retornar a planilha completa, outras matrículas, a lista de permissões ou dados da aba Efetivo.
5. Retornar lista vazia como resultado válido quando não houver ações atribuídas. Em erro de autenticação, de esquema ou de fonte, retornar falha tratada, não uma lista vazia enganosa.

Contrato lógico de resposta (ilustrativo; serialização final pode ser JSON em campo de texto no conector):

```json
{
  "ok": true,
  "acoes": [
    {
      "idAcao": "PA-000001",
      "nomeAcao": "Ação de exemplo",
      "detalheAcao": "Descrição de exemplo",
      "macroArea": "Área A",
      "categoria": "Categoria A",
      "publico": "WC",
      "dataInicio": "2026-01-01",
      "dataFim": "2026-12-31",
      "status": "Em andamento"
    }
  ]
}
```

Tratar datas do Excel e ausências de valor de forma consistente, sem converter datas de exibição em novas gravações. IDs devem ser retornados como texto.

### 6.2 Fluxo AtualizarStatusPlanos

**Gatilho:** Power Apps (V2). Entrada: lista não vazia de alterações, cada qual com ID, status originalmente consultado e novo status pretendido. Limite por chamada será definido conforme teste de carga e restrições do ambiente. Não aceitar nome da aba, caminho do Excel, matrícula, coluna de destino ou expressão de escrita do usuário.

```json
{
  "alteracoes": [
    {
      "idAcao": "PA-000001",
      "statusAnterior": "Em andamento",
      "novoStatus": "Realizada"
    }
  ]
}
```

1. Identificar novamente o invocador e resolver sua matrícula.
2. Validar estrutura, quantidade, tipos, IDs repetidos e status permitidos.
3. Em um único script de escrita, localizar cada ID no estado atual da planilha, verificar unicidade e revalidar autorização de J/AD.
4. Comparar valor do status atual com statusAnterior; detectar conflito caso outro usuário tenha alterado a ação. Se o status atual já for o novo status, tratar como sem alteração (repetição idempotente), após autorização.
5. Realizar todas as validações de negócio do lote antes de iniciar as gravações. Se qualquer item for não autorizado, inválido, ambíguo ou conflitante, recusar o lote inteiro sem gravar e retornar erro tratado.
6. Gravar exclusivamente as células da coluna U das ações válidas e alteradas; nunca sobrescrever linhas inteiras, fórmulas ou intervalos de outras colunas.
7. Ler novamente os valores atualizados e somente confirmar sucesso quando houver correspondência.
8. Retornar resultado estruturado com confirmação e quantidade aplicada. Se houver falha técnica durante a escrita, não prometer transação atômica do Excel: informar estado indeterminado/possível gravação parcial, consultar a fonte e reconciliar antes de qualquer reenvio. Não executar rollback cego.
9. O app recarrega as ações após sucesso e quando houver conflito ou estado indeterminado; preserva alterações pendentes quando seguro e comunica claramente o que ocorreu.

Exemplo de resposta:

```json
{
  "ok": true,
  "atualizadas": 1,
  "semAlteracao": 0,
  "mensagem": "Status atualizado com sucesso."
}
```

Códigos lógicos de falha: IDENTIDADE_NAO_RESOLVIDA, SEM_PERMISSAO, ENTRADA_INVALIDA, STATUS_INVALIDO, ID_INVALIDO_OU_INEXISTENTE, ID_DUPLICADO_NA_BASE, CONFLITO_STATUS, ESQUEMA_INVALIDO, FONTE_INDISPONIVEL, GRAVACAO_NAO_CONFIRMADA. Respostas ao usuário não devem revelar dados de terceiros ou distinguir ações pertencentes a terceiros de IDs inexistentes; detalhes diagnósticos ficam na operação administrativa.

### 6.3 Office Scripts

Entregáveis sugeridos: scripts ConsultarPlanosGestor.osts (fonte TypeScript) e AtualizarStatusPlanos.osts (fonte TypeScript), além de script administrativo ou procedimento reproduzível para criação/verificação de IDs, executado separadamente e autorizado pelo RH.

- Localizar cabeçalhos pela nomenclatura homologada na linha 2; falhar de forma segura se estiverem ausentes/duplicados ou se o esquema não for compatível com o previsto.
- Limitar leitura às colunas relevantes e às linhas de dados; localizar última linha efetiva sem percorrer a grade completa nem assumir que a última linha do used range é uma ação.
- Usar leitura em lote para consulta e validação. Retornar somente projeção mínima dos dados autorizados.
- Preservar formatos, regras de validação, fórmulas e demais abas. Não apagar filtros nem refazer a estrutura do workbook.
- Validar os status no backend, não apenas no dropdown, usando lista canônica homologada. A lista pode ser lida da aba Lista Opções Ações (Oculto), I2:I6, ou representada por configuração controlada e testada contra essa fonte. Divergência deve impedir gravações até alinhamento.

## 7. Regras de negócio do status

Valores existentes na validação da planilha:

- Não iniciada
- Em andamento
- Realizada
- Atrasada
- Cancelada

Esses valores devem ser gravados com grafia e acentuação idênticas às da base. Ativar os cinco valores no dropdown enquanto não houver restrição de negócio adicional formalizada. Status vazio existente pode ser apresentado como “Sem status” e deve ser substituído por um valor válido caso o gestor escolha atualizá-lo; não permitir enviar vazio. Não inferir automaticamente atraso por data nem bloquear transições entre status sem regra solicitada pelo RH.

O gestor pode modificar múltiplas ações, mas o aplicativo enviará somente aquelas efetivamente alteradas. O RH continua responsável pelo conteúdo original dos planos, vínculo de responsáveis e manutenção de autorizações.

## 8. Interface e experiência

Tela principal “Meus planos de ação”:

- Cabeçalho com título, identificação do usuário e ação de atualizar consulta.
- Indicador discreto da quantidade de ações e, opcionalmente, filtros de status e pesquisa por nome da ação. Filtros operam apenas sobre registros previamente autorizados.
- Lista/galeria com nome, detalhe (expansível ou área de leitura), MacroÁrea, categoria/público, datas e status atual.
- Dropdown de status por ação com valor atualmente registrado.
- Botão “Salvar alterações” habilitado somente quando houver mudanças válidas; um clique por operação, bloqueado durante envio.
- Estado de carregamento, estado vazio, mensagem de acesso não autorizado, erro recuperável, erro de conflito e confirmação de gravação.
- Aviso antes de descartar mudanças pendentes em uma nova consulta. Nunca exibir confirmação fictícia ou sucesso sem retorno confirmado.
- Interface em português, com texto legível, boa navegação por teclado, controles identificáveis e layout adaptado ao celular; identidade visual Usiminas como referência (verde #84bd00, verde escuro #257226 e cinza #63666a), com contraste adequado. Evitar menu complexo, páginas desnecessárias e componentes administrativos.

## 9. Confiabilidade, concorrência e operação

- Uma única rota automatizada de gravação. Configurar execução serial (concorrência 1, se suportada pelo gatilho/ambiente) ou mecanismo equivalente, validando em teste concorrente que duas instâncias de escrita não se sobrepõem. Não oferecer múltiplos fluxos independentes que gravem no mesmo XLSX.
- Não executar atualização automática e edição manual do RH simultaneamente de forma não coordenada. O RH deve possuir procedimento para manutenção, com pausa/janela de escrita quando necessário. O Excel não oferece garantia geral contra modificações concorrentes de clientes externos.
- Comparar status esperado e atual na escrita; tratar locks e falhas transitórias com estratégia limitada de tentativas, sem repetir alterações cegamente. Reconsultar após resposta ambígua. Se o desenho serial não suportar a demanda, bloquear lançamento até definir um mecanismo seguro, sem migração automática de plataforma.
- Registrar no histórico restrito do fluxo: identificador de execução, invocador autenticado quando permitido, data/hora, IDs das ações, resultado e quantidade. Minimizar informações pessoais e detalhamento de dados. Configurar retenção e visibilidade conforme política corporativa; histórico permanente de alterações fora do fluxo não é requisito do MVP.
- Não armazenar credenciais no código Power Fx, scripts ou arquivo de especificação. Restringir proprietários das conexões, fluxos e scripts.
- Manter cópia de segurança e versionamento do SharePoint conforme política do RH. Restaurar versões somente com autorização, após avaliar impacto sobre alterações posteriores.
- Preservar o refresh atual do Power BI. Atualização do Excel não significa atualização instantânea do relatório: a mudança deverá aparecer no próximo refresh bem-sucedido existente, a menos que o RH aprove outra política.
- Validar tempo de resposta e limites de tamanho, chamadas, execução e fila do tenant. Meta inicial sugerida para piloto: consulta e salvamento individual dentro de 30 segundos em condição normal, sem superar timeout do aplicativo; ajustar meta com medições reais. Não é garantia de desempenho da plataforma.

## 10. Requisitos e critérios de aceite

| ID | Requisito | Critério de aceite verificável |
|---|---|---|
| RF-01 | Autenticação corporativa | Usuário permitido abre o app com sua conta corporativa, sem login ou matrícula adicionais; o fluxo resolve a identidade do invocador. |
| RF-02 | Consulta restrita | Usuário vê todas e somente as ações associadas a sua matrícula em J/AD; nenhuma ação de terceiros consta da resposta. |
| RF-03 | Múltiplos responsáveis | Dois usuários autorizados para o mesmo ID podem consultar e alterar seu status; um terceiro não autorizado é bloqueado. |
| RF-04 | Embaixadores | Embaixador vê e atualiza apenas as ações explicitamente atribuídas pelo RH, inclusive nas respectivas áreas; não recebe autorização implícita. |
| RF-05 | Ações sem responsável | Ação sem J e AD não aparece a gestores/embaixadores; ao atribuir matrícula válida, passa a aparecer no próximo carregamento. |
| RF-06 | Edição limitada | Apenas o campo Status é editável; tentativa de enviar outro campo nunca modifica a base. |
| RF-07 | Status válidos | Dropdown contém os cinco status da fonte; valor externo, vazio ou não reconhecido é recusado pelo backend. |
| RF-08 | Salvar uma ou várias ações | O app envia apenas mudanças; o fluxo atualiza a coluna U dos IDs autorizados e confirma o resultado; registros não selecionados ficam intactos. |
| RF-09 | ID persistente | Após ordenar ou inserir linhas e relocalizar registros, a gravação ainda é feita no ID correto; duplicidade/ausência impede escrita no registro. |
| RF-10 | Atualização sem aprovação | Nenhuma aprovação ou consolidação manual é necessária para uma gravação válida. |
| RF-11 | Preservar BI | Mantém arquivo/aba/colunas e fórmulas existentes; o próximo refresh do BI é bem-sucedido e apresenta os status atualizados. |
| RF-12 | Feedback de execução | Carregamento, ausência de ações, sucesso, falhas e conflito são distinguidos; sem retorno confirmado não há mensagem de sucesso. |
| RNF-01 | Proteção da fonte | Gestores não ganham permissão de abrir a base central ou a base de identidade; acesso ocorre somente por fluxos autorizados. |
| RNF-02 | Autorizar leitura e escrita | Chamadas adulteradas, IDs de terceiros, identidades falsificadas ou autorização revogada são rejeitados; testes negativos não causam gravação. |
| RNF-03 | Integridade | A atualização automatizada não modifica valores fora de U, outras abas ou fórmulas; comparar cópias antes/depois. |
| RNF-04 | Concorrência | Duas gravações autorizadas concorrentes não se sobrepõem; conflitos de status são detectados e nenhum sucesso não confirmado é exibido. |
| RNF-05 | Usabilidade | Operação de consulta e salvamento concluída por usuários piloto no navegador e no celular, sem abrir Excel ou depender de RH. |
| RNF-06 | Operação e auditoria | Logs restritos, procedimento de manutenção/recuperação e instruções de configuração validados pelo RH/TI. |

## 11. Plano de testes e homologação

Executar em cópia de teste do workbook no SharePoint, com usuários controlados e dados sintéticos/anonimizados consistentes. Não testar escrita, corrupção de esquema ou acesso indevido na produção. Preparar contas A e B com ações distintas; conta C como embaixador com autorização compartilhada; conta D sem ação; e uma conta com identidade sem associação ou ambígua. Testar com a conta de um gestor comum, não apenas com a conta proprietária do app.

| Caso | Cenário e execução | Resultado esperado | Requisito |
|---|---|---|---|
| T01 | Gestor A abre aplicativo autenticado e consulta. | Perfil correspondente e somente registros de A. | RF-01/02 |
| T02 | A possui várias ações, inclusive nomes iguais. | Todas distintas por ID, sem duplicação ou perda. | RF-02/09 |
| T03 | B consulta após A, em sessão independente. | Somente registros de B; nenhum vazamento de cache. | RF-02 |
| T04 | A e C autorizados na mesma ação. | Ambos consultam e podem atualizar; D não recebe a ação. | RF-03/04 |
| T05 | Embaixador com ações de uma área, sem autorização em outra. | Somente as ações explicitamente concedidas. | RF-04 |
| T06 | Registro com J vazio e AD vazio; posteriormente adicionar matrícula em AD. | Invisível inicialmente; aparece ao novo autorizado na consulta seguinte. | RF-05 |
| T07 | Conta válida sem nenhuma ação. | Estado vazio claro; nenhuma ação retornada. | RF-02/12 |
| T08 | Identidade sem mapeamento/ambígua ou perfil indisponível. | Negar sem retornar dados; orientar contato com RH. | RNF-02 |
| T09 | Salvar um status válido. | Apenas a célula U do ID correto é alterada; leitura confirma. | RF-08/10 |
| T10 | Alterar três ações e deixar outra intacta; salvar em lote. | Apenas três alterações persistem; a outra permanece intacta. | RF-08 |
| T11 | Enviar status vazio, valor arbitrário, grafia inválida ou campo extra adulterado. | Recusar entrada inválida; nenhum campo além de U pode ser gravado. | RF-06/07 |
| T12 | Testar os cinco status oficiais, inclusive Atrasada e Cancelada. | Todos aceitos conforme lista homologada, sem transformação da grafia. | RF-07 |
| T13 | Invocar fluxo com ID de B a partir de A, incluindo adulteração de matrícula/e-mail no payload. | Bloqueio; resposta não revela dados de B; base intacta. | RNF-02 |
| T14 | AD contém matrícula 1234; invocador tem 123; testar tokens com espaços e repetidos. | Correspondência exata; sem concessão por substring. | RNF-02 |
| T15 | A consulta, RH revoga sua autorização, A tenta salvar. | Bloqueio na escrita apesar da consulta anterior. | RNF-02 |
| T16 | Ordenar linhas e inserir uma ação antes do registro; salvar ID original. | Atualização ocorre na ação original, não no índice da linha. | RF-09 |
| T17 | Criar ID duplicado ou remover ID em cópia; tentar salvar. | Falha segura, nenhuma linha ambígua modificada. | RF-09 |
| T18 | Lote com uma ação válida e outra não autorizada/inválida. | Pré-validação rejeita todo o lote; nenhuma gravação. | RNF-02 |
| T19 | A e B atualizam simultaneamente IDs diferentes. | Escritas serializadas, ambas confirmadas, nenhum dado perdido. | RNF-04 |
| T20 | A e C consultam o mesmo status e enviam novos status diferentes. | Primeira alteração confirmada; segunda recebe conflito, recarrega registro; sem sobrescrita silenciosa. | RNF-04 |
| T21 | Repetir envio idêntico após confirmação ou perda de resposta. | Estado final correto; repetição autorizada não gera alteração adicional. | RNF-04 |
| T22 | Simular bloqueio, indisponibilidade ou erro durante escrita em cópia. | Erro seguro; sem falso sucesso; reconsulta e reconciliação do estado real antes de novo envio. | RF-12/RNF-04 |
| T23 | Alterar cabeçalho necessário ou retirar acesso da conexão operacional em ambiente de teste. | Fluxo falha de forma segura e não grava em coluna/aba incorreta. | RNF-03/06 |
| T24 | Comparar arquivo antes/depois de alterações legítimas, incluindo fórmulas, validações e outras abas. | Alterações de dados restritas a U; fórmulas preservadas e resultados dependentes atualizados conforme o Excel. | RNF-03 |
| T25 | Executar atualização e próximo refresh homologado do Power BI. | BI exibe novo status e indicadores coerentes, sem quebrar consultas ou outras páginas. | RF-11 |
| T26 | Testar app no celular e navegador, sem alterações e com mudanças pendentes. | Layout utilizável; salvar desabilitado sem mudança; descarte protegido; feedback claro. | RNF-05 |
| T27 | Usar conta de gestor para abrir XLSX central, base de identidade e editar fluxo. | Acesso direto/edição negados; consegue executar somente funcionalidades concedidas. | RNF-01 |
| T28 | Testar no volume completo de referência e em rajada representativa de gestores. | Registrar latência, erros e filas; sem vazamento, conflitos silenciosos ou perda de dados. Validar capacidade antes de produção. | RNF-04/05 |
| T29 | Criar ação nova, atribuir ID e autorizar responsável conforme procedimento administrativo. | Nova ação aparece e pode ser atualizada; IDs antigos não são alterados. | RF-05/09 |
| T30 | Verificar logs e executar simulação de reconciliação/recuperação em cópia. | RH/TI consegue rastrear operação sem expor dados aos gestores; procedimento documentado. | RNF-06 |

**Evidência por teste:** caso, data, versão do app/fluxo/script, conta de teste (identificador mascarado), ID da ação sintética, passos executados, esperado, observado, aprovado/reprovado e evidência de execução/alteração quando aplicável.

**Gate de produção:** todos os testes funcionais e críticos de segurança/integridade aprovados; nenhuma falha crítica aberta; riscos de desempenho e manutenção avaliados e aceitos; permissões e licenças validadas; RH aprova a cópia de homologação e o impacto no BI antes da promoção.

## 12. Entregáveis e sequência de desenvolvimento

### Etapa 0 — Prova de conceito e pré-requisitos
- Confirmar site/biblioteca/arquivo, fonte de identidade, colunas de mapeamento, normalização, acesso e licença/políticas aos conectores.
- Provar identidade do invocador por duas contas, sem compartilhar Excel. Confirmar conexão operacional separada e execução com permissões adequadas.
- Confirmar esquema atual do Excel e consultas do BI em cópia. Homologar campos AC/AD e regra dos embaixadores.

### Etapa 1 — Preparação da base
- Criar procedimento/script de cadastro e diagnóstico de IDs.
- Em cópia, adicionar os campos aprovados e preencher IDs estáveis; validar duplicidades, responsáveis e autorizações.
- Não preencher permissões de área por suposição; RH deve aprovar e fornecer os vínculos.

### Etapa 2 — Integração e segurança
- Criar scripts de consulta e atualização, contratos JSON e dois fluxos Power Automate.
- Validar autenticação, autorização, retornos, concorrência, falhas e preservação da base.
- Executar testes de segurança antes de ligar a interface.

### Etapa 3 — Power Apps
- Implementar tela, estados, galeria de ações, dropdown, seleção de alterações, salvamento e recarga.
- Adicionar mensagens tratadas, pesquisa/filtro opcional e proteção de mudanças pendentes.
- Garantir que não exista conexão direta ao Excel no aplicativo.

### Etapa 4 — Homologação e lançamento
- Executar checklist completo em cópia, com usuários piloto.
- Validar o BI e procedimento administrativo, documentar configuração e exportar componentes quando suportado.
- Publicar e compartilhar apenas após aprovação; promover adequações mínimas do Excel com backup e janela de manutenção.

**Artefatos esperados:** código TypeScript dos Office Scripts, especificação/configuração dos fluxos (incluindo conexões e parâmetros), fórmulas Power Fx e instruções de montagem/implantação, aplicativo funcional no tenant quando autorizado, documentação de configuração sem segredos, roteiro de operação e relatório de testes. O Codex pode gerar código e documentação e auxiliar na configuração, mas não presumir acesso/permissões para criar ou publicar recursos no tenant. Usar mecanismos de exportação/importação suportados; se indisponíveis, entregar instruções reproduzíveis e identificar a etapa manual.

## 13. Decisões pendentes e restrições

| Item | Premissa até confirmação | Impacto |
|---|---|---|
| Fonte de identidade | Existe; caminho, nomes de campos, chave de rede/UPN e regra de correspondência ainda não informados. | Bloqueia homologação real da autenticação. |
| Embaixadores | AD será preenchida explicitamente pelo RH; automatizar por área somente após validar a aba Embaixadores Clima ou outra fonte e a granularidade das áreas. | Evita acesso indevido; não exige nova base no MVP. |
| Administração RH | RH mantém Excel diretamente, sem tela administrativa própria. | Premissa de simplificação; confirmar se houver necessidade diferente. |
| Colunas AC/AD | Adição recomendada no fim do intervalo atual, sujeita a validação no arquivo real e BI. | Identificação e autorização seguras dependem desses campos ou de solução equivalente aprovada. |
| Conexões e concorrência | Validar identidade real do invocador, permissões de execução, escrita serial e restrições do tenant. | Bloqueia publicação se não for possível assegurar leitura/escrita isoladas. |
| BI | Preservar refresh atual; sem mudança de modelo por padrão. | Qualquer ajuste de consulta necessário exige aprovação e teste. |

Não alterar a arquitetura ou introduzir Dataverse/SharePoint Lists por conveniência técnica sem apresentar o problema, o impacto e solicitar decisão do RH. Não utilizar dados reais de colaboradores fora dos ambientes corporativos autorizados.

## 14. Referências técnicas

- [Power Fx — função User](https://learn.microsoft.com/pt-br/power-platform/power-fx/reference/function-user)
- [Power Automate — compartilhar fluxos e configurar conexões de execução](https://learn.microsoft.com/power-automate/create-team-flows)
- [Office 365 Users — conector e perfil do usuário](https://learn.microsoft.com/connectors/office365users/)
- [Office Scripts com Power Automate](https://learn.microsoft.com/office/dev/scripts/develop/power-automate-integration)
- [Excel Online (Business) — ações e limitações de concorrência](https://learn.microsoft.com/pt-br/connectors/excelonlinebusiness/)
- [Power Apps — compartilhamento de aplicativos e fontes de dados](https://learn.microsoft.com/power-apps/maker/canvas-apps/share-app)

---

**Definição de pronto do MVP:** um gestor ou embaixador autorizado acessa o único link, visualiza apenas os planos de ação sob sua autorização, modifica um ou mais status e salva automaticamente no Excel original, sem ver ações de outras áreas e sem interferência manual do RH. O Power BI continua atualizando pela fonte existente, e os testes de autorização, integridade, concorrência e regressão foram aprovados.
