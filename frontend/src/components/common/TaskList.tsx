import { Button, Checkbox, Dropdown, Empty, MenuProps, Progress, Select, Space, Tooltip, Typography, message } from "antd";
import { MoreOutlined, PlusOutlined } from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { useCaseTaskStore } from "../../stores/case-task";
import { useUserStore } from "../../stores/user";
import type { CaseTask } from "../../types";
import { TaskStatusLabels } from "../../types/enums";
import type { TaskStatus } from "../../types/enums";
import { formatDate } from "../../utils/format";
import { PermissionGate } from "../../directives/permission";
import { StatusBadge } from "./StatusBadge";

type TaskListProps = {
  caseId: string;
  onAddTask: () => void;
  onEditTask: (task: CaseTask) => void;
};

const statusOptions: { label: string; value: TaskStatus }[] = [
  { label: "全部", value: "pending" as TaskStatus },
  { label: "待处理", value: "pending" },
  { label: "进行中", value: "in_progress" },
  { label: "已完成", value: "completed" },
  { label: "已取消", value: "cancelled" }
];

export function TaskList({ caseId, onAddTask, onEditTask }: TaskListProps) {
  const { tasks, loading, fetchTasks, updateTaskStatus, deleteTask } = useCaseTaskStore();
  const { users, fetchUsers } = useUserStore();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string | "all">("all");

  useEffect(() => {
    void fetchTasks(caseId);
    void fetchUsers();
  }, [caseId, fetchTasks, fetchUsers]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (assigneeFilter !== "all" && task.assigneeId !== assigneeFilter) return false;
      return true;
    });
  }, [tasks, statusFilter, assigneeFilter]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const pending = tasks.filter((t) => t.status === "pending").length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, percent };
  }, [tasks]);

  async function handleToggleComplete(task: CaseTask, checked: boolean) {
    try {
      await updateTaskStatus(caseId, task.id, checked ? "completed" : "pending");
      message.success(checked ? "任务已完成" : "任务已恢复");
    } catch {
      message.error("操作失败");
    }
  }

  async function handleStatusChange(task: CaseTask, status: TaskStatus) {
    try {
      await updateTaskStatus(caseId, task.id, status);
      message.success("状态已更新");
    } catch {
      message.error("操作失败");
    }
  }

  async function handleDelete(task: CaseTask) {
    try {
      await deleteTask(caseId, task.id);
      message.success("任务已删除");
    } catch {
      message.error("删除失败");
    }
  }

  function getMenuItems(task: CaseTask): MenuProps["items"] {
    return [
      {
        key: "edit",
        label: "编辑",
        onClick: () => onEditTask(task)
      },
      {
        key: "status",
        label: "状态",
        children: (Object.keys(TaskStatusLabels) as TaskStatus[]).map((s) => ({
          key: s,
          label: TaskStatusLabels[s],
          onClick: () => handleStatusChange(task, s)
        }))
      },
      { type: "divider" },
      {
        key: "delete",
        label: (
          <span style={{ color: "#ff4d4f" }}>删除</span>
        ),
        onClick: () => handleDelete(task)
      }
    ];
  }

  function isOverdue(task: CaseTask) {
    if (!task.dueDate || task.status === "completed" || task.status === "cancelled") return false;
    return new Date(task.dueDate) < new Date();
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Progress
          percent={stats.percent}
          size="small"
          format={(percent) => `${stats.completed}/${stats.total} 已完成 (${percent}%)`}
        />
        <Space size="middle" style={{ marginTop: 8, fontSize: 13 }}>
          <span style={{ color: "#faad14" }}>待处理: {stats.pending}</span>
          <span style={{ color: "#1890ff" }}>进行中: {stats.inProgress}</span>
          <span style={{ color: "#52c41a" }}>已完成: {stats.completed}</span>
        </Space>
      </div>

      <Space style={{ marginBottom: 16, width: "100%", justifyContent: "space-between" }} wrap>
        <Space wrap>
          <Select
            style={{ width: 140 }}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { label: "全部状态", value: "all" },
              ...statusOptions.filter((o) => o.label !== "全部")
            ]}
          />
          <Select
            style={{ width: 160 }}
            value={assigneeFilter}
            onChange={(value) => setAssigneeFilter(value)}
            options={[
              { label: "全部指派人", value: "all" },
              ...users.map((u) => ({ label: u.name, value: u.id }))
            ]}
          />
        </Space>
        <PermissionGate permission="task:write">
          <Button type="primary" icon={<PlusOutlined />} onClick={onAddTask}>
            新建任务
          </Button>
        </PermissionGate>
      </Space>

      {loading ? (
        <div>加载中...</div>
      ) : filteredTasks.length === 0 ? (
        <Empty description="暂无任务" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="meta-row"
              style={{
                padding: "12px 16px",
                borderRadius: 8,
                border: "1px solid #f0f0f0",
                background: task.status === "completed" ? "#fafafa" : "#fff",
                opacity: task.status === "cancelled" ? 0.6 : 1
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, width: "100%" }}>
                <Checkbox
                  checked={task.status === "completed"}
                  disabled={task.status === "cancelled"}
                  onChange={(e) => handleToggleComplete(task, e.target.checked)}
                  style={{ marginTop: 2 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <Typography.Text
                      strong
                      style={{
                        textDecoration: task.status === "completed" || task.status === "cancelled" ? "line-through" : "none",
                        color: task.status === "completed" ? "#8c8c8c" : undefined
                      }}
                    >
                      {task.title}
                    </Typography.Text>
                    <StatusBadge status={task.status} />
                    {isOverdue(task) && (
                      <Tooltip title="已逾期">
                        <span style={{ color: "#ff4d4f", fontSize: 12 }}>● 已逾期</span>
                      </Tooltip>
                    )}
                  </div>
                  {task.description && (
                    <Typography.Text type="secondary" style={{ fontSize: 13, display: "block", marginTop: 4 }}>
                      {task.description}
                    </Typography.Text>
                  )}
                  <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 12, color: "#8c8c8c", flexWrap: "wrap" }}>
                    <span>指派: {task.assignee?.name || "未指派"}</span>
                    <span>截止: {formatDate(task.dueDate)}</span>
                    <span>创建人: {task.creator?.name}</span>
                    {task.completedAt && <span>完成: {formatDate(task.completedAt)}</span>}
                  </div>
                </div>
                <PermissionGate permission="task:write">
                  <Dropdown menu={{ items: getMenuItems(task) }} trigger={["click"]} placement="bottomRight">
                    <Button type="text" icon={<MoreOutlined />} />
                  </Dropdown>
                </PermissionGate>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
