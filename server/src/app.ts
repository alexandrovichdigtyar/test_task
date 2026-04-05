import express from "express";
import cors from "cors";
import taskRoutes from "./routes/tasks";
import aiRoutes from "./routes/ai";
import { API_ROUTES, AppError, HttpStatus, globalErrorHandler } from "./common";

const app = express();

app.use(cors());
app.use(express.json());

app.use(API_ROUTES.TASKS, taskRoutes);
app.use(API_ROUTES.AI, aiRoutes);

app.get(API_ROUTES.HEALTH, (_req, res) => {
  res.json({ status: "ok" });
});

app.use((req, _res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl}`, HttpStatus.NOT_FOUND));
});

app.use(globalErrorHandler);

export default app;
