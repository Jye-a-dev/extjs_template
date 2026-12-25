import type { z } from 'zod';
import { env } from '@/config/env';
import type { ApiError, ApiResult } from '@/types/api';

export interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
  schema?: z.ZodType<T>;
}

function normalizeError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): ApiError {
  return { status, code, message, details };
}

/**
 * Typed fetch wrapper with timeout, JSON decoding, and optional Zod validation.
 */
export async function httpRequest<T>(
  path: string,
  options: RequestOptions<T> = {},
): Promise<ApiResult<T>> {
  const { method = 'GET', body, headers = {}, timeoutMs = 8000, signal, schema } = options;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = (): void => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  const url =
    path.startsWith('http://') || path.startsWith('https://')
      ? path
      : `${env.VITE_API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        error: normalizeError(
          response.status,
          `HTTP_${response.status}`,
          `Request failed with status ${response.status}`,
        ),
      };
    }

    const raw: unknown = await response.json();

    if (schema) {
      const parsed = schema.safeParse(raw);
      if (!parsed.success) {
        return {
          ok: false,
          error: normalizeError(
            422,
            'SCHEMA_VALIDATION_ERROR',
            'Invalid API payload',
            parsed.error.issues,
          ),
        };
      }
      return { ok: true, data: parsed.data };
    }

    return { ok: true, data: raw as T };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        ok: false,
        error: normalizeError(408, 'REQUEST_TIMEOUT', 'Request timed out or was aborted'),
      };
    }

    return {
      ok: false,
      error: normalizeError(
        0,
        'NETWORK_ERROR',
        error instanceof Error ? error.message : 'Unknown network error',
      ),
    };
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}
