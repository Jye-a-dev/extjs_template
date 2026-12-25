import type { TaskItem } from '@/features/example/types/task.types';
import { ExtStore } from '@/lib/ext-adapter';
import type { ExtModelConfig } from '@/types/extjs';

export const taskModelConfig: ExtModelConfig<TaskItem> = {
  idProperty: 'id',
  fields: [
    { name: 'id', type: 'string' },
    { name: 'title', type: 'string' },
    { name: 'priority', type: 'string', defaultValue: 'medium' },
    { name: 'completed', type: 'boolean', defaultValue: false },
    { name: 'createdAt', type: 'string' },
  ],
};

export function createTaskStore(initialData: TaskItem[] = []): ExtStore<TaskItem> {
  return new ExtStore<TaskItem>({
    model: taskModelConfig,
    data: initialData,
    sorters: [{ property: 'createdAt', direction: 'DESC' }],
  });
}
