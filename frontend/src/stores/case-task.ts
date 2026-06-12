import { create } from "zustand";
import * as caseTaskApi from "../api/case-task";
import type { TaskPayload, TaskQuery } from "../api/case-task";
import type { CaseTask } from "../types";
import type { TaskStatus } from "../types/enums";

type CaseTaskState = {
  tasks: CaseTask[];
  loading: boolean;
  fetchTasks: (caseId: string, params?: TaskQuery) => Promise<void>;
  createTask: (caseId: string, payload: TaskPayload) => Promise<CaseTask>;
  updateTask: (caseId: string, id: string, payload: Partial<TaskPayload>) => Promise<CaseTask>;
  updateTaskStatus: (caseId: string, id: string, status: TaskStatus) => Promise<CaseTask>;
  deleteTask: (caseId: string, id: string) => Promise<void>;
};

export const useCaseTaskStore = create<CaseTaskState>((set, get) => ({
  tasks: [],
  loading: false,
  async fetchTasks(caseId, params) {
    set({ loading: true });
    try {
      set({ tasks: await caseTaskApi.listTasks(caseId, params) });
    } finally {
      set({ loading: false });
    }
  },
  async createTask(caseId, payload) {
    const task = await caseTaskApi.createTask(caseId, payload);
    set({ tasks: [task, ...get().tasks] });
    return task;
  },
  async updateTask(caseId, id, payload) {
    const task = await caseTaskApi.updateTask(caseId, id, payload);
    set({
      tasks: get().tasks.map((t) => (t.id === id ? task : t))
    });
    return task;
  },
  async updateTaskStatus(caseId, id, status) {
    const task = await caseTaskApi.updateTaskStatus(caseId, id, status);
    set({
      tasks: get().tasks.map((t) => (t.id === id ? task : t))
    });
    return task;
  },
  async deleteTask(caseId, id) {
    await caseTaskApi.deleteTask(caseId, id);
    set({
      tasks: get().tasks.filter((t) => t.id !== id)
    });
  }
}));
