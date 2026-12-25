import { fetchExampleTasks } from '@/features/example/api/task.api';
import type {
  TaskViewFormulas,
  TaskViewState,
} from '@/features/example/components/task-view-model';
import { createTaskSchema } from '@/features/example/schemas/task.schema';
import type { TaskFilter, TaskItem, TaskPriority } from '@/features/example/types/task.types';
import {
  type ExtStore,
  type ExtView,
  ExtViewController,
  type Unsubscribe,
} from '@/lib/ext-adapter';

export class TaskViewController extends ExtViewController<
  ExtView<TaskViewState, TaskViewFormulas, TaskViewController>,
  TaskViewState,
  TaskViewFormulas
> {
  private storeUnsubscribe: Unsubscribe | null = null;

  constructor(private readonly store: ExtStore<TaskItem>) {
    super();
  }

  override init(): void {
    const vm = this.getViewModel();
    this.storeUnsubscribe = this.store.subscribe((items) => {
      vm.set('tasks', items);
    });
    void this.loadTasks();
  }

  override destroy(): void {
    this.storeUnsubscribe?.();
    this.storeUnsubscribe = null;
  }

  async loadTasks(): Promise<void> {
    const vm = this.getViewModel();
    vm.patch({ loading: true, errorMessage: null });

    const { items, source } = await fetchExampleTasks();
    this.store.loadData(items);
    vm.patch({ loading: false, dataSource: source });
  }

  addTask(title: string, priority: TaskPriority): boolean {
    const vm = this.getViewModel();
    const parsed = createTaskSchema.safeParse({ title, priority });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      vm.set('errorMessage', firstIssue?.message ?? 'Invalid task input');
      return false;
    }

    vm.set('errorMessage', null);
    this.store.add({
      id: `local-${crypto.randomUUID()}`,
      title: parsed.data.title,
      priority: parsed.data.priority,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    return true;
  }

  toggleTask(id: string): void {
    this.store.updateById(id, (current) => ({
      ...current,
      completed: !current.completed,
    }));
  }

  deleteTask(id: string): void {
    this.store.removeById(id);
  }

  setFilter(filter: TaskFilter): void {
    this.getViewModel().set('filter', filter);
  }

  setSearchQuery(query: string): void {
    this.getViewModel().set('searchQuery', query);
  }
}
