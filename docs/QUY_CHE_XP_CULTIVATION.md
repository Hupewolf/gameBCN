# Quy chế XP & cảnh giới

Tài liệu này là bản đề xuất để duyệt trước khi lập trình. Mục tiêu là tạo nhịp tiến độ rõ ràng: người học mới thấy kết quả sau vài câu đúng, còn 10 cảnh giới vẫn đủ dài để trở thành một hành trình.

## 1. Cấu trúc cảnh giới

- Có 10 cảnh giới: Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh, Hoá Thần, Luyện Hư, Hợp Thể, Đại Thừa, Độ Kiếp, Tiên Nhân.
- Mỗi cảnh giới có 10 tầng, tổng cộng 100 tầng.
- Đầy XP của một tầng sẽ tự động đột phá sang tầng kế tiếp. Đầy tầng 10 sẽ mở cảnh giới kế tiếp ở tầng 1.
- XP là tổng tiến trình tích luỹ: không bị mất khi đột phá, không tụt cấp khi trả lời sai.

## 2. XP cần cho từng tầng

Công thức đề xuất:

`XP cần cho tầng = làm tròn(100 × 1.11^(cảnh giới - 1) × (1 + 0.12 × (tầng - 1)))`

Ví dụ các mốc đại diện:

| Cảnh giới | Tầng 1 | Tầng 5 | Tầng 10 | Tổng XP của cả cảnh giới |
| --- | ---: | ---: | ---: | ---: |
| Luyện Khí | 100 | 148 | 208 | 1.540 |
| Trúc Cơ | 111 | 164 | 231 | 1.710 |
| Kim Đan | 123 | 182 | 256 | 1.897 |
| Nguyên Anh | 137 | 202 | 284 | 2.106 |
| Hoá Thần | 152 | 225 | 316 | 2.338 |
| Luyện Hư | 169 | 249 | 350 | 2.595 |
| Hợp Thể | 187 | 277 | 389 | 2.880 |
| Đại Thừa | 208 | 307 | 432 | 3.197 |
| Độ Kiếp | 230 | 341 | 479 | 3.548 |
| Tiên Nhân | 256 | 379 | 532 | 3.940 |

Tổng toàn bộ lộ trình xấp xỉ **25.750 XP**. Độ khó giữa hai cảnh giới tăng vừa phải (11%), còn trong một cảnh giới, tầng 10 cần khoảng gấp đôi tầng 1. Như vậy việc đột phá có cảm giác tiến bộ mà không biến thành cày cuốc quá dài.

## 3. Cách nhận XP

| Hoạt động | Điều kiện | XP đề xuất |
| --- | --- | ---: |
| Trắc nghiệm | Mỗi câu trả lời đúng | +18 XP |
| Trắc nghiệm nhanh | Đúng và dùng không quá 50% thời gian | +6 XP thêm |
| Hoàn thành một trận/bài trắc nghiệm | Thắng hoặc trả lời hết bộ câu hỏi | +60 XP |
| Ôn tập | Mỗi câu đúng | +12 XP |
| Hoàn thành phiên ôn tập | Hoàn tất toàn bộ câu của phiên | +30 XP |

Một bài trắc nghiệm 5 câu, nếu đúng cả 5 và có 2 câu nhanh, nhận `5 × 18 + 2 × 6 + 60 = 162 XP`. Ở Luyện Khí, người học cần khoảng 1–2 bài cho một tầng; ở Tiên Nhân cần khoảng 3–4 bài. Nhịp này phù hợp để người học thấy phần thưởng sớm nhưng vẫn phải duy trì học tập.

## 4. Quy tắc cân bằng và chống farm XP

- Câu trả lời sai không trừ XP, nhưng không nhận XP và mất chuỗi trả lời nhanh.
- Không trao XP khi chỉ mở bài hoặc bấm “Bắt đầu học”; XP chỉ được trao khi hệ thống chấm kết quả.
- Mỗi câu chỉ được nhận XP một lần trong một lượt làm bài. Làm lại bài vẫn hữu ích cho ôn tập nhưng nên giới hạn 100% XP ở lần đầu, 50% ở lần hai, 25% từ lần ba trở đi trong cùng ngày.
- Phần thưởng hoàn thành chỉ trao khi đã trả lời ít nhất 80% số câu của phiên; tránh vào rồi thoát để nhận điểm.
- Khi kết nối backend, máy chủ phải là nơi xác nhận đáp án và ghi XP. `localStorage` chỉ nên dùng để hiển thị tạm thời trong bản prototype.

## 5. Dữ liệu cần lưu

Mỗi tài khoản chỉ cần lưu tối thiểu:

```js
{
  totalXp: 0,
  realmIndex: 0,  // 0–9, có thể tính lại từ totalXp
  stage: 1,       // 1–10, có thể tính lại từ totalXp
  completedAttemptIds: [] // phục vụ chống trao thưởng trùng
}
```

Nên dùng `totalXp` làm dữ liệu gốc; cảnh giới, tầng hiện tại, XP đã có trong tầng và XP cần thiết đều được tính từ công thức. Cách này tránh sai lệch khi thay đổi giao diện hoặc đồng bộ nhiều thiết bị.

## 6. Điểm cần chốt trước khi code

1. Cần xác nhận “hoàn thành bài trắc nghiệm” nghĩa là thắng boss hay chỉ cần trả lời hết câu.
2. Cần chọn giới hạn XP khi làm lại bài: khuyến nghị 100% / 50% / 25% trong ngày.
3. Cần quyết định có thêm chuỗi ngày học, nhiệm vụ tuần, hoặc vật phẩm tăng XP hay không. Bản đầu tiên nên chưa thêm để dễ cân bằng.
