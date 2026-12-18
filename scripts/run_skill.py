#!/usr/bin/env python3
"""Python runner and input validator for tax-einvoice-error-adjustment."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "032",
  "slug": "tax-einvoice-error-adjustment",
  "title": "Xử lý hóa đơn điện tử sai sót (Mẫu 04/SS-HĐĐT, điều chỉnh và thay thế)",
  "description": "Hướng dẫn quy trình chuẩn xử lý hóa đơn điện tử lập sai thông tin, sai mã số thuế, sai số tiền hoặc sai thuế suất theo Nghị định 70/2025/NĐ-CP: phân biệt khi nào lập biên bản thỏa thuận, xuất hóa đơn điều chỉnh, thay thế và nộp Mẫu 04/SS-HĐĐT.",
  "category": "Thuế & Kế toán Doanh nghiệp 2026",
  "language": "vi",
  "nd30Compliant": true,
  "inputsRequired": [
    {
      "field": "Hóa đơn gốc bị sai",
      "detail": "Ký hiệu, số hóa đơn, ngày lập, mã CQT, trạng thái đã gửi người mua và đã kê khai thuế hay chưa."
    },
    {
      "field": "Nội dung sai sót cụ thể",
      "detail": "Sai tên/địa chỉ (không sai MST) hay sai MST, số tiền, thuế suất, tiền thuế, tên hàng hóa."
    },
    {
      "field": "Văn bản thỏa thuận hai bên",
      "detail": "Biên bản thỏa thuận ghi rõ nội dung sai sót giữa người bán và người mua (nếu người mua là DN/tổ chức)."
    },
    {
      "field": "Tình trạng kê khai thuế",
      "detail": "Bên bán và bên mua đã kê khai hóa đơn gốc vào kỳ thuế nào."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Phân loại mức độ sai sót của hóa đơn gốc",
      "actions": [
        "Nhóm 1: Chỉ sai tên, địa chỉ người mua nhưng KHÔNG sai mã số thuế và các nội dung khác -> Không phải lập lại hóa đơn.",
        "Nhóm 2: Sai mã số thuế, sai số tiền, sai thuế suất, sai tiền thuế hoặc sai hàng hóa quy cách/chất lượng."
      ]
    },
    {
      "stepTitle": "Thực hiện xử lý Nhóm 1 (sai tên, địa chỉ)",
      "actions": [
        "Thông báo cho người mua về việc hóa đơn có sai sót tên/địa chỉ và không phải lập lại hóa đơn.",
        "Gửi Thông báo hóa đơn điện tử có sai sót Mẫu 04/SS-HĐĐT đến cơ quan thuế."
      ]
    },
    {
      "stepTitle": "Thực hiện xử lý Nhóm 2 (điều chỉnh hoặc thay thế)",
      "actions": [
        "Lập văn bản thỏa thuận giữa người bán và người mua ghi rõ nội dung sai sót trước khi lập hóa đơn điều chỉnh hoặc thay thế (nếu người mua là tổ chức/DN).",
        "Chọn lập HĐĐT điều chỉnh (ghi rõ 'Điều chỉnh cho hóa đơn Mẫu số... Ký hiệu... Số... ngày...', điều chỉnh tăng ghi dương, giảm ghi âm) HOẶC lập HĐĐT thay thế (ghi rõ 'Thay thế cho hóa đơn...')."
      ]
    },
    {
      "stepTitle": "Kiểm soát việc gửi Mẫu 04/SS-HĐĐT",
      "actions": [
        "Gửi Mẫu 04/SS-HĐĐT cho cơ quan thuế đúng thời hạn khi thuộc trường hợp bắt buộc thông báo sai sót (ví dụ sai tên/địa chỉ hoặc hủy hóa đơn theo quy định chuyển tiếp).",
        "Lưu ý: Khi lập hóa đơn điều chỉnh hoặc thay thế thì thực hiện theo quy định NĐ 70/2025 (kiểm tra trạng thái tiếp nhận của Cổng CQT)."
      ]
    },
    {
      "stepTitle": "Kê khai thuế GTGT đối với hóa đơn điều chỉnh và thay thế",
      "actions": [
        "Xác định kỳ kê khai: hóa đơn điều chỉnh/thay thế làm thay đổi nghĩa vụ thuế của kỳ gốc hay kê khai vào kỳ phát sinh tùy theo bản chất sai sót hay trả lại hàng/chiết khấu thương mại.",
        "Thực hiện khai bổ sung 01/KHBS cho kỳ gốc nếu thuộc trường hợp sai sót doanh thu/thuế của kỳ đã qua."
      ]
    }
  ],
  "rules": [
    "Hóa đơn điều chỉnh: Điều chỉnh tăng ghi dấu dương (+), điều chỉnh giảm ghi dấu âm (-) đúng với thực tế điều chỉnh.",
    "Nếu đã chọn phương pháp điều chỉnh cho một hóa đơn sai sót thì các lần xử lý tiếp theo (nếu có) cho hóa đơn đó cũng phải dùng phương pháp điều chỉnh.",
    "Sai tên/địa chỉ (đúng MST) -> Thông báo người mua + Gửi 04/SS-HĐĐT, KHÔNG xuất lại hóa đơn."
  ],
  "pitfalls": [
    "Vẫn thực hiện 'hủy hóa đơn' tùy tiện đối với hóa đơn đã gửi người mua thay vì lập biên bản thỏa thuận và xuất hóa đơn điều chỉnh/thay thế theo NĐ 70/2025.",
    "Lập hóa đơn điều chỉnh hoặc thay thế nhưng quên lập văn bản thỏa thuận có chữ ký hai bên trước khi xuất.",
    "Kê khai sai kỳ đối với hóa đơn điều chỉnh giảm do sai sót (phải khai bổ sung vào kỳ gốc) so với hóa đơn trả lại hàng (kê vào kỳ phát sinh trả hàng)."
  ],
  "checklist": [
    "Biên bản thỏa thuận điều chỉnh/thay thế hóa đơn điện tử có đủ chữ ký hai bên.",
    "Hóa đơn điện tử điều chỉnh hoặc thay thế hợp lệ có dòng tham chiếu chuẩn.",
    "Thông báo Mẫu 04/SS-HĐĐT kèm thông điệp tiếp nhận thành công từ Cổng HĐĐT.",
    "Bút toán hạch toán điều chỉnh doanh thu/chi phí/thuế GTGT và tờ khai bổ sung (nếu có)."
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
