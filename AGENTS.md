# Desenvolvimento de apps no Power Apps

Estas instruções se aplicam a todos os apps deste workspace.

## Organização do workspace

- Crie uma pasta na raiz para cada app novo, com nome descritivo em kebab-case. Para um app existente, reutilize sua pasta. Mantenha documentação, arquivos de apoio e eventuais exportações dentro da pasta do respectivo app.
- Antes de começar, leia o `README.md` do app e confirme qual app e ambiente do Power Platform correspondem à tarefa. Se o app ainda não tiver documentação, crie o arquivo na pasta dele.

## Criação e edição via MCP

- Use obrigatoriamente o MCP do Power Apps para criar e editar apps. Para apps Canvas, use o MCP Canvas Authoring.
- Antes de editar, conecte-se ao app e ao ambiente corretos pelo MCP. Inspecione as telas, os controles, as fórmulas e as fontes de dados relacionados à mudança. Verifique pelo MCP o resultado depois de salvar.
- Se o MCP estiver indisponível ou não oferecer a operação necessária, informe o bloqueio e avance com o trabalho que não depende dessa operação. Mantenha o MCP como via obrigatória também nesses casos.

## Documentação viva

Mantenha um `README.md` por app, na pasta dele. Registre:

- A ideia do projeto, o problema que resolve, o contexto que motivou sua criação e o público-alvo.
- As funcionalidades disponíveis, os fluxos principais e as regras de negócio.
- As fontes de dados, integrações, dependências e instruções de configuração ou acesso relevantes. Mantenha credenciais e dados pessoais fora da documentação.
- As decisões que afetam o uso ou a manutenção, as limitações conhecidas e as funcionalidades planejadas, quando existirem.

Na mesma tarefa que implementar, alterar ou remover uma funcionalidade, atualize as seções afetadas. Faça o README descrever o comportamento atual e registre brevemente o que entrou, mudou ou saiu em um histórico no próprio arquivo.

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
