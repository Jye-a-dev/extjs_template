import { remoteTodoListSchema } from '@/features/example/schemas/task.schema';
import type { TaskItem } from '@/features/example/types/task.types';
import { httpRequest } from '@/lib/http-client';

const OFFLINE_SEED_TASKS: TaskItem[] = [
  {
    id: 'seed-1',
    title: 'Configure Ext JS Modern MVVM Store & ViewModel bindings',
    priority: 'high',
    completed: true,
    createdAt: '2026-01-01T09:00:00.000Z',
  },
  {
    id: 'seed-2',
    title: 'Validate API payloads and form inputs with Zod v4',
    priority: 'medium',
    completed: false,
    createdAt: '2026-01-01T09:30:00.000Z',
  },
  {
    id: 'seed-3',
    title: 'Review Tailwind CSS v4 utility tokens and Lucide icons',
    priority: 'low',
    completed: false,
    createdAt: '2026-01-01T10:00:00.000Z',
  },
];

export interface FetchTasksResult {
  items: TaskItem[];
  source: 'remote' | 'offline-fallback';
}

/**
 * Fetches sample tasks from the configured API, falling back to local seed data
 * when offline or when the remote endpoint is unreachable.
 */
export async function fetchExampleTasks(): Promise<FetchTasksResult> {
  const result = await httpRequest('/todos?_limit=5', {
    schema: remoteTodoListSchema,
    timeoutMs: 3500,
  });

  if (!result.ok) {
    return {
      items: OFFLINE_SEED_TASKS,
      source: 'offline-fallback',
    };
  }

  const mapped: TaskItem[] = result.data.map((todo, index) => ({
    id: `remote-${todo.id}`,
    title: todo.title,
    priority: index === 0 ? 'high' : index % 2 === 0 ? 'medium' : 'low',
    completed: todo.completed,
    createdAt: new Date(Date.now() - index * 60_000).toISOString(),
  }));

  return {
    items: mapped,
    source: 'remote',
  };
}
