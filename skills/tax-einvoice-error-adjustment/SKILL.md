---
name: tax-einvoice-error-adjustment
description: >-
  Kích hoạt khi: Phát hiện hóa đơn điện tử đã cấp mã hoặc đã gửi người mua bị sai tên, địa chỉ, mã số thuế, đơn giá, số lượng hoặc thuế suất. Hướng dẫn quy trình chuẩn xử lý hóa đơn điện tử lập sai thông tin, sai mã số thuế, sai số tiền hoặc sai thuế suất theo Nghị định 70/2025/NĐ-CP: phân biệt khi nào lập biên bản thỏa thuận, xuất hóa đơn điều chỉnh, thay thế và nộp Mẫu 04/SS-HĐĐT. Đầu ra: Biên bản thỏa thuận điều chỉnh/thay thế hóa đơn điện tử có đủ chữ ký hai bên.
---

# Xử lý hóa đơn điện tử sai sót (Mẫu 04/SS-HĐĐT, điều chỉnh và thay thế)

> **Nhóm chuyên môn:** Thuế & Kế toán Doanh nghiệp 2026 | **Repository:** `vbc-official/tax-einvoice-error-adjustment`

## 1. Khi nào kích hoạt
- Phát hiện hóa đơn điện tử đã cấp mã hoặc đã gửi người mua bị sai tên, địa chỉ, mã số thuế, đơn giá, số lượng hoặc thuế suất.
- Cần quyết định giữa việc xuất hóa đơn điều chỉnh, hóa đơn thay thế hay chỉ gửi thông báo sai sót Mẫu 04/SS-HĐĐT.
- Xử lý hóa đơn trả lại hàng hóa hoặc giảm giá hàng bán theo quy định mới từ 01/06/2025.

## 2. Căn cứ pháp lý & Chuẩn nghiệp vụ
- Nghị định 70/2025/NĐ-CP sửa đổi Điều 19 Nghị định 123/2020/NĐ-CP về xử lý hóa đơn điện tử có sai sót.
- Thông tư 32/2025/TT-BTC hướng dẫn mẫu biểu 04/SS-HĐĐT và quy tắc kê khai bổ sung khi điều chỉnh/thay thế hóa đơn.
- Quy định về việc bỏ quy trình hủy hóa đơn sai sót trong một số trường hợp và chuyển sang điều chỉnh/thay thế theo NĐ 70/2025.

## Quy chuẩn Kỹ thuật Trình bày Văn bản & Hợp đồng Chuẩn Nhà nước (Nghị định 30/2020/NĐ-CP)

Khi soạn thảo hoặc xuất bản in văn bản hành chính, hợp đồng, hồ sơ thủ tục hành chính, bắt buộc tuân thủ **Phụ lục I Nghị định 30/2020/NĐ-CP**:

| Thành phần kỹ thuật | Quy chuẩn bắt buộc |
| :--- | :--- |
| **Khổ giấy** | Khổ **A4 (210 mm x 297 mm)**, mặc định trình bày theo chiều dài (portrait); chỉ xoay ngang (landscape) khi có bảng, biểu rộng không làm phụ lục riêng. |
| **Định lề trang** | Lề trên: **20-25 mm** - Lề dưới: **20-25 mm** - Lề trái: **30-35 mm** - Lề phải: **15-20 mm**. |
| **Phông chữ & Bảng mã** | Phông **Times New Roman**, bảng mã **Unicode (TCVN 6909:2001)**, chữ **màu đen**. |
| **Cỡ chữ nội dung chính** | Cỡ **13 hoặc 14** (kiểu chữ đứng); lùi đầu dòng đoạn 1 cm hoặc 1,27 cm; khoảng cách đoạn tối thiểu 6 pt; giãn dòng đơn đến 1,5 lines. |
| **Đánh số trang** | Đánh bằng **chữ số Ả Rập** (cỡ 13-14, kiểu chữ đứng), **canh giữa lề trên** và **ẩn số trang 1**. |
| **Thể thức đầu trang** | Quốc hiệu (12-13 pt in hoa đậm) & Tiêu ngữ (13-14 pt đậm, gạch chân liền); Tên cơ quan (12-13 pt in hoa đậm, gạch dưới dài 1/3-1/2); Số/ký hiệu (13 pt đứng); Địa danh, ngày tháng năm (13-14 pt nghiêng, ngày < 10 và tháng 1, 2 thêm số 0). |

Mẫu HTML/CSS in A4 chuẩn đã được đính kèm sẵn tại `templates/mau-van-ban-a4-nd30.html`.


## 3. Dữ liệu đầu vào cần thu thập
| Thông tin cần có | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Hóa đơn gốc bị sai** | Ký hiệu, số hóa đơn, ngày lập, mã CQT, trạng thái đã gửi người mua và đã kê khai thuế hay chưa. |
| **Nội dung sai sót cụ thể** | Sai tên/địa chỉ (không sai MST) hay sai MST, số tiền, thuế suất, tiền thuế, tên hàng hóa. |
| **Văn bản thỏa thuận hai bên** | Biên bản thỏa thuận ghi rõ nội dung sai sót giữa người bán và người mua (nếu người mua là DN/tổ chức). |
| **Tình trạng kê khai thuế** | Bên bán và bên mua đã kê khai hóa đơn gốc vào kỳ thuế nào. |

## 4. Quy trình thực hiện từng bước
### Bước 1: Phân loại mức độ sai sót của hóa đơn gốc
  - Nhóm 1: Chỉ sai tên, địa chỉ người mua nhưng KHÔNG sai mã số thuế và các nội dung khác -> Không phải lập lại hóa đơn.
  - Nhóm 2: Sai mã số thuế, sai số tiền, sai thuế suất, sai tiền thuế hoặc sai hàng hóa quy cách/chất lượng.

### Bước 2: Thực hiện xử lý Nhóm 1 (sai tên, địa chỉ)
  - Thông báo cho người mua về việc hóa đơn có sai sót tên/địa chỉ và không phải lập lại hóa đơn.
  - Gửi Thông báo hóa đơn điện tử có sai sót Mẫu 04/SS-HĐĐT đến cơ quan thuế.

### Bước 3: Thực hiện xử lý Nhóm 2 (điều chỉnh hoặc thay thế)
  - Lập văn bản thỏa thuận giữa người bán và người mua ghi rõ nội dung sai sót trước khi lập hóa đơn điều chỉnh hoặc thay thế (nếu người mua là tổ chức/DN).
  - Chọn lập HĐĐT điều chỉnh (ghi rõ 'Điều chỉnh cho hóa đơn Mẫu số... Ký hiệu... Số... ngày...', điều chỉnh tăng ghi dương, giảm ghi âm) HOẶC lập HĐĐT thay thế (ghi rõ 'Thay thế cho hóa đơn...').

### Bước 4: Kiểm soát việc gửi Mẫu 04/SS-HĐĐT
  - Gửi Mẫu 04/SS-HĐĐT cho cơ quan thuế đúng thời hạn khi thuộc trường hợp bắt buộc thông báo sai sót (ví dụ sai tên/địa chỉ hoặc hủy hóa đơn theo quy định chuyển tiếp).
  - Lưu ý: Khi lập hóa đơn điều chỉnh hoặc thay thế thì thực hiện theo quy định NĐ 70/2025 (kiểm tra trạng thái tiếp nhận của Cổng CQT).

### Bước 5: Kê khai thuế GTGT đối với hóa đơn điều chỉnh và thay thế
  - Xác định kỳ kê khai: hóa đơn điều chỉnh/thay thế làm thay đổi nghĩa vụ thuế của kỳ gốc hay kê khai vào kỳ phát sinh tùy theo bản chất sai sót hay trả lại hàng/chiết khấu thương mại.
  - Thực hiện khai bổ sung 01/KHBS cho kỳ gốc nếu thuộc trường hợp sai sót doanh thu/thuế của kỳ đã qua.

## 5. Công thức & Quy tắc kiểm soát
- Hóa đơn điều chỉnh: Điều chỉnh tăng ghi dấu dương (+), điều chỉnh giảm ghi dấu âm (-) đúng với thực tế điều chỉnh.
- Nếu đã chọn phương pháp điều chỉnh cho một hóa đơn sai sót thì các lần xử lý tiếp theo (nếu có) cho hóa đơn đó cũng phải dùng phương pháp điều chỉnh.
- Sai tên/địa chỉ (đúng MST) -> Thông báo người mua + Gửi 04/SS-HĐĐT, KHÔNG xuất lại hóa đơn.

## 6. Lỗi thường gặp & Checklist nghiệm thu
### Lỗi thực tế cần tránh
- [!] Vẫn thực hiện 'hủy hóa đơn' tùy tiện đối với hóa đơn đã gửi người mua thay vì lập biên bản thỏa thuận và xuất hóa đơn điều chỉnh/thay thế theo NĐ 70/2025.
- [!] Lập hóa đơn điều chỉnh hoặc thay thế nhưng quên lập văn bản thỏa thuận có chữ ký hai bên trước khi xuất.
- [!] Kê khai sai kỳ đối với hóa đơn điều chỉnh giảm do sai sót (phải khai bổ sung vào kỳ gốc) so với hóa đơn trả lại hàng (kê vào kỳ phát sinh trả hàng).

### Checklist đầu ra bắt buộc
- [ ] Biên bản thỏa thuận điều chỉnh/thay thế hóa đơn điện tử có đủ chữ ký hai bên.
- [ ] Hóa đơn điện tử điều chỉnh hoặc thay thế hợp lệ có dòng tham chiếu chuẩn.
- [ ] Thông báo Mẫu 04/SS-HĐĐT kèm thông điệp tiếp nhận thành công từ Cổng HĐĐT.
- [ ] Bút toán hạch toán điều chỉnh doanh thu/chi phí/thuế GTGT và tờ khai bổ sung (nếu có).
