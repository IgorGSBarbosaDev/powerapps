# Acessos do projeto Pesquisa de Clima 2026

## Ambiente e recursos

| Recurso | Acesso |
| --- | --- |
| Power Apps Studio | [Editar o Canvas no ambiente Developer](https://make.powerapps.com/e/80976595-f35d-e3ad-bc68-8ee2007443e9/canvas/?action=edit&app-id=%2Fproviders%2FMicrosoft.PowerApps%2Fapps%2Fa8650438-a0c4-4cb1-a575-ca3e8277668c). Se necessário, localize o app em [Aplicativos do ambiente](https://make.powerapps.com/environments/80976595-f35d-e3ad-bc68-8ee2007443e9/apps) pelo ID abaixo. |
| Demonstração e prévia | [Protótipo local](prototipo/prototipo_planos_acao_clima.html) com dados sintéticos. Para o Canvas, use a prévia no Studio. Link de execução publicado a confirmar. |
| Power Automate | [Portal do ambiente Developer](https://make.powerautomate.com/environments/80976595-f35d-e3ad-bc68-8ee2007443e9/flows). IDs e links de `ConsultarPlanosGestor` e `AtualizarStatusPlanos` a confirmar. Consulte a [especificação dos fluxos](integracao/PowerAutomate.md). |
| SharePoint e Excel | Site, biblioteca, cópia de homologação e fonte de identidade a confirmar com o RH. Os [scripts](office-scripts) e os [contratos de dados](integracao/contratos.json) estão no repositório. |
| Power BI | [Portal do Power BI](https://app.powerbi.com/). Workspace, relatório e modelo semântico a confirmar com o RH. |

- ID do ambiente Developer: `80976595-f35d-e3ad-bc68-8ee2007443e9`.
- ID do Canvas App: `a8650438-a0c4-4cb1-a575-ca3e8277668c`.
- Use a conta corporativa com acesso ao ambiente e permissão de edição no app. A homologação da integração exige conexões aprovadas e acesso à cópia de teste.

## MCPs para desenvolvimento

### Canvas Authoring

1. Abra o link do Studio, ative **Coautoria** nas configurações do app e mantenha a aba aberta.
2. No cliente MCP, use o servidor `canvas-authoring`. O [plugin oficial da Microsoft](https://github.com/microsoft/power-platform-skills/tree/main/plugins/canvas-apps) usa o comando `dnx Microsoft.PowerApps.CanvasAuthoring.McpServer --yes` e exige .NET SDK 10 ou posterior.
3. Use `connect` com os IDs acima e `environment_category: prod` para o host comercial `make.powerapps.com`. A categoria identifica a nuvem comercial. O ambiente alvo é o Developer indicado pelo ID. Use a mesma conta aberta no Studio.
4. Valide a leitura do app com `sync_canvas`, informando em `directoryPath` uma pasta temporária absoluta e conferindo os arquivos YAML retornados. `list_controls` lista o catálogo de controles. Depois de editar, valide as fórmulas, confira App Checker e acessibilidade e verifique a prévia e o salvamento no Studio. [Guia de conexão e coautoria](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/create-canvas-external-tools).

### Power Automate e serviços relacionados

- **FlowAgent**. Execute `whoami` para confirmar a conta e verifique o ambiente antes de listar fluxos e conexões. Use os IDs descobertos no Developer para consultar os fluxos. [Código e configuração do FlowAgent](https://github.com/microsoft/power-platform-skills/tree/main/plugins/power-automate).
- **Microsoft Learn**. Consulte a documentação pelo MCP `microsoft-learn`, em [learn.microsoft.com/api/mcp](https://learn.microsoft.com/api/mcp).
- O projeto usa Excel no SharePoint como fonte prevista. Dataverse e Copilot Studio só precisam de configuração se entrarem no escopo de uma integração futura.

## Validação de acesso em 18/12/2026

- **Canvas Authoring 1.2.11** está registrado globalmente no Codex como `canvas-authoring` e habilitado via stdio. O `connect` confirmou o ID do AppPesquisaClima no ambiente Developer. O `sync_canvas` exportou três arquivos para uma pasta temporária, incluindo `App.pa.yaml`, `_EditorState.pa.yaml` e `Meus planos de ação.pa.yaml` com 30 controles. A validação foi somente de leitura. Em uma nova sessão do Codex, conecte novamente antes de usar as ferramentas do app.
- **FlowAgent** respondeu a `whoami`. Sem conta autenticada e sem ambiente selecionado, a leitura de fluxos e conexões ficou pendente.
- **Copilot Studio** respondeu à consulta de estado e informou que estava sem sessão iniciada. **Dataverse** e **Microsoft Learn** constavam registrados no Codex. O ambiente Dataverse configurado globalmente ainda precisa ser confirmado antes de qualquer uso neste projeto.

## Rascunho Canvas salvo em 19/12/2026

O Studio confirmou o salvamento no Developer. A prévia abre em **Validar acesso**. Use a chave sintética `T00123` para ver os quatro planos de demonstração. Na prévia foram verificadas a recusa de chave inválida, a entrada, a exibição dos status iniciais e a confirmação após salvar uma alteração. O MCP sincronizou quatro arquivos YAML. App Checker e acessibilidade retornaram sem erros. A prova com contas e base reais depende da integração com o RH.

A revisão Lista leve foi salva e reaberta no Studio. A prévia em formato de celular mostrou o cabeçalho simplificado, os quatro planos de teste e a abertura animada do seletor. A troca de status foi salva no plano selecionado, inclusive com outro plano de mesmo título na lista. O MCP sincronizou os quatro arquivos da revisão e os verificadores de app e acessibilidade passaram. O rascunho permanece no Developer com dados sintéticos.

## Arquivos para retomar o trabalho

- [README](README.md) e [PRD](PRD_PowerApps_Planos_de_Acao_Clima_2026.md).
- [Canvas local](canvas) e [cópia sincronizada do Studio](canvas/studio).
- [Integração Power Automate](integracao/PowerAutomate.md) e [testes locais](testes).
