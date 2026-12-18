#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="222"
SKILL_SLUG="rtl-after-sales-spare-parts-stock"
REPO_URL="https://github.com/vbc-official/rtl-after-sales-spare-parts-stock.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Danh sách sản phẩm đang bảo hành" "Tổng số lượng máy/thiết bị đã bán ra thị trường còn trong thời hạn bảo hành (Installed Base) theo từng model."
  printf '  - %s: %s\n' "Cấu trúc linh kiện (Service BOM)" "Danh sách các linh kiện hay hỏng (Wear & Tear parts như pin, bo mạch, gioăng, màn hình) và tỷ lệ hỏng hóc lịch sử (Failure Rate)."
  printf '  - %s: %s\n' "Lead Time nhập linh kiện" "Thời gian đặt mua linh kiện từ nhà máy/hãng (thường dài hơn hàng thương mại) và chi phí tồn kho."
  printf '  - %s: %s\n' "Chính sách bảo hành & Đổi mới" "Thời gian cam kết trả máy cho khách (Turnaround Time - TAT) và chính sách thu hồi xác linh kiện hỏng (Core Return)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Danh mục Service BOM phân loại theo ma trận VED (Vital - Essential - Desirable) gắn với Model sản phẩm."
  printf '%s\n' "2. [ ] Bảng tính mức tồn kho Min-Max linh kiện theo Installed Base và tỷ lệ hỏng hóc."
  printf '%s\n' "3. [ ] Quy trình SOP Xuất linh kiện sửa chữa - Thu hồi xác cũ (Core Return) - Khiếu nại bảo hành hãng (RMA)."
  printf '%s\n' "4. [ ] Kế hoạch mua dự trữ lần cuối (Last Time Buy) và thanh lý linh kiện hết hạn bảo hành."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
