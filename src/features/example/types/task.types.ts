export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskFilter = 'all' | 'pending' | 'completed';

export interface TaskItem extends Record<string, unknown> {
  id: string;
  title: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}

export interface CreateTaskInput {
  title: string;
  priority: TaskPriority;
}
