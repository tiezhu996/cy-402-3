export enum TaskStatus {
  pending = "pending",
  in_progress = "in_progress",
  completed = "completed",
  cancelled = "cancelled"
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.pending]: "待处理",
  [TaskStatus.in_progress]: "进行中",
  [TaskStatus.completed]: "已完成",
  [TaskStatus.cancelled]: "已取消"
};
