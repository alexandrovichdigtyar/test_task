# DevLog — Task Tracker

Full-stack Kanban board with AI agents for task prioritization, decomposition, status updates, and sprint retrospectives.

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query
- **Backend:** Express 5, TypeScript, Prisma, SQLite, Zod
- **AI:** OpenAI GPT API (multi-step agent architecture)

## Quick Start

```bash
npm install        # installs root, server, and client dependencies
npm run dev        # creates DB on first run, starts server (:3001) and client (:3000)
```

After first run, edit `server/.env` and replace the placeholder with your OpenAI API key:

```
OPENAI_API_KEY=sk-your-real-key-here
```

CRUD works without a key. AI features require a valid key. The `.env.example` is at `server/.env.example`.

## AI Agents

- **Daily Planner** — recommends tasks for today based on priority, age, and status
- **Decompose** — breaks a task into subtasks; asks clarifying questions if description is vague
- **Status Update** — generates Slack-style async updates from task context
- **Sprint Retro** — analyzes activity over a period, detects patterns, gives recommendations

## Trade-offs & Conscious Decisions

**Auth.** No authentication/authorization — the purpose of this assignment is to demonstrate architecture and AI agents, not auth flows. Adding JWT/sessions would add complexity without showcasing anything new.

**Deploy.** No Docker, CI/CD, or hosted version. The assignment asks for a locally runnable app — that's what I focused on. The monorepo structure with separate `client/` and `server/` was chosen so everything lives in one place and is easy to launch (two `npm run dev` commands).

**Separate backend.** I could have used Next.js API routes + a JSON file, but I wanted to show how I build backend architecture as a full-stack developer — proper layering (routes → controllers → services), error handling patterns, validation middleware.

**SQLite over PostgreSQL.** I like Postgres, but SQLite is zero-config and perfect for a local-first assignment. Switching to Postgres is a one-line change in `schema.prisma`.

**No Drag & Drop on Kanban.** Would be a natural UX improvement, but it adds significant logic (optimistic updates, reorder persistence) that doesn't demonstrate anything required by the assignment.

**No WebSockets.** Real-time updates would be ideal for a Kanban board, but the added complexity wasn't justified within the time constraints. Data stays fresh via TanStack Query refetching.

**No rate limiting / caching for AI.** Rate limiting and response caching for AI endpoints would be valuable in production, but I prioritized the quality of the AI features themselves over infrastructure around them.

**Extended statuses (8 instead of 3).** I deliberately expanded the workflow to backlog → todo → in-progress → blocked → in-review → QA → done → cancelled. With only 3 statuses the AI agents have little to analyze — more statuses make prioritization, retro analysis, and status updates genuinely useful.

**UI vs UX.** I invested more time in UX and functionality than in pixel-perfect UI. The interface is clean and usable, but I chose to spend time on things like i18n, validation, sorting/filtering, and agent architecture over visual polish.

**SaaS + AI, not Agentic SaaS.** Ideally the AI agents would be more deeply integrated — driving the workflow, auto-assigning tasks, suggesting status changes proactively. Given the time constraints, I went with a solid CRUD app plus well-structured AI features called on demand, prioritizing quality over scope.
