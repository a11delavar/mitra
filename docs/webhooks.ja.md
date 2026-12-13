---
title: Webhook
description: リマインダーの時刻が来たときや項目が変わったときに、自動化へ知らせます。
---

Webhook は、Mitra が起きたことを知らせる先の、自分のアドレスです。自動化ツール、Home Assistant、自作のスクリプトなどが使えます。各イベントは JSON の `POST` として届きます。署名付きなので、自分の Mitra から来たことを確かめられます。リマインダーを電話や通知アプリで受け取るには、代わりに[通知サービス](notifications.md)を使ってください。

## Webhook を追加する

**設定 → 通知** を開き、**Webhook** の **追加** を選びます。アドレスを入力し、受け取るイベントを選びます。最初はすべてオンになっています。**追加** を選んだら、署名シークレットをコピーします。Mitra がこれを表示するのはこの一度だけです。

各 Webhook の **⋯** メニューから、名前の変更、テストのリマインダーの送信、削除ができます。名前の下には、受け取るイベントと、最後にリクエストが届いた日時か、最後のものが届かなかった理由 (`HTTP 401` など) が表示されます。

> [!CAUTION]
> Webhook には、項目のタイトル、日時、場所に加えて、説明も送られます。

## イベント

| イベント | タイミング |
| --- | --- |
| `reminder.due` | リマインダーの時刻が来たとき。 |
| `entry.created` | Mitra で項目を作成したとき。 |
| `entry.updated` | Mitra で項目を変更したとき。 |
| `entry.deleted` | Mitra で項目を削除したとき。 |
| `task.completed` | Mitra でタスクを完了したとき。 |

ほかのカレンダーアプリから同期で入ってきた変更は送られません。繰り返す項目の 1 つの日付を変更すると、シリーズが変わり、その日付が独立した項目になります。そのため、`entry.updated` と `entry.created` が送られます。

### リマインダー

各リマインダーは次の形で届きます。文面は、Webhook を追加したときのブラウザーの言語とタイムゾーンで書かれます。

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

`entry` は API が書くのと同じ形の項目で、説明も含まれ、開始と終了はこのリマインダーが対象とする日付のものです。繰り返す項目には `occurrence` も付き、その日付を示す元の開始日時が入ります。テストのリマインダーには項目がありません。

### 項目の変更

ほかのイベントには、項目の `title`、その `kind` (`event` または `task`)、Mitra でその項目を開く `url` (削除された場合を除く)、そして API が書くのと同じ形の `entry` が入ります。

## 署名を確認する

Mitra は、[Standard Webhooks](https://www.standardwebhooks.com) の定める方法ですべてのリクエストに署名します。使うのは、Webhook を追加したときに表示されたシークレットです。確認は任意ですが、リクエストが本当に自分の Mitra から来たことがわかります。

1. ヘッダーの `webhook-id` と `webhook-timestamp`、そして加工していないボディを、ドットでつなぎます: `id.timestamp.body`。
2. それの HMAC-SHA256 を、シークレットのバイト列 (`whsec_` に続く base64) を鍵にして計算します。
3. その base64 を、`v1,` と署名からなる `webhook-signature` ヘッダーと比べます。

たいていの言語には、これらの手順を代わりに行う Standard Webhooks のライブラリがあります。再試行されたリクエストは同じ `webhook-id` のままなので、処理済みのものは捨ててかまいません。

## リクエストが届かないとき

Webhook が応答しないとき、またはサーバーエラーを返したとき、Mitra は 5 秒後、30 秒後、2 分後に再試行します。ただし、リマインダーなら項目の開始から、変更ならその変更から 5 分を過ぎて再試行することはありません。`401` や `404` のような応答は、ひとりでに直ることがないので再試行しません。アドレスを直すまで、一覧に表示されます。Mitra はリダイレクトをたどらないので、Webhook が実際に応答するアドレスを入力してください。

## サーバー側の設定

リンクには Mitra の公開アドレス [`MITRA_URL`](configuration.md#set-the-public-url) が必要です。設定がない場合、Mitra は最後にアクセスされたときのアドレスを使います。まだ誰も開いていないうちは、リンクなしでイベントを送ります。

Webhook は、`http://192.168.1.20:8123` の Home Assistant のように、自分のネットワーク内にあってもかまいません。知らない人もサインインできるサーバーでは、[`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) によって、Webhook を標準ポートの公開アドレスに限れます。公開デモには Webhook がありません。
