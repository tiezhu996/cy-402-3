import { Tag } from "antd";
import { BillingStatusLabels, CaseStatusLabels, TaskStatusLabels } from "../../types/enums";
import type { BillingStatus, CaseStatus, TaskStatus } from "../../types/enums";

const colorMap: Record<string, string> = {
  filed: "gold",
  investigating: "cyan",
  hearing: "volcano",
  closed: "green",
  archived: "default",
  pending: "orange",
  paid: "green",
  invoiced: "blue",
  voided: "default",
  in_progress: "processing",
  completed: "success",
  cancelled: "default"
};

export function StatusBadge({ status }: { status: CaseStatus | BillingStatus | TaskStatus }) {
  const labels: Record<string, string> = { ...CaseStatusLabels, ...BillingStatusLabels, ...TaskStatusLabels };
  return <Tag color={colorMap[status]}>{labels[status] ?? status}</Tag>;
}

