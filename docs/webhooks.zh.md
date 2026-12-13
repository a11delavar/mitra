---
title: Webhook
description: 在提醒到期和条目变化时通知你的自动化。
---

Webhook 是你自己的一个地址，Mitra 会把发生的事告诉它：自动化工具、Home Assistant，或你自己的脚本。每个事件都以带 JSON 的 `POST` 请求送达，并附有签名，让你能确认它来自你的 Mitra。如果想在手机上或通知应用中收到提醒，请改用[通知服务](notifications.md)。

## 添加 Webhook

打开**设置 → 通知**，在 **Webhook** 下选择**添加**，填写地址，再选择它要接收的事件。所有事件一开始都是打开的。选择**添加**，然后复制签名密钥：Mitra 只显示这一次。

通过每个 Webhook 的 **⋯** 菜单，可以重命名、给它发送一条测试提醒或移除它。列表会在名称下方显示它接收的事件，以及上一个请求何时送达，或者上一个为什么没有送达，例如 `HTTP 401`。

> [!CAUTION]
> Webhook 会收到你条目的标题、时间和地点，还有它们的描述。

## 事件

| 事件 | 时机 |
| --- | --- |
| `reminder.due` | 提醒到期。 |
| `entry.created` | 你在 Mitra 中创建条目。 |
| `entry.updated` | 你在 Mitra 中更改条目。 |
| `entry.deleted` | 你在 Mitra 中删除条目。 |
| `task.completed` | 你在 Mitra 中完成任务。 |

同步从其他日历应用带来的更改不会发送。更改重复条目的某一个日期，会更改整个重复条目，并让那个日期成为一个独立的条目，所以会发送 `entry.updated` 和 `entry.created`。

### 提醒

每条提醒的样子如下，内容按你添加 Webhook 时所用浏览器的语言和时区书写：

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

`entry` 是按 API 写法给出的条目，包括描述，其开始和结束是这条提醒所针对的那一天的。重复条目还带有 `occurrence`，即标识那一天的原始开始时间。测试提醒没有条目。

### 条目的更改

其他事件带有条目的 `title`、它的 `kind`（`event` 或 `task`）、在 Mitra 中打开它的 `url`（条目已删除时没有），以及按 API 写法给出的 `entry`。

## 校验签名

Mitra 按照 [Standard Webhooks](https://www.standardwebhooks.com) 的描述为每个请求签名，所用的密钥就是你添加 Webhook 时显示的那个。校验是可选的，但它能告诉你请求确实来自你的 Mitra：

1. 取 `webhook-id` 和 `webhook-timestamp` 两个请求头以及未经改动的请求体，用点连接起来：`id.timestamp.body`。
2. 以密钥的字节（`whsec_` 之后的 base64）为键，计算它的 HMAC-SHA256。
3. 把结果的 base64 与 `webhook-signature` 请求头比较，该请求头的内容是 `v1,` 加上签名。

大多数语言都有 Standard Webhooks 库，可以替你完成这些步骤。重试的请求会保留原来的 `webhook-id`，所以你可以丢弃已经处理过的请求。

## 请求没有送达时

如果 Webhook 没有响应，或返回服务器错误，Mitra 会在 5 秒、30 秒和 2 分钟后重试：对于提醒，绝不会晚于条目开始后五分钟；对于更改，绝不会晚于更改发生后五分钟。`401` 或 `404` 这类响应不会重试，因为它们不会自行恢复；在你修好地址之前，列表会一直显示它们。Mitra 不跟随重定向，所以请填写 Webhook 实际响应的地址。

## 服务器端

链接需要 Mitra 的公开地址 [`MITRA_URL`](configuration.md#set-the-public-url)。没有设置时，Mitra 使用它最后一次被访问时的地址；在还没有人打开过它之前，事件会不带链接发送。

Webhook 可以位于你自己的网络中，例如位于 `http://192.168.1.20:8123` 的 Home Assistant。在陌生人也能登录的服务器上，[`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) 会把 Webhook 限制为标准端口上的公网地址。公开演示站没有 Webhook。
