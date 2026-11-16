import {
  HttpInterceptorFn,
  HttpEvent,
  HttpResponse,
} from '@angular/common/http';
import { mergeMap } from 'rxjs';
import { ApiError } from '../models/api-response.model';

/**
 * Intercepts every HTTP response and unwraps the backend `ApiResponse<T>` envelope.
 *
 * - **Blob responses (NSwag clients)** – the envelope is unwrapped: `data` replaces the
 *   blob body so that NSwag's `fromJS()` receives the DTO directly.
 * - **JSON responses (raw HttpClient)** – the envelope is unwrapped:
 *   `isSuccess === true` → body replaced with `response.data`;
 *   `isSuccess === false` → a structured `ApiError` is thrown.
 *
 * IMPORTANT: blob reading is async, so the envelope handling must be awaited
 * inside the stream (mergeMap with a Promise). The previous implementation
 * signaled `complete()` before the async blob read resolved, which made
 * `firstValueFrom()` throw `EmptyError` on every NSwag-backed API call.
 *
 * Must be registered AFTER `refreshTokenInterceptor` in the interceptor chain.
 */
export const apiResponseInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    mergeMap(async (event: HttpEvent<unknown>) => {
      if (event instanceof HttpResponse && event.body != null) {
        return await unwrapEnvelope(event);
      }
      return event;
    }),
  );

/**
 * Unwrap the `ApiResponse` envelope of a response event.
 * Resolves with a (possibly cloned) `HttpResponse`, or rejects with `ApiError`.
 */
async function unwrapEnvelope(event: HttpResponse<unknown>): Promise<HttpEvent<unknown>> {
  const body = event.body;

  /* ── Blob path (NSwag clients) – unwrap data ──────────────────── */
  if (body instanceof Blob) {
    const ct = event.headers.get('content-type') ?? '';
    if (!ct.includes('application/json') && !ct.includes('/json')) {
      return event;
    }

    let parsed: Record<string, unknown>;
    try {
      const text = await body.text();
      parsed = JSON.parse(text);
    } catch {
      /* not JSON – pass through untouched */
      return event;
    }

    if (!isEnvelope(parsed)) {
      return event;
    }
    if (parsed['isSuccess'] === true) {
      const newBody = JSON.stringify(parsed['data']);
      return event.clone({ body: new Blob([newBody], { type: 'application/json' }) });
    }
    throw new ApiError(
      (parsed['message'] as string) || 'Request failed',
      (parsed['errors'] as string[]) ?? null,
    );
  }

  /* ── Plain-object path (raw HttpClient) – unwrap ──────────────── */
  if (typeof body === 'object' && body !== null && !Array.isArray(body)) {
    const obj = body as Record<string, unknown>;
    if (!isEnvelope(obj)) {
      return event;
    }
    if (obj['isSuccess'] === true) {
      return event.clone({ body: obj['data'] });
    }
    throw new ApiError(
      (obj['message'] as string) || 'Request failed',
      (obj['errors'] as string[]) ?? null,
    );
  }

  /* ── Non-envelope body (string, number, file, etc.) ───────────── */
  return event;
}

/** Returns `true` when `value` looks like a backend `ApiResponse` envelope. */
function isEnvelope(value: Record<string, unknown>): boolean {
  return 'isSuccess' in value;
}
