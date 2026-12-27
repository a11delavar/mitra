---
title: Trình soạn thảo Markdown trực tiếp, dịch vụ thông báo và webhook, nhóm lịch và TickTick
---
Mitra 0.9 giúp viết mô tả dễ hơn và nhận lời nhắc thuận tiện hơn. Thanh bên giờ nhóm các lịch theo cách bạn nghĩ về chúng, Mitra hỏi bạn trước khi bạn đánh dấu một công việc vẫn còn bị chặn, và ngày tháng theo vùng của bạn đến tận từng chữ số. Mitra giờ còn nói được tiếng Nhật, tiếng Hàn và tiếng Việt.

## Vì sao có Mitra
Bản phát hành cuối cùng của năm (dương lịch)!

Mitra bắt đầu vào đầu năm nay từ mong muốn có một ứng dụng lịch không buộc bạn phải chọn giữa việc đủ mạnh mẽ và việc thuộc về riêng mình. Qua những tháng kể từ đó, nó đã trở thành chiếc lịch mà tôi luôn mong có. Mở nó lên mỗi sáng thật nhẹ nhàng, đủ đáng tin cậy để không còn phải bận tâm, và đến nay cũng là nơi lên kế hoạch cho chính các bản phát hành của Mitra.

Nhìn lại nơi nó bắt đầu vài tháng trước và vị trí hiện tại, tôi tự hào về chặng đường nó đã đi qua. Cảm ơn tất cả mọi người đã sử dụng, báo lỗi, tham gia thảo luận và gửi pull request. Vẫn còn rất nhiều điều được lên kế hoạch cho năm tới, vậy hãy cùng nhau làm nên một năm thật tốt đẹp.

[@a11delavar](https://github.com/a11delavar)

## Trình soạn thảo Markdown trực tiếp
Mô tả của một mục giờ là một trình soạn thảo duy nhất: tiêu đề, danh sách, liên kết, hộp chú thích và bảng hiện ra đã định dạng ngay khi bạn viết, và chỉ dòng bạn đang ở mới hiện Markdown của nó. Đánh dấu một mục trong danh sách kiểm tra ngay tại chỗ, và in đậm hoặc in nghiêng chữ bằng Ctrl+B và Ctrl+I (⌘B và ⌘I trên Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="Mô tả của một công việc có tiêu đề, danh sách kiểm tra, hộp chú thích và bảng, một dòng đang hiện Markdown của nó">
</picture>

## Dịch vụ thông báo và webhook
Lời nhắc đến điện thoại của bạn qua ntfy, hoặc qua Telegram, Gotify, email và nhiều dịch vụ khác mà Apprise kết nối được, mà không cần cài Mitra trên đó. Webhook báo cho các tự động hóa của riêng bạn, như Home Assistant, khi một lời nhắc đến hạn và khi bạn tạo, thay đổi hoặc xóa một mục hay hoàn thành một công việc; mỗi yêu cầu đều có chữ ký để biết nó đến từ Mitra của bạn.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Cài đặt mở ở Thông báo: các lời nhắc mặc định, rồi một chủ đề ntfy và một nhóm chat gia đình qua Apprise trong Thiết bị và dịch vụ, rồi hai webhook, một cho Home Assistant và một chỉ nhận các công việc đã xong">
</picture>

Tài liệu: [Dịch vụ thông báo](../../docs/notifications.md)

## Nhóm lịch tùy chỉnh
Nhóm các lịch trên thanh bên theo cách của riêng bạn, bên cạnh cách nhóm theo tích hợp, và ẩn hoặc hiện cả một nhóm cùng lúc. Kéo lịch từ bất kỳ tích hợp nào vào một nhóm, và chúng giữ nguyên thứ tự dù bạn nhóm theo cách nào.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="Thanh bên với Personal và Hobbies ở trên, rồi nhóm Career và nhóm Family gom Partner và School từ một tài khoản dùng chung cùng Upkeep, cuối danh sách là Nhóm mới và nút nhóm, menu của nút đang mở ở Tùy chỉnh">
</picture>

## Cảnh báo với công việc bị chặn
Đánh dấu một công việc vẫn còn chờ việc khác, Mitra sẽ hỏi bạn trước. Việc kia cũng đã xong và bạn chỉ quên đánh dấu? **Đánh dấu tất cả là đã xong** đóng cả hai cùng lúc. Cố ý làm không theo thứ tự? **Chỉ việc này** chỉ hoàn thành công việc này. Mitra không bao giờ cản bạn, chỉ đảm bảo đó không phải là sơ suất.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="Câu hỏi Vẫn bị chặn phía trên một công việc đang chờ việc khác, với Đánh dấu tất cả là đã xong và Chỉ việc này">
</picture>

## Vùng nâng cao
Mitra viết ngày tháng theo cách của ngôn ngữ và khu vực bạn dùng, và giờ đây bạn có thể đổi từng phần riêng. Mở **Nâng cao** bên dưới ngôn ngữ để chọn khu vực, loại lịch, đồng hồ 12 hay 24 giờ, ngày bắt đầu tuần và chữ số. Mỗi lựa chọn đều có ví dụ, nên bạn thấy kết quả trước khi chọn.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Phần Cài đặt mở ở trang Chung: chế độ nâng cao của ngôn ngữ với một hàng cho khu vực, lịch, đồng hồ, ngày đầu tuần và chữ số, và bên dưới nữa là ngày tháng, cuối tuần, con số và tên múi giờ mà chúng tạo ra">
</picture>

## TickTick
Kết nối tài khoản TickTick của bạn, và Hộp thư đến cùng các danh sách của bạn nằm trên cùng dòng thời gian với sự kiện của bạn, đồng bộ hai chiều.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="Hộp thoại Thêm tích hợp, con trỏ trên TickTick giữa các nhà cung cấp khác">
</picture>

Tài liệu: [TickTick](../../docs/integrations/ticktick.md)

## Thêm ngôn ngữ
Mitra giờ đã nói tiếng Nhật, tiếng Hàn và tiếng Việt, mỗi ngôn ngữ đều được dịch đầy đủ, kể cả tài liệu và trang web. Tiếng Nhật và tiếng Hàn được hiển thị bằng phông chữ dành riêng cho chúng.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="Tuần bằng tiếng Nhật, với một sự kiện lặp lại đang mở trong trình chỉnh sửa">
</picture>

## Người đóng góp
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
