import { DatePicker, Form, Input, Modal, Select, message } from "antd";
import { useEffect } from "react";
import { useCaseTaskStore } from "../../stores/case-task";
import { useUserStore } from "../../stores/user";
import type { CaseTask } from "../../types";
import type { TaskPayload } from "../../api/case-task";

type TaskModalProps = {
  open: boolean;
  caseId: string;
  editingTask: CaseTask | null;
  onCancel: () => void;
  onSuccess?: () => void;
};

export function TaskModal({ open, caseId, editingTask, onCancel, onSuccess }: TaskModalProps) {
  const [form] = Form.useForm();
  const { createTask, updateTask } = useCaseTaskStore();
  const { users, fetchUsers } = useUserStore();
  const isEdit = !!editingTask;

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (open) {
      if (editingTask) {
        form.setFieldsValue({
          title: editingTask.title,
          description: editingTask.description,
          dueDate: editingTask.dueDate ? new Date(editingTask.dueDate) : null,
          assigneeId: editingTask.assigneeId
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, editingTask, form]);

  async function handleOk() {
    try {
      const values = await form.validateFields();
      const payload: TaskPayload = {
        title: values.title,
        description: values.description || null,
        dueDate: values.dueDate ? values.dueDate.toISOString() : null,
        assigneeId: values.assigneeId || null
      };

      if (isEdit && editingTask) {
        await updateTask(caseId, editingTask.id, payload);
        message.success("任务已更新");
      } else {
        await createTask(caseId, payload);
        message.success("任务已创建");
      }
      onSuccess?.();
      onCancel();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Modal
      title={isEdit ? "编辑任务" : "新建任务"}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      okText={isEdit ? "保存" : "创建"}
      cancelText="取消"
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item
          label="任务标题"
          name="title"
          rules={[{ required: true, message: "请输入任务标题" }, { min: 2, max: 200, message: "标题长度应在 2-200 字符之间" }]}
        >
          <Input placeholder="请输入任务标题" maxLength={200} showCount />
        </Form.Item>
        <Form.Item label="任务描述" name="description">
          <Input.TextArea rows={3} placeholder="请输入任务描述（可选）" maxLength={2000} showCount />
        </Form.Item>
        <Form.Item label="截止日期" name="dueDate">
          <DatePicker style={{ width: "100%" }} placeholder="请选择截止日期（可选）" />
        </Form.Item>
        <Form.Item label="指派律师" name="assigneeId">
          <Select
            placeholder="请选择指派律师（可选）"
            allowClear
            options={users.map((u) => ({
              label: `${u.name}${u.primaryRole ? ` (${u.primaryRole})` : ""}`,
              value: u.id
            }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
