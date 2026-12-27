---
title: Editor de Markdown ao vivo, serviços de notificação e webhooks, agrupamento de calendários e TickTick
---
O Mitra 0.9 deixa as descrições mais fáceis de escrever e os lembretes mais fáceis de receber. A barra lateral agora agrupa os calendários do jeito que você pensa neles, o Mitra pergunta antes de você marcar uma tarefa que ainda está bloqueada, e as datas seguem a sua região até nos dígitos. Ele também fala japonês, coreano e vietnamita.

## Por que o Mitra
Último lançamento do ano (gregoriano)!

O Mitra começou no início deste ano com a vontade de ter um calendário que não pedisse para escolher entre ser capaz e pertencer a você. Ao longo dos meses desde então, ele se tornou o calendário que eu sempre quis ter. É calmo de abrir toda manhã, confiável o bastante para deixar de pensar nele, e hoje em dia é também o lugar onde os próprios lançamentos do Mitra são planejados.

Olhando para onde ele começou há alguns meses e onde está agora, tenho orgulho de quão longe chegou. Obrigado a todos que o usaram, relataram bugs, participaram das discussões e enviaram pull requests. Há muita coisa planejada para o próximo ano, então vamos fazer dele um bom ano.

[@a11delavar](https://github.com/a11delavar)

## Editor de Markdown ao vivo
A descrição de uma entrada agora é um único editor: títulos, listas, links, destaques e tabelas aparecem formatados enquanto você escreve, e só a linha em que você está mostra o seu Markdown. Marque um item da lista de verificação ali mesmo, e deixe o texto em negrito ou itálico com Ctrl+B e Ctrl+I (⌘B e ⌘I no Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="A descrição de uma tarefa com um título, uma lista de verificação, um destaque e uma tabela, com uma linha mostrando o seu Markdown">
</picture>

## Serviços de notificação e webhooks
Os lembretes chegam ao seu celular pelo ntfy, ou pelo Telegram, Gotify, e-mail e os muitos outros serviços com que o Apprise conversa, sem o Mitra instalado nele. Um webhook avisa as suas próprias automações, como o Home Assistant, quando um lembrete vence e quando você cria, altera ou exclui uma entrada ou conclui uma tarefa, e cada requisição vai assinada para que dê para saber que ela veio do seu Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="As configurações abertas em Notificações: os lembretes padrão, depois um tópico do ntfy e um chat da família pelo Apprise em Dispositivos e serviços, e então dois webhooks, um para o Home Assistant e outro que só fica sabendo das tarefas concluídas">
</picture>

Documentação: [Serviços de notificação](../../docs/notifications.md)

## Agrupamento próprio de calendários
Agrupe os calendários da barra lateral do seu jeito, ao lado do agrupamento por integração, e oculte ou mostre um grupo inteiro de uma vez. Arraste calendários de qualquer integração para um grupo, e eles mantêm a ordem seja qual for o agrupamento.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="A barra lateral com Personal e Hobbies no topo, depois um grupo Career e um grupo Family que reúne Partner e School, de uma conta compartilhada, com Upkeep, e Novo grupo e o botão de agrupamento no fim da lista, com o menu aberto em Personalizado">
</picture>

## Aviso em tarefas bloqueadas
Marque uma tarefa que ainda aguarda outra e o Mitra pergunta antes. A outra também está pronta e você só esqueceu de marcá-la? **Marcar todas como concluídas** fecha as duas juntas. Está fazendo fora de ordem de propósito? **Só esta** conclui apenas esta tarefa. O Mitra nunca atrapalha, só garante que não foi um descuido.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="A pergunta Ainda bloqueada sobre uma tarefa que aguarda outra, com Marcar todas como concluídas e Só esta">
</picture>

## Região avançada
O Mitra escreve as datas como o seu idioma e a sua região fazem, e agora você pode mudar cada parte separadamente. Abra **Avançado** abaixo do idioma para escolher a região, o calendário, um relógio de 12 ou 24 horas, o dia em que a sua semana começa e os dígitos. Cada opção mostra um exemplo, então você vê o resultado antes de escolher.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="As configurações abertas em Geral: a visão avançada do idioma, com uma linha para a região, o calendário, o relógio, o primeiro dia da semana e os dígitos, e abaixo a data, o fim de semana, os números e os nomes de fusos horários que resultam deles">
</picture>

## TickTick
Conecte a sua conta do TickTick, e a sua Caixa de entrada e as suas listas ficam na mesma linha do tempo que os seus eventos, sincronizadas nos dois sentidos.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="A caixa de diálogo Adicionar integração, com o ponteiro sobre o TickTick entre os outros provedores">
</picture>

Documentação: [TickTick](../../docs/integrations/ticktick.md)

## Mais idiomas
O Mitra agora fala japonês, coreano e vietnamita, cada um totalmente traduzido, incluindo a documentação e o site. O japonês e o coreano aparecem em fontes feitas para eles.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="A semana em japonês, com um evento recorrente aberto no editor">
</picture>

## Colaboradores
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
