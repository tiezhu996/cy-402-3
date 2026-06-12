import { request } from "./request";
import type { ApiResponse, CaseTask } from "../types";
import type { TaskStatus } from "../types/enums";

export type TaskQuery = {
  status?: TaskStatus;
  assigneeId?: string;
};

export type TaskPayload = {
  title: string;
  description?: string | null;
  dueDate?: string | null;
  assigneeId?: string | null;
};

export async function listTasks(caseId: string, params?: TaskQuery) {
  const { data } = await request.get<ApiResponse<CaseTask[]>>(`/cases/${caseId}/tasks`, { params });
  return data.data;
}

export async function getTask(caseId: string, id: string) {
  const { data } = await request.get<ApiResponse<CaseTask>>(`/cases/${caseId}/tasks/${id}`);
  return data.data;
}

export async function createTask(caseId: string, payload: TaskPayload) {
  const { data } = await request.post<ApiResponse<CaseTask>>(`/cases/${caseId}/tasks`, payload);
  return data.data;
}

export async function updateTask(caseId: string, id: string, payload: Partial<TaskPayload>) {
  const { data } = await request.put<ApiResponse<CaseTask>>(`/cases/${caseId}/tasks/${id}`, payload);
  return data.data;
}

export async function updateTaskStatus(caseId: string, id: string, status: TaskStatus) {
  const { data } = await request.patch<ApiResponse<CaseTask>>(`/cases/${caseId}/tasks/${id}/status`, { status });
  return data.data;
}

export async function deleteTask(caseId: string, id: string) {
  const { data } = await request.delete<ApiResponse<{ success: boolean }>>(`/cases/${caseId}/tasks/${id}`);
  return data.data;
}
