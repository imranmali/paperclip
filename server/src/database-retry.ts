/**
 * Transient connection codes, including wrapped Drizzle errors: postgres.js's
 * own codes, plus the Node socket codes it passes through when the TCP connect
 * or DNS lookup fails. A host with several addresses fails with an
 * AggregateError that carries the first attempt's code (for example ETIMEDOUT).
 * EPIPE is a query write to a pooled socket that the server or a proxy had
 * already closed.
 */
const transientDbConnectionCodes = new Set([
  "CONNECT_TIMEOUT",
  "CONNECTION_CLOSED",
  "CONNECTION_ENDED",
  "CONNECTION_DESTROYED",
  "ETIMEDOUT",
  "ECONNREFUSED",
  "ECONNRESET",
  "EPIPE",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "EAI_AGAIN",
]);

const transientDbReadSqlStates = new Set([
  "40001",
  "40P01",
  "55P03",
  "57014",
  "57P01",
  "57P02",
  "57P03",
]);

function hasDbConnectionErrorCode(error: unknown, matches: (code: string) => boolean): boolean {
  for (let current: unknown = error; current instanceof Error; current = current.cause) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string" && matches(code)) return true;
  }
  return false;
}

export function isTransientDbConnectionError(error: unknown): boolean {
  return hasDbConnectionErrorCode(error, (code) => transientDbConnectionCodes.has(code));
}

export function databaseErrorCode(error: unknown): string | null {
  for (let current: unknown = error; current instanceof Error; current = current.cause) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string" && (/^[0-9A-Z]{5}$/.test(code) || transientDbConnectionCodes.has(code))) return code;
  }
  return null;
}

export function isTransientDbReadError(error: unknown): boolean {
  const code = databaseErrorCode(error);
  return code !== null && (code.startsWith("08") || transientDbReadSqlStates.has(code)
    || transientDbConnectionCodes.has(code));
}

export function isDatabaseQueryError(error: unknown): boolean {
  return error instanceof Error && /^Failed query:/i.test(error.message) && databaseErrorCode(error) !== null;
}

export async function retryIdempotentDatabaseReadOnce<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (firstError) {
    if (!isTransientDbReadError(firstError)) throw firstError;
    try {
      return await run();
    } catch {
      throw firstError;
    }
  }
}

/**
 * postgres.js rejects every query issued after this process called
 * `sql.end()` with `CONNECTION_ENDED`. Unlike a dropped socket, it never comes
 * from the database or the network: the pool was ended locally.
 */
export function isEndedDbPoolError(error: unknown): boolean {
  return hasDbConnectionErrorCode(error, (code) => code === "CONNECTION_ENDED");
}

/**
 * Retry only an explicitly idempotent operation, such as a known read-only
 * lookup or receipt-protected synchronization. Neither a SQL prefix nor a
 * connection error message proves replay safety: a disconnected write may
 * already have committed. Callers own this proof for the entire callback.
 *
 * Two replays allow for a pool-wide recycle where the first replay draws
 * another stale socket. The pauses give the driver time to replace them.
 * Persistent failures still propagate after three total attempts.
 */
export async function retryIdempotentDatabaseOperation<T>(run: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (attempt >= 2 || !isTransientDbConnectionError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 50 * (attempt + 1)));
    }
  }
}
