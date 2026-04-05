import { Request, Response } from "express";
import { aiAgentService } from "../../services/ai-service";
import type { z } from "zod";
import type {
  dailyPlanBodySchema,
  decomposeBodySchema,
  decomposeWithClarificationBodySchema,
  statusUpdateBodySchema,
  sprintRetroBodySchema,
} from "./schemas";

type DailyPlanBody = z.infer<typeof dailyPlanBodySchema>;
type DecomposeBody = z.infer<typeof decomposeBodySchema>;
type DecomposeWithClarificationBody = z.infer<typeof decomposeWithClarificationBodySchema>;
type StatusUpdateBody = z.infer<typeof statusUpdateBodySchema>;
type SprintRetroBody = z.infer<typeof sprintRetroBodySchema>;

export const aiController = {
  async dailyPlan(req: Request<object, object, DailyPlanBody>, res: Response) {
    const { tasks, language } = req.body;
    const result = await aiAgentService.getDailyPlan(tasks, language);
    res.json(result);
  },

  async decompose(req: Request<object, object, DecomposeBody>, res: Response) {
    const { title, description, language } = req.body;
    const result = await aiAgentService.decomposeTask(title, description, language);
    res.json(result);
  },

  async decomposeWithClarification(
    req: Request<object, object, DecomposeWithClarificationBody>,
    res: Response
  ) {
    const { title, description, clarificationAnswers, language } = req.body;
    const result = await aiAgentService.decomposeWithClarification(
      title,
      description,
      clarificationAnswers,
      language
    );
    res.json(result);
  },

  async statusUpdate(req: Request<object, object, StatusUpdateBody>, res: Response) {
    const { task, language } = req.body;
    const result = await aiAgentService.generateStatusUpdate(task, language);
    res.json(result);
  },

  async sprintRetro(req: Request<object, object, SprintRetroBody>, res: Response) {
    const { tasks, dateFrom, dateTo, language } = req.body;
    const result = await aiAgentService.getSprintRetro(tasks, dateFrom, dateTo, language);
    res.json(result);
  },
};
