---
title: Webhooks
description: Avise as suas automações quando lembretes chegarem e entradas mudarem.
---

Um webhook é um endereço seu a que o Mitra conta o que acontece: uma ferramenta de automação, o Home Assistant ou um script seu. Cada evento chega como um `POST` com JSON, assinado para você saber que veio do seu Mitra. Para receber seus lembretes num celular ou num app de notificações, use os [serviços de notificação](notifications.md).

## Adicionar um webhook

Abra **Configurações → Notificações**, escolha **Adicionar** em **Webhooks**, digite o endereço e escolha os eventos de que ele fica sabendo. No começo, todos estão ativados. Escolha **Adicionar** e copie o segredo de assinatura: o Mitra só o mostra desta vez.

O menu **⋯** de cada webhook o renomeia, envia a ele um lembrete de teste ou o remove. Abaixo do nome, a lista mostra os eventos de que ele fica sabendo e quando chegou a última requisição, ou por que a última não chegou, como `HTTP 401`.

> [!CAUTION]
> Um webhook recebe os títulos, os horários e os locais das suas entradas, e também as descrições delas.

## Eventos

| Evento | Quando |
| --- | --- |
| `reminder.due` | Chega a hora de um lembrete. |
| `entry.created` | Você cria uma entrada no Mitra. |
| `entry.updated` | Você altera uma entrada no Mitra. |
| `entry.deleted` | Você exclui uma entrada no Mitra. |
| `task.completed` | Você conclui uma tarefa no Mitra. |

Alterações que uma sincronização traz de outro app de calendário não são enviadas. Alterar uma só data de uma entrada que se repete altera a série e torna essa data uma entrada própria, então são enviados `entry.updated` e `entry.created`.

### Lembretes

Cada lembrete chega assim, escrito no idioma e no fuso horário do navegador em que você adicionou o webhook:

```json
{
	"type": "reminder.due",
	"timestamp": "2026-10-12T13:00:00.000Z",
	"data": {
		"title": "Dentist",
		"body": "15:30 · Main St 4",
		"url": "https://mitra.example.com/?date=2026-10-12&selected=123",
		"kind": "event",
		"minutesBefore": 30,
		"entry": {
			"@type": "Entry",
			"id": "123",
			"sourceId": "456",
			"heading": "Dentist",
			"description": "Bring the X-rays",
			"location": "Main St 4",
			"start": "2026-10-12T13:30:00.000Z",
			"end": "2026-10-12T14:30:00.000Z",
			"allDay": false,
			"timeZone": "Europe/Berlin",
			"reminders": [30],
			"type": "event"
		}
	}
}
```

`entry` é a entrada como a API a escreve, com a descrição, e com o início e o fim da data a que este lembrete se refere. Uma que se repete traz também `occurrence`, o início original que identifica essa data. Um lembrete de teste não tem nenhuma.

### Alterações nas entradas

Os outros eventos trazem o `title` da entrada, o `kind` dela (`event` ou `task`), uma `url` que a abre no Mitra, a menos que tenha sido excluída, e a `entry` do jeito que a API a escreve.

## Verificar a assinatura

O Mitra assina cada requisição como o [Standard Webhooks](https://www.standardwebhooks.com) descreve, com o segredo mostrado quando você adicionou o webhook. Verificá-la é opcional, mas confirma que uma requisição veio mesmo do seu Mitra:

1. Pegue os cabeçalhos `webhook-id` e `webhook-timestamp` e o corpo sem alterações, e junte-os com pontos: `id.timestamp.body`.
2. Calcule um HMAC-SHA256 disso, com os bytes do segredo como chave: o base64 depois de `whsec_`.
3. Compare o base64 dele com o cabeçalho `webhook-signature`, que traz `v1,` e a assinatura.

As bibliotecas do Standard Webhooks para a maioria das linguagens fazem esses passos por você. Uma nova tentativa mantém o `webhook-id`, então você pode descartar uma requisição que já tratou.

## Quando uma requisição não chega

Se um webhook não responde, ou responde com um erro do servidor, o Mitra tenta de novo depois de 5 segundos, 30 segundos e 2 minutos: para um lembrete, nunca mais de cinco minutos depois do início da entrada; para uma alteração, nunca mais de cinco minutos depois dela. Respostas como `401` ou `404` não são repetidas, porque não se resolvem sozinhas; a lista as mostra até você corrigir o endereço. O Mitra não segue redirecionamentos, então informe o endereço em que o seu webhook responde.

## No servidor

Os links precisam do endereço público do Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Sem ele, o Mitra usa o endereço pelo qual foi acessado por último e, enquanto ninguém o tiver aberto, envia os eventos sem links.

Um webhook pode estar na sua própria rede, como o Home Assistant em `http://192.168.1.20:8123`. Num servidor em que pessoas que você não conhece podem entrar, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limita os webhooks a endereços públicos nas portas padrão. A demo pública não tem webhooks.
