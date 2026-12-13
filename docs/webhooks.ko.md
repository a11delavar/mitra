---
title: 웹훅
description: 알림 시간이 되거나 항목이 바뀔 때 자동화에 알립니다.
---

웹훅은 Mitra가 일어난 일을 알려 주는 내 주소입니다. 자동화 도구, Home Assistant, 직접 만든 스크립트 등이 될 수 있습니다. 각 이벤트는 JSON으로 된 `POST`로 도착하며, 내 Mitra에서 왔는지 알 수 있도록 서명되어 있습니다. 휴대폰이나 알림 앱에서 알림을 받으려면 대신 [알림 서비스](notifications.md)를 쓰세요.

## 웹훅 추가

**설정 → 알림**을 열고 **웹훅**에서 **추가**를 누른 뒤, 주소를 입력하고 받을 이벤트를 고릅니다. 처음에는 모두 켜져 있습니다. **추가**를 선택한 다음 서명 시크릿을 복사하세요. Mitra는 시크릿을 이번 한 번만 보여 줍니다.

각 웹훅의 **⋯** 메뉴에서 이름을 바꾸거나, 테스트 알림을 보내거나, 제거할 수 있습니다. 이름 아래에는 웹훅이 받는 이벤트와, 마지막으로 요청이 도착한 때 또는 마지막 요청이 도착하지 않은 이유(`HTTP 401` 등)가 표시됩니다.

> [!CAUTION]
> 웹훅은 항목의 제목, 시간, 장소와 설명까지 받습니다.

## 이벤트

| 이벤트 | 시점 |
| --- | --- |
| `reminder.due` | 알림 시간이 되었을 때. |
| `entry.created` | Mitra에서 항목을 만들었을 때. |
| `entry.updated` | Mitra에서 항목을 바꿨을 때. |
| `entry.deleted` | Mitra에서 항목을 삭제했을 때. |
| `task.completed` | Mitra에서 할 일을 완료했을 때. |

다른 캘린더 앱에서 동기화로 들어온 변경은 보내지 않습니다. 반복 항목의 날짜 하나를 바꾸면 시리즈가 바뀌고 그 날짜는 별도의 항목이 됩니다. 그래서 `entry.updated` 이벤트와 `entry.created` 이벤트를 보냅니다.

### 알림

각 알림은 웹훅을 추가한 브라우저의 언어와 시간대로 작성되어 다음과 같이 도착합니다.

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

`entry`는 API가 쓰는 형태 그대로의 항목으로, 설명도 포함되며, 시작과 종료는 이 알림이 가리키는 날짜의 것입니다. 반복 항목에는 그 날짜를 가리키는 원래 시작 시각인 `occurrence`도 들어 있습니다. 테스트 알림에는 항목이 없습니다.

### 항목 변경

나머지 이벤트에는 항목의 `title`, 항목의 `kind`(`event` 또는 `task`), Mitra에서 항목을 여는 `url`(삭제된 항목에는 없음), 그리고 API가 쓰는 형태 그대로의 `entry`가 들어 있습니다.

## 서명 확인

Mitra는 [Standard Webhooks](https://www.standardwebhooks.com)가 설명하는 방식으로 모든 요청에 서명하며, 이때 쓰는 시크릿은 웹훅을 추가할 때 표시된 것입니다. 확인은 선택 사항이지만, 요청이 정말 내 Mitra에서 왔는지 알 수 있습니다.

1. `webhook-id`와 `webhook-timestamp` 헤더, 그리고 가공하지 않은 본문을 점으로 이어 붙입니다: `id.timestamp.body`.
2. 시크릿의 바이트(`whsec_` 뒤의 base64)를 키로 삼아 그 값의 HMAC-SHA256을 계산합니다.
3. 그 base64를 `v1,`과 서명으로 이루어진 `webhook-signature` 헤더와 비교합니다.

대부분의 언어에는 이 단계를 대신해 주는 Standard Webhooks 라이브러리가 있습니다. 다시 보낸 요청도 같은 `webhook-id`를 유지하므로, 이미 처리한 요청은 버리면 됩니다.

## 요청이 도착하지 않을 때

웹훅이 응답하지 않거나 서버 오류로 응답하면, Mitra는 5초, 30초, 2분 뒤에 다시 시도합니다. 다만 알림은 항목 시작 후 5분, 변경은 변경 후 5분이 지나면 더 시도하지 않습니다. `401`이나 `404` 같은 응답은 저절로 해결되지 않으므로 다시 시도하지 않으며, 주소를 고칠 때까지 목록에 표시됩니다. Mitra는 리디렉션을 따라가지 않으므로, 웹훅이 실제로 응답하는 주소를 입력하세요.

## 서버에서

링크에는 Mitra의 공개 주소인 [`MITRA_URL`](configuration.md#set-the-public-url)이 필요합니다. 이 값이 없으면 Mitra는 마지막으로 접속된 주소를 쓰고, 아직 아무도 열지 않았다면 링크 없이 이벤트를 보냅니다.

웹훅은 `http://192.168.1.20:8123`의 Home Assistant처럼 내 네트워크 안에 있어도 됩니다. 모르는 사람도 로그인할 수 있는 서버에서는 [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on)로 웹훅을 표준 포트의 공개 주소로 제한할 수 있습니다. 공개 데모에는 웹훅이 없습니다.
