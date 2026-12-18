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
