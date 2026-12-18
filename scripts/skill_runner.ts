import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
