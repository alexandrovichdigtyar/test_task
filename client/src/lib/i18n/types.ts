export type Language = "en" | "ua";

export interface Translations {
  common: {
    appName: string;
    appDescription: string;
    loading: string;
    error: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    reset: string;
    tasks: string;
    tryAgain: string;
    goHome: string;
    pageNotFound: string;
    somethingWentWrong: string;
  };
  header: {
    newTask: string;
  };
  filters: {
    all: string;
    allPriorities: string;
    sortBy: string;
    clear: string;
  };
  status: {
    backlog: string;
    todo: string;
    inProgress: string;
    blocked: string;
    inReview: string;
    qa: string;
    done: string;
    cancelled: string;
  };
  priority: {
    low: string;
    medium: string;
    high: string;
  };
  taskForm: {
    title: string;
    titlePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    status: string;
    priority: string;
    createTask: string;
    updateTask: string;
  };
  taskDialog: {
    createTitle: string;
    createDescription: string;
    editTitle: string;
    editDescription: string;
    subtaskTitle: string;
    subtaskDescription: string;
  };
  taskCard: {
    subtasks: string;
    addSubtask: string;
    changeStatus: string;
  };
  emptyState: {
    title: string;
    description: string;
    action: string;
  };
  sort: {
    date: string;
    priority: string;
    title: string;
    ascending: string;
    descending: string;
  };
  validation: {
    titleRequired: string;
    titleMin: string;
    titleMax: string;
    descriptionMax: string;
  };
  ai: {
    dailyPlan: string;
    decompose: string;
    statusUpdate: string;
    sprintRetro: string;
    analyzing: string;
    suggested: string;
    reason: string;
    apply: string;
    createSubtasks: string;
    subtasksCreated: string;
    needsClarification: string;
    clarificationQuestions: string;
    submitAnswers: string;
    copyToClipboard: string;
    copied: string;
    agentSteps: string;
    step: string;
    dailyPlanDescription: string;
    noTasksToRecommend: string;
    generatedSubtasks: string;
    answerPlaceholder: string;
    creating: string;
    statusUpdateDescription: string;
    retro: {
      title: string;
      description: string;
      dateFrom: string;
      dateTo: string;
      analyze: string;
      metrics: string;
      patterns: string;
      recommendations: string;
      summary: string;
      totalTasks: string;
      completionRate: string;
      cancelledRate: string;
      avgAge: string;
      blocked: string;
      longRunning: string;
      days: string;
      noTasks: string;
      selectDates: string;
    };
  };
}
