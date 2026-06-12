import { Router } from "express";
import * as caseTaskController from "../controllers/case-task.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { auditLogInterceptor } from "../middlewares/audit-log.interceptor";
import { Permissions, permissionGuard, Roles, roleGuard } from "../middlewares/role.guard";
import { asyncHandler } from "../utils/async-handler";

const router = Router({ mergeParams: true });

router.use(authMiddleware);
router.get(
  "/",
  Permissions("task:read"),
  permissionGuard,
  asyncHandler(caseTaskController.list)
);
router.get(
  "/:id",
  Permissions("task:read"),
  permissionGuard,
  asyncHandler(caseTaskController.detail)
);
router.post(
  "/",
  Roles("admin", "lawyer"),
  roleGuard,
  Permissions("task:write"),
  permissionGuard,
  auditLogInterceptor("create", "CaseTask"),
  asyncHandler(caseTaskController.create)
);
router.put(
  "/:id",
  Roles("admin", "lawyer"),
  roleGuard,
  Permissions("task:write"),
  permissionGuard,
  auditLogInterceptor("update", "CaseTask"),
  asyncHandler(caseTaskController.update)
);
router.patch(
  "/:id/status",
  Roles("admin", "lawyer", "assistant"),
  roleGuard,
  Permissions("task:write"),
  permissionGuard,
  auditLogInterceptor("status_change", "CaseTask"),
  asyncHandler(caseTaskController.updateStatus)
);
router.delete(
  "/:id",
  Roles("admin", "lawyer"),
  roleGuard,
  Permissions("task:write"),
  permissionGuard,
  auditLogInterceptor("delete", "CaseTask"),
  asyncHandler(caseTaskController.remove)
);

export default router;
