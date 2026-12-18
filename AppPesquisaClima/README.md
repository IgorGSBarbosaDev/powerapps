# Planos de ação da Pesquisa de Clima 2026

O RH consolida em Excel no SharePoint os planos de ação BC e WC acompanhados pelo Power BI. A aplicação permite que gestores e embaixadores consultem seus planos e atualizem os status em lote, reduzindo a distribuição e a consolidação manual de planilhas. Consulte o [PRD](PRD_PowerApps_Planos_de_Acao_Clima_2026.md) para as regras e a matriz de homologação.

## Demonstração navegável

O [comparador de visuais](prototipo/comparar-visuais.html) reúne três propostas interativas em um único HTML. Alterne entre lista compacta, quadro por status e lista com painel de detalhes. Os três visuais compartilham perfis, filtros e mudanças simuladas enquanto a página estiver aberta. Use **Simular celular** para comparar o layout estreito.

Abra [prototipo/index.html](prototipo/index.html) no Chrome ou Edge. A demonstração funciona localmente com dados sintéticos e salva os status no armazenamento do navegador. Para iniciar com uma base limpa, use um perfil de navegador separado ou limpe somente a chave local `pesquisa-clima-2026-demo-v1`.

| Perfil | Resultado esperado na base inicial |
| --- | --- |
| Ana, gestora | Quatro ações, duas com o mesmo nome e IDs distintos |
| Bruno, gestor | Duas ações próprias ou concedidas explicitamente |
| Carla, embaixadora | Duas ações concedidas, uma compartilhada com Ana e outra sem responsável principal |
| Diego, gestor | Sem ações atribuídas |
| Perfil sem vínculo | Consulta recusada e orientação ao RH |

A tela mostra nome, descrição, área, categoria, público BC/WC, início, término e status registrado. Busque pelo nome, filtre por status e expanda os detalhes. Os cinco status aparecem na seleção. O botão de salvar habilita somente quando há pendências. Na troca de perfil ou atualização da consulta, confirme o descarte das alterações em andamento. A demonstração valida o lote, confirma a leitura depois de gravar e só então apresenta o resultado.

Os perfis e dados sintéticos carregam localmente para tornar a demonstração autocontida. A seleção de perfil e a autorização simulada servem à validação funcional. A integração corporativa exige identidade resolvida no fluxo, controle de leitura e escrita no backend e revalidação da autorização a cada chamada.

## Canvas App

O [código da tela](canvas/scrPlanos.pa.yaml) e as [fórmulas do app](canvas/App.pa.yaml) contêm a galeria, os dados de demonstração e o layout para telas estreitas e largas. A apresentação da conta usa `User()`. Os perfis simulados possuem e-mail, chave e matrícula para demonstrar a associação posterior. O Canvas mantém os status em memória durante a sessão. A versão web usa armazenamento no navegador.

O rascunho está no ambiente Developer com o ID `a8650438-a0c4-4cb1-a575-ca3e8277668c`. Abra-o por **Aplicativos → Editar** no Power Apps. O MCP Canvas Authoring aplicou e sincronizou o layout revisado da tela “Meus planos de ação”. A compilação, o App Checker e o verificador de acessibilidade passaram. A confirmação visual na prévia e o salvamento da revisão são feitos no Studio.

## Integração prevista

Power Apps → Power Automate → Office Scripts → Excel no SharePoint → Power BI existente.

- [ConsultarPlanosGestor.ts](office-scripts/ConsultarPlanosGestor.ts) retorna os campos exibidos das ações autorizadas, comparando a matrícula principal ou os tokens completos das autorizações adicionais.
- [AtualizarStatusPlanos.ts](office-scripts/AtualizarStatusPlanos.ts) valida o lote antes de escrever, relocaliza o ID, confere o status anterior e atualiza apenas as células da coluna U. Confirma os valores por releitura e sinaliza quando o estado da escrita for indeterminado.
- [Fluxos e configuração](integracao/PowerAutomate.md) traz os parâmetros, a conexão do invocador, a integração Power Fx, a preparação de IDs e os passos para homologação. [Contratos de dados](integracao/contratos.json) traz exemplos de entrada, saída e códigos.

O arquivo anonimizado citado no PRD não estava disponível na pasta do projeto. Os exemplos seguem o esquema documentado. A validação da base real depende de uma cópia de teste, do local da base de identidade e de suas colunas, dos vínculos de gestores e embaixadores, das conexões aprovadas e da confirmação de AC/AD e da aba de status. Os fluxos aguardam essas conexões e a prova de identidade e concorrência no tenant. A homologação final inclui o próximo refresh do BI.

## Verificação desta etapa

Execute a partir da raiz do workspace, com Node.js 24 ou posterior:

```powershell
node --test AppPesquisaClima/testes/regras.test.cjs
node AppPesquisaClima/testes/navegador.cjs
```

Os nove testes locais passaram. Eles cobrem autorização, IDs com nomes repetidos, alterações em lote, valores e campos inválidos, conflitos, repetição, alterações exclusivas em U e falhas de confirmação. Os testes de Office Scripts usam um Excel simulado em memória. O teste em Chrome headless passou para busca, filtro, troca de perfis, descarte, salvamento em lote, recarga e ausência de rolagem horizontal em 360, 390 e 1280 px. Para outro executável Chromium, configure `CHROME_PATH`. A sintaxe do YAML e a presença das fórmulas de inicialização e salvamento foram verificadas localmente.

A integração ainda precisa dos testes do PRD em cópia do Excel e no ambiente de desenvolvimento. Acessibilidade no Canvas, permissões, autenticação com contas reais, concorrência da integração, latência e refresh do BI dependem dessa homologação.

## Histórico

- 18/12/2026 — Retomada da implementação. Protótipo web funcional, tela Canvas em YAML, Office Scripts, especificação de fluxos e testes locais do protótipo e dos scripts. Sessão Developer iniciada pelo MCP Canvas Authoring.
- 18/12/2026 — Tela Canvas aplicada à sessão Developer. Fórmulas nomeadas passaram a fornecer as opções de status, os perfis e a projeção autorizada. O salvamento em lote atualiza o estado simulado em uma operação, e a galeria recebeu uma parada de tabulação.
- 18/12/2026 — Layout Canvas revisado após análise da `print1.png`. Cabeçalho na paleta Usiminas, filtros empilhados em telas estreitas, cartões com status, estados vazios e rodapé fixo. O seletor mostra o nome e o papel dos perfis, e dados e cores de demonstração são disponibilizados por fórmulas nomeadas.
