---
title: Dịch vụ thông báo
description: Gửi lời nhắc của bạn đến ntfy hoặc Apprise.
---

Ngoài các trình duyệt hiển thị [lời nhắc](reminders.md) của bạn, Mitra có thể gửi chúng đến một dịch vụ bạn tự vận hành hoặc đang dùng: một chủ đề [ntfy](https://ntfy.sh) hoặc một API [Apprise](https://github.com/caronc/apprise-api). Nhờ vậy lời nhắc đến được chuỗi thông báo của riêng bạn, hoặc một điện thoại chưa cài Mitra.

Để báo cho các tự động hóa khi lời nhắc đến hạn và các mục thay đổi, hãy thêm một [webhook](webhooks.md).

## Thêm dịch vụ

Mở **Cài đặt → Thông báo**, chọn **Thêm** trong **Thiết bị và dịch vụ**, rồi chọn dịch vụ. Nhập địa chỉ của nó và chọn **Thêm**. Mitra gửi ngay một lời nhắc thử, để danh sách cho thấy ngay nó đã đến hay chưa.

Một dịch vụ nhận mọi lời nhắc, giống như mỗi thiết bị, được viết bằng ngôn ngữ và múi giờ của trình duyệt mà bạn dùng để thêm nó. Nó nằm trong cùng danh sách với các thiết bị của bạn, nơi menu **⋯** của nó cho phép đổi tên, gửi thử lần nữa hoặc gỡ bỏ. Dưới tên của nó, danh sách cho biết lời nhắc gần nhất đến lúc nào, hoặc vì sao lời nhắc gần nhất không đến, chẳng hạn `HTTP 401`.

> [!CAUTION]
> Dịch vụ nhận tiêu đề, thời gian và địa điểm của các mục của bạn. Trên ntfy.sh công khai, một chủ đề không có mật khẩu: bất kỳ ai biết hoặc đoán ra tên của nó đều đọc được mọi lời nhắc gửi đến đó. Hãy chọn một tên dài và ngẫu nhiên, hoặc dùng máy chủ riêng có yêu cầu mã truy cập.

## ntfy

Nhập địa chỉ của chủ đề, chẳng hạn `https://ntfy.sh/my-reminders`, hoặc địa chỉ tương tự trên máy chủ riêng của bạn. Nếu chủ đề được bảo vệ, hãy nhập mã truy cập (`tk_…`) hoặc `tên-người-dùng:mật-khẩu`.

Chạm vào thông báo sẽ mở mục đó.

Trên iOS, ntfy chỉ gửi tức thì qua ntfy.sh. Nếu bạn tự vận hành máy chủ ntfy, hãy đặt `upstream-base-url: "https://ntfy.sh"` trong `server.yml` của nó, nếu không lời nhắc có thể đến trễ hàng giờ.

## Apprise

Nhập địa chỉ API Apprise của bạn, chẳng hạn `http://apprise:8000`. Sau đó, chọn một trong hai:

- nhập **Khóa cấu hình** của một cấu hình đã lưu ở đó, và nếu muốn, một **Thẻ** để chỉ gửi đến một số dịch vụ của nó, hoặc
- để trống khóa và nhập **URL Apprise** của các dịch vụ cần thông báo, cách nhau bằng dấu cách.

Nếu API Apprise của bạn yêu cầu mật khẩu, hãy nhập nó dưới dạng `tên-người-dùng:mật-khẩu` trong **Thông tin đăng nhập**. Apprise không có nút, nên liên kết đến mục nằm ở dòng cuối của tin nhắn.

## Tự động hóa và API

Ở nơi mọi người [đăng nhập](sso.md), mã truy cập tạo trong **Cài đặt → AI** dùng được cho toàn bộ API, không chỉ cho các [công cụ AI](ai-connectors.md). Hãy gửi nó dưới dạng `Authorization: Bearer mitra_…`; mã chỉ đọc thì chỉ đọc được. Khi không có đăng nhập, API không cần mã.

## Khi lời nhắc không đến

Nếu một dịch vụ không trả lời, hoặc trả lời bằng lỗi máy chủ, Mitra thử lại sau 5 giây, 30 giây và 2 phút, nhưng không bao giờ muộn hơn năm phút sau khi mục bắt đầu: một lời nhắc đến sau sự kiện còn tệ hơn không có. Những câu trả lời như `401` hoặc `404` không được thử lại, vì chúng không tự khắc phục; danh sách hiển thị chúng cho đến khi bạn sửa dịch vụ hoặc địa chỉ của nó. Mitra không bao giờ tự gỡ một dịch vụ.

Mitra không đi theo chuyển hướng, nên hãy nhập địa chỉ mà dịch vụ thực sự trả lời.

## Trên máy chủ

Các liên kết cần địa chỉ công khai của Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Không có nó, Mitra dùng địa chỉ mà nó được truy cập lần gần nhất, và khi chưa ai mở nó, nó gửi lời nhắc không kèm liên kết.

Một dịch vụ có thể nằm trong mạng riêng của bạn, chẳng hạn ntfy tại `http://192.168.1.20`. Trên một máy chủ mà người lạ cũng đăng nhập được, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) giới hạn các dịch vụ ở địa chỉ công khai trên các cổng tiêu chuẩn. Bản demo công khai hoàn toàn không gửi gì đến dịch vụ.
