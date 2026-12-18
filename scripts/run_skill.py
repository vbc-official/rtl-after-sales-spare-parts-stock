#!/usr/bin/env python3
"""Python runner and input validator for rtl-after-sales-spare-parts-stock."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "222",
  "slug": "rtl-after-sales-spare-parts-stock",
  "title": "Quản trị tồn kho linh kiện thay thế và vật tư bảo hành hậu mãi",
  "description": "Xây dựng chiến lược tồn kho riêng cho linh kiện thay thế và vật tư bảo hành (Service Parts Management) với nhu cầu gián đoạn (Intermittent Demand), đảm bảo SLA sửa chữa cho khách hàng mà không gây ứ đọng linh kiện lỗi thời.",
  "category": "Bán lẻ, POS, Kho vận & Chuỗi cung ứng",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Danh sách sản phẩm đang bảo hành",
      "detail": "Tổng số lượng máy/thiết bị đã bán ra thị trường còn trong thời hạn bảo hành (Installed Base) theo từng model."
    },
    {
      "field": "Cấu trúc linh kiện (Service BOM)",
      "detail": "Danh sách các linh kiện hay hỏng (Wear & Tear parts như pin, bo mạch, gioăng, màn hình) và tỷ lệ hỏng hóc lịch sử (Failure Rate)."
    },
    {
      "field": "Lead Time nhập linh kiện",
      "detail": "Thời gian đặt mua linh kiện từ nhà máy/hãng (thường dài hơn hàng thương mại) và chi phí tồn kho."
    },
    {
      "field": "Chính sách bảo hành & Đổi mới",
      "detail": "Thời gian cam kết trả máy cho khách (Turnaround Time - TAT) và chính sách thu hồi xác linh kiện hỏng (Core Return)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Tách biệt kho linh kiện bảo hành và phân loại mức độ thiết yếu (VED)",
      "actions": [
        "Tạo mã kho riêng cho Linh kiện bảo hành/sửa chữa (tách khỏi hàng bán thương mại) và chuẩn hóa mã SKU gắn với Model thiết bị tương thích.",
        "Phân loại linh kiện theo ma trận VED: V (Vital - hỏng là máy ngừng chạy, bắt buộc có sẵn), E (Essential - ảnh hưởng hiệu năng), D (Desirable - vỏ, phụ kiện trang trí có thể đặt khi cần)."
      ]
    },
    {
      "stepTitle": "Dự báo nhu cầu linh kiện dựa trên Lượng máy đang lưu hành (Installed Base)",
      "actions": [
        "Tính nhu cầu dự kiến dựa trên: Số lượng máy còn hạn bảo hành trên thị trường nhân với Tỷ lệ hỏng hóc hàng năm của từng linh kiện.",
        "Áp dụng mô hình phân phối Poisson hoặc phương pháp Min-Max cho các linh kiện nhóm Vital có tần suất hỏng thấp nhưng không thể để thiếu."
      ]
    },
    {
      "stepTitle": "Thiết lập cơ chế cấp phát, thu hồi xác cũ (Core Return) và bảo hành hãng",
      "actions": [
        "Áp dụng quy tắc '1 đổi 1 tại kho': Kỹ thuật viên xuất 1 linh kiện mới đi sửa bắt buộc phải hoàn trả lại 1 xác linh kiện hỏng cũ (trừ vật tư tiêu hao) để tránh gian lận tráo linh kiện.",
        "Tập hợp xác linh kiện hỏng còn bảo hành hãng để gửi trả NCC đòi đền bù hoặc đổi mới (RMA Claim)."
      ]
    },
    {
      "stepTitle": "Kiểm soát vòng đời linh kiện (Last Time Buy & End-of-Service)",
      "actions": [
        "Khi một dòng sản phẩm ngừng sản xuất (EOL), tính toán lượng linh kiện cần mua dự trữ lần cuối (Last Time Buy) đủ dùng cho đến hết hạn bảo hành của lô hàng bán ra sau cùng.",
        "Thanh lý hoặc tái chế các linh kiện đã hết nghĩa vụ bảo hành (End-of-Service) để giải phóng mặt bằng kho."
      ]
    },
    {
      "stepTitle": "Đo lường hiệu suất dịch vụ hậu mãi",
      "actions": [
        "Theo dõi chỉ số Tỷ lệ có sẵn linh kiện ngay lần đầu (Parts Fill Rate) và Thời gian hoàn tất sửa chữa trung bình (MTTR / TAT).",
        "Cập nhật tỷ lệ hỏng thực tế hàng quý để điều chỉnh lại mức Min-Max linh kiện và phản hồi chất lượng cho bộ phận Mua hàng/Sản xuất."
      ]
    }
  ],
  "rules": [
    "Nhu cầu linh kiện dự kiến năm = Tổng số thiết bị đang lưu hành (Installed Base) * Tỷ lệ hỏng hóc hàng năm của linh kiện đó (Failure Rate).",
    "Tỷ lệ đáp ứng linh kiện tại chỗ (First-Time Fix / Parts Fill Rate) = (Số ca bảo hành có sẵn linh kiện sửa ngay / Tổng số ca bảo hành phát sinh) * 100%. Mục tiêu >= 90% cho nhóm Vital.",
    "Quy tắc Thu hồi xác (Core Return Rule): Không cho phép đóng phiếu sửa chữa bảo hành nếu kỹ thuật viên chưa nộp lại linh kiện hỏng cũ về kho cách ly RMA."
  ],
  "pitfalls": [
    "Áp dụng công thức dự báo trung bình trượt thông thường (như hàng bán lẻ) cho linh kiện thay thế khiến hệ thống tính ra mức dự trữ bằng 0 cho các linh kiện quan trọng.",
    "Không tách kho linh kiện bảo hành miễn phí với linh kiện bán dịch vụ tính phí dẫn đến hạch toán sai chi phí bảo hành và doanh thu.",
    "Không thu hồi xác linh kiện hỏng nên nhân viên kỹ thuật có thể tuồn linh kiện mới ra ngoài bán lẻ hoặc mất quyền lợi bảo hành với hãng."
  ],
  "checklist": [
    "Danh mục Service BOM phân loại theo ma trận VED (Vital - Essential - Desirable) gắn với Model sản phẩm.",
    "Bảng tính mức tồn kho Min-Max linh kiện theo Installed Base và tỷ lệ hỏng hóc.",
    "Quy trình SOP Xuất linh kiện sửa chữa - Thu hồi xác cũ (Core Return) - Khiếu nại bảo hành hãng (RMA).",
    "Kế hoạch mua dự trữ lần cuối (Last Time Buy) và thanh lý linh kiện hết hạn bảo hành."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
