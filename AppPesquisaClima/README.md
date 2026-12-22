# Planos de ação da Pesquisa de Clima 2026

O RH consolida em Excel no SharePoint os planos de ação BC e WC acompanhados pelo Power BI. A aplicação permite que gestores e embaixadores consultem seus planos e atualizem os status em lote, reduzindo a distribuição e a consolidação manual de planilhas. Consulte o [PRD](PRD_PowerApps_Planos_de_Acao_Clima_2026.md) para as regras e a matriz de homologação.

Consulte [Acessos do projeto](ACESSOS.md) para abrir o app e localizar o ambiente e as integrações.

## Demonstração navegável

Abra o [protótipo de planos de ação](prototipo/prototipo_planos_acao_clima.html) no Chrome ou Edge. O HTML reúne uma tela de acesso por chave e uma lista de cartões expansíveis, com resumo por status, filtros, edição de status e rodapé fixo. As alterações usam dados sintéticos em memória. As chaves `T00123` e `T00456` simulam o acesso com e sem planos atribuídos, respectivamente.

O [estudo de interface](prototipo/estudo-interface.html) reúne as propostas visuais para comparação.

## Canvas App

O [acesso](canvas/studio/scrEntrada.pa.yaml), a [tela de planos](canvas/studio/scrMeusPlanos.pa.yaml) e as [fórmulas do app](canvas/studio/App.pa.yaml) seguem a identidade visual Usiminas. As telas usam toda a largura até 720 unidades de layout ou em áreas de até 1.024 unidades de largura cuja altura seja pelo menos 1,5 vez a largura. Nas demais proporções, o formulário de acesso fica centralizado e a lista aproveita até 880 unidades de largura. O rascunho usa **Responsivo** em **Configurações → Tela → Layout do aplicativo** no Studio, para que o app receba as dimensões da janela. A navegação usa Fade. A abertura do cartão e o giro da seta compartilham o temporizador de 230 ms e a mesma curva de desaceleração.

O cabeçalho identifica a conta com `User()`. A chave `T00123` mostra quatro planos de demonstração, incluindo dois com o mesmo nome e IDs distintos. A chave `T00456` mostra o estado sem planos. O acesso também pode ser testado com uma chave inválida. A associação entre chave e matrícula é simulada.

Os cartões mostram título, área, prazo e status exibido. Os quatro indicadores do resumo filtram a lista e acompanham as alterações pendentes. A lista completa também inclui os demais status. No cartão aberto, os cinco status podem ser selecionados e a opção **Desfazer alteração** restaura o valor salvo. O rodapé exibe a contagem e permite salvar em lote ou descartar. Descartar e sair com pendências pedem confirmação. A gravação simulada verifica os valores após a atualização em memória. Ao entrar novamente, a base de demonstração é reiniciada. A justificativa obrigatória é uma interação do HTML. O Canvas segue a regra de atualização exclusiva de status do PRD.

O app `a8650438-a0c4-4cb1-a575-ca3e8277668c` está no ambiente Developer `80976595-f35d-e3ad-bc68-8ee2007443e9`. O MCP Canvas Authoring aplicou e sincronizou as correções. O Power Apps Studio confirmou o salvamento do rascunho com a regra de layout que usa as dimensões de cada tela. A versão permanece sem publicação.

## Integração prevista

Power Apps → Power Automate → Office Scripts → Excel no SharePoint → Power BI existente.

- [ConsultarPlanosGestor.ts](office-scripts/ConsultarPlanosGestor.ts) retorna os campos exibidos das ações autorizadas, comparando a matrícula principal ou os tokens completos das autorizações adicionais.
- [AtualizarStatusPlanos.ts](office-scripts/AtualizarStatusPlanos.ts) valida o lote antes de escrever, relocaliza o ID, confere o status anterior e atualiza apenas as células da coluna U. Confirma os valores por releitura e sinaliza quando o estado da escrita for indeterminado.
- [Fluxos e configuração](integracao/PowerAutomate.md) traz os parâmetros, a conexão do invocador, a integração Power Fx, a preparação de IDs e os passos para homologação. [Contratos de dados](integracao/contratos.json) traz exemplos de entrada, saída e códigos.

O arquivo anonimizado citado no PRD não estava disponível na pasta do projeto. Os exemplos seguem o esquema documentado. A validação da base real depende de uma cópia de teste, do local da base de identidade e de suas colunas, dos vínculos de gestores e embaixadores, das conexões aprovadas e da confirmação de AC/AD e da aba de status. Os fluxos aguardam essas conexões e a prova de identidade e concorrência no tenant. A homologação final inclui o próximo refresh do BI.

## Verificação desta etapa

O Canvas passou na compilação pelo MCP, no App Checker e na verificação de acessibilidade. O novo HTML passou em Chrome headless para acesso inválido, perfil sem planos, filtro, justificativa, gravação e descarte, com verificação de rolagem horizontal em 360, 390 e 1280 px. Os roteiros existentes em `testes/` referenciam arquivos do protótipo anterior. Os nove testes de regras passaram em uma cópia temporária da revisão anterior que incluía a base de dados desses testes.

A prévia do Canvas em formato de celular foi conferida na tela de acesso e na lista com o cartão fechado e aberto. O perfil com planos exibiu os quatro registros e os cinco status ficaram disponíveis no cartão aberto. Após salvar o modo responsivo, uma nova abertura no simulador confirmou que o acesso ocupava a largura útil no iPhone SE e ficava centralizado no iPad de 10,2 polegadas. No iPad, o formulário ainda ficou estreito em relação à área disponível. A integração ainda precisa dos testes do PRD em cópia do Excel e no ambiente de desenvolvimento, incluindo permissões, autenticação com contas reais, concorrência, latência e refresh do BI.

## Histórico

- 18/12/2026 — Retomada da implementação. Protótipo web funcional, tela Canvas em YAML, Office Scripts, especificação de fluxos e testes locais do protótipo e dos scripts. Sessão Developer iniciada pelo MCP Canvas Authoring.
- 18/12/2026 — Tela Canvas aplicada à sessão Developer. Fórmulas nomeadas passaram a fornecer as opções de status, os perfis e a projeção autorizada. O salvamento em lote atualiza o estado simulado em uma operação, e a galeria recebeu uma parada de tabulação.
- 18/12/2026 — Layout Canvas revisado após análise da `print1.png`. Cabeçalho na paleta Usiminas, filtros empilhados em telas estreitas, cartões com status, estados vazios e rodapé fixo. O seletor mostra o nome e o papel dos perfis, e dados e cores de demonstração são disponibilizados por fórmulas nomeadas.
- 21/12/2026 — Acesso e tela de planos alinhados ao novo protótipo. Resumo filtrável por status, cartões com área, prazo e mudanças pendentes, ações de desfazer e descartar e confirmação antes de sair com pendências. Mantidos o Fade e a expansão de 230 ms, sincronizada com a seta do cartão.
- 21/12/2026 — Corrigida a sobreposição que cobria a tela de acesso e ajustada a lista para mostrar o status atual nos cartões fechados. As opções de edição aparecem apenas no cartão aberto.
- 21/12/2026 — A regra de layout passou a considerar a proporção em retrato, evitando que celulares altos sejam exibidos com o formulário reduzido ao centro. A lista passou a aproveitar mais largura em telas amplas.
- 21/12/2026 — O rascunho foi salvo com o layout do aplicativo em **Responsivo** nas configurações de tela do Studio.
