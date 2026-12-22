# Integração em desenvolvimento

O Canvas chama dois fluxos com gatilho **Power Apps (V2)**. O Excel é acessado pela conexão operacional aprovada. Cada fluxo responde ao Canvas com a saída de texto `respostaJson`. Os exemplos executáveis como dados estão em [contratos.json](contratos.json). A escrita recebe uma entrada de texto `alteracoesJson`, contendo diretamente o array de alterações. O formato do PRD é lógico e o array é transportado nessa entrada sem envelope adicional.

## Fluxo confirmado para o Canvas

A conta Microsoft já autenticada identifica o invocador. A tela inicial pede somente a chave de rede. Na primeira consulta, o fluxo deve comparar a chave informada com a chave do vínculo ativo resolvido para essa conta e recusar qualquer divergência. A própria associação fornece a matrícula. O app deve encaminhar ao fluxo somente a chave como confirmação de vínculo, sem tratar valores fornecidos pela interface como identidade.

A lista desta versão retorna somente planos com a matrícula do invocador no campo de responsável principal (J). A projeção para o Canvas usa ID interno, título e status. A gravação em lote deve aplicar o mesmo escopo de responsável principal e confirmar cada status salvo. A especificação anterior abaixo descreve também autorizações adicionais em AD e campos ampliados. Esses pontos precisam ser alinhados nos fluxos e scripts antes de conectar a base real ao novo Canvas.


## Parâmetros operacionais

| Parâmetro | Valor em desenvolvimento |
| --- | --- |
| Site, biblioteca e arquivo operacional | Cópia de teste do XLSX no SharePoint, a informar |
| Aba de planos | `Planos de Ação 2026` |
| Aba de opções | Confirmar o nome exato da aba citada como Lista Opções Ações no PRD. Validar `I2:I6` |
| Limite de linhas | `1000` como ponto de partida para 399 ações da referência. Medir e ajustar em teste |
| Limite do lote | `25` inicialmente. Medir tamanho, duração e capacidade da fila |
| Fonte e chave da associação de identidade | Confirmar fonte, campo de UPN ou identificador estável, matrícula como texto e regra de vínculo ativo |
| Conexões | Perfil do próprio invocador e conexão operacional separada para fontes restritas |

## Passos comuns aos dois fluxos

1. Em cada execução, chame **Office 365 Users → Get my profile (V2)**. Configure a conexão como fornecida pelo usuário de execução e confirme, com duas contas diferentes, que o perfil muda com o invocador. Nunca use um UPN, e-mail ou matrícula recebidos do Canvas como prova de identidade.
2. Use o identificador confirmado para procurar a associação na fonte aprovada pelo RH. Se a fonte usar UPN, aplique a regra corporativa de normalização nos dois lados (por exemplo, trim e minúsculas). Preserve a matrícula como texto, inclusive zeros. Exija exatamente uma correspondência ativa. Se o perfil ou o vínculo falhar, responda `IDENTIDADE_NAO_RESOLVIDA` sem consultar o arquivo de planos.
3. Restrinja a execução aos usuários autorizados. A conexão de Excel e a da fonte de identidade usam permissões operacionais conforme aprovação do RH/TI. Proteja as entradas e saídas sensíveis no histórico e mantenha acesso restrito ao histórico. Registre identificador da execução, data, código e quantidades, com IDs somente quando permitido.
4. No Designer, configure **Respond to a PowerApp or flow** com `respostaJson` do tipo texto. Nos caminhos de erro, use **Configure run after** para emitir o código correspondente. Garanta uma única resposta por execução.

## ConsultarPlanosGestor

1. Gatilho sem entradas. Execute os passos comuns.
2. Na ação **Run script** ou **Run script from SharePoint library**, aponte para a cópia de teste e instale o código de [ConsultarPlanosGestor.ts](../office-scripts/ConsultarPlanosGestor.ts) no Excel para a Web ou na biblioteca de scripts aprovada. Passe somente a matrícula resolvida, `abaNome` e `limiteLinhas`.
3. Encaminhe o texto **result** do script como `respostaJson`. Se a execução falhar ou expirar, devolva `FONTE_INDISPONIVEL`. O array vazio é um resultado de consulta válida. As datas são ISO sem horário. Os scripts supõem o sistema de datas Excel 1900 para valores numéricos modernos.

## AtualizarStatusPlanos

1. Gatilho de texto `alteracoesJson`. Use execução serial com concorrência 1 quando o gatilho oferecer suporte, ou homologue um mecanismo equivalente antes de habilitar qualquer escrita. Todo lote passa pela mesma rota. Combine uma janela de manutenção com o RH para evitar edição manual concorrente.
2. Execute os passos comuns. Passe ao [AtualizarStatusPlanos.ts](../office-scripts/AtualizarStatusPlanos.ts) a matrícula resolvida, o texto do lote e os valores operacionais `abaNome`, `abaOpcoes`, `limiteLinhas` e `limiteLote`. O script confirma autorização, status canônicos, unicidade e estado esperado antes de escrever. ID inexistente, ambíguo ou alheio recebe a resposta pública genérica `SEM_PERMISSAO`.
3. Configure a ação de escrita sem retentativa automática. Use `GRAVACAO_NAO_CONFIRMADA` se a ação foi iniciada e o retorno se perder ou expirar. Encaminhe **result** quando disponível. Em conflito, reconsulte pela identidade autenticada. Em resultado indeterminado, reconsulte e confira o estado antes de enviar outro lote.
4. Em teste, compare a cópia antes e depois, incluindo datas, validações, fórmulas e demais abas. Teste concorrência com IDs diferentes e com o mesmo ID, acesso direto negado à planilha, revogação entre leitura e escrita, recuperação após falha e próximo refresh do Power BI, conforme T01–T30 do PRD.

## Preparação administrativa de IDs

1. Trabalhe primeiro em cópia independente com backup. Confirme a linha 2 e que AC/AD estão livres. Acrescente `ID_Acao` e `Matriculas_Autorizadas` sem mover colunas existentes. Formate AC/AD como texto e mantenha a representação definida para J.
2. Inicialmente, filtre registros com nome em H e AC vazia. Atribua IDs fixos `PA-000001` em diante com um contador administrativo mantido pelo RH acima do último número já reservado, inclusive para IDs desativados. Cole valores. Para um novo registro, reserve o próximo número e grave o ID uma única vez. Preserve os IDs existentes ao ordenar ou inserir.
3. Em uma área de diagnóstico da cópia ou em um arquivo auxiliar, compare cada registro com nome ao conjunto inteiro de IDs. Use `CONT.SE` na faixa efetiva de AC para exigir contagem 1, incluindo a verificação de espaços e de células vazias. Compare IDs textuais e preserve zeros das matrículas. Corrija os casos da cópia antes da homologação.
4. Preencha AD com vínculos expressamente autorizados pelo RH. Separe matrículas por ponto e vírgula. A atribuição de embaixadores depende de autorização explícita, inclusive quando J estiver em branco. Homologue cabeçalhos finais, valores de status, fontes de identidade e consultas do BI antes de promover o esquema.

## Power Fx para trocar a fonte

Depois de vincular os fluxos ao Canvas no ambiente de desenvolvimento, altere a fórmula nomeada `AcoesAutorizadas` para referenciar `colAcoes`, com os campos do contrato. A galeria continua usando `AcoesAutorizadas`. Mova o carregamento para uma ação de consulta e remova a troca de perfis, a base simulada e todos os controles de demonstração do app integrado. A exibição do usuário continua usando `User()`. Em caso de falha de consulta, limpe a projeção e mostre o código tratado. Exemplo em sintaxe de fonte Power Fx:

```powerfx
IfError(
    With({retorno: ParseJSON(ConsultarPlanosGestor.Run().respostaJson)},
        If(Boolean(retorno.ok),
            ClearCollect(colAcoes,
                ForAll(Table(retorno.acoes) As r,
                    {
                        idAcao: Text(r.Value.idAcao), nomeAcao: Text(r.Value.nomeAcao),
                        detalheAcao: Text(r.Value.detalheAcao), macroArea: Text(r.Value.macroArea),
                        categoria: Text(r.Value.categoria), publico: Text(r.Value.publico),
                        dataInicio: Text(r.Value.dataInicio), dataFim: Text(r.Value.dataFim),
                        status: Text(r.Value.status)
                    }
                )
            );
            true,
            Clear(colAcoes);
            Notify("Falha na consulta. Confira o acesso com o RH ou tente novamente.", NotificationType.Error)
        )
    ),
    Clear(colAcoes);
    Notify("Não foi possível consultar agora.", NotificationType.Error)
)
```

Para salvar, mantenha o botão bloqueado durante a chamada e envie `AtualizarStatusPlanos.Run(JSON(colPendentes, JSONFormat.Compact))`. Hidrate a resposta usando `ParseJSON(retorno.respostaJson)`. Se `ok` for verdadeiro, apresente `atualizadas` e `semAlteracao`, limpe as pendências e reconsulte. Se houver conflito, gravação indeterminada ou perda de resposta de escrita, reconsulte antes de liberar novo envio. Preserve apenas mudanças ainda autorizadas com o mesmo status anterior. Trate a falha de leitura subsequente separadamente da confirmação de escrita.

Referências oficiais para configuração [Compartilhamento e conexões de execução](https://learn.microsoft.com/power-automate/create-team-flows), [Office 365 Users](https://learn.microsoft.com/connectors/office365users/), [Office Scripts com Power Automate](https://learn.microsoft.com/office/dev/scripts/develop/power-automate-integration) e [Limites do Power Automate](https://learn.microsoft.com/en-us/power-automate/limits-and-config).
