---
title: Webhook
description: Báo cho các tự động hóa của bạn khi lời nhắc đến hạn và các mục thay đổi.
---

Webhook là một địa chỉ của bạn mà Mitra báo cho biết những gì xảy ra: một công cụ tự động hóa, Home Assistant, hoặc một script của riêng bạn. Mỗi sự kiện đến dưới dạng một yêu cầu `POST` chứa JSON, có chữ ký để bạn biết nó đến từ Mitra của bạn. Để nhận lời nhắc trên điện thoại hoặc trong một ứng dụng thông báo, hãy dùng [dịch vụ thông báo](notifications.md).

## Thêm webhook

Mở **Cài đặt → Thông báo**, chọn **Thêm** trong **Webhook**, nhập địa chỉ và chọn những sự kiện mà nó được báo. Ban đầu, tất cả đều được bật. Chọn **Thêm**, rồi sao chép khóa bí mật ký: Mitra chỉ hiện nó một lần này.

Menu **⋯** của mỗi webhook cho phép đổi tên, gửi cho nó một lời nhắc thử hoặc gỡ bỏ nó. Dưới tên của nó, danh sách cho biết những sự kiện mà nó được báo, và yêu cầu gần nhất đến lúc nào, hoặc vì sao yêu cầu gần nhất không đến, chẳng hạn `HTTP 401`.

> [!CAUTION]
> Webhook nhận tiêu đề, thời gian và địa điểm của các mục của bạn, và cả phần mô tả của chúng.

## Sự kiện

| Sự kiện | Khi nào |
| --- | --- |
| `reminder.due` | Một lời nhắc đến hạn. |
| `entry.created` | Bạn tạo một mục trong Mitra. |
| `entry.updated` | Bạn thay đổi một mục trong Mitra. |
| `entry.deleted` | Bạn xóa một mục trong Mitra. |
| `task.completed` | Bạn hoàn thành một việc trong Mitra. |

Những thay đổi mà việc đồng bộ mang về từ một ứng dụng lịch khác thì không được gửi. Thay đổi một ngày của một mục lặp lại sẽ thay đổi cả chuỗi lặp lại và biến ngày đó thành một mục riêng, nên Mitra gửi `entry.updated` và `entry.created`.

### Lời nhắc

Mỗi lời nhắc đến như sau, được viết bằng ngôn ngữ và múi giờ của trình duyệt mà bạn dùng để thêm webhook:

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

`entry` là mục đúng như API ghi nó, kể cả phần mô tả, với thời điểm bắt đầu và kết thúc của ngày mà lời nhắc này dành cho. Một mục lặp lại còn có `occurrence`, thời điểm bắt đầu gốc dùng để chỉ ngày đó. Lời nhắc thử không có mục nào.

### Thay đổi của mục

Các sự kiện khác mang `title` của mục, `kind` của nó (`event` hoặc `task`), một `url` mở nó trong Mitra trừ khi nó đã bị xóa, và `entry` đúng như API ghi nó.

## Kiểm tra chữ ký

Mitra ký mọi yêu cầu theo cách [Standard Webhooks](https://www.standardwebhooks.com) mô tả, bằng khóa bí mật hiện ra khi bạn thêm webhook. Việc kiểm tra là tùy chọn, nhưng nó cho bạn biết yêu cầu thực sự đến từ Mitra của bạn:

1. Lấy các header `webhook-id` và `webhook-timestamp` cùng phần thân nguyên vẹn, rồi nối chúng bằng dấu chấm: `id.timestamp.body`.
2. Tính HMAC-SHA256 của chuỗi đó, với khóa là các byte của khóa bí mật: phần base64 sau `whsec_`.
3. So sánh base64 của nó với header `webhook-signature`, có dạng `v1,` theo sau là chữ ký.

Thư viện Standard Webhooks cho hầu hết các ngôn ngữ làm các bước này thay bạn. Một lần thử lại giữ nguyên `webhook-id`, nên bạn có thể bỏ qua yêu cầu mà bạn đã xử lý rồi.

## Khi yêu cầu không đến

Nếu một webhook không trả lời, hoặc trả lời bằng lỗi máy chủ, Mitra thử lại sau 5 giây, 30 giây và 2 phút: với lời nhắc thì không bao giờ muộn hơn năm phút sau khi mục bắt đầu, với thay đổi thì không bao giờ muộn hơn năm phút sau thay đổi đó. Những câu trả lời như `401` hoặc `404` không được thử lại, vì chúng không tự khắc phục; danh sách hiển thị chúng cho đến khi bạn sửa địa chỉ. Mitra không đi theo chuyển hướng, nên hãy nhập địa chỉ mà webhook thực sự trả lời.

## Trên máy chủ

Các liên kết cần địa chỉ công khai của Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Không có nó, Mitra dùng địa chỉ mà nó được truy cập lần gần nhất, và khi chưa ai mở nó, nó gửi sự kiện không kèm liên kết.

Một webhook có thể nằm trong mạng riêng của bạn, chẳng hạn Home Assistant tại `http://192.168.1.20:8123`. Trên một máy chủ mà người lạ cũng đăng nhập được, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) giới hạn webhook ở địa chỉ công khai trên các cổng tiêu chuẩn. Bản demo công khai không có webhook.
