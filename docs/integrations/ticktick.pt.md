---
title: TickTick
description: Traga suas listas do TickTick para o Mitra como calendários de tarefas sincronizados nos dois sentidos.
---

O Mitra se conecta ao TickTick para tarefas. A sua caixa de entrada e cada uma das suas listas do TickTick viram, no Mitra, um calendário que guarda as tarefas dela. O título, a descrição, a data, os lembretes e o estado de uma tarefa são sincronizados nos dois sentidos.

Você se conecta pelo app com um token de API. Não há nada para configurar no servidor.

## Conectar uma conta

1. No app web do TickTick, abra **Configurações** → **Conta** → **Chaves de API**, crie uma chave e copie-a.
2. No Mitra, escolha **Adicionar integração** no fim da barra lateral, depois **TickTick**, e cole a chave em **Token de API do TickTick**.
3. Pressione **Conectar**. O Mitra lista primeiro a sua caixa de entrada, depois as suas listas, cada uma com a sua cor do TickTick. Uma lista dentro de uma pasta leva o nome das duas, como "Trabalho · Lançamento".
4. Escolha as listas que você quer e pressione **Salvar**.

Você pode conectar mais de uma conta do TickTick. Listas de notas e listas fechadas não são listadas, e uma lista compartilhada com você para ler ou comentar é somente leitura.

## O que é sincronizado

O título, a descrição, a data, os lembretes e o estado são sincronizados nos dois sentidos:

| No TickTick | No Mitra |
| --- | --- |
| Data | O agendamento da tarefa: um dia ou um horário |
| Itens da checklist | Caixas de seleção na descrição |
| Subtarefa | Uma [subtarefa](../subtasks.md) |
| Não farei | **Cancelado** |

Uma tarefa sem data espera na lista **Sem agendamento** da [aba Planeamento](../planning.md#the-planning-tab). As tarefas que você concluiu nas últimas doze semanas chegam quando você conecta, e depois cada conclusão.

Uma tarefa do TickTick tem uma única data, então no Mitra ela é um momento, ou um único dia: não tem fim, [estimativa](../planning.md#set-an-estimate) nem [data de vencimento](../planning.md#set-a-due-date). Um horário continua [o mesmo em todo lugar](../time-zones.md#same-time-everywhere), se for flutuante no TickTick, ou mantém o seu fuso horário.

O TickTick Premium pode dar a uma tarefa uma duração, de um início a um fim. O Mitra mostra uma tarefa assim no seu início. Movê-la no Mitra move a duração inteira e mantém o seu comprimento, e mudar qualquer outra coisa deixa a duração como está. Para mudar o comprimento em si, edite a tarefa no TickTick.

Os itens de uma tarefa com checklist aparecem como caixas de seleção abaixo da descrição, então marcar um no Mitra o marca no TickTick. Em qualquer outra tarefa, as caixas de seleção continuam fazendo parte do texto.

O Mitra não mostra a prioridade, as tags, os comentários nem os anexos de uma tarefa, e os deixa como estão no TickTick. Mover uma tarefa para outro calendário do TickTick a move para aquela lista, mantendo todos eles.

Para abrir uma tarefa no TickTick, escolha **Abrir no TickTick** no menu **⋯** do editor. Excluir uma tarefa no Mitra a move para a lixeira do TickTick.

O TickTick não diz aos aplicativos o que mudou, então o Mitra lê cada lista de novo cerca de uma vez por minuto (veja [como funciona a sincronização](README.md#how-syncing-works)).

## Tarefas que se repetem

Uma tarefa que se repete no TickTick aparece na sua próxima data, como o TickTick a guarda, sem a sua regra. Concluí-la no Mitra a conclui no TickTick, que a passa para a data seguinte e guarda à parte a que foi concluída, como sempre faz. Movê-la para outro dia muda só a sua próxima data, e a regra continua como está. Para mudar a regra em si, edite a tarefa no TickTick.

## O que fica no Mitra

O TickTick não tem dependências, então as [dependências](../dependencies.md) entre tarefas do TickTick ficam só no Mitra. Elas se perdem se você desconectar a conta. A tarefa principal de uma subtarefa fica nos dois, desde que seja uma tarefa da mesma conta do TickTick.

## O que o TickTick não consegue guardar

- Ele guarda só tarefas, então nada de eventos nem de [disponibilidade](../availability.md).
- Uma tarefa está aberta, concluída ou marcada como não farei, então não há estado **Em andamento**.
- Você não pode fazer uma tarefa se repetir pelo Mitra.
- No Mitra, uma tarefa não tem fim, estimativa, data de vencimento, local, participantes, anexos, progresso, ocupado ou livre, nem visibilidade.

O Mitra oculta esses campos nas tarefas do TickTick, para que nada do que você digitar ali desapareça na sincronização seguinte. Para mover para o TickTick entradas que os usam, veja [Mover ou copiar todas as entradas para outro calendário](../calendars.md#move-or-copy-every-entry-to-another-calendar), que mostra antes o que não iria junto.

## Solução de problemas

- Se o Mitra disser que o TickTick recusou o token de API, crie uma nova chave em **Configurações** → **Conta** → **Chaves de API**, depois abra **⋯ → Editar** da conta no Mitra e cole-a.
- Se falta uma lista, talvez ela esteja fechada ou seja uma lista de notas. Depois de abri-la de novo no TickTick, abra **⋯ → Editar** da conta no Mitra e pressione **Atualizar**.
- Uma conta gratuita do TickTick guarda nove listas. O TickTick recusa a décima sem dizer por quê, então exclua ou feche uma lista no TickTick antes de criar uma nova.
