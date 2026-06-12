import type { Request, Response } from "express";
import { z } from "zod";
import type { TaskFilters } from "../services/case-task.service";
import * as caseTaskService from "../services/case-task.service";
import { HttpError } from "../utils/http-error";

const taskStatusSchema = z.enum(["pending", "in_progress", "completed", "cancelled"]);

const createTaskSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(2000).optional().nullable(),
  dueDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
  assigneeId: z.string().uuid().optional().nullable()
});

const updateTaskSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  dueDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
  assigneeId: z.string().uuid().optional().nullable()
});

const updateStatusSchema = z.object({
  status: taskStatusSchema
});

export async function list(req: Request, res: Response) {
  const { caseId } = req.params;
  const filters: TaskFilters = {
    status: typeof req.query.status === "string" ? taskStatusSchema.parse(req.query.status) : undefined,
    assigneeId: typeof req.query.assigneeId === "string" ? req.query.assigneeId : undefined
  };
  const data = await caseTaskService.listTasks(caseId, filters);
  res.json({ data });
}

export async function detail(req: Request, res: Response) {
  const { caseId, id } = req.params;
  const data = await caseTaskService.getTask(caseId, id);
  if (!data) {
    throw new HttpError(404, "Task not found");
  }
  res.json({ data });
}

export async function create(req: Request, res: Response) {
  const { caseId } = req.params;
  const input = createTaskSchema.parse(req.body);
  const data = await caseTaskService.createTask(caseId, input, req.user!.id);
  res.status(201).json({ data });
}

export async function update(req: Request, res: Response) {
  const { caseId, id } = req.params;
  const input = updateTaskSchema.parse(req.body);
  const data = await caseTaskService.updateTask(caseId, id, input);
  res.json({ data });
}

export async function updateStatus(req: Request, res: Response) {
  const { caseId, id } = req.params;
  const { status } = updateStatusSchema.parse(req.body);
  const data = await caseTaskService.updateTaskStatus(caseId, id, status);
  res.json({ data });
}

export async function remove(req: Request, res: Response) {
  const { caseId, id } = req.params;
  await caseTaskService.deleteTask(caseId, id);
  res.json({ data: { success: true } });
}
