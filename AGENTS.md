# Desenvolvimento de projetos Power Platform

Este repositório reúne projetos independentes de Power Platform, incluindo apps Canvas e model-driven, soluções, fluxos Power Automate, agentes Copilot Studio e integrações com Dataverse, SharePoint, Excel ou Power BI.

## Organização do workspace

- Crie uma pasta na raiz por projeto, com nome descritivo em kebab-case. Reutilize a pasta dos projetos existentes. Mantenha código, documentação, testes e exportações dentro dela.
- Antes de trabalhar, leia o `README.md` e o `ACESSOS.md` do projeto. Use-os para identificar o ambiente, o recurso e os MCPs relacionados à tarefa. Se faltarem, crie-os na pasta do projeto com as informações verificadas.
- Use o `README.md` para registrar objetivo, público, funcionalidades, regras, integrações, configuração, limitações e histórico. Atualize as seções afetadas junto com a mudança.
- Use o `ACESSOS.md` como ponto de entrada para desenvolvimento. Registre os links estáveis para abrir, editar ou executar cada recurso, os ambientes e IDs relevantes, os MCPs e como conectá-los, as permissões necessárias e o que falta confirmar. Inclua os links para código, testes e documentação local. Mantenha credenciais, dados pessoais e links temporários de sessão fora do repositório.

## Desenvolvimento via MCP

| Recurso | MCP a usar |
| --- | --- |
| Power Apps Canvas | Canvas Authoring para criar e editar com coautoria, inspecionar controles e fórmulas, validar e sincronizar. |
| Power Apps model-driven e soluções | MCP do Power Apps com suporte à operação. Use o MCP Dataverse nas operações de dados ou metadados que ele oferecer. |
| Power Automate | FlowAgent para localizar fluxos, inspecionar conexões, validar mudanças e verificar execuções quando fizer parte da tarefa. |
| Copilot Studio | MCP do Copilot Studio para verificar sessão e ambiente e usar as ferramentas de autoria disponibilizadas após a conexão. |
| Dados e integrações | MCP do serviço envolvido quando oferecer a operação necessária. Use Microsoft Learn para consultar documentação técnica. |

- Use o MCP indicado para criar ou editar ativos no Power Platform. Confirme a conta, o ambiente e o ID do recurso antes de gravar. Inspecione o estado atual pelo MCP e verifique o resultado depois de salvar.
- Para Canvas, abra o app no Studio com coautoria ativa, mantenha a aba aberta e conecte o Canvas Authoring ao app e ambiente corretos. Ao iniciar um app novo, prepare o app-base salvo no Studio para a sessão de autoria.
- Valide acesso com uma leitura do recurso no ambiente certo. Registro do servidor, inicialização e listagem de ferramentas são verificações de disponibilidade. Se a conexão ou operação estiver indisponível, registre o bloqueio e avance com documentação, protótipos e testes locais que possam ser feitos separadamente. Mantenha o MCP como via para a alteração no ambiente.

## Boas práticas de desenvolvimento

- Siga os padrões do app para nomes de telas, controles, variáveis e componentes. Prefira nomes que identifiquem a função de cada elemento.
- Reutilize componentes para padrões recorrentes de interface. Mantenha as fórmulas Power Fx legíveis e reduza a duplicação de regras de negócio.
- Verifique a delegação das consultas e valide filtros, buscas e ordenações com volume representativo. Carregue apenas os dados necessários.
- Trate estados de carregamento, ausência de dados e falhas. Valide os campos e, quando uma ação salvar dados, confie na confirmação da operação antes de exibir sucesso.
- Respeite as permissões da fonte de dados e limite o acesso ao necessário para cada perfil.
- Antes de concluir, teste os fluxos alterados, incluindo entradas inválidas e perfis relevantes. Use o App Checker e a verificação de acessibilidade quando disponíveis. Registre na entrega qualquer verificação que tenha ficado pendente.

## Identidade visual Usiminas

Use sempre a paleta Usiminas. Centralize as cores no tema ou nos componentes compartilhados do app.

| Cor | Hex | Uso sugerido |
| --- | --- | --- |
| Verde claro | `#84bd00` | Destaques e detalhes visuais |
| Verde escuro | `#257226` | Ações principais e elementos de navegação |
| Cinza | `#63666a` | Textos secundários, ícones e outros elementos neutros |

- Priorize interfaces modernas e limpas, com hierarquia visual clara, espaçamento consistente, rótulos objetivos e navegação previsível.
- Use contêineres responsivos quando o app precisar atender a diferentes tamanhos de tela. Verifique o layout nos tamanhos esperados.
- Valide o contraste entre texto e fundo. Use rótulos acessíveis, ordem de foco coerente e texto ou ícones acompanhados de rótulos para comunicar estados que também tenham indicação por cor.
