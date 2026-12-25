import type { TaskFilter, TaskItem } from '@/features/example/types/task.types';
import { ExtViewModel } from '@/lib/ext-adapter';

export interface TaskViewState extends Record<string, unknown> {
  tasks: ReadonlyArray<TaskItem>;
  filter: TaskFilter;
  searchQuery: string;
  loading: boolean;
  dataSource: 'remote' | 'offline-fallback' | 'idle';
  errorMessage: string | null;
}

export type TaskViewFormulas = {
  totalCount: (data: Readonly<TaskViewState>) => number;
  completedCount: (data: Readonly<TaskViewState>) => number;
  pendingCount: (data: Readonly<TaskViewState>) => number;
  filteredTasks: (data: Readonly<TaskViewState>) => ReadonlyArray<TaskItem>;
};

export function createTaskViewModel(): ExtViewModel<TaskViewState, TaskViewFormulas> {
  return new ExtViewModel<TaskViewState, TaskViewFormulas>({
    data: {
      tasks: [],
      filter: 'all',
      searchQuery: '',
      loading: false,
      dataSource: 'idle',
      errorMessage: null,
    },
    formulas: {
      totalCount: (data) => data.tasks.length,
      completedCount: (data) => data.tasks.filter((task) => task.completed).length,
      pendingCount: (data) => data.tasks.filter((task) => !task.completed).length,
      filteredTasks: (data) => {
        const query = data.searchQuery.trim().toLowerCase();
        return data.tasks.filter((task) => {
          if (data.filter === 'completed' && !task.completed) {
            return false;
          }
          if (data.filter === 'pending' && task.completed) {
            return false;
          }
          if (query.length > 0 && !task.title.toLowerCase().includes(query)) {
            return false;
          }
          return true;
        });
      },
    },
  });
}
