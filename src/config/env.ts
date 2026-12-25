import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_TITLE: z.string().trim().min(1).default('Ext JS MVVM Adapter'),
  VITE_API_BASE_URL: z.url().default('https://jsonplaceholder.typicode.com'),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
});

export type AppEnv = z.infer<typeof envSchema>;

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  const formatted = parsedEnv.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${formatted}`);
}

export const env: Readonly<AppEnv> = Object.freeze(parsedEnv.data);
