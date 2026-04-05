import { Router } from "express";
import { aiController } from "./controller";
import { catchAsync, validate } from "../../common";
import {
  dailyPlanBodySchema,
  decomposeBodySchema,
  decomposeWithClarificationBodySchema,
  statusUpdateBodySchema,
  sprintRetroBodySchema,
} from "./schemas";

const router = Router();

router.route("/daily-plan").post(validate({ body: dailyPlanBodySchema }), catchAsync(aiController.dailyPlan));
router.route("/decompose").post(validate({ body: decomposeBodySchema }), catchAsync(aiController.decompose));
router.route("/decompose/clarify").post(validate({ body: decomposeWithClarificationBodySchema }), catchAsync(aiController.decomposeWithClarification));
router.route("/status-update").post(validate({ body: statusUpdateBodySchema }), catchAsync(aiController.statusUpdate));
router.route("/sprint-retro").post(validate({ body: sprintRetroBodySchema }), catchAsync(aiController.sprintRetro));

export default router;
