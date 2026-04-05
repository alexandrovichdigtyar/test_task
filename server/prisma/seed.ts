import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysAgo(days: number, hours = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(d.getHours() - hours);
  return d;
}

async function main() {
  await prisma.task.deleteMany();

  const authTask = await prisma.task.create({
    data: {
      title: "Implement user authentication",
      description: "Add JWT-based auth with login/register endpoints and middleware",
      status: "in-progress",
      priority: 3,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Create login endpoint",
        description: "POST /api/auth/login with email/password",
        status: "done",
        priority: 3,
        parentId: authTask.id,
        createdAt: daysAgo(3),
        updatedAt: daysAgo(2),
      },
      {
        title: "Create register endpoint",
        description: "POST /api/auth/register with validation",
        status: "done",
        priority: 3,
        parentId: authTask.id,
        createdAt: daysAgo(3),
        updatedAt: daysAgo(2),
      },
      {
        title: "Add auth middleware",
        description: "Protect routes with JWT verification",
        status: "in-progress",
        priority: 3,
        parentId: authTask.id,
        createdAt: daysAgo(3),
        updatedAt: daysAgo(0, 5),
      },
    ],
  });

  await prisma.task.create({
    data: {
      title: "Set up CI/CD pipeline",
      description: "Configure GitHub Actions for automated testing and deployment",
      status: "done",
      priority: 2,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
  });

  await prisma.task.create({
    data: {
      title: "Design database schema for notifications",
      description: "Create ERD for push/email notification system",
      status: "cancelled",
      priority: 2,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
  });

  await prisma.task.create({
    data: {
      title: "Research WebSocket libraries",
      description: "Compare Socket.io vs ws vs Bun WebSocket for real-time features",
      status: "done",
      priority: 1,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
    },
  });

  await prisma.task.create({
    data: {
      title: "Fix memory leak in task polling",
      description: "useEffect cleanup missing in TaskList component causing memory leak on unmount",
      status: "done",
      priority: 3,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
  });

  const apiRefactor = await prisma.task.create({
    data: {
      title: "Refactor API error handling",
      description: "Migrate from inline try/catch to centralized error handler with AppError classes",
      status: "done",
      priority: 2,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Create AppError base class",
        status: "done",
        priority: 2,
        parentId: apiRefactor.id,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      {
        title: "Add global error handler middleware",
        status: "done",
        priority: 2,
        parentId: apiRefactor.id,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
    ],
  });

  await prisma.task.create({
    data: {
      title: "Add rate limiting to API endpoints",
      description: "Prevent abuse with express-rate-limit, 100 req/min per IP",
      status: "blocked",
      priority: 3,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.create({
    data: {
      title: "Write unit tests for task service",
      description: "Cover CRUD operations, edge cases, and error scenarios",
      status: "in-progress",
      priority: 2,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(0, 8),
    },
  });

  await prisma.task.create({
    data: {
      title: "Update project README",
      description: "Add setup instructions, API docs, architecture overview",
      status: "cancelled",
      priority: 1,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.create({
    data: {
      title: "Investigate slow query on tasks list",
      description: "GET /api/tasks takes 800ms+ with 500 records — need index or pagination",
      status: "cancelled",
      priority: 2,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.create({
    data: {
      title: "Add dark mode support",
      description: "Implement theme toggle with next-themes and persist preference",
      status: "todo",
      priority: 1,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.create({
    data: {
      title: "Implement task drag-and-drop",
      description: "Add DnD to Kanban board for status changes using @dnd-kit",
      status: "in-progress",
      priority: 3,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(0, 3),
    },
  });

  await prisma.task.create({
    data: {
      title: "Add pagination to task list API",
      description: "Support limit/offset query params with total count in response",
      status: "todo",
      priority: 2,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  });

  await prisma.task.create({
    data: {
      title: "Fix mobile responsive layout",
      description: "Kanban board overflows on screens <768px, need horizontal scroll or stack",
      status: "in-review",
      priority: 2,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(0, 6),
    },
  });

  await prisma.task.create({
    data: {
      title: "Add loading skeletons to all pages",
      description: "Replace spinners with skeleton UI for better perceived performance",
      status: "done",
      priority: 1,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(0, 10),
    },
  });

  await prisma.task.create({
    data: {
      title: "Set up error tracking with Sentry",
      description: "Integrate Sentry SDK for both client and server error monitoring",
      status: "backlog",
      priority: 2,
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
    },
  });

  await prisma.task.create({
    data: {
      title: "Add E2E tests with Playwright",
      description: "Cover critical user flows: create task, change status, AI features",
      status: "backlog",
      priority: 1,
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
    },
  });

  await prisma.task.create({
    data: {
      title: "Optimize bundle size",
      description: "Analyze with next/bundle-analyzer — current 450KB gzipped is too much",
      status: "todo",
      priority: 2,
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
    },
  });

  const count = await prisma.task.count();
  console.log(`Seeded ${count} tasks successfully`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
