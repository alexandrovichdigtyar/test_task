"use client";

import { useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { Header } from "@/components/header";
import { StatsBar } from "@/components/stats-bar";
import { KanbanBoard } from "@/components/kanban-board";
import { TaskDialog } from "@/components/task-dialog";
import { BoardToolbar, BoardSortField } from "@/components/board-toolbar";
import {
  useTasks,
  useUpdateTask,
  useDeleteTask,
  useCreateSubtask,
  useDecomposeTask,
  useDecomposeWithClarification,
  useStatusUpdate,
  useDailyPlan,
  useSprintRetro,
} from "@/hooks";
import { Task, TaskStatus, TaskSort } from "@/types";
import { useI18n } from "@/lib/i18n";
import { useTaskStore } from "@/store";

const DailyPlanDialog = dynamic(
  () => import("@/components/daily-plan-dialog").then((m) => ({ default: m.DailyPlanDialog })),
  { ssr: false }
);
const DecomposeDialog = dynamic(
  () => import("@/components/decompose-dialog").then((m) => ({ default: m.DecomposeDialog })),
  { ssr: false }
);
const StatusUpdateDialog = dynamic(
  () => import("@/components/status-update-dialog").then((m) => ({ default: m.StatusUpdateDialog })),
  { ssr: false }
);
const SprintRetroDialog = dynamic(
  () => import("@/components/sprint-retro-dialog").then((m) => ({ default: m.SprintRetroDialog })),
  { ssr: false }
);

const SORT_FIELD_MAP: Record<BoardSortField, TaskSort["field"]> = {
  [BoardSortField.PRIORITY]: "priority",
  [BoardSortField.DATE]: "createdAt",
};

export function BoardView() {
  const { language } = useI18n();

  const {
    boardSort,
    priorityFilter,
    mutatingTaskIds,
    isDialogOpen,
    dialogMode,
    selectedTask,
    parentIdForSubtask,
    initialStatus,
    decomposingTaskId,
    generatingUpdateTaskId,
    isDailyPlanOpen,
    dailyPlanResult,
    isDecomposeDialogOpen,
    decomposeResult,
    decomposeTaskContext,
    isStatusUpdateOpen,
    statusUpdateResult,
    isSprintRetroOpen,
    sprintRetroResult,
    setBoardSort,
    setPriorityFilter,
    addMutating,
    removeMutating,
    openCreateDialog,
    openEditDialog,
    openSubtaskDialog,
    setIsDialogOpen,
    setDecomposingTaskId,
    setGeneratingUpdateTaskId,
    setIsDailyPlanOpen,
    setDailyPlanResult,
    setIsDecomposeDialogOpen,
    setDecomposeResult,
    setDecomposeTaskContext,
    setIsStatusUpdateOpen,
    setStatusUpdateResult,
    setIsSprintRetroOpen,
    setSprintRetroResult,
    resetDecomposeDialog,
  } = useTaskStore();

  const taskFilters = useMemo(
    () => (priorityFilter != null ? { priority: priorityFilter } : undefined),
    [priorityFilter]
  );

  const taskSort = useMemo<TaskSort>(
    () => ({ field: SORT_FIELD_MAP[boardSort.field], order: boardSort.order }),
    [boardSort]
  );

  const { data: tasks = [], isLoading, isFetching } = useTasks(taskFilters, taskSort);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const createSubtask = useCreateSubtask();
  const decomposeTask = useDecomposeTask();
  const decomposeWithClarification = useDecomposeWithClarification();
  const statusUpdate = useStatusUpdate();
  const dailyPlan = useDailyPlan();
  const sprintRetro = useSprintRetro();

  const handleStatusChange = useCallback(
    (taskId: string, status: TaskStatus) => {
      addMutating(taskId);
      updateTask.mutate(
        { id: taskId, input: { status } },
        { onSettled: () => removeMutating(taskId) }
      );
    },
    [updateTask, addMutating, removeMutating]
  );

  const handleDelete = useCallback(
    (taskId: string) => {
      addMutating(taskId);
      deleteTask.mutate(taskId, {
        onSettled: () => removeMutating(taskId),
      });
    },
    [deleteTask, addMutating, removeMutating]
  );

  const handleDecompose = useCallback(
    (task: Task) => {
      setDecomposingTaskId(task.id);
      setDecomposeTaskContext(task);
      setDecomposeResult(null);
      setIsDecomposeDialogOpen(true);

      decomposeTask.mutate(
        { title: task.title, description: task.description ?? undefined, language },
        {
          onSuccess: (result) => {
            setDecomposingTaskId(null);
            setDecomposeResult(result);
          },
          onError: () => {
            setDecomposingTaskId(null);
            setIsDecomposeDialogOpen(false);
          },
        }
      );
    },
    [decomposeTask, language, setDecomposingTaskId, setDecomposeTaskContext, setDecomposeResult, setIsDecomposeDialogOpen]
  );

  const handleDecomposeWithClarification = useCallback(
    (answers: string[]) => {
      if (!decomposeTaskContext) return;

      decomposeWithClarification.mutate(
        {
          title: decomposeTaskContext.title,
          description: decomposeTaskContext.description ?? undefined,
          clarificationAnswers: answers,
          language,
        },
        {
          onSuccess: (result) => {
            setDecomposeResult(result);
          },
        }
      );
    },
    [decomposeTaskContext, decomposeWithClarification, language, setDecomposeResult]
  );

  const handleCreateSubtasksFromDecompose = useCallback(async () => {
    if (!decomposeResult?.subtasks || !decomposeTaskContext) return;

    for (const subtask of decomposeResult.subtasks) {
      await createSubtask.mutateAsync({
        parentId: decomposeTaskContext.id,
        input: { title: subtask.title, description: subtask.description },
      });
    }

    resetDecomposeDialog();
  }, [decomposeResult, decomposeTaskContext, createSubtask, resetDecomposeDialog]);

  const handleStatusUpdate = useCallback(
    (task: Task) => {
      setGeneratingUpdateTaskId(task.id);
      setStatusUpdateResult(null);
      setIsStatusUpdateOpen(true);

      statusUpdate.mutate(
        { task, language },
        {
          onSuccess: (result) => {
            setGeneratingUpdateTaskId(null);
            setStatusUpdateResult(result);
          },
          onError: () => {
            setGeneratingUpdateTaskId(null);
            setIsStatusUpdateOpen(false);
          },
        }
      );
    },
    [statusUpdate, language, setGeneratingUpdateTaskId, setStatusUpdateResult, setIsStatusUpdateOpen]
  );

  const handleDailyPlan = useCallback(() => {
    dailyPlan.mutate(
      { tasks, language },
      {
        onSuccess: (result) => {
          setDailyPlanResult(result);
          setIsDailyPlanOpen(true);
        },
      }
    );
  }, [dailyPlan, tasks, language, setDailyPlanResult, setIsDailyPlanOpen]);

  const handleSprintRetro = useCallback(
    (dateFrom: string, dateTo: string) => {
      setSprintRetroResult(null);
      sprintRetro.mutate(
        { tasks, dateFrom, dateTo, language },
        {
          onSuccess: (result) => {
            setSprintRetroResult(result);
          },
        }
      );
    },
    [sprintRetro, tasks, language, setSprintRetroResult]
  );

  return (
    <div className="h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Header
        onCreateTask={() => openCreateDialog()}
        onDailyPlan={handleDailyPlan}
        isDailyPlanLoading={dailyPlan.isPending}
        onSprintRetro={() => setIsSprintRetroOpen(true)}
      />

      <main className="container flex-1 flex flex-col py-6 space-y-4 overflow-hidden">
        <StatsBar tasks={tasks} />

        <BoardToolbar
          sort={boardSort}
          onSortChange={setBoardSort}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          totalTasks={tasks.length}
          isFetching={isFetching}
        />

        <div className="flex-1 overflow-hidden">
          <KanbanBoard
            tasks={tasks}
            isLoading={isLoading}
            onEdit={openEditDialog}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            onAddSubtask={openSubtaskDialog}
            onAddTask={openCreateDialog}
            onDecompose={handleDecompose}
            onStatusUpdate={handleStatusUpdate}
            decomposingTaskId={decomposingTaskId}
            generatingUpdateTaskId={generatingUpdateTaskId}
            mutatingTaskIds={mutatingTaskIds}
          />
        </div>
      </main>

      <TaskDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        mode={dialogMode}
        task={selectedTask}
        parentId={parentIdForSubtask}
        initialStatus={initialStatus}
      />

      <DailyPlanDialog
        open={isDailyPlanOpen}
        onOpenChange={setIsDailyPlanOpen}
        result={dailyPlanResult}
      />

      <DecomposeDialog
        open={isDecomposeDialogOpen}
        onOpenChange={setIsDecomposeDialogOpen}
        result={decomposeResult}
        onSubmitClarification={handleDecomposeWithClarification}
        onCreateSubtasks={handleCreateSubtasksFromDecompose}
        isLoading={decomposeTask.isPending || decomposeWithClarification.isPending || createSubtask.isPending}
      />

      <StatusUpdateDialog
        open={isStatusUpdateOpen}
        onOpenChange={setIsStatusUpdateOpen}
        result={statusUpdateResult}
        isLoading={statusUpdate.isPending}
      />

      <SprintRetroDialog
        open={isSprintRetroOpen}
        onOpenChange={setIsSprintRetroOpen}
        result={sprintRetroResult}
        isLoading={sprintRetro.isPending}
        onAnalyze={handleSprintRetro}
      />
    </div>
  );
}
