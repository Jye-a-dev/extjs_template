import { z } from 'zod';

export const taskPrioritySchema = z.enum(['low', 'medium', 'high']);

export const taskItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1),
  priority: taskPrioritySchema,
  completed: z.boolean(),
  createdAt: z.string().min(1),
});

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(120, 'Task title must be 120 characters or fewer'),
  priority: taskPrioritySchema,
});

export const remoteTodoSchema = z.object({
  id: z.number(),
  title: z.string(),
  completed: z.boolean(),
});

export const remoteTodoListSchema = z.array(remoteTodoSchema);
