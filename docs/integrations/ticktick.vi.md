---
title: TickTick
description: Đưa các danh sách TickTick của bạn vào Mitra dưới dạng các lịch công việc đồng bộ theo cả hai chiều.
---

Mitra kết nối với TickTick để lấy công việc. Hộp thư đến và mỗi danh sách TickTick của bạn trở thành một lịch trong Mitra chứa các công việc của nó. Tiêu đề, mô tả, ngày, lời nhắc và trạng thái của một công việc được đồng bộ theo cả hai chiều.

Bạn kết nối từ ứng dụng bằng một mã API. Không có gì cần thiết lập trên máy chủ.

## Kết nối một tài khoản

1. Trong ứng dụng web của TickTick, mở **Cài đặt** → **Tài khoản** → **Khóa API**, tạo một khóa và sao chép nó.
2. Trong Mitra, chọn **Thêm tích hợp** ở cuối thanh bên, rồi **TickTick**, và dán khóa vào **Mã API TickTick**.
3. Nhấn **Kết nối**. Mitra liệt kê hộp thư đến của bạn trước, rồi đến các danh sách, mỗi danh sách có màu của nó từ TickTick. Một danh sách nằm trong thư mục được đặt tên theo cả hai, chẳng hạn “Work · Launch”.
4. Chọn các danh sách bạn muốn, rồi nhấn **Lưu**.

Bạn có thể kết nối nhiều tài khoản TickTick. Các danh sách ghi chú và danh sách đã đóng không được liệt kê, và một danh sách được chia sẻ với bạn chỉ để xem hoặc bình luận thì chỉ đọc.

## Những gì được đồng bộ

Tiêu đề, mô tả, ngày, lời nhắc và trạng thái được đồng bộ theo cả hai chiều:

| Trong TickTick | Trong Mitra |
| --- | --- |
| Ngày | Lịch của công việc: một ngày, hoặc một thời điểm |
| Mục danh sách kiểm tra | Các ô đánh dấu trong mô tả |
| Công việc con | Một [công việc con](../subtasks.md) |
| Không làm | **Đã hủy** |

Một công việc không có ngày sẽ nằm chờ trong danh sách **Chưa lên lịch** của [tab Kế hoạch](../planning.md#the-planning-tab). Các công việc bạn đã hoàn thành trong mười hai tuần qua được đưa vào khi bạn kết nối, và mọi lần hoàn thành sau đó.

Một công việc TickTick chỉ có một ngày, nên trong Mitra nó là một thời điểm, hoặc một ngày duy nhất: nó không có giờ kết thúc, [ước tính](../planning.md#set-an-estimate) hay [hạn chót](../planning.md#set-a-due-date). Một giờ hoặc vẫn là [cùng một giờ ở mọi nơi](../time-zones.md#same-time-everywhere), nếu nó là giờ trôi nổi trong TickTick, hoặc giữ nguyên múi giờ của nó.

TickTick Premium có thể cho một công việc một khoảng thời gian, từ lúc bắt đầu đến lúc kết thúc. Mitra hiển thị công việc như vậy ở lúc bắt đầu của nó. Di chuyển nó trong Mitra sẽ di chuyển cả khoảng thời gian và giữ nguyên độ dài, còn thay đổi bất cứ thứ gì khác sẽ để khoảng thời gian như cũ. Để đổi chính độ dài, hãy sửa công việc trong TickTick.

Các mục của một công việc dạng danh sách kiểm tra hiển thị thành ô đánh dấu bên dưới mô tả của nó, nên đánh dấu một mục trong Mitra cũng đánh dấu nó trong TickTick. Trong mọi công việc khác, ô đánh dấu vẫn là một phần của văn bản.

Mitra không hiển thị mức ưu tiên, thẻ, bình luận hay tệp đính kèm của một công việc, và để chúng nguyên như trong TickTick. Di chuyển một công việc sang lịch TickTick khác sẽ chuyển nó sang danh sách đó, và giữ lại tất cả những thứ này.

Để mở một công việc trong TickTick, chọn **Mở trong TickTick** trong menu **⋯** của trình chỉnh sửa. Xóa một công việc trong Mitra sẽ chuyển nó vào thùng rác của TickTick.

TickTick không cho ứng dụng biết những gì đã thay đổi, nên Mitra đọc lại từng danh sách khoảng một lần mỗi phút (xem [cách đồng bộ hoạt động](README.md#how-syncing-works)).

## Công việc lặp lại

Một công việc lặp lại trong TickTick hiển thị ở ngày kế tiếp của nó, như TickTick lưu giữ, mà không có quy tắc. Hoàn thành nó trong Mitra sẽ hoàn thành nó trong TickTick, và TickTick chuyển nó sang ngày sau đó và giữ riêng công việc đã hoàn thành, như vẫn luôn làm. Di chuyển nó sang ngày khác chỉ đổi ngày kế tiếp, còn quy tắc của nó giữ nguyên. Để đổi chính quy tắc, hãy sửa công việc trong TickTick.

## Những gì chỉ ở trong Mitra

TickTick không có phụ thuộc, nên các [phụ thuộc](../dependencies.md) giữa các công việc TickTick chỉ được giữ trong Mitra. Chúng sẽ mất nếu bạn ngắt kết nối tài khoản. Công việc cha của một công việc con được giữ ở cả hai nơi, miễn là công việc cha là một công việc của cùng tài khoản TickTick.

## Những gì TickTick không lưu được

- Nó chỉ lưu công việc, nên không có sự kiện và không có [thời gian khả dụng](../availability.md).
- Một công việc chỉ có mở, xong hoặc không làm, nên không có trạng thái **Đang làm**.
- Bạn không thể làm một công việc lặp lại từ Mitra.
- Trong Mitra, một công việc không có giờ kết thúc, ước tính, hạn chót, địa điểm, người tham gia, tệp đính kèm, tiến độ, bận hoặc rảnh, hay chế độ hiển thị.

Mitra ẩn các trường này trên công việc TickTick, nên không có gì bạn nhập ở đó bị mất ở lần đồng bộ tiếp theo. Để chuyển các mục dùng chúng vào TickTick, xem [Di chuyển hoặc sao chép mọi mục sang lịch khác](../calendars.md#move-or-copy-every-entry-to-another-calendar), phần này cho bạn thấy trước những gì sẽ không chuyển được.

## Khắc phục sự cố

- Nếu Mitra báo TickTick từ chối mã API, hãy tạo một khóa mới trong **Cài đặt** → **Tài khoản** → **Khóa API**, rồi mở **⋯ → Sửa** của tài khoản trong Mitra và dán nó vào.
- Nếu thiếu một danh sách, có thể nó đã đóng hoặc là danh sách ghi chú. Sau khi mở lại nó trong TickTick, mở **⋯ → Sửa** của tài khoản trong Mitra và nhấn **Làm mới**.
- Một tài khoản TickTick miễn phí chứa được chín danh sách. TickTick từ chối danh sách thứ mười mà không nói lý do, nên hãy xóa hoặc đóng một danh sách trong TickTick trước khi tạo danh sách mới.
