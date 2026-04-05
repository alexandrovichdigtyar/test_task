import { Router } from "express";
import { taskController } from "./controller";
import { catchAsync, validate } from "../../common";
import {
  getTasksQuerySchema,
  taskIdParamsSchema,
  createTaskBodySchema,
  updateTaskBodySchema,
  createSubtaskBodySchema,
} from "./schemas";

const router = Router();

router
  .route("/")
  .get(validate({ query: getTasksQuerySchema }), catchAsync(taskController.getAll))
  .post(validate({ body: createTaskBodySchema }), catchAsync(taskController.create));

router
  .route("/:id")
  .get(validate({ params: taskIdParamsSchema }), catchAsync(taskController.getById))
  .put(
    validate({ params: taskIdParamsSchema, body: updateTaskBodySchema }),
    catchAsync(taskController.update)
  )
  .delete(validate({ params: taskIdParamsSchema }), catchAsync(taskController.delete));

router
  .route("/:id/subtasks")
  .post(
    validate({ params: taskIdParamsSchema, body: createSubtaskBodySchema }),
    catchAsync(taskController.createSubtask)
  );

export default router;
