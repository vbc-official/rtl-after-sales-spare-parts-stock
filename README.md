# Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi

> **Nhóm chuyên môn:** Bán lẻ, POS, Kho vận & Chuỗi cung ứng | **Kho độc lập:** `vbc-official/rtl-after-sales-spare-parts-stock` | **Giấy phép:** MIT

Xây dựng chiến lược tồn kho riêng cho linh kiện thay thế và vật tư bảo hành (Service Parts Management) với nhu cầu gián đoạn (Intermittent Demand), đảm bảo SLA sửa chữa cho khách hàng mà không gây ứ đọng linh kiện lỗi thời.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Kinh doanh thiết bị điện tử, điện máy, xe điện, máy móc công nghiệp hoặc đồ gia dụng có nghĩa vụ bảo hành, sửa chữa sau bán.
- Khách hàng phải chờ đợi hàng tuần/tháng để thay thế linh kiện vì kho không dự trữ sẵn hoặc không biết linh kiện nào hay hỏng.
- Kho linh kiện tích tụ hàng đống phụ tùng của các đời máy cũ đã ngừng bán không còn ai dùng đến.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `rtl-after-sales-spare-parts-stock` để thực hiện: Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Luật Bảo vệ quyền lợi người tiêu dùng 2023 (Điều 30 về Thực hiện bảo hành sản phẩm, hàng hóa, linh kiện, phụ kiện).
- Cam kết SLA bảo hành của hãng/nhà bán lẻ (ví dụ đổi mới trong 30 ngày, hoàn tất sửa chữa trong 3-7 ngày làm việc).
- Phương pháp dự báo nhu cầu gián đoạn (Croston's Method / Poisson Distribution) dành riêng cho phụ tùng thay thế có tần suất xuất thấp nhưng tính cấp bách cao.

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Danh sách sản phẩm đang bảo hành** | Tổng số lượng máy/thiết bị đã bán ra thị trường còn trong thời hạn bảo hành (Installed Base) theo từng model. |
| **Cấu trúc linh kiện (Service BOM)** | Danh sách các linh kiện hay hỏng (Wear & Tear parts như pin, bo mạch, gioăng, màn hình) và tỷ lệ hỏng hóc lịch sử (Failure Rate). |
| **Lead Time nhập linh kiện** | Thời gian đặt mua linh kiện từ nhà máy/hãng (thường dài hơn hàng thương mại) và chi phí tồn kho. |
| **Chính sách bảo hành & Đổi mới** | Thời gian cam kết trả máy cho khách (Turnaround Time - TAT) và chính sách thu hồi xác linh kiện hỏng (Core Return). |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Danh sách sản phẩm đang bảo hành": "<Tổng số lượng máy/thiết bị đã bán ra thị trường >",
  "Cấu trúc linh kiện (Service BOM)": "<Danh sách các linh kiện hay hỏng (Wear & Tear pa>",
  "Lead Time nhập linh kiện": "<Thời gian đặt mua linh kiện từ nhà máy/hãng (thư>",
  "Chính sách bảo hành & Đổi mới": "<Thời gian cam kết trả máy cho khách (Turnaround >"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Tách biệt kho linh kiện bảo hành và phân loại mức độ thiết yếu (VED)
  - Tạo mã kho riêng cho Linh kiện bảo hành/sửa chữa (tách khỏi hàng bán thương mại) và chuẩn hóa mã SKU gắn với Model thiết bị tương thích.
  - Phân loại linh kiện theo ma trận VED: V (Vital - hỏng là máy ngừng chạy, bắt buộc có sẵn), E (Essential - ảnh hưởng hiệu năng), D (Desirable - vỏ, phụ kiện trang trí có thể đặt khi cần).

### Bước 2: Dự báo nhu cầu linh kiện dựa trên Lượng máy đang lưu hành (Installed Base)
  - Tính nhu cầu dự kiến dựa trên: Số lượng máy còn hạn bảo hành trên thị trường nhân với Tỷ lệ hỏng hóc hàng năm của từng linh kiện.
  - Áp dụng mô hình phân phối Poisson hoặc phương pháp Min-Max cho các linh kiện nhóm Vital có tần suất hỏng thấp nhưng không thể để thiếu.

### Bước 3: Thiết lập cơ chế cấp phát, thu hồi xác cũ (Core Return) và bảo hành hãng
  - Áp dụng quy tắc '1 đổi 1 tại kho': Kỹ thuật viên xuất 1 linh kiện mới đi sửa bắt buộc phải hoàn trả lại 1 xác linh kiện hỏng cũ (trừ vật tư tiêu hao) để tránh gian lận tráo linh kiện.
  - Tập hợp xác linh kiện hỏng còn bảo hành hãng để gửi trả NCC đòi đền bù hoặc đổi mới (RMA Claim).

### Bước 4: Kiểm soát vòng đời linh kiện (Last Time Buy & End-of-Service)
  - Khi một dòng sản phẩm ngừng sản xuất (EOL), tính toán lượng linh kiện cần mua dự trữ lần cuối (Last Time Buy) đủ dùng cho đến hết hạn bảo hành của lô hàng bán ra sau cùng.
  - Thanh lý hoặc tái chế các linh kiện đã hết nghĩa vụ bảo hành (End-of-Service) để giải phóng mặt bằng kho.

### Bước 5: Đo lường hiệu suất dịch vụ hậu mãi
  - Theo dõi chỉ số Tỷ lệ có sẵn linh kiện ngay lần đầu (Parts Fill Rate) và Thời gian hoàn tất sửa chữa trung bình (MTTR / TAT).
  - Cập nhật tỷ lệ hỏng thực tế hàng quý để điều chỉnh lại mức Min-Max linh kiện và phản hồi chất lượng cho bộ phận Mua hàng/Sản xuất.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Nhu cầu linh kiện dự kiến năm = Tổng số thiết bị đang lưu hành (Installed Base) * Tỷ lệ hỏng hóc hàng năm của linh kiện đó (Failure Rate).
- Tỷ lệ đáp ứng linh kiện tại chỗ (First-Time Fix / Parts Fill Rate) = (Số ca bảo hành có sẵn linh kiện sửa ngay / Tổng số ca bảo hành phát sinh) * 100%. Mục tiêu >= 90% cho nhóm Vital.
- Quy tắc Thu hồi xác (Core Return Rule): Không cho phép đóng phiếu sửa chữa bảo hành nếu kỹ thuật viên chưa nộp lại linh kiện hỏng cũ về kho cách ly RMA.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Áp dụng công thức dự báo trung bình trượt thông thường (như hàng bán lẻ) cho linh kiện thay thế khiến hệ thống tính ra mức dự trữ bằng 0 cho các linh kiện quan trọng.
- [!] Không tách kho linh kiện bảo hành miễn phí với linh kiện bán dịch vụ tính phí dẫn đến hạch toán sai chi phí bảo hành và doanh thu.
- [!] Không thu hồi xác linh kiện hỏng nên nhân viên kỹ thuật có thể tuồn linh kiện mới ra ngoài bán lẻ hoặc mất quyền lợi bảo hành với hãng.

### Checklist đầu ra bắt buộc
- [ ] Danh mục Service BOM phân loại theo ma trận VED (Vital - Essential - Desirable) gắn với Model sản phẩm.
- [ ] Bảng tính mức tồn kho Min-Max linh kiện theo Installed Base và tỷ lệ hỏng hóc.
- [ ] Quy trình SOP Xuất linh kiện sửa chữa - Thu hồi xác cũ (Core Return) - Khiếu nại bảo hành hãng (RMA).
- [ ] Kế hoạch mua dự trữ lần cuối (Last Time Buy) và thanh lý linh kiện hết hạn bảo hành.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/rtl-after-sales-spare-parts-stock.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\rtl-after-sales-spare-parts-stock` (Windows) hoặc `~/.gemini/config/plugins/rtl-after-sales-spare-parts-stock` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/rtl-after-sales-spare-parts-stock/` vào `.agents/skills/rtl-after-sales-spare-parts-stock` hoặc `.claude/skills/rtl-after-sales-spare-parts-stock`.

### Cấu trúc tệp trong Repository
```text
rtl-after-sales-spare-parts-stock/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/rtl-after-sales-spare-parts-stock/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
