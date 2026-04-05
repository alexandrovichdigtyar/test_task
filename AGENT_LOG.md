# AGENT_LOG — Журнал роботи з AI-асистентом

## Інструмент

**Cursor IDE** (Claude) — використовувався як AI-асистент для прискорення розробки, генерації boilerplate-коду та code review.

---

## Етап 1: Ініціалізація проекту

**Що зробив самостійно:**
- Визначив архітектуру: монорепо з окремим Express-бекендом і Next.js-фронтом
- Обрав стек: Express + Prisma + SQLite (бек), Next.js 16 App Router + TanStack Query + Zustand (фронт)
- Створив репозиторій, базові папки `client/` і `server/`
- Налаштував `tsconfig.json`, лінтери, path aliases

**Де допомагав AI:**
- Генерація початкового scaffolding (`package.json`, конфіги)
- Ініціалізація Prisma-схеми для `Task`

---

## Етап 2: Backend — CRUD API

**Що зробив самостійно:**
- Спроектував REST API ендпоінти та структуру маршрутів
- Визначив статуси задач (backlog → todo → in-progress → blocked → in-review → qa → done / cancelled)
- Налаштував error handling патерн: кастомний `AppError` + `catchAsync` wrapper + глобальний middleware
- Написав тести (Jest + Supertest) для перевірки API
- Провів рефакторинг маршрутів на chained `router.route()` синтаксис Express

**Де допомагав AI:**
- Генерація базового CRUD-контролера та сервісу
- Допомога з інтеграцією Zod-валідації як middleware
- Створення seed-скрипту для тестових даних

**Мої архітектурні рішення:**
- Чітке розділення: routes → controller → service → Prisma
- Валідація через Zod middleware (`validate()`) замість ручних перевірок у контролері
- Ієрархія помилок: `AppError` → `NotFoundError`, `BadRequestError`, `AIServiceError`
- Індекси на `status`, `priority`, `parentId`, `createdAt` для оптимізації запитів

---

## Етап 3: Frontend — UI та компоненти

**Що зробив самостійно:**
- Обрав Kanban-дошку замість простого списку задач — більш наочне відображення workflow
- Розробив структуру компонентів: кожен у своїй папці з `types.ts`, `constants.ts`, `helpers.ts`
- Реалізував i18n (EN/UA) через React Context з `localStorage` персистенцією
- Налаштував Zod-валідацію форм на клієнті
- Вніс правки по UI/UX: hover-ефекти, skeleton loaders, progress bar статистики
- Реалізував серверну фільтрацію та сортировку через toolbar

**Де допомагав AI:**
- Генерація базової розмітки компонентів (TaskCard, KanbanColumn, діалоги)
- Shadcn/ui компоненти (Dialog, DropdownMenu, Select)
- Створення файлів перекладів `en.ts` / `ua.ts`

---

## Етап 4: AI-агенти

**Що зробив самостійно:**
- Спроектував агентну архітектуру: `BaseAgent` з `runLoop()`, tool calling через OpenAI function calling
- Визначив, що агенти мають бути multi-step (кілька кроків з прийняттям рішень), а не single LLM call
- Придумав 4-го агента (Sprint Retrospective) — аналіз активності за період з метриками та рекомендаціями
- Визначив структуру tool definitions для кожного агента
- Налаштував передачу мови UI в агенти, щоб відповіді були локалізовані

**Де допомагав AI:**
- Написання system prompts для агентів
- Генерація tool schemas (JSON Schema для function calling)
- Базова структура `BaseAgent` класу

**Архітектура агентів:**

```
BaseAgent (abstract)
  ├── runLoop()          — цикл виконання кроків
  ├── executeStep()      — один крок з OpenAI
  └── handleToolCalls()  — обробка tool calls
      │
      ├── DailyPlannerAgent   — 3 tools: analyze_tasks, rank_priorities, create_plan
      ├── DecomposeAgent      — 2 tools: assess_clarity, generate_subtasks
      ├── StatusUpdateAgent   — 2 tools: analyze_context, compose_message
      └── SprintRetroAgent    — 3 tools: compute_metrics, detect_patterns, generate_report
```

**Ключове рішення:** кожен агент виконує 2-4 кроки. Наприклад, DecomposeAgent спочатку оцінює чіткість задачі — якщо нечітка, повертає уточнюючі питання замість сліпої генерації.

---

## Етап 5: Рефакторинг та code review

**Що зробив самостійно:**
- Code review бекенду: знайшов дублювання інтерфейсів в AI-контролері, зайві try/catch, невикористовуване поле `isOperational` в AppError
- Code review фронтенду: виявив невідповідність нейменгу файлів, дублювання `STATUS_TO_TRANSLATION_KEY` в 3 компонентах
- Переніс весь state з `useState` в `page.tsx` у Zustand store
- Додав `is` префікс до всіх boolean змінних (`dialogOpen` → `isDialogOpen`)
- Замінив `task.card.tsx` → `task-card.tsx` для єдиної конвенції

**Де допомагав AI:**
- Виконання рефакторингу після моїх вказівок (масові перейменування, переміщення файлів)
- Створення shared компонента `AgentSteps` для усунення дублювання в 4 діалогах
- Вирішення проблеми React 19 (помилка "Cannot create components during render")

---

## Етап 6: Next.js best practices

**Що зробив самостійно:**
- Аудит сторінок на предмет Server/Client Component розділення
- Рішення додати `loading.tsx`, `error.tsx`, `not-found.tsx` конвенції
- Видалення зайвого `Suspense` wrapper (не потрібен без async server components)

**Де допомагав AI:**
- Реалізація error boundary з кнопкою retry
- Переміщення клієнтської логіки з `page.tsx` у `_components/board-view.tsx`

---

## Підсумок використання AI

| Категорія | Я сам | AI-асистент |
|-----------|-------|-------------|
| Архітектурні рішення | ✅ | — |
| Вибір технологій | ✅ | — |
| Проектування API | ✅ | — |
| Бізнес-логіка агентів | ✅ | Промпти |
| UI/UX дизайн рішення | ✅ | — |
| i18n стратегія | ✅ | Переклади |
| Code review | ✅ | — |
| Boilerplate код | — | ✅ |
| Рефакторинг (виконання) | — | ✅ |
| Shadcn/ui компоненти | — | ✅ |
| Тестові дані (seed) | — | ✅ |

**Оцінка розподілу:** ~60% самостійної роботи (архітектура, рішення, review, UX) / ~40% AI-assisted (генерація, рефакторинг, boilerplate).

**Головний принцип:** AI використовувався як інструмент для прискорення, а не як замінник мислення. Всі архітектурні рішення, вибір патернів та code review — мої.
