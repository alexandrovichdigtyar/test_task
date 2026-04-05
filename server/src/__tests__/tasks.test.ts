import request from "supertest";
import { PrismaClient } from "@prisma/client";
import app from "../app";
import { TaskStatus, TaskPriority } from "../services/task-service";

const prisma = new PrismaClient();

describe("Tasks API", () => {
  beforeEach(async () => {
    await prisma.task.deleteMany();
  });

  afterAll(async () => {
    await prisma.task.deleteMany();
    await prisma.$disconnect();
  });

  describe("GET /api/tasks", () => {
    it("should return empty array when no tasks", async () => {
      const res = await request(app).get("/api/tasks");

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it("should return all tasks", async () => {
      await prisma.task.create({
        data: { title: "Test Task", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM },
      });

      const res = await request(app).get("/api/tasks");

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].title).toBe("Test Task");
    });

    it("should filter by status", async () => {
      await prisma.task.createMany({
        data: [
          { title: "Todo Task", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM },
          { title: "Done Task", status: TaskStatus.DONE, priority: TaskPriority.MEDIUM },
        ],
      });

      const res = await request(app).get("/api/tasks?status=done");

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].title).toBe("Done Task");
    });
  });

  describe("POST /api/tasks", () => {
    it("should create a task", async () => {
      const res = await request(app)
        .post("/api/tasks")
        .send({ title: "New Task", description: "Description", priority: TaskPriority.HIGH });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("New Task");
      expect(res.body.description).toBe("Description");
      expect(res.body.priority).toBe(TaskPriority.HIGH);
      expect(res.body.status).toBe(TaskStatus.BACKLOG);
    });

    it("should return 400 if title is missing", async () => {
      const res = await request(app).post("/api/tasks").send({ description: "No title" });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("title");
    });
  });

  describe("GET /api/tasks/:id", () => {
    it("should return task by id", async () => {
      const task = await prisma.task.create({
        data: { title: "Test Task", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM },
      });

      const res = await request(app).get(`/api/tasks/${task.id}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(task.id);
      expect(res.body.title).toBe("Test Task");
    });

    it("should return 404 if task not found", async () => {
      const res = await request(app).get("/api/tasks/nonexistent-id");

      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/tasks/:id", () => {
    it("should update a task", async () => {
      const task = await prisma.task.create({
        data: { title: "Old Title", status: TaskStatus.TODO, priority: TaskPriority.LOW },
      });

      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .send({ title: "New Title", status: TaskStatus.IN_PROGRESS });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("New Title");
      expect(res.body.status).toBe(TaskStatus.IN_PROGRESS);
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("should delete a task", async () => {
      const task = await prisma.task.create({
        data: { title: "To Delete", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM },
      });

      const res = await request(app).delete(`/api/tasks/${task.id}`);

      expect(res.status).toBe(204);

      const deleted = await prisma.task.findUnique({ where: { id: task.id } });
      expect(deleted).toBeNull();
    });
  });

  describe("POST /api/tasks/:id/subtasks", () => {
    it("should create a subtask", async () => {
      const parent = await prisma.task.create({
        data: { title: "Parent Task", status: TaskStatus.TODO, priority: TaskPriority.HIGH },
      });

      const res = await request(app)
        .post(`/api/tasks/${parent.id}/subtasks`)
        .send({ title: "Subtask" });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("Subtask");
      expect(res.body.parentId).toBe(parent.id);
    });
  });
});

describe("GET /health", () => {
  it("should return ok status", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
