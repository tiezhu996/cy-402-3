import type { TaskStatus } from "@prisma/client";
import { prisma } from "../utils/prisma";

export type TaskFilters = {
  status?: TaskStatus;
  assigneeId?: string;
};

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true, primaryRole: true } },
  creator: { select: { id: true, name: true, email: true, primaryRole: true } },
  case: { select: { id: true, caseNo: true, title: true } }
};

export async function listTasks(caseId: string, filters: TaskFilters) {
  return prisma.caseTask.findMany({
    where: {
      caseId,
      status: filters.status,
      assigneeId: filters.assigneeId
    },
    include: taskInclude,
    orderBy: [{ status: "asc" as const }, { createdAt: "desc" as const }]
  });
}

export async function getTask(caseId: string, id: string) {
  return prisma.caseTask.findUnique({
    where: { id, caseId },
    include: taskInclude
  });
}

export async function createTask(
  caseId: string,
  input: {
    title: string;
    description?: string | null;
    dueDate?: string | null;
    assigneeId?: string | null;
  },
  creatorId: string
) {
  return prisma.caseTask.create({
    data: {
      caseId,
      title: input.title,
      description: input.description,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      assigneeId: input.assigneeId,
      creatorId
    },
    include: taskInclude
  });
}

export async function updateTask(
  caseId: string,
  id: string,
  input: {
    title?: string;
    description?: string | null;
    dueDate?: string | null;
    assigneeId?: string | null;
  }
) {
  return prisma.caseTask.update({
    where: { id, caseId },
    data: {
      title: input.title,
      description: input.description,
      dueDate: input.dueDate !== undefined ? (input.dueDate ? new Date(input.dueDate) : null) : undefined,
      assigneeId: input.assigneeId
    },
    include: taskInclude
  });
}

export async function updateTaskStatus(
  caseId: string,
  id: string,
  status: TaskStatus
) {
  return prisma.caseTask.update({
    where: { id, caseId },
    data: {
      status,
      completedAt: status === "completed" ? new Date() : null
    },
    include: taskInclude
  });
}

export async function deleteTask(caseId: string, id: string) {
  return prisma.caseTask.delete({
    where: { id, caseId }
  });
}
