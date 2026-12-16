import { describe, expect, it } from "vitest";
import {
  NATIVE_RUN_PREPARATION_DATABASE_FAILED,
  nativePreparationDatabaseFailureMessage,
  nativeSessionFailureDisposition,
  nativeSessionFailureSourceCode,
} from "./native-session-executor.js";

function preparationFailure() {
  const driver = Object.assign(new Error("canceling statement due to statement timeout"), { code: "57014" });
  return new Error("Failed query: select source_id, project_id from project_skill_sources where company_id = $1\nparams: private-company-id", { cause: driver });
}

describe("native run preparation database failures", () => {
  it("keeps the SQLSTATE, driver message, and statement without bound values", () => {
    const failure = preparationFailure();
    expect(nativeSessionFailureSourceCode(failure)).toBe(NATIVE_RUN_PREPARATION_DATABASE_FAILED);
    const message = nativePreparationDatabaseFailureMessage(failure);
    expect(message).toBe("57014: canceling statement due to statement timeout\nFailed query: select source_id, project_id from project_skill_sources where company_id = $1");
    expect(message).not.toContain("private-company-id");
  });

  it("preserves the database failure code when the same-run retry budget is spent", () => {
    expect(nativeSessionFailureDisposition(1, new Date(0), NATIVE_RUN_PREPARATION_DATABASE_FAILED)).toEqual({
      phase: "retryable_failure",
      failureCode: "native_session_interrupted",
      nextAttemptAt: new Date(30_000),
    });
    expect(nativeSessionFailureDisposition(3, new Date(0), NATIVE_RUN_PREPARATION_DATABASE_FAILED)).toEqual({
      phase: "terminal_failure",
      failureCode: NATIVE_RUN_PREPARATION_DATABASE_FAILED,
      nextAttemptAt: null,
    });
  });

  it("leaves unrelated preparation failures generic", () => {
    expect(nativeSessionFailureSourceCode(new Error("Skill not found"))).toBe("native_session_interrupted");
    expect(nativePreparationDatabaseFailureMessage(new Error("Skill not found"))).toBeNull();
  });
});
