import { create } from "zustand";
import { Task, TaskStatus, TaskPriority } from "@/types";
import { DecomposeResult, DailyPlanResult, StatusUpdateResult, SprintRetroResult } from "@/api";
import { BoardSort, BoardSortField, BoardSortOrder } from "@/components/board-toolbar";
import { DialogMode } from "@/components/task-dialog";

interface TaskStore {
  boardSort: BoardSort;
  priorityFilter: TaskPriority | null;
  mutatingTaskIds: Set<string>;

  isDialogOpen: boolean;
  dialogMode: DialogMode;
  selectedTask: Task | undefined;
  parentIdForSubtask: string | undefined;
  initialStatus: TaskStatus | undefined;

  decomposingTaskId: string | null;
  generatingUpdateTaskId: string | null;

  isDailyPlanOpen: boolean;
  dailyPlanResult: DailyPlanResult | null;
  isDecomposeDialogOpen: boolean;
  decomposeResult: DecomposeResult | null;
  decomposeTaskContext: Task | null;
  isStatusUpdateOpen: boolean;
  statusUpdateResult: StatusUpdateResult | null;
  isSprintRetroOpen: boolean;
  sprintRetroResult: SprintRetroResult | null;

  setBoardSort: (sort: BoardSort) => void;
  setPriorityFilter: (priority: TaskPriority | null) => void;
  addMutating: (id: string) => void;
  removeMutating: (id: string) => void;

  openCreateDialog: (status?: TaskStatus) => void;
  openEditDialog: (task: Task) => void;
  openSubtaskDialog: (parentId: string) => void;
  setIsDialogOpen: (isOpen: boolean) => void;

  setDecomposingTaskId: (id: string | null) => void;
  setGeneratingUpdateTaskId: (id: string | null) => void;

  setIsDailyPlanOpen: (isOpen: boolean) => void;
  setDailyPlanResult: (result: DailyPlanResult | null) => void;
  setIsDecomposeDialogOpen: (isOpen: boolean) => void;
  setDecomposeResult: (result: DecomposeResult | null) => void;
  setDecomposeTaskContext: (task: Task | null) => void;
  setIsStatusUpdateOpen: (isOpen: boolean) => void;
  setStatusUpdateResult: (result: StatusUpdateResult | null) => void;
  setIsSprintRetroOpen: (isOpen: boolean) => void;
  setSprintRetroResult: (result: SprintRetroResult | null) => void;

  resetDecomposeDialog: () => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  boardSort: { field: BoardSortField.PRIORITY, order: BoardSortOrder.DESC },
  priorityFilter: null,
  mutatingTaskIds: new Set(),

  isDialogOpen: false,
  dialogMode: "create",
  selectedTask: undefined,
  parentIdForSubtask: undefined,
  initialStatus: undefined,

  decomposingTaskId: null,
  generatingUpdateTaskId: null,

  isDailyPlanOpen: false,
  dailyPlanResult: null,
  isDecomposeDialogOpen: false,
  decomposeResult: null,
  decomposeTaskContext: null,
  isStatusUpdateOpen: false,
  statusUpdateResult: null,
  isSprintRetroOpen: false,
  sprintRetroResult: null,

  setBoardSort: (sort) => set({ boardSort: sort }),
  setPriorityFilter: (priority) => set({ priorityFilter: priority }),

  addMutating: (id) =>
    set((state) => ({ mutatingTaskIds: new Set(state.mutatingTaskIds).add(id) })),
  removeMutating: (id) =>
    set((state) => {
      const next = new Set(state.mutatingTaskIds);
      next.delete(id);
      return { mutatingTaskIds: next };
    }),

  openCreateDialog: (status) =>
    set({
      selectedTask: undefined,
      parentIdForSubtask: undefined,
      initialStatus: status,
      dialogMode: "create",
      isDialogOpen: true,
    }),
  openEditDialog: (task) =>
    set({
      selectedTask: task,
      parentIdForSubtask: undefined,
      initialStatus: undefined,
      dialogMode: "edit",
      isDialogOpen: true,
    }),
  openSubtaskDialog: (parentId) =>
    set({
      selectedTask: undefined,
      parentIdForSubtask: parentId,
      initialStatus: undefined,
      dialogMode: "subtask",
      isDialogOpen: true,
    }),
  setIsDialogOpen: (isOpen) => set({ isDialogOpen: isOpen }),

  setDecomposingTaskId: (id) => set({ decomposingTaskId: id }),
  setGeneratingUpdateTaskId: (id) => set({ generatingUpdateTaskId: id }),

  setIsDailyPlanOpen: (isOpen) => set({ isDailyPlanOpen: isOpen }),
  setDailyPlanResult: (result) => set({ dailyPlanResult: result }),
  setIsDecomposeDialogOpen: (isOpen) => set({ isDecomposeDialogOpen: isOpen }),
  setDecomposeResult: (result) => set({ decomposeResult: result }),
  setDecomposeTaskContext: (task) => set({ decomposeTaskContext: task }),
  setIsStatusUpdateOpen: (isOpen) => set({ isStatusUpdateOpen: isOpen }),
  setStatusUpdateResult: (result) => set({ statusUpdateResult: result }),
  setIsSprintRetroOpen: (isOpen) => set({ isSprintRetroOpen: isOpen }),
  setSprintRetroResult: (result) => set({ sprintRetroResult: result }),

  resetDecomposeDialog: () =>
    set({ isDecomposeDialogOpen: false, decomposeResult: null, decomposeTaskContext: null }),
}));
