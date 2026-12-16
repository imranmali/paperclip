import { currentControllerProcess } from "../controller-process-identity.js";
import { isConfirmedStoppedUnavailablePluginCheckpoint } from "../environment-task-runtime.js";
import { remoteExecutionHasStopped } from "../remote-execution-termination.js";
import { isAntigravitySwarmExecution } from "../antigravity-swarm.js";
import { applyNativeAcceptedOutcome, nativeRetainsWarmSession, readNativeAcceptedOutcome, type NativeAcceptedOutcome } from "./native-accepted-outcome.js";
import { settleReattachRun } from "../heartbeat/run-admission.js";
import { remoteRecoveryLeaseMismatch } from "./remote-recovery-lease-mismatch.js";
import { isGovernancePauseStop } from "../governance-pause-stop.js";
import { retryTransientLockContention } from "../transient-lock-contention.js";
import { nativeLeaseHolder, notifyNativeTokenLeaseClaimed } from "./native-token-lease-settlement.js";
import { captureRemoteNativeProviderArtifacts, shareNativeProviderArtifactCapture } from "./native-provider-artifact-capture.js";
import { NativeSessionDiagnostics, nativeSessionDiagnostics, type NativeDiagnosticLease } from "./native-session-diagnostics.js";
import { NATIVE_SANDBOX_DISK_FULL, NATIVE_SANDBOX_DISK_FULL_ACTION, nativeSandboxDiskFullSourceCode } from "./native-sandbox-disk-full.js";
import { isNativeRunPayloadTooLarge, NATIVE_RUN_PAYLOAD_TOO_LARGE, NATIVE_RUN_PAYLOAD_TOO_LARGE_ACTION } from "./native-run-payload-too-large.js";
import { runFailureMessage } from "@paperclipai/shared";
import { recordAgentProviderRateLimits } from "../agent-provider-rate-limits.js";
import { nativePostResultFailureCategory, type NativePostResultFailureCategory } from "./native-post-result-failure.js";
import { logger } from "../../middleware/logger.js";
import { canRestoreMigratedNativeSession } from "./native-workspace-migration.js";
import { NATIVE_PROVIDER_DURABLE_EVENT_TYPES, nativeHarnessBackupManifestSha256, retiredSourceAuthorizesNativeBackupRestore } from "./native-retired-backup-source.js";
import { NATIVE_CLEANUP_SETTLING_MESSAGE, NATIVE_COMPLETED_TURN_CLEANUP_MESSAGE, NATIVE_SESSION_CLEANUP_QUARANTINED,
  nativeCheckpointRecordsCompletedTurn } from "./completed-turn-cleanup.js";
import { prepareCursorCloudRuntime } from "./cursor-cloud-runtime.js";
import { LocalRuntimeApiListenerClosedError, resolveLocalRuntimeApiUrl } from "../../runtime-api.js";
import { providerFailureFromError } from "../../vendor/paperclip-runner/index.js";
import { isProviderQuotaActionRequired } from "../provider-quota-reset.js";
import { databaseErrorCode, isDatabaseQueryError } from "../../database-retry.js";
import { readProviderFailure } from "@paperclipai/shared";
import { nativeCancellationHasUnsettledOwner, notifyNativeCancellation, waitForNativeCancellation } from "./native-cancellation-delivery.js";
import { readClaimedNativeStopRecovery } from "./native-cancellation-request.js";
import { publishNativeHarnessBackup } from "./native-harness-backup-publication.js";
import { restartRecoveryMeasurementFor, speedBudgetAdapter } from "./native-speed-budgets.js";
import { getStartupRecoveryState } from "../../startup-recovery-state.js";
import { assertNativeHarnessBackupOwner, durableNativeHarnessStorage, NATIVE_HARNESS_DOWNLOAD_IDLE_TIMEOUT_MS, NATIVE_HARNESS_UPLOAD_IDLE_TIMEOUT_MS,
  nativeHarnessBackupOwner, persistNativeHarnessBackup, restoreDurableNativeHarnessBackup } from "./native-harness-backup-storage.js";
import { restoreNativeProviderArtifacts, retainNativeProviderArtifacts, retainExistingNativeProviderArtifacts,
  retainReadyNativeProviderArtifacts, NativeProviderArtifactTransferTimeoutError, nativeProviderArtifactTransferBounds,
  type NativeProviderArtifactReceipt } from "./native-provider-artifacts.js";
import { prepareRemoteOpenCodeArtifacts, type OpenCodeLaunchArtifacts } from "./remote-opencode-artifacts.js";
import { prepareRuntimeContextSource, rehydratePinnedInstructionAsset } from "./runtime-context.js";
import { createNativeUsageDelivery } from "./native-usage-delivery.js";
import { createNativeRecoveryUsageDelivery } from "./native-recovery-usage-delivery.js";
import { nativeProviderStartedTurns, nativeProviderTurnWaitOptions } from "./native-provider-turn-wait.js";
import { createNativeTurnAccounting, NATIVE_LOST_TURN_USAGE_EVIDENCE, nativeUsageCostUsd, nativeUsageBiller, normalizeNativeUsage, usesNativeUsageDelivery, isNativeUsageAccountingEvent, isNativeUsageDeliveryEvent } from "./native-usage-accounting.js";
import { crashPoint } from "@paperclipai/shared/crash-points";
export { nativeUsageCostUsd, nativeUsageBiller, normalizeNativeUsage } from "./native-usage-accounting.js";
import { measureRunnerOperation, recordRunnerTimingReceipt } from "./runner-operation-timing.js";
import { formatNativeRunLogEvent } from "./native-run-log-export.js";
import { notifyExternalAgentSettlement } from "../../modules/external-agents/index.js";
import { notifyNativeResultCommit } from "../native-result-commit-notifications.js";
import { releaseRetainedNativeSessionCleanup } from "../retained-native-session-cleanup-notifications.js";
import { registerIdleLocalWorkProbe, type IdleLocalWork } from "../idle-local-work.js";
import { isLeavingRunStartsToReplacement, subscribeRunStartHandoverChanges } from "../run-start-handover.js";
import type { NativeCleanupOutcome } from "./retained-native-session-cleanup.js";
import { notifyNativeStatusReassessment } from "../native-status-reassessment-notifications.js";
import { notifyNativeFinalizationWork } from "../native-finalization-notifications.js";
import { notifyUnsafeWorkspaceExportRecovery } from "../unsafe-workspace-export-notifications.js";
import { notifyCancelledWorkspacePreservation } from "../cancelled-workspace-preservation-notifications.js";
import { notifyInstructionCollection } from "../instruction-collection-notifications.js";
import { providerPackWorkspaceId, recordAdmittedRemoteProviderPack, resolveRemoteProviderPackAuthority } from "./remote-provider-pack-authority.js";
import { nativeProviderPackAdmissionFailureCode, prepareNativeProviderPackAdmission, rememberAdmittedNativeProviderPack, rememberRecoveredNativeProviderPack, recordNativeProviderPackAdmission, type NativeProviderPackAdmissionSource } from "./native-provider-pack-admission.js";
import { type AdmittedProviderPackReceipt, type PackProvider, type ProviderPackInstallation, providerPackIncompatible, verifyRemoteProviderPack as verifyRemoteProviderPackIdentity } from "./remote-provider-pack-verification.js";
import { toPackProvider } from "./provider-pack-compatibility.js";
import { writeEnvironmentCleanup } from "../environment-cleanup-notifications.js";
import { NATIVE_SESSION_EXECUTION_LEASE_TTL_MS, lockNativeExecutionLeaseForReacquire, nativeExecutionLeaseHeldCondition, releaseUnstartedNativeExecutionClaim, startNativeSessionExecutionLeaseRenewal, type NativeExecutionLeaseRenewal } from "./native-execution-lease.js";
export { renewNativeSessionExecutionLease } from "./native-execution-lease.js";
import { DELIVERY_QUEUES, notifyDeliveryWork } from "../delivery-work-notifications.js";
import { writeExecutionControl } from "../execution-control-notifications.js";
import { notifyExecutionRunWork } from "../execution-control-notifications.js";
import { createRunUsageRecorder } from "../usage-receipts.js";
import { syncPluginTaskCredentialHandoff, registerPluginTaskCredentialHandoff } from "../plugin-task-credential-writeback.js";
import { readPluginTaskError, resolvePluginTaskResume, type PluginTaskDescription } from "../environment-task-runtime.js";
import { isRunnerRevisionMismatch, RUNNER_REVISION_MISMATCH_CODE } from "../runner-revision-mismatch.js";
import {
  findPermanentWorkspaceProviderFailureCode,
  findRetryableWorkspaceStorageSetupCode,
  WORKSPACE_PROVIDER_FAILED_CODE,
  type WorkspaceStorageRetryCode,
} from "../workspace-provider-failure.js";
import { assertAttachedPortableTask, readyPortableTaskSource, unlaunchedPortableTaskLease } from "../plugin-task-ownership.js";
import { environmentTaskOperationSchema, environmentTaskResultSchema } from "@paperclipai/plugin-sdk";
import { preparePluginRunnerCredentials } from "./plugin-runner-credentials.js";
import { createPluginRunnerTaskOwner, verifyPluginRunnerTaskReattachment } from "./plugin-runner-task.js";
import { findNativeFailedBeforeProviderTurn, NATIVE_FAILED_BEFORE_PROVIDER_TURN_CODE, NativeFailedBeforeProviderTurnError } from "./failed-before-provider-turn.js";
import { materializeNativeResumeRefusedContinuation } from "./native-provider-capacity-retry.js";
import { nativeResumeRefusedMessage } from "./native-resume-refused-continuation.js";
import { findNativePredecessorRetirementUnproven, NATIVE_PREDECESSOR_RETIREMENT_UNPROVEN_CODE, NativePredecessorRetirementDirectoryBusyError, NativePredecessorRetirementUnprovenError } from "./predecessor-retirement.js";
import {
  inspectSandboxSessionRunner, retireSandboxRunnerPortHolders, sandboxSessionRunnerExited, type SandboxSessionRunnerInspection,
} from "./sandbox-runner-port-holders.js";
import { AgentDirectoryOperationBusyError } from "../agent-directory-working-copies.js";
import { agentDirectoryBusyRetryDelayMs } from "../heartbeat/agent-directory-busy.js";
import { NativeExecutionContext } from "./native-execution-context.js";
import { NativeStartupCleanupPendingError, clearNativeStartupContext } from "./native-startup-cleanup.js";
import { readUnreadSteeredMessages } from "./unread-steered-messages.js";
import { coldAdmissionTimeoutMs, nativeRunAttachReservedBytes } from "../../vendor/paperclip-runner/index.js";
import { applyObservabilityEnvironment, type ProviderObservabilityLaunch } from "@paperclipai/adapter-utils/agent-observability";
import { museRunnerBroker } from "../muse-runner-broker.js";
import { assertExternalNativeRunAuthority } from "./external-native-authority.js";
import { stageRemoteLaunchAssets } from "./remote-launch-assets.js";
import {
  createRemoteRunnerDiskReserve,
  isSandboxDiskFullError,
  remoteRunnerDiskReservePath,
  remoteStagingFailure,
  sandboxDiskFullFailure,
} from "./remote-runner-disk-reserve.js";
import {
  NATIVE_CONTINUITY_ARCHIVE_ENTRY, NATIVE_CONTINUITY_STATE_ENTRIES, NATIVE_SESSION_ROOT_HELD_ENTRIES,
  NATIVE_SESSION_ROOT_RETIRED_ENTRIES, describeUnexpectedNativeSessionRootEntries,
  isKnownNativeSessionRootEntry,
} from "./native-session-root-entries.js";
import {
  describePriorSandboxLeaseStatuses, describeUnansweredToolInputs, isToolInputEvent, toolInputCallId,
} from "./native-unanswered-tool-inputs.js";
import { createRunPreparationTiming } from "../execution-preparation-timing.js";
import { endRunStartup, noteRunStartupSessionResumed } from "../run-startup-stage.js";
import { CONFIGURED_ENVIRONMENT_KEYS, configuredEnvironment, PROVIDER_CREDENTIAL_ENVIRONMENT_KEYS } from "../../vendor/paperclip-runner/index.js";
import { parseProviderPerformanceSpans } from "../../vendor/paperclip-runner/index.js";
import { apiKeyBillingType } from "@paperclipai/adapter-utils/api-billing-type";
import { agents } from "@paperclipai/db";
import { isCloudManagedInstance } from "../cloud-instance.js";
import { dotRunnerBroker } from "../dot-runner-broker.js";
import { CURSOR_DISTRIBUTION_PINS, KIMI_DISTRIBUTION_CLOSURE_SHA256, QUALIFIED_ACPX_PROFILES, QUALIFIED_ACPX_VERSION } from "../../vendor/paperclip-runner/index.js";
import { isProviderMode } from "../../vendor/paperclip-runner/index.js";
import { codexUsageBaselineForNextRun } from "../../vendor/paperclip-runner/index.js";
import { PROVIDER_PACK_COMPATIBILITY, bundledRemoteProviderPackManifestPath, runnerBinaryTarget } from "../../vendor/paperclip-runner/index.js";
import { nativeRetryCancellationEligible, rethrowNativeCancellationLockConflict, assertCancellationRequest, cancellationIntentId as callerCancellationIntentId, cancellationRequestId } from "./native-cancellation-request.js";
import { readNativePlanWait } from "./native-plan-wait.js";
import { nativeProviderLifecycle } from "./provider-lifecycle.js";
import { NativePermissionDeclinedError, readCompletedNativePermissionDecline } from "./native-permission-decline.js";
import { activeIssueInteractionCondition } from "../issue-question-context.js";
import { resolveAcpxQualification, resolveAntigravityCandidateAdmission, resolveKimiCandidateAdmission } from "./acpx-qualification.js";
import { readLocalAiCredentialFile } from "../local-ai-credential-file.js";
import { prepareGrokRunnerCredentials } from "./grok-runner-credentials.js";
import { AntigravityConnectionConfigurationError, antigravityConnectionRefusal } from "./antigravity-connection-policy.js";
import { antigravityCandidateTarget, antigravityForcesSameSessionRecovery, antigravityReleasePending, antigravityUsesRunScopedState, assertAntigravityExecutionAdmissible } from "./antigravity-release.js";
import { ANTIGRAVITY_SWARM_UNAVAILABLE } from "../antigravity-swarm-refusal.js";
import { bindAntigravityTransportRetirement, prepareAntigravityRunnerCredentials } from "./antigravity-runner-credentials.js";

import { inferOpenAiCompatibleBiller, type AdapterUsageCheckpoint } from "@paperclipai/adapter-utils";
import { createAgentIdentityRedactor } from "../agent-identity-redaction.js";
import { redactNativeFailureError } from "./native-failure-redaction.js";
import { parseCodexCliVersion } from "./codex-runtime-compatibility.js";
import { createNativeToolTrace, type NativeToolTrace } from "./native-tool-trace.js";
import { createNativeProviderFailureObservation, nativeAttemptProviderFailure, nativeProviderUsageLimitFromEvent } from "./native-provider-failure.js";
import { explainNativeTurnFailure } from "./native-run-failure-explanation.js";
import { nativeStartupRetryExhaustedAction, nativeStartupRetryWait, planNativeStartupRetry } from "./native-startup-retry.js";
import { admitUnclaimedNativeBootstrapRetry } from "./native-bootstrap-retry.js";
import { attemptLaunchesFreshBootstrap, RUNNERD_CONTROL_PLANE_STATE_SCHEMAS, runnerdStateIsIncompleteBootstrap,
  runnerdStateHasNoProviderTurn, runnerdStateHasNoTurnCommand, runnerdStateIsOpenedSessionBeforeTurn,
  runnerdStateIsUnconnectedAuthority, runnerdStateIsUnconnectedBootstrap, unconnectedAuthorityRefusals,
  type UnconnectedAuthorityRelaunchRefusal,
  type UnconnectedAuthorityIdentity } from "./native-bootstrap-proof.js";
import { createNativeDeliverableTextObservation } from "./native-deliverable-text.js";
import { reconcileControllerJournalWithRunner, refreshRetiredWarmOwnerProjection } from "./warm-controller-journal.js";
import { inspectPluginRunnerCheckpointSettlement, pendingPluginRunnerSuspend } from "./plugin-runner-checkpoint-recovery.js";
import { createNativeGitHubAccess, type NativeGitHubAccess } from "./native-github-access.js";
import { resolveGitHubOperationCredentials } from "../github-operation-credentials.js";
import type { ManagedAiCredentialWritebackBinding } from "../managed-ai-credential-writeback.js";
import { prepareNativeCredentialWriteback } from "./native-credential-writeback.js";
import { completeManagedNativeCredentialTurn } from "./managed-native-credentials.js";
import { createLocalNativeQuestionBridge } from "./local-native-question-bridge.js";
import { createArtifactInstaller, createPluginArtifactInstaller } from "./artifact-transfer.js";
import { imageGenerationBindingForRun } from "./generate-image-tool.js";
import {
  readRemoteWorkspaceApiFile,
  readVerifiedRemoteWorkspaceFile,
  streamRemoteWorkspaceFileToTemp,
} from "./remote-deliverable-file.js";
import { nativeCompletionFeedback } from "./native-completion-feedback.js";
import {
  hasAcknowledgedNativeGitHubSupersessionStopIntent,
  hasAcknowledgedNativeLifecycleStopIntent,
  hasAcknowledgedNativeReassignmentStopIntent,
  hasAcknowledgedNativeStopIntent,
  hasAcknowledgedNativeRunStopReceipt,
} from "../acknowledged-native-stop.js";
import { stoppedCodexTurnIsTextOnly } from "./stopped-codex-turn.js";
import { ANTIGRAVITY_PATCHED_CLOSURE_SHA256, isMissingProviderPackBinaryError, prepareVerifiedRemoteProviderPack, remoteProviderPackEntryRefusal, providerPackProvenanceReuseAllowed, useVerifiedPreinstalledRemoteProviderPack, shouldUseBundledAcpxImageAssets, verifiedProviderPackAdmissionReceipt } from "./remote-provider-pack.js";
import { uploadVerifiedProviderPack } from "./provider-pack-upload.js";
import { selectRemotePiCompanion } from "./remote-pi-companion.js";
import { scheduledResumeContinuationAllowed } from "./scheduled-resume-continuation.js";
import { readNativeLocalProcessStop, recordedLocalExecutionStopped, PRIOR_OWNER_FENCE_REFUSED, PROCESS_IDENTITY_RECORDED, PROCESS_START_REQUESTED, withReleasedNativeRunProcess } from "../native-local-process-stop.js";
import { hasRemoteTerminationReceipt, remoteLeaseCleanupScope, resolveRemoteTerminationLease } from "../remote-execution-termination.js";
import { connectorToolDefinitionsForSkills } from "../connector-runtime.js";
import { NATIVE_PREPARATION_FENCING_VERSION, setNativeExecutionActive } from "./native-active-runs.js";
import { preserveNativeFailedWorkspace } from "./native-failed-workspace-recovery.js";
import {
  boundedExecutionCleanup,
  EXECUTION_CONTROL_DEADLINE_MS,
} from "../execution-control-deadline.js";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  createReadStream,
  closeSync,
  constants,
  existsSync,
  fstatSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  opendirSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  readlinkSync,
  readSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { lstat, readFile, readdir, readlink, stat } from "node:fs/promises";
import { hostname, tmpdir, userInfo } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { NATIVE_CHECKPOINT_HEADER_INSPECTION_MAX_BYTES, loadNativeRunnerCheckpoint, loadNativeRunnerCheckpointHeader, loadNativeUnclaimedBootstrapCheckpoint, nativeRunnerCheckpointPersistence, nativeRunnerCheckpointRemoteBootstrapEvidence, nativeRunnerNeverAuthenticated, nativeRunnerCheckpointRegistration, restoreNativeRunnerCheckpoint } from "./native-runner-checkpoint.js";
import { REMOTE_CONTROLLER_LEASE_MS, REMOTE_RUNNER_RECONNECT_GRACE_MS, localRunnerProcessReconnectGraceMs } from "./native-runner-recovery-contract.js";
import type { NativeTaskSessionPublicationContext } from "./native-task-session-publication.js";
import { basename, dirname, join, posix, resolve } from "node:path";
import type {
  AdapterExecutionResult,
  AdapterRuntimeEvent,
} from "../../adapters/index.js";
import type { NativeFinalizationResult } from "@paperclipai/shared";
import type {
  DurablePrpControlPlane,
  DurableRecoveryIdentity,
  HarnessRuntimeRequestResolution,
  NativeExecutionInput,
  NativeRuntimeContextSnapshot,
  NativeSession,
  NativeSessionBackend,
  PaperclipQuestionSet,
  PersistedNativeSession,
  PrpEvent,
  PrpStructuredRunResult,
} from "../../vendor/paperclip-runner/index.js";
import {
  NativeProviderSideEffectPendingError,
  NativeProviderStateIncompatibleError,
  NativeProviderTerminalFailure,
  NativeGovernedWaitSettlementPendingError,
  NativeRunnerSourceReconciliationRequiredError,
  NativeSessionCleanupQuarantinedError,
  NativeSessionCloseUnrecoverableError,
  NativeSessionProtocolIntegrityError,
  completeRetainedNativeSessionCleanup,
  completeTerminatedLocalNativeSessionCleanup,
  nativeSessionCleanupBlock,
  acpxRuntimeSessionDirectoryName,
  OPENCODE_ISOLATED_HOMES_DIRECTORY,
  opencodeRuntimeSessionDirectoryName,
  createNativeSessionBackend,
  createRunnerdCodexTransport,
  executeNativeSession,
  applyNativeSessionGoalControl,
  inspectStagedRunAttachment,
  inspectReconcilableSuspendReceiptState,
  inspectDurablePrpCheckpointHeader,
  inspectDurablePrpCheckpointRunner,
  revertUnattachedRelaunchRotation,
  inspectStagedRunAttachmentHeader,
  inspectRetainedRunInstructions,
  inspectWarmRunTransition,
  parseNativeExecutionInput,
  parsePaperclipQuestionSet,
  resolveSourceCodexHome,
  readRunnerdArtifactBinding,
  retainedRunnerdMaintenanceIsIdle,
  drainRetainedRunnerdMaintenanceOperations,
  settleRetainedRunnerdSession,
  validatePrpEvent,
  validatePrpStructuredRunResult,
  type RunnerProcessHandle,
  type RunnerProcessLaunchSpec,
  type NativeSessionGoalControl,
} from "../../vendor/paperclip-runner/index.js";
import { adapterExecutionTargetEnablesSandboxDuplexBridge, type AdapterExecutionTarget } from "@paperclipai/adapter-utils/execution-target";
import { streamDirectoryToSsh, streamFileToSsh } from "@paperclipai/adapter-utils/ssh";
import { createNativeSshCommandRunner } from "./native-ssh-command-runner.js";
import { createRemoteAttachmentStager } from "./remote-attachment-staging.js";
import { createRunnerAttachmentGrant, runnerAttachmentDownloadUrl } from "./runner-attachment-download.js";
import type { NativeRunnerAttachmentDownload, NativeRunnerAttachmentStage } from "./native-runner-file-handoff.js";
import { discoverRemoteExecutable, parseRemoteExecutableCandidate } from "./codex-model-fallback.js";
export { parseRemoteExecutableCandidate } from "./codex-model-fallback.js";
import type { CommandManagedRuntimeRunner } from "@paperclipai/adapter-utils/command-managed-runtime";
import {
  MAX_SANDBOX_SYNC_TIMEOUT_MS,
  resolveSandboxSyncOptions,
  sandboxSyncTimeoutMsForBytes,
  type SandboxSyncOperation,
  type SandboxSyncOptions,
} from "@paperclipai/adapter-utils/sandbox-managed-runtime";
import { readRemoteUserHome } from "./remote-user-home.js";
import { NativeRunnerIngressAcquisitionError, prepareNativeRemoteRunner, createNativeRunnerExecutionDriver, resolveRemoteRunnerTransportMode, type NativeRunnerAttachmentContext, type RemoteRunnerTransportMode } from "./native-runner-execution-driver.js";
import { NativeRunnerAttachmentRegistry } from "./native-runner-attachment-contexts.js";
import type { Db } from "@paperclipai/db";
import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  isNotNull,
  like,
  notInArray,
  or,
  sql,
} from "drizzle-orm";
import {
  agentWakeupRequests,
  documentRevisions,
  environmentLeases,
  heartbeatRunEvents,
  heartbeatRuns,
  issueDocuments,
  issueThreadInteractions,
  issues,
  nativeRunFinalizations,
  nativeRunResults,
} from "@paperclipai/db";
import { PaperclipControlPlanePort } from "./paperclip-control-plane-port.js";
import { assertNativeRetainedSandboxBinding, deferNativeControllerRecovery, NativeControllerRecoveryWaitingError, readNativeControllerRecovery, resolveNativeControllerRecovery } from "./native-controller-recovery.js";
import { redactRunnerApiPayloads } from "./runner-api-log-redaction.js";
import { appendHeartbeatRunEvent } from "../heartbeat-run-events.js";
import { createNativeCredentialUpdateOwner, appendNativeCredentialUpdate } from "./native-credential-updates.js";
import { canonicalNativeJson, nativeSha256 } from "./canonical.js";
import { RepeatedToolFailureGuard, ToolCallLoopError, toolCallLoopContinuationKey } from "./repeated-tool-failure-guard.js";
import { lockSourceRecoveryCoordinators } from "./native-source-recovery-ownership.js";
import { PaperclipRunnerToolAuthority } from "./paperclip-runner-tool-authority.js";
import {
  dispatchToolCallback, recoverToolCallback, toolCallbackRunningInThisProcess, type SemanticInputAdmission,
} from "../../vendor/paperclip-runner/index.js";
import { createAssignedMcpTools, getAssignedMcpGateway } from "./assigned-mcp-tools.js";
import { withToolDiscoveryScope } from "../tool-gateway.js";
import { getNativeReviewAssignment, readNativeReviewAssignmentContext } from "./native-review-participant.js";
import { NativeChatAttachmentReadScope } from "./chat-attachment-read.js";
import {
  assertCurrentWakeCommentsRead,
  NATIVE_CURRENT_WAKE_COMMENTS_CHANGED_AFTER_READ,
  NATIVE_CURRENT_WAKE_COMMENTS_UNREAD,
  resolveCurrentWakeCommentsBinding,
} from "./current-wake-comments.js";
import { claimFirstTurnQueuedInput } from "./first-turn-queued-input.js";
import {
  renderNativeRunnerStagedAttachmentPrompt,
  stageNativeRunnerWakeAttachments,
} from "./native-runner-file-handoff.js";
import { NATIVE_PROVIDER_SIDE_EFFECT_PENDING, NATIVE_PROVIDER_STATE_INCOMPATIBLE, nativeRuntimeContextsMatch, nativeRuntimeContractForProvider, nativeToolContractFingerprintForTarget } from "./native-session-resume.js";
import { deterministicRunAttachFailure, runAttachRefusedSavedSession } from "./native-run-attach-failure.js";
import { clearRunProviderStateUnsaved, markAcceptedRunProviderStateUnsaved } from "./native-provider-state-unsaved.js";
import { verifyRetainedMaintenanceNoLaunch } from "./native-maintenance-no-launch.js";
import { issueRecoveryActionService } from "../issue-recovery-actions.js";
import { emitTerminalRunFailure, isNewTerminalRunFailure } from "../run-failure-report.js";
import {
  REMOTE_RECOVERY_MARKER_READ_SCRIPT, REMOTE_RECOVERY_PROCESS_CHECK_SCRIPT,
  REMOTE_RUNNER_EXIT_EVIDENCE_SCRIPT, RemoteRunnerRecoveryError, attachRemoteRunnerRecoveryDiagnostic, boundRemoteRunnerExitEvidence,
  describeExitedRemoteRunner, describeExitedRemoteRunnerReason, diagnosticMatchesSettledRunnerExit,
  exitedRunnerRequestedFreshBootstrap, readRemoteRunnerRecoveryError, remoteRecoveryProbeReason,
  runnerStateAllowsFreshStart, runnerStateMatchesSettledExitPolicy, runnerStateRequestsFreshBootstrap,
  type SettledRemoteRunnerExitPolicy,
} from "./remote-runner-recovery-diagnostics.js";
import {
  nativeStagedAttachmentRefusal, type NativeStagedAttachmentCheck, type NativeStagedAttachmentRefusal,
} from "./native-staged-attachment-diagnostics.js";
import { isPluginRpcTimeout, readRemoteRunnerRecoveryProbe, REMOTE_RUNNER_PLUGIN_STALL_BUDGET_MS, REMOTE_RUNNER_RECOVERY_PROBE_BUDGET_MS, remoteRunnerPluginStall, type RemoteRunnerPluginStall } from "./remote-runner-recovery-probe.js";
import { describeOwnFailedAttachment, inspectRemoteWarmSessionRecovery, isSettledRemoteWarmControlState, summarizePostTerminalEvents, type RemoteWarmSessionRecovery, unsettledControllerCommands, waitForLiveWarmSessionOwner } from "./remote-warm-session-recovery.js";
import { assertNativeWarmIngressRetirement, nativeWarmIngressAllocation, nativeWarmIngressIdentity, type NativeWarmIngressClaim, type NativeWarmIngressOwner } from "./native-warm-ingress-ownership.js";
import { nativeSupervisorBusyError, type NativeSupervisorBusyReason } from "./native-supervisor-busy-diagnostics.js";
import { resolveNativeStagedAttachmentRecovery, type NativeStagedAttachmentRecovery } from "./native-staged-attachment-recovery.js";
import { emitStartupReuse, environmentStartupReuse } from "@paperclipai/adapter-utils/startup-reuse";
import { persistActivity, publishActivity } from "../activity-log.js";
import { commitNativeStatusDecision } from "./status-decision-committer.js";
import { resolvePaperclipInstanceRoot } from "../../home-paths.js";
import { documentService } from "../documents.js";
import { issueThreadInteractionService } from "../issue-thread-interactions.js";
import { issueService } from "../issues.js";
import {
  NATIVE_STATUS_ARBITER_POLICY_VERSION,
  type NativeAuthoritativeIssueStatus,
  type NativeStatusDecision,
} from "./status-arbiter.js";
import { conflict, HttpError } from "../../errors.js";
import { planReviewConfirmationInput } from "./native-plan-review-card.js";
import { redactSensitiveText } from "../../redaction.js";
import { classifyRemoteConnectionError } from "../remote-connection-failure.js";
import { resolvePaperclipRunnerBinary, resolvePaperclipRunnerBinaryAsync, resolveRemotePaperclipRunnerBinary, verifiedBundledRemoteRunnerBinary } from "./native-codex-runner.js";
import { resolveRemoteOpenCodeArtifacts } from "./remote-opencode-runtime.js";
import {
  createNativeRunTrace,
  isNativeRunRootHistoricalSpan,
  nativeRunPreparationStarts,
  recordNativeProviderPerformanceSpans,
  recordNativeRunnerStartupStep,
  resolveNativeTimeToFirstTokenStart,
  type NativeRunHistoricalSpan,
  type NativeRunSpanScope,
  type NativeRunTrace,
} from "./native-run-trace.js";
import { createNativeHarnessBackupStamp } from "./native-harness-backup-stamp.js";
import { readNativeRunWakeRequestedAtMs } from "./native-run-wake-anchor.js";
import { noteNativeRunnerEvidence } from "./native-runner-evidence-signal.js";
import { removeNativeHarnessBackup } from "./native-harness-backup-cleanup.js";
import { registerLiveRunnerGoalController } from "../runner-goal-control-broker.js";
import { applyRunnerGoalPrpEvent } from "../runner-goals.js";
import { currentControllerProcessStamp, currentProcessSpaceHash } from "../controller-process-identity.js";
import { proveOwnerGone } from "../owner-proof.js";
import {
  binaryTargetFromHeader,
  cachedDirectoryTreeSha256,
  cachedFileSha256,
  execFileBuffered,
} from "./off-loop-file-work.js";
import {
  SSH_PROVIDER_PACK_CACHE_DISCOVER_SCRIPT,
  discoverCachedSshRunner,
  installCachedSshProviderPack,
  installCachedSshRunner,
  isSshCachedProviderPackPath,
  normalizeSha256Hex,
  populateCachedSshProviderPack,
  populateCachedSshRunner,
} from "./ssh-artifact-cache.js";
import {
  NativeRunnerOwnershipUnverifiedError,
  isNativeRunnerOwnershipHeld,
  nativeManualAdmissionHoldMatches,
  nativeManualAdmissionOwnerColumns,
  NATIVE_OWNERSHIP_UNVERIFIED_ERROR_CODE,
  NATIVE_ADOPTED_RUNNER_AUTHENTICATION_TIMEOUT,
} from "./native-runner-ownership.js";
import {
  currentNativeControllerIdentity,
  evaluateNativeControllerTakeover,
  recordLegacyHostFallbackProof,
  type NativeControllerTakeoverDecision,
  proveNativeLocalRunnerStopped,
  nativeProviderProcessIdentities,
  NATIVE_PROVIDER_PROCESS_EVENT_TYPES,
  type NativeLocalRunnerStopProof,
  isCurrentNativeControllerProcess,
  nextNativeProviderAttempt,
  NATIVE_PROVIDER_RECOVERY_ATTEMPT_LIMIT,
  type NativeControllerIdentity,
  type NativeRestartRecoveryClaim,
  carriesSettledPredecessorSession,
} from "./native-restart-recovery.js";

type ActiveNativeSession = {
  session: NativeSession;
  cancelRequested: boolean;
  admissionAbort?: AbortController;
  cancellationSettled?: Promise<void>;
  restartDetach?: Promise<void>;
};

class NativeResultPendingFinalizationError extends Error {
  constructor() {
    super("native_result_pending_finalization");
    this.name = "NativeResultPendingFinalizationError";
  }
}

export class NativeCancellationPendingRecoveryError extends Error {
  constructor() {
    super("native_cancellation_pending_recovery");
    this.name = "NativeCancellationPendingRecoveryError";
  }
}

class NativePostResultFailureError extends Error {
  readonly diagnostic: Readonly<{
    stage: "post_result_execution";
    category: NativePostResultFailureCategory;
    resultAlreadyAccepted: true;
  }>;

  constructor(error: unknown) {
    // Keep the existing control classification. These labels explain why its
    // failure write was rejected; they grant no finalization or retry authority.
    super("native_session_lease_lost");
    const category = nativePostResultFailureCategory(error);
    this.diagnostic = Object.freeze({ stage: "post_result_execution", category, resultAlreadyAccepted: true });
  }
}

export class NativeControllerDetachedForRestartError extends Error {
  readonly diagnostic?: Readonly<{ stage: "post_result_cleanup"; postExecutionCleanupFailed: boolean; renewalStopFailed: boolean }>;

  constructor(diagnostic?: { stage: "post_result_cleanup"; postExecutionCleanupFailed: boolean; renewalStopFailed: boolean }) {
    super("native_controller_detached_for_restart");
    this.name = "NativeControllerDetachedForRestartError";
    if (diagnostic) this.diagnostic = Object.freeze(diagnostic);
  }
}

const activeNativeSessions = new Map<string, ActiveNativeSession>();
// Shutdown can race provider startup before onSession publishes its handle.
const nativeRunsDetachingForRestart = new Map<string, symbol>();

/** Flushes a run's pending restart-recovery budget check when the controller
 * detaches it for another restart (its trace never finishes). */
const nativeRunRecoveryFlushers = new Map<string, () => void>();

// A restart must not cut authority rotation between archiving the previous
// runner state and authenticating its replacement. Keep the startup owner
// alive until onSession can detach it, or until startup itself has settled.
type NativeSessionStartup = {
  promise: Promise<ActiveNativeSession | null>;
  resolve: (session: ActiveNativeSession | null) => void;
  stopRequested?: boolean;
  restartAdmissionPending?: boolean;
  cancellationSettled?: Promise<void>;
  governedWait?: boolean;
  priorRestartDetach?: symbol;
  leaseOwner?: string;
  executionLeaseRenewal?: NativeExecutionLeaseRenewal;
  providerPackSourceAbort: AbortController;
  /** A fresh claim whose preparation failed before any provider turn. */
  unstartedClaim?: { leaseOwner: string; attempt: number };
  /** A provider session handle was published; a turn may have followed it. */
  sessionPublished?: boolean;
  /** Restart recovery reattaches a provider that may already have worked. */
  providerWorkMayPrecede?: boolean;
  executionContext?: NativeExecutionContext;
  settled: Promise<void>;
  settle: () => void;
};
const nativeSessionStartups = new Map<string, NativeSessionStartup>();

function detachActiveNativeSessionForRestart(active: ActiveNativeSession) {
  active.restartDetach ??= active.session.detachControllerForRestart!();
  return active.restartDetach;
}

async function waitForNativeSessionStartup(
  runId: string,
  timeoutError: () => Error = () => new Error("native_restart_startup_not_ready"),
  timeoutMs = 30_000,
) {
  const startup = nativeSessionStartups.get(runId);
  if (!startup) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      startup.promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(timeoutError()), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function detachNativeSessionsForRestart(
  runIds: readonly string[],
  leaseOwner?: string,
): Promise<{
  detachedRunIds: string[];
  inactiveRunIds: string[];
  unsupportedRunIds: string[];
  pendingRunIds: string[];
}> {
  const detachedRunIds: string[] = [];
  const inactiveRunIds: string[] = [];
  const unsupportedRunIds: string[] = [];
  const pendingRunIds: string[] = [];
  const restartDeadline = Date.now() + 30_000;
  const settlementDeadline = Date.now() + 20_000;
  for (const runId of new Set(runIds)) {
    // A governed stop already revoked new work and is collecting terminal
    // accounting. Give that exact owner a bounded chance to persist it before
    // fencing callbacks and relinquishing the runner. Timeout is not success.
    const settling = nativeSessionStartups.get(runId);
    if (settling?.governedWait) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([settling.settled, new Promise<void>(resolve => {
          timer = setTimeout(resolve, Math.max(0, settlementDeadline - Date.now()));
        })]);
      } finally { clearTimeout(timer); }
    }
    if (leaseOwner !== undefined && nativeSessionStartups.get(runId)?.leaseOwner !== leaseOwner) {
      inactiveRunIds.push(runId);
      continue;
    }
    nativeRunsDetachingForRestart.set(runId, Symbol("native controller detach"));
    try { nativeRunRecoveryFlushers.get(runId)?.(); } catch { /* Diagnostics cannot change detach. */ }
    let active = activeNativeSessions.get(runId);
    if (!active) {
      // Only a startup registered before this fence may complete read-only
      // admission. It must publish its exact session for detachment; writes and
      // new turns remain revoked, including after the bounded wait expires.
      const startup = nativeSessionStartups.get(runId);
      if (startup && Date.now() >= restartDeadline) {
        pendingRunIds.push(runId);
        continue;
      }
      if (startup) startup.restartAdmissionPending = true;
      try {
        active = await waitForNativeSessionStartup(runId, undefined, Math.max(0, restartDeadline - Date.now())) ?? undefined;
      } catch (error) {
        if (!(error instanceof Error) || error.message !== "native_restart_startup_not_ready") throw error;
        pendingRunIds.push(runId);
        continue;
      } finally {
        if (startup) startup.restartAdmissionPending = false;
      }
    }
    if (!active) {
      inactiveRunIds.push(runId);
      continue;
    }
    const stopping = nativeSessionStartups.get(runId);
    if (stopping?.stopRequested || active.cancelRequested) {
      // Stop owns cancellation and final cleanup, including after publication.
      // A deadline leaves this run pending; it must not abort healthy adoption
      // or claim that the transport/cleanup owner has settled.
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const settled = stopping && await Promise.race([
          stopping.settled.then(() => true),
          new Promise<false>(resolve => {
            timer = setTimeout(() => resolve(false), Math.max(0, restartDeadline - Date.now()));
          }),
        ]);
        (settled ? inactiveRunIds : pendingRunIds).push(runId);
      } finally { clearTimeout(timer); }
      continue;
    }
    if (active.session.detachControllerForRestart === undefined) {
      unsupportedRunIds.push(runId);
      continue;
    }
    await detachActiveNativeSessionForRestart(active);
    detachedRunIds.push(runId);
  }
  return { detachedRunIds, inactiveRunIds, unsupportedRunIds, pendingRunIds };
}
const MAX_REMOTE_CHECKPOINT_ARCHIVE_BYTES = 64 * 1024 * 1024;
const MAX_REMOTE_CHECKPOINT_EXPANDED_BYTES = 64 * 1024 * 1024;
const MAX_REMOTE_CHECKPOINT_ENTRIES = 20_000;
// Identity is read from the complete control-plane state, including its PRP
// event window. Match the transport's bounded reader so verbose valid turns do
// not lose continuation authority merely because their history exceeds 64 MiB.
const NATIVE_CONTROL_PLANE_STATE_MAX_BYTES = 256 * 1024 * 1024;
const NATIVE_RUNNER_STATE_MAX_BYTES = 16 * 1024 * 1024;
const NATIVE_WARM_CHECKPOINT_MAX_BYTES = 8 * 1024 * 1024;
const CODEX_HOME_NON_PERSISTENT_ENTRIES = [
  "tmp",
  ".tmp",
  "auth.json",
  "config.toml",
] as const;
const CODEX_REMOTE_PLUGIN_MARKETPLACES = [
  "openai-curated-remote",
  "created-by-me-remote",
  "workspace-directory",
  "workspace-shared-with-me",
  "workspace-shared-with-me-private",
  "workspace-shared-with-me-unlisted",
] as const;
const CODEX_HOME_REDOWNLOADABLE_ENTRIES = [
  ".remote-plugin-install-staging",
  "cache/remote_plugin_catalog",
  "plugins/.remote-plugin-install-staging",
  ...CODEX_REMOTE_PLUGIN_MARKETPLACES.map((marketplace) => `plugins/cache/${marketplace}`),
] as const;
const CODEX_HOME_CHECKPOINT_EXCLUDED_ENTRIES = [
  ...CODEX_HOME_NON_PERSISTENT_ENTRIES,
  "auth-refresh.json",
  "auth-refresh.json.tmp",
  ...CODEX_HOME_REDOWNLOADABLE_ENTRIES,
] as const;
const CODEX_HOME_REMOTE_BACKUP_EXCLUDED_ENTRIES = [
  "skills",
] as const;
const OPENCODE_RUNTIME_CHECKPOINT_EXCLUDED_ENTRIES = [
  OPENCODE_ISOLATED_HOMES_DIRECTORY,
  "config/opencode/node_modules",
] as const;
const ACPX_RUNTIME_CHECKPOINT_EXCLUDED_ENTRIES = [
  "home/.npm",
  "data/pnpm/store",
] as const;
const RUNNERD_STATE_SCHEMA = "paperclip.runner.durable.state.v1";
const CODEX_PROVIDER_STATE_SCHEMA = "paperclip.runner.codex-provider-state.v1";
const ACPX_PROVIDER_STATE_SCHEMA = "paperclip.runner.acpx-provider-state.v3";
const MANAGED_PROVIDER_STATE_SCHEMA =
  "paperclip.runner.managed-provider-state.v1";
const RUNNERD_STATE_LIFECYCLES = new Set([
  "connecting",
  "ready",
  "backpressure",
  "recoverable_failure",
  "unrecoverable",
  "suspended",
  "stopped",
  "revoked",
]);
const TERMINAL_HEARTBEAT_RUN_STATUSES = new Set([
  "succeeded",
  "interrupted",
  "failed",
  "cancelled",
  "timed_out",
]);
const NATIVE_SESSION_CANCELLATION_CLEANUP_GRACE_MS = 2_000;
const NATIVE_RUNTIME_REQUEST_RESOLUTION_CACHE_MAX = 256;
type NativeRuntimeRequestResolution = {
  runId: string;
  fingerprint: string;
  commandId: string;
  pending: Promise<void>;
  completedAt: number | null;
};
const nativeRuntimeRequestResolutions = new Map<
  string,
  NativeRuntimeRequestResolution
>();

/** The shared prover's verdict on a recovered local runner, recorded on this
 * host by an earlier boot (no boot id, so this process is never assumed). */
function proveRecoveryProcess(input: { pid: number; startedAt: string }) {
  return proveOwnerGone({ kind: "local", scope: "native_recovery_runner", generation: null, host: null,
    processSpace: currentProcessSpaceHash(), bootId: null, pid: input.pid, processStartedAt: input.startedAt,
    processGroupId: null });
}

/**
 * False only when the shared prover proves the recorded runner gone (its PID
 * is dead or reused by a later process). The runner treats false as exit
 * evidence, so an unreadable or inconsistent start time stays alive.
 */
export async function recoveryProcessMayBeAlive(input: {
  pid: number;
  startedAt: string;
}): Promise<boolean> {
  return (await proveRecoveryProcess(input)).verdict !== "gone";
}

async function signalVerifiedRecoveryProcess(
  input: { pid: number; startedAt: string },
  signal: NodeJS.Signals,
): Promise<boolean> {
  // Signal only the proven same process (start time within the shared
  // precision window), never an ambiguous or reused PID.
  if ((await proveRecoveryProcess(input)).verdict !== "alive") return false;
  try {
    return process.kill(input.pid, signal);
  } catch {
    return false;
  }
}

function pruneNativeRuntimeRequestResolutionCache(): void {
  const completed = [...nativeRuntimeRequestResolutions.entries()]
    .filter(([, resolution]) => resolution.completedAt !== null)
    .sort(
      ([, left], [, right]) =>
        (left.completedAt ?? 0) - (right.completedAt ?? 0),
    );
  for (
    let index = 0;
    index < completed.length - NATIVE_RUNTIME_REQUEST_RESOLUTION_CACHE_MAX;
    index += 1
  ) {
    nativeRuntimeRequestResolutions.delete(completed[index]![0]);
  }
}

function clearNativeRuntimeRequestResolutions(runId: string): void {
  for (const [key, resolution] of nativeRuntimeRequestResolutions) {
    if (resolution.runId === runId) {
      nativeRuntimeRequestResolutions.delete(key);
    }
  }
}

export type NativeInstructionWorkingCopy = {
  /** Present only for a complete registered agent_files materialization. */
  runId?: string;
  preparationKey?: string;
  root?: string;
  checkpointWarm?: () => Promise<boolean>;
  hasChanges: () => Promise<boolean>;
  collectStopped: () => Promise<void>;
  retirementFailed?: () => Promise<void>;
};

type WarmNativeSession = {
  ingressOwner?: NativeWarmIngressOwner;
  onReleased: () => void;
  sessionCheckpointPersisted?: (snapshot: PersistedNativeSession) => void;
  pluginTaskId?: string;
  /** The sandbox that holds this owner's Runner, when it runs in one. */
  providerLeaseId?: string;
  sandboxLeaseDb?: Db;
  sandboxRunner?: { runner: CommandManagedRuntimeRunner; remoteCwd: string };
  closeFailureEvidenceLogged?: boolean;
  /** A successor's retirement of this owner failed; it stays registered for its own sandbox. */
  retirementUnproven?: boolean;
  observabilityCompatibilityKey?: string;
  runId: string;
  issueId: string;
  instructionWorkingCopy?: NativeInstructionWorkingCopy;
  instructionPreparationRunId?: string;
  agentId: string;
  instructionCopy?: { runId: string; root?: string; targetIdentity: string; collectStopped: () => Promise<void> };
  preparingRunId?: string;
  githubAccess?: NativeGitHubAccess;
  session: NativeSession;
  ownerToken: symbol;
  configDigest: string;
  processConfigDigest?: string;
  ownerScope: string;
  normalizedSessionId: string;
  companyId: string;
  environmentId: string | null;
  busy: boolean;
  released?: boolean;
  controllerDetachedForRestart?: boolean;
  finishRelease?: () => Promise<void>;
  closeOnReleaseReason?: string;
  idleCloseRetries?: number;
  idleTimer: ReturnType<typeof setTimeout> | null;
  lastActivityAt: string;
};

const WARM_CLOSE_FAILURE_DETAIL_MAX = 2_000;
const WARM_NATIVE_SESSION_CLOSE_CONCURRENCY = 4;
export const WARM_IDLE_CLOSE_RETRY_MS = 5_000;
export const WARM_IDLE_CLOSE_MAX_RETRIES = 3;

export function describeWarmCloseFailure(error: unknown): string {
  const describe = (value: unknown): string => {
    if (value instanceof AggregateError) return [value.message, ...value.errors.map(describe)].join("; ");
    if (!(value instanceof Error)) return String(value);
    const code = "code" in value && typeof value.code === "string" ? `${value.code}: ` : "";
    const settlement = value instanceof NativeSessionCloseUnrecoverableError && value.settlement
      ? ` ${JSON.stringify(value.settlement)}` : "";
    const remote = readRemoteRunnerRecoveryError(value);
    const recovery = remote ? ` [${remote.stage}/${remote.reason}${remote.runnerLifecycle ? `/${remote.runnerLifecycle}` : ""}]` : "";
    const cause = value.cause === undefined ? "" : ` (cause: ${describe(value.cause)})`;
    return `${code}${value.message}${recovery}${settlement}${cause}`;
  };
  const text = describe(error).replaceAll(/[\r\n]+/g, " ");
  return text.length > WARM_CLOSE_FAILURE_DETAIL_MAX ? `${text.slice(0, WARM_CLOSE_FAILURE_DETAIL_MAX)}â€¦` : text;
}

export type WarmNativeSessionCloseFailure = {
  runId: string;
  issueId: string;
  environmentId: string | null;
  providerLeaseId: string | null;
  reason: string;
};

export type WarmNativeSessionCloseResult = {
  closed: number;
  busy: number;
  failed: number;
  failures: WarmNativeSessionCloseFailure[];
};

async function closeWarmNativeSession(entry: WarmNativeSession, reason: string, options?: {
  preserveInstructionsForRunId?: string;
  discardUnsettledSession?: boolean;
  onForcedStopFailed?: (error: unknown) => void;
}) {
  if (entry.controllerDetachedForRestart) return detachReleasedWarmNativeSession(entry);
  // Revoke before awaiting process retirement/checkpoint IO.
  const stopping = entry.githubAccess?.stop();
  try {
    try { await entry.session.close({ reason }); }
    catch (error) {
      // A new conversation does not consume the old checkpoint, so the old
      // owner's unprovable close must not fail it once that owner is contained:
      // Launcher proves the exact task stopped and completed its credential
      // handoff (the successor forces this when close left it unproven), or,
      // without a task owner, the Runner itself durably suspended. Unsettled
      // Core tool callbacks (a governed-wait park leaves one) belong to the
      // discarded conversation: its run is terminal, its provider is stopped,
      // and the new conversation never replays them. With a Launcher receipt
      // any close error qualifies, including a controller journal drain that
      // outlived the close grace: the old journal lives in the discarded
      // session's own state root, and its Runner is stopped. Without a task
      // owner, other close errors can mean controller authority is still live.
      const discardable = options?.discardUnsettledSession === true;
      const owner = discardable ? pluginTaskSessionOwners.get(entry.session) : undefined;
      const retiredWithoutCheckpoint = discardable && (owner
        ? owner.isRetired() || await owner.retireSupersededTask().catch(stopError => {
          options?.onForcedStopFailed?.(stopError);
          return false;
        })
        : error instanceof NativeSessionCloseUnrecoverableError && error.settlement?.runnerSuspended === true);
      if (retiredWithoutCheckpoint) {
        logger.warn({ runId: entry.runId, issueId: entry.issueId, environmentId: entry.environmentId,
          providerLeaseId: entry.providerLeaseId ?? null, reason, closeFailure: describeWarmCloseFailure(error) },
        "warm native session close did not settle; its Runner was stopped and the session discarded");
      }
      if (!retiredWithoutCheckpoint) {
        try { await entry.instructionWorkingCopy?.retirementFailed?.(); }
        catch (receiptError) { throw new AggregateError([error, receiptError], "Warm instruction retirement and receipt both failed"); }
        throw error;
      }
    }
    await entry.instructionWorkingCopy?.collectStopped();
    if (entry.instructionCopy?.runId !== options?.preserveInstructionsForRunId) await entry.instructionCopy?.collectStopped();
  }
  finally { await stopping; }
}

function warmSandboxRunner(target?: AdapterExecutionTarget | null): WarmNativeSession["sandboxRunner"] {
  return target?.kind === "remote" && target.transport === "sandbox" && target.runner && !target.runnerTask
    ? { runner: target.runner, remoteCwd: target.remoteCwd } : undefined;
}

function sandboxProviderLeaseId(target?: AdapterExecutionTarget | null): string | null {
  return target?.kind === "remote" && target.transport === "sandbox" ? target.sandboxLeaseAcquisition?.providerLeaseId ?? null : null;
}

/**
 * Retire a predecessor before a new run starts. A failed close keeps the owner
 * registered, so a successor on the same sandbox never launches over it, and
 * reports the typed pre-provider failure that sends the next attempt to a
 * fresh sandbox instead of failing the task.
 */
async function retireInProcessWarmOwnerOnSandbox(runId: string, providerLeaseId: string | null): Promise<boolean> {
  for (const [scope, entry] of warmNativeSessions) {
    if (entry.runId !== runId || entry.released || (providerLeaseId && entry.providerLeaseId !== providerLeaseId)) continue;
    if (entry.busy || entry.preparingRunId) {
      throw new NativePredecessorRetirementUnprovenError(runId, providerLeaseId, new Error("runner_port_holder_busy"));
    }
    if (entry.idleTimer !== null) clearTimeout(entry.idleTimer);
    entry.idleTimer = null;
    entry.busy = true;
    entry.closeOnReleaseReason = "warm Runner held the sandbox Runner port for another session";
    try {
      await retireWarmPredecessor(entry, entry.closeOnReleaseReason);
      forgetWarmNativeSession(scope, entry);
    } finally { entry.busy = false; }
    return true;
  }
  return false;
}

type WarmRetirementOutcome = "retired" | "forgotten";

function isDifferentSandboxTarget(entry: WarmNativeSession, target?: AdapterExecutionTarget | null): boolean {
  const next = sandboxProviderLeaseId(target);
  return Boolean(entry.providerLeaseId && next && next !== entry.providerLeaseId);
}

async function retireWarmPredecessor(
  entry: WarmNativeSession,
  reason: string,
  options?: Parameters<typeof closeWarmNativeSession>[2] & {
    otherSandboxTarget?: AdapterExecutionTarget | null;
  },
): Promise<WarmRetirementOutcome> {
  // Chaos cell SR1U: a sandbox owner whose stop stays unconfirmed even when
  // forced. Test instrumentation only: armed only in a NODE_ENV=test server.
  if (process.env.NODE_ENV === "test" && process.env.PAPERCLIP_TEST_WARM_RETIREMENT_FAULT === "unconfirmed" && entry.providerLeaseId) {
    entry.retirementUnproven = true;
    if (options?.otherSandboxTarget && isDifferentSandboxTarget(entry, options.otherSandboxTarget)) {
      logger.warn(
        { runId: entry.runId, providerLeaseId: entry.providerLeaseId, nextProviderLeaseId: sandboxProviderLeaseId(options.otherSandboxTarget) },
        "forgetting warm predecessor after unconfirmed stop on a different sandbox",
      );
      return "forgotten";
    }
    throw new NativePredecessorRetirementUnprovenError(entry.runId, entry.providerLeaseId,
      new Error("warm Runner stop unconfirmed (injected test fault)"));
  }
  const { otherSandboxTarget, ...closeOptions } = options ?? {};
  const closeArg = Object.keys(closeOptions).length > 0 ? closeOptions : undefined;
  const directoryWaitDeadline = Date.now() + warmRetirementDirectoryWait.timeoutMs;
  for (;;) {
    try {
      await closeWarmNativeSession(entry, reason, closeArg);
      return "retired";
    } catch (error) {
      if (error instanceof AgentDirectoryOperationBusyError) {
        if (Date.now() + warmRetirementDirectoryWait.pollMs <= directoryWaitDeadline) {
          await new Promise(resolve => setTimeout(resolve, warmRetirementDirectoryWait.pollMs));
          continue;
        }
        await entry.instructionWorkingCopy?.retirementFailed?.().catch(receiptError => {
          logger.warn({ err: receiptError, runId: entry.runId }, "could not keep the predecessor's agent files for later collection");
        });
        throw new NativePredecessorRetirementDirectoryBusyError(entry.runId, error);
      }
      entry.retirementUnproven = true;
      if (otherSandboxTarget && isDifferentSandboxTarget(entry, otherSandboxTarget)) {
        logger.warn(
          { err: error, runId: entry.runId, providerLeaseId: entry.providerLeaseId, nextProviderLeaseId: sandboxProviderLeaseId(otherSandboxTarget) },
          "forgetting warm predecessor on a different sandbox after close failed",
        );
        return "forgotten";
      }
      throw new NativePredecessorRetirementUnprovenError(entry.runId, entry.providerLeaseId ?? null, error);
    }
  }
}

export const warmRetirementDirectoryWait = { timeoutMs: 300_000, pollMs: 1_000 };

/**
 * An owner whose retirement stayed unproven lives only in its own sandbox,
 * which its successor's attempt left for cleanup. A run on a different sandbox
 * cannot meet that Runner, so it forgets the owner instead of replaying its
 * rejected close. Any other run keeps retrying retirement.
 */
function forgetUnretiredOwnerOnOtherSandbox(scope: string, entry: WarmNativeSession,
  target?: AdapterExecutionTarget | null): boolean {
  if (entry.released || !entry.retirementUnproven || !isDifferentSandboxTarget(entry, target)
    || entry.busy || entry.preparingRunId) return false;
  forgetWarmNativeSession(scope, entry);
  return true;
}

async function detachReleasedWarmNativeSession(entry: WarmNativeSession) {
  entry.controllerDetachedForRestart = true;
  if (!entry.session.detachControllerForRestart) throw new Error("native_session_released_detach_unavailable");
  await entry.session.detachControllerForRestart();
  await entry.githubAccess?.stop({ preserveLaunchers: true });
}

const warmNativeSessions = new Map<string, WarmNativeSession>();
function forgetWarmNativeSession(scope: string, entry: WarmNativeSession) {
  if (warmNativeSessions.get(scope) !== entry) return;
  warmNativeSessions.delete(scope);
  entry.onReleased();
  releaseIdleSessionToolAuthority(scope);
}

const pluginTaskSessionOwners = new WeakMap<NativeSession, ReturnType<typeof createPluginRunnerTaskOwner>>();
const settledWarmRunnerRelaunchBackends = new WeakSet<object>();
// Closing a remote owner saves its checkpoint asynchronously. A new turn must
// not inspect or quarantine that owner's state until the save has finished.
const closingWarmNativeSessions = new Map<string, Promise<void>>();

export function readNativeSessionIdleWork(): IdleLocalWork {
  return closingWarmNativeSessions.size !== 0 || [...warmNativeSessions.values()].some(entry =>
    entry.busy || entry.preparingRunId || entry.instructionPreparationRunId || entry.closeOnReleaseReason || !entry.released)
    ? "present" : "none";
}
registerIdleLocalWorkProbe(readNativeSessionIdleWork);

export const WARM_HANDOFF_CLOSE_DELAY_MS = 1_000;

function warmIdleCloseDelay(idleTimeoutMs: number): number {
  return isLeavingRunStartsToReplacement() ? Math.min(idleTimeoutMs, WARM_HANDOFF_CLOSE_DELAY_MS) : idleTimeoutMs;
}

subscribeRunStartHandoverChanges(() => {
  if (!isLeavingRunStartsToReplacement()) return;
  for (const [sessionId, entry] of warmNativeSessions) {
    if (entry.busy || entry.idleTimer === null) continue;
    clearTimeout(entry.idleTimer);
    armWarmNativeSessionIdleTimer(sessionId, entry, WARM_HANDOFF_CLOSE_DELAY_MS);
  }
});

/**
 * How long a new run's admission waits for the warm session to stop being busy.
 * A follow-up comment can wake the next run within milliseconds of the previous
 * run settling, while that run's warm release is still finishing. Waiting out
 * the release lets the follow-up reuse the session instead of failing. A
 * session still busy at the deadline is a real concurrent owner and fails as
 * before.
 */
export const warmSessionReleaseWait = { timeoutMs: 30_000, closeTimeoutMs: 120_000, pollMs: 25 };

async function waitForWarmNativeSessionSettled(scope: string): Promise<void> {
  const startedAt = Date.now();
  const deadline = startedAt + warmSessionReleaseWait.timeoutMs;
  // Wait while the owner's turn is over and it is releasing the session, until
  // it has handed every scope back (its execution's final cleanup), so the
  // follow-up's own admission does not meet the old owner's scopes either.
  while (settlingNativeSessionScopes.has(scope) && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, warmSessionReleaseWait.pollMs));
  }
  const closing = closingWarmNativeSessions.get(scope);
  if (!closing) return;
  const closeDeadline = startedAt + warmSessionReleaseWait.closeTimeoutMs;
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    closing.catch(() => undefined),
    new Promise<void>(resolve => { timer = setTimeout(resolve, Math.max(0, closeDeadline - Date.now())); }),
  ]).finally(() => clearTimeout(timer));
}

/** Reserve the existing physical copy before heartbeat composes AGENT_HOME and
 * task guidance. The final execution/configuration fence still owns admission. */
export async function claimWarmNativeInstructionCopy(input: {
  observabilityCompatibilityKey?: string;
  priorExecution: NativeExecutionInput;
  companyId: string;
  agentId: string;
  executionWorkspaceId: string;
  workspace: NativeExecutionInput["workspace"];
  environmentId: string | null;
  runId: string;
  preparationKey: string;
  forceRetirement?: boolean;
  /** This run's execution target; a different sandbox never meets an unretired owner. */
  target?: AdapterExecutionTarget | null;
  adopt: (previousRunId: string) => Promise<NativeInstructionWorkingCopy | null>;
}): Promise<(() => Promise<void>) | null> {
  const prior = input.priorExecution;
  if (prior.binding.companyId !== input.companyId || prior.binding.agentId !== input.agentId
    || JSON.stringify(nativeSessionWorkspaceScope(prior)) !== JSON.stringify(nativeSessionWorkspaceScope({
      binding: { ...prior.binding, runId: input.runId, executionWorkspaceId: input.executionWorkspaceId }, workspace: input.workspace,
    })) || prior.workspace.cwd !== input.workspace.cwd) return null;
  const scope = nativeSessionScopeKey(prior);
  const busyEntry = warmNativeSessions.get(scope);
  if (busyEntry?.busy || settlingNativeSessionScopes.has(scope) || closingWarmNativeSessions.has(scope)) await waitForWarmNativeSessionSettled(scope);
  // Re-read after the wait: the release may have retired or replaced the session.
  const entry = warmNativeSessions.get(scope);
  if (!entry || !entry.instructionWorkingCopy?.runId || entry.environmentId !== input.environmentId) return null;
  if (forgetUnretiredOwnerOnOtherSandbox(scope, entry, input.target)) return null;
  if (entry.busy) throw new Error("native_session_supervisor_busy");
  entry.busy = true;
  if (entry.idleTimer !== null) clearTimeout(entry.idleTimer);
  entry.idleTimer = null;
  const retire = async (reason: string) => {
    if (warmNativeSessions.get(scope) !== entry) return;
    entry.closeOnReleaseReason = reason;
    try {
      await retireWarmPredecessor(entry, reason, { otherSandboxTarget: input.target });
      forgetWarmNativeSession(scope, entry);
    } finally { entry.busy = false; }
  };
  try {
    const preparationChanged = input.forceRetirement === true || isDifferentSandboxTarget(entry, input.target) || entry.observabilityCompatibilityKey !== input.observabilityCompatibilityKey || entry.githubAccess?.ready === false || entry.instructionWorkingCopy.preparationKey !== input.preparationKey;
    // The prior capability may close over an expired remote lease. Rebind
    // collection authority first; adoption itself grants no reuse permission.
    const adopted = await input.adopt(entry.instructionWorkingCopy.runId);
    if (!adopted) {
      await retire("warm instruction materialization cannot be handed off");
      return null;
    }
    if (adopted.runId !== input.runId || adopted.preparationKey !== input.preparationKey) throw new Error("native_instruction_materialization_handoff_mismatch");
    entry.instructionWorkingCopy = adopted;
    entry.instructionPreparationRunId = input.runId;
    if (entry.closeOnReleaseReason !== undefined || preparationChanged || await adopted.hasChanges()) {
      await retire("warm instruction materialization changed before preparation");
      return null;
    }
    return async () => {
      if (entry.instructionPreparationRunId === input.runId) await retire("warm instruction preparation abandoned");
    };
  } catch (error) {
    if (entry.closeOnReleaseReason === undefined) await retire("warm instruction preparation failed");
    throw error;
  }
}

function instructionTargetIdentity(target?: AdapterExecutionTarget | null): string {
  return JSON.stringify(target?.kind === "remote" ? {
    environmentId: target.environmentId, cwd: target.remoteCwd,
    providerLeaseId: target.transport === "sandbox" ? target.sandboxLeaseAcquisition?.providerLeaseId : target.spec,
  } : { kind: "local", environmentId: target?.environmentId });
}

/** Reserve the actual live owner before handing its directory to another run.
 * A persisted conversation alone is not proof that a working tree is reusable. */
export async function reserveWarmNativeInstructionDirectory(input: {
  companyId: string; agentId: string; previousRunId: string; runId: string; target?: AdapterExecutionTarget | null;
  observabilityCompatibilityKey?: string;
  canReuse: () => Promise<boolean>;
}): Promise<{ reuseRunId: string; adopt: (root: string, collectStopped: () => Promise<void>) => void; release: () => Promise<void> } | null> {
  let id: string | null = null;
  for (const [candidateId, candidate] of warmNativeSessions) {
    if (candidate.companyId !== input.companyId || candidate.agentId !== input.agentId || candidate.instructionCopy?.runId !== input.previousRunId) continue;
    id = candidateId;
    break;
  }
  if (id === null) return null;
  const busyEntry = warmNativeSessions.get(id);
  if (busyEntry?.busy || settlingNativeSessionScopes.has(id) || closingWarmNativeSessions.has(id)) {
    await waitForWarmNativeSessionSettled(id);
  }
  // Re-read after the wait: the release or idle close may have retired or replaced the session.
  const entry = warmNativeSessions.get(id);
  if (!entry || entry.companyId !== input.companyId || entry.agentId !== input.agentId || entry.instructionCopy?.runId !== input.previousRunId) return null;
  if (forgetUnretiredOwnerOnOtherSandbox(id, entry, input.target)) return null;
  if (entry.busy || entry.preparingRunId) throw new Error("native_session_supervisor_busy");
  if (entry.idleTimer) clearTimeout(entry.idleTimer);
  entry.idleTimer = null;
  entry.preparingRunId = input.runId;
  const retire = async (reason: string) => {
    entry.closeOnReleaseReason = reason;
    try {
      await retireWarmPredecessor(entry, reason, { otherSandboxTarget: input.target });
      forgetWarmNativeSession(id, entry);
    } finally {
      // Failed containment remains registered and cannot be adopted. The next
      // admission retries retirement instead of launching over a live owner.
      entry.preparingRunId = undefined;
    }
  };
  let reusable = false;
  const targetProven = input.target?.kind !== "remote" || input.target.transport !== "sandbox" || Boolean(input.target.sandboxLeaseAcquisition?.providerLeaseId);
  try { reusable = targetProven && entry.observabilityCompatibilityKey === input.observabilityCompatibilityKey && !entry.closeOnReleaseReason && entry.instructionCopy.targetIdentity === instructionTargetIdentity(input.target) && await input.canReuse(); }
  finally {
    if (!reusable) {
      await retire("managed agent files changed or environment replaced");
    }
  }
  if (!reusable) return null;
  return { reuseRunId: input.previousRunId, adopt: (root, collectStopped) => {
    entry.instructionCopy = { runId: input.runId, root, targetIdentity: instructionTargetIdentity(input.target), collectStopped };
  }, release: async () => {
    if (warmNativeSessions.get(id) === entry && entry.preparingRunId === input.runId) {
      await retire("managed warm turn preparation ended without attachment");
    }
  } };
}

/**
 * Close idle native sessions before an operator destroys their remote
 * environment. A warm runner owns a long-lived sandbox command stream, so the
 * provider cannot safely delete that sandbox until the session has closed the
 * stream. Busy sessions are reported instead of interrupted; the environment
 * delete guard can then fail closed while their heartbeat run is still live.
 */
export async function closeWarmNativeSessionsForEnvironment(input: {
  environmentId: string;
  providerLeaseId?: string;
  runId?: string;
  reason: string;
  forceStopUnsettled?: boolean;
  db?: Db;
}): Promise<WarmNativeSessionCloseResult> {
  return closeIdleWarmNativeSessions(input);
}

async function warmSandboxTerminated(db: Db, entry: WarmNativeSession): Promise<boolean> {
  if (!entry.providerLeaseId || !entry.environmentId) return false;
  const leases = await db.select().from(environmentLeases).where(and(
    eq(environmentLeases.companyId, entry.companyId),
    eq(environmentLeases.environmentId, entry.environmentId),
    eq(environmentLeases.providerLeaseId, entry.providerLeaseId),
  ));
  const resolved = await Promise.all(leases.map(lease => resolveRemoteTerminationLease(db, lease)));
  return resolved.some(lease => {
    if (!hasRemoteTerminationReceipt(lease)) return false;
    const state = (lease.metadata?.remoteExecutionTermination as { state?: unknown } | undefined)?.state;
    return state === "destroyed" || (state === "stopped" && lease.heartbeatRunId === entry.runId);
  });
}

async function warmRunnerPortTakenBySuccessor(db: Db, entry: WarmNativeSession): Promise<boolean> {
  if (!entry.providerLeaseId || !entry.environmentId) return false;
  const [owner] = await db.select({ finishedAt: heartbeatRuns.finishedAt,
    lastRunnerEventAt: sql<string | null>`(select max(owner_event.created_at)::text from ${heartbeatRunEvents} owner_event
      where owner_event.company_id = ${entry.companyId} and owner_event.run_id = ${entry.runId}
        and owner_event.source_event_id is not null)` }).from(heartbeatRuns)
    .where(and(eq(heartbeatRuns.id, entry.runId), eq(heartbeatRuns.companyId, entry.companyId)));
  if (!owner?.finishedAt || !owner.lastRunnerEventAt) return false;
  const ownerLastRunnerEventAt = owner.lastRunnerEventAt;
  const [successor] = await db.select({ runId: heartbeatRuns.id }).from(environmentLeases)
    .innerJoin(heartbeatRuns, and(eq(heartbeatRuns.id, environmentLeases.heartbeatRunId), eq(heartbeatRuns.companyId, entry.companyId)))
    .where(and(
      eq(environmentLeases.providerLeaseId, entry.providerLeaseId),
      eq(environmentLeases.companyId, entry.companyId),
      eq(environmentLeases.environmentId, entry.environmentId),
      sql`${heartbeatRuns.id} <> ${entry.runId}`,
      sql`exists (select 1 from ${heartbeatRunEvents} launch
        where launch.company_id = ${entry.companyId} and launch.run_id = ${heartbeatRuns.id}
          and launch.event_type = ${PROCESS_IDENTITY_RECORDED} and launch.source_event_id is null
          and launch.created_at > ${ownerLastRunnerEventAt}::timestamptz)`,
      sql`exists (select 1 from ${heartbeatRunEvents} started
        where started.company_id = ${entry.companyId} and started.run_id = ${heartbeatRuns.id}
          and started.event_type in ('session.started', 'session.resumed') and started.source_instance_id = ${heartbeatRuns.runnerInstanceId}::text
          and started.created_at > ${ownerLastRunnerEventAt}::timestamptz)`,
    )).limit(1);
  return Boolean(successor);
}

/** A failed close is complete when its Runner is proven gone, its sandbox is destroyed, the run's own sandbox lease has a stop receipt, or a later run launched its own Runner on the same sandbox. */
async function warmCloseFailureProvesOwnerGone(entry: WarmNativeSession, error: unknown, db = entry.sandboxLeaseDb): Promise<boolean> {
  const diagnostic = readRemoteRunnerRecoveryError(error);
  if (diagnostic?.stage === "process_verification" && diagnostic.reason === "process_not_running") return true;
  const runnerIdMissing = diagnostic?.stage === "process_verification" && diagnostic.reason === "process_runner_id_missing";
  const logEvidence = Boolean(entry.sandboxRunner) && !entry.closeFailureEvidenceLogged
    && (diagnostic !== null || error instanceof NativeSessionCloseUnrecoverableError);
  const inspection = entry.sandboxRunner && (runnerIdMissing || logEvidence)
    ? await inspectSandboxSessionRunner({ runner: entry.sandboxRunner.runner,
      stateDirectory: remoteRunnerStateDirectory(entry.sandboxRunner.remoteCwd, entry.normalizedSessionId) }) : null;
  if (logEvidence) {
    entry.closeFailureEvidenceLogged = true;
    logger.warn({ runId: entry.runId, issueId: entry.issueId, environmentId: entry.environmentId,
      providerLeaseId: entry.providerLeaseId ?? null, ...warmCloseFailureEvidence(entry, error, inspection) },
    "warm native session close failed; sandbox Runner evidence");
  }
  if (runnerIdMissing && suspendedRunnerHasExited(entry, inspection)) return true;
  try {
    if (db && (await warmSandboxTerminated(db, entry) || await warmRunnerPortTakenBySuccessor(db, entry))) return true;
  } catch (proofError) {
    logger.warn({ err: proofError, runId: entry.runId }, "could not read the warm session's sandbox lease");
    return false;
  }
  return db ? stopRetainedRunnerOfFinishedOwner(entry, error, db) : false;
}

function warmCloseFailureEvidence(entry: WarmNativeSession, error: unknown, inspection: SandboxSessionRunnerInspection | null) {
  const diagnostic = readRemoteRunnerRecoveryError(error);
  const settlement = error instanceof NativeSessionCloseUnrecoverableError ? error.settlement : undefined;
  const suspension = settlement?.suspensionState && typeof settlement.suspensionState === "object"
    ? settlement.suspensionState as Record<string, unknown> : null;
  return {
    closeStage: diagnostic?.stage ?? null,
    closeReason: diagnostic?.reason ?? (error instanceof Error && "code" in error && typeof error.code === "string" ? error.code : null),
    closeRunnerLifecycle: diagnostic?.runnerLifecycle ?? suspension?.runnerLifecycle ?? null,
    runnerSuspended: settlement?.runnerSuspended ?? null,
    runnerRetained: settlement?.runnerRetained ?? null,
    suspendCommandStatus: suspension?.commandStatus ?? null,
    proofWindowEnd: settlement?.proofWindowEnd ?? null,
    sandboxRunner: inspection ? {
      lifecycle: inspection.state?.lifecycle ?? null,
      settled: inspection.state?.settled ?? null,
      identityMatches: inspection.state !== null && inspection.state.runId === entry.runId
        && inspection.state.normalizedSessionId === entry.normalizedSessionId && inspection.markerRunnerIdMatchesState,
      markerPid: inspection.markerPid,
      procfs: inspection.procfs,
      unreadableProcesses: inspection.unreadableProcesses,
      processes: inspection.processes.slice(0, 20),
    } : "unavailable",
  };
}

function suspendedRunnerHasExited(entry: WarmNativeSession, inspection: SandboxSessionRunnerInspection | null): boolean {
  return inspection !== null && inspection.procfs && inspection.unreadableProcesses === 0 && inspection.state?.lifecycle === "suspended" && inspection.state.settled
    && inspection.state.runId === entry.runId && inspection.state.normalizedSessionId === entry.normalizedSessionId
    && inspection.markerRunnerIdMatchesState && !inspection.processes.some(process => process.carriesRunnerId);
}

export const warmRetainedRunnerStopWait = { waitMs: 10_000, pollMs: 500 };

async function stopRetainedRunnerOfFinishedOwner(entry: WarmNativeSession, error: unknown, db: Db): Promise<boolean> {
  if (!entry.sandboxRunner || !(error instanceof NativeSessionCloseUnrecoverableError)
    || error.settlement?.runnerRetained !== true || error.settlement.runnerSuspended === true) return false;
  const { runner, remoteCwd } = entry.sandboxRunner;
  const runtimeRoot = posix.join(remoteCwd, ".paperclip-runtime", "paperclip-runner");
  const sessionDirectory = createHash("sha256").update(entry.normalizedSessionId).digest("hex");
  try {
    await retireSandboxRunnerPortHolders({ db, companyId: entry.companyId, agentId: entry.agentId, runId: entry.runId,
      runner, runtimeRoot, ownSessionRoot: "", providerLeaseId: entry.providerLeaseId ?? null,
      only: { sessionDirectory, runId: entry.runId }, retireInProcess: async () => false, ...warmRetainedRunnerStopWait });
  } catch (stopError) {
    logger.warn({ runId: entry.runId, providerLeaseId: entry.providerLeaseId ?? null, stopFailure: describeWarmCloseFailure(stopError) },
      "could not stop the retained Runner of a finished warm session");
    return false;
  }
  if (!await sandboxSessionRunnerExited({ runner, runtimeRoot, sessionDirectory })) return false;
  logger.warn({ runId: entry.runId, issueId: entry.issueId, environmentId: entry.environmentId,
    providerLeaseId: entry.providerLeaseId ?? null },
  "stopped the retained Runner of a finished warm session whose suspend was refused; released it without a checkpoint");
  return true;
}

function armWarmIdleCloseRetry(sessionId: string, entry: WarmNativeSession): void {
  if (warmNativeSessions.get(sessionId) !== entry || entry.released || (entry.idleCloseRetries ?? 0) >= WARM_IDLE_CLOSE_MAX_RETRIES) return;
  entry.idleCloseRetries = (entry.idleCloseRetries ?? 0) + 1;
  armWarmNativeSessionIdleTimer(sessionId, entry, WARM_IDLE_CLOSE_RETRY_MS);
}

/** Detach released owners and checkpoint unreleased owners before a controller
 * exits. Active turns keep their separate authenticated restart handoff. */
export async function closeIdleWarmNativeSessionsForRestart(): Promise<WarmNativeSessionCloseResult> {
  return closeIdleWarmNativeSessions({
    reason: "controller restart",
    closeBusyOnRelease: true,
    detachReleased: true,
  });
}

export async function prepareIdleWarmNativeSessionsForSleep(input: {
  canRetire: () => boolean;
}): Promise<WarmNativeSessionCloseResult> {
  return closeIdleWarmNativeSessions({ reason: "tenant idle sleep", canRetire: input.canRetire });
}

function warmSessionMatchesCloseScope(
  entry: Pick<WarmNativeSession, "environmentId" | "providerLeaseId" | "pluginTaskId" | "runId" | "preparingRunId">,
  input: { environmentId?: string; providerLeaseId?: string; runId?: string },
): boolean {
  if (input.environmentId !== undefined && entry.environmentId !== input.environmentId) return false;
  if (input.providerLeaseId !== undefined) {
    const sameLease = entry.providerLeaseId === input.providerLeaseId
      || entry.pluginTaskId === input.providerLeaseId;
    const sameRunWithoutLease = input.runId !== undefined
      && entry.providerLeaseId === undefined
      && entry.pluginTaskId === undefined
      && (entry.runId === input.runId || entry.preparingRunId === input.runId);
    return sameLease || sameRunWithoutLease;
  }
  if (input.runId !== undefined) {
    return entry.runId === input.runId || entry.preparingRunId === input.runId;
  }
  return true;
}

async function closeIdleWarmNativeSessions(input: {
  environmentId?: string;
  providerLeaseId?: string;
  runId?: string;
  reason: string;
  closeBusyOnRelease?: boolean;
  detachReleased?: boolean;
  canRetire?: () => boolean;
  forceStopUnsettled?: boolean;
  db?: Db;
}): Promise<WarmNativeSessionCloseResult> {
  let closed = 0;
  let busy = 0;
  let failed = 0;
  const failures: WarmNativeSessionCloseFailure[] = [];
  const retryIdleCloseAfterSweep: [string, WarmNativeSession][] = [];
  let stopped = false;
  const closeEntry = async (sessionId: string, entry: WarmNativeSession) => {
    if (entry.busy || entry.preparingRunId || executingRunnerdSessionScopes.has(sessionId)
      || (input.canRetire && (entry.instructionPreparationRunId || closingWarmNativeSessions.has(sessionId)))) {
      // A busy turn can complete while another idle session is checkpointing.
      // Fence that entry now so its eventual release cannot leave a new idle
      // owner behind after the shutdown sweep has already passed it.
      if (input.closeBusyOnRelease) entry.closeOnReleaseReason = input.reason;
      busy += 1;
      return;
    }
    // The host owns retention after release; a quiet local handle needs no retirement for sleep.
    if (input.canRetire && entry.released && !entry.closeOnReleaseReason) return;
    const detach = input.detachReleased === true && entry.released === true && !entry.closeOnReleaseReason;
    if (entry.idleTimer !== null) clearTimeout(entry.idleTimer);
    // Keep a fenced owner until both retirement and stopped collection succeed.
    // Failure must not make a live directory eligible for a replacement owner.
    entry.busy = true;
    if (!detach) entry.closeOnReleaseReason = input.reason;
    let forcedStopFailure: unknown;
    const closing: Promise<void> = Promise.resolve().then(async () => {
      try {
        await (detach ? detachReleasedWarmNativeSession(entry) : closeWarmNativeSession(entry, input.reason, input.forceStopUnsettled ? {
          discardUnsettledSession: true,
          onForcedStopFailed: error => { forcedStopFailure = error; },
        } : undefined));
        forgetWarmNativeSession(sessionId, entry);
        closed += 1;
      } catch (error) {
        if (detach) entry.closeOnReleaseReason = "released Runner local detach is unconfirmed";
        if (!detach && error instanceof AgentDirectoryOperationBusyError) {
          busy += 1;
          return;
        }
        if (!detach && await warmCloseFailureProvesOwnerGone(entry, error, input.db ?? entry.sandboxLeaseDb)) {
          logger.warn({ runId: entry.runId, issueId: entry.issueId, environmentId: entry.environmentId,
            providerLeaseId: entry.providerLeaseId ?? null, reason: input.reason, closeFailure: describeWarmCloseFailure(error) },
          "warm native session's Runner or sandbox is gone; released its owner");
          forgetWarmNativeSession(sessionId, entry);
          closed += 1;
          return;
        }
        failed += 1;
        if (!detach && entry.idleCloseRetries !== undefined) retryIdleCloseAfterSweep.push([sessionId, entry]);
        const forced = forcedStopFailure === undefined ? "" : `; forced Runner stop failed: ${describeWarmCloseFailure(forcedStopFailure)}`;
        failures.push({ runId: entry.runId, issueId: entry.issueId, environmentId: entry.environmentId,
          providerLeaseId: entry.providerLeaseId ?? null,
          reason: `${detach ? "released Runner detach failed" : "close failed"}: ${describeWarmCloseFailure(error)}${forced}` });
      } finally {
        entry.busy = false;
        if (closingWarmNativeSessions.get(sessionId) === closing) {
          closingWarmNativeSessions.delete(sessionId);
        }
        releaseIdleSessionToolAuthority(sessionId);
      }
    });
    closingWarmNativeSessions.set(sessionId, closing);
    await closing;
  };
  const agentQueues = new Map<string, [string, WarmNativeSession][]>();
  for (const [sessionId, entry] of [...warmNativeSessions]) {
    if (!warmSessionMatchesCloseScope(entry, input)) continue;
    const agentKey = `${entry.companyId}:${entry.agentId}`;
    const queue = agentQueues.get(agentKey);
    if (queue) queue.push([sessionId, entry]); else agentQueues.set(agentKey, [[sessionId, entry]]);
  }
  const pendingAgents = [...agentQueues.values()];
  const closeAgentQueues = async () => {
    for (let queue = pendingAgents.shift(); queue; queue = pendingAgents.shift()) {
      for (const [sessionId, entry] of queue) {
        if (stopped || (input.canRetire && !input.canRetire())) {
          stopped = true;
          return;
        }
        await closeEntry(sessionId, entry);
      }
    }
  };
  const concurrency = input.canRetire ? 1 : WARM_NATIVE_SESSION_CLOSE_CONCURRENCY;
  await Promise.all(Array.from({ length: Math.min(concurrency, pendingAgents.length) }, closeAgentQueues));
  if (failures.length > 0) logger.warn({ reason: input.reason, failures }, "idle warm native sessions did not close");
  for (const [sessionId, entry] of retryIdleCloseAfterSweep) armWarmIdleCloseRetry(sessionId, entry);
  return { closed, busy, failed, failures };
}

function readBoundedNativeFile(
  path: string,
  maxBytes: number,
  errorCode: string,
): Buffer {
  const descriptor = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const before = fstatSync(descriptor);
    if (!before.isFile() || before.size > maxBytes) throw new Error(errorCode);
    const output = Buffer.allocUnsafe(before.size);
    let offset = 0;
    while (offset < output.length) {
      const bytesRead = readSync(
        descriptor,
        output,
        offset,
        output.length - offset,
        offset,
      );
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    const after = fstatSync(descriptor);
    if (
      offset !== before.size ||
      after.size !== before.size ||
      after.mtimeMs !== before.mtimeMs ||
      after.ino !== before.ino
    ) {
      throw new Error("native_state_file_changed");
    }
    return output;
  } finally {
    closeSync(descriptor);
  }
}

const NATIVE_PROVIDER_HOST_ENV_KEYS = [
  "PATH",
  "HOME",
  "USER",
  "LOGNAME",
  "SHELL",
  "TMPDIR",
  "TEMP",
  "TMP",
  "CODEX_HOME",
  "CLAUDE_CONFIG_DIR",
  "XDG_CONFIG_HOME",
  "XDG_CACHE_HOME",
  "XDG_DATA_HOME",
  "SystemRoot",
  "PATHEXT",
] as const;

async function measureNativeRunnerSpan<T>(
  trace: NativeRunTrace | undefined,
  name: string,
  fn: () => Promise<T>,
  options:
    | string
    | {
        parentName?: string;
        attributes?: Record<string, string | number | boolean>;
      } = {},
): Promise<T> {
  return trace
    ? trace.measure(
        name,
        fn,
        typeof options === "string" ? { parentName: options } : options,
      )
    : fn();
}

/**
 * Provider bootstrap needs a small amount of host process context even when
 * the agent has no configured env. In particular, an empty environment makes
 * a bare `codex` command unresolvable. Agent-configured values remain
 * authoritative and may intentionally override the host defaults, while the
 * server-selected workspace remains an immutable containment boundary.
 */
export function buildNativeProviderEnvironment(
  configured: NodeJS.ProcessEnv,
  host: NodeJS.ProcessEnv = process.env,
  assignedWorkspaceCwd?: string,
): NodeJS.ProcessEnv {
  const inherited = Object.fromEntries(
    NATIVE_PROVIDER_HOST_ENV_KEYS.flatMap((key) => {
      const value = host[key];
      return typeof value === "string" && value.length > 0
        ? [[key, value]]
        : [];
    }),
  );
  const environment = { ...inherited, ...configured };
  if (assignedWorkspaceCwd?.trim()) {
    environment.PAPERCLIP_WORKSPACE_CWD = assignedWorkspaceCwd;
  }
  return environment;
}

/** Missing candidate bindings must not turn the controller's ambient credentials into explicit input. */
export function resolveNativeProviderEnvironment(
  provider: NativeExecutionInput["provider"],
  configured: NodeJS.ProcessEnv | undefined,
  host: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  if (configured !== undefined) return configured;
  if (provider.kind === "acpx" && ["pi", "cursor", "copilot", "kimi", "antigravity"].includes(provider.agent)) {
    return buildNativeProviderEnvironment({}, host);
  }
  if (provider.kind === "cursor_cloud") return {};
  return host;
}

type PlanSynchronization = {
  eventId: string;
  planId: string;
  providerRevision: number;
  status:
    | "synchronized"
    | "already_synchronized"
    | "conflict"
    | "invalid"
    | "approval_failed";
  baseRevisionId: string | null;
  digest: string;
  documentRevision: number | null;
  currentRevisionId: string | null;
  confirmationId: string | null;
};

type RuntimeQuestionFallback = {
  kind: "ask_user_questions";
  idempotencyKey: string;
  sourceRunId: string;
  title: string | null;
  summary: string | null;
  continuationPolicy: "wake_assignee";
  payload: {
    version: 1;
    title?: string;
    submitLabel?: string;
    supersedeOnUserComment: false;
    runtimeRequestId: string;
    questionSet: PaperclipQuestionSet;
    questions: Array<{
      id: string;
      prompt: string;
      helpText?: string;
      selectionMode: "single" | "multi";
      required: boolean;
      options: Array<{
        id: string;
        label: string;
        description?: string;
        freeText?: boolean;
      }>;
    }>;
  };
};

/** Translate non-replayable live-input expirations into one durable interaction. */
export function runtimeQuestionFallbackFromEvent(
  event: Pick<PrpEvent, "eventType" | "payload" | "runId">,
): RuntimeQuestionFallback | null {
  if (event.eventType !== "runtime_request.expired") return null;
  const payload = record(event.payload);
  if (
    !["durable_handoff", "provider_process_lost"].includes(
      String(payload.reason),
    ) ||
    payload.replayAllowed !== false
  )
    return null;
  const request = record(payload.request);
  if (
    payload.requestKind !== "runtime" ||
    payload.requestType !== "input" ||
    request.schema !== "paperclip.runtime_request.v2" ||
    request.requestKind !== "runtime" ||
    request.type !== "input" ||
    typeof request.requestId !== "string" ||
    payload.requestId !== request.requestId ||
    typeof request.turnId !== "string" ||
    typeof request.itemId !== "string"
  )
    return null;
  let questionSet: PaperclipQuestionSet;
  try {
    questionSet = parsePaperclipQuestionSet(request.input);
  } catch {
    return null;
  }
  const questions = questionSet.questions.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    ...(question.helpText ? { helpText: question.helpText } : {}),
    selectionMode:
      question.answerMode === "multi_select"
        ? ("multi" as const)
        : ("single" as const),
    required: question.required,
    options:
      question.answerMode === "text"
        ? [
            {
              id: "__paperclip_text__",
              label:
                question.textValidation?.inputType === "integer"
                  ? "Enter an integer"
                  : question.textValidation?.inputType === "number"
                    ? "Enter a number"
                    : "Enter your answer",
              freeText: true,
            },
          ]
        : (question.options ?? []).map((option) => ({
            id: option.id,
            label: option.label,
            ...(option.description ? { description: option.description } : {}),
          })),
  }));
  return {
    kind: "ask_user_questions",
    idempotencyKey: `runtime-input-durable:v1:${event.runId}:${request.requestId}`,
    sourceRunId: event.runId,
    title: questionSet.title?.slice(0, 240) ?? null,
    summary: questionSet.description?.slice(0, 1000) ?? null,
    continuationPolicy: "wake_assignee",
    payload: {
      version: 1,
      ...(questionSet.title ? { title: questionSet.title.slice(0, 240) } : {}),
      ...(questionSet.submitLabel
        ? { submitLabel: questionSet.submitLabel.slice(0, 120) }
        : {}),
      supersedeOnUserComment: false,
      runtimeRequestId: request.requestId,
      questionSet,
      questions,
    },
  };
}

/**
 * Materialize the durable replacement for a non-replayable runtime question.
 *
 * The interaction service enforces the fallback's stable idempotency key, so
 * this is safe both immediately after the event commit and while recovering an
 * exact duplicate whose original post-commit callback did not finish.
 */
export async function materializeRuntimeQuestionFallback(input: {
  db: Db;
  binding: {
    companyId: string;
    issueId: string;
    runId: string;
    agentId: string;
  };
  event: Pick<PrpEvent, "eventType" | "payload" | "runId">;
}): Promise<{
  fallback: RuntimeQuestionFallback;
  interaction: { id: string };
} | null> {
  const fallback = runtimeQuestionFallbackFromEvent(input.event);
  if (!fallback) return null;
  const interaction = await issueThreadInteractionService(input.db).create(
    {
      id: input.binding.issueId,
      companyId: input.binding.companyId,
    },
    fallback as never,
    {
      agentId: input.binding.agentId,
      runId: input.binding.runId,
      systemId: "native-runtime-question-handoff",
    },
  );
  return { fallback, interaction };
}

export function runtimeInputLifecycleMetric(
  event: Pick<PrpEvent, "eventType" | "payload">,
): {
  outcome:
    | "normalized"
    | "rejected"
    | "resolved"
    | "expired"
    | "durable_handoff"
    | "provider_loss_handoff"
    | "cancelled";
  adapter: string;
  requestId: string | null;
} | null {
  const payload = record(event.payload);
  const request = record(payload.request);
  if (
    event.eventType === "runtime_request.created" &&
    request.type === "input"
  ) {
    const origin = record(request.origin);
    return {
      outcome: "normalized",
      adapter: typeof origin.adapter === "string" ? origin.adapter : "unknown",
      requestId:
        typeof request.requestId === "string" ? request.requestId : null,
    };
  }
  if (
    event.eventType === "harness.diagnostic" &&
    payload.code === "runtime_input_rejected"
  ) {
    return {
      outcome: "rejected",
      adapter:
        typeof payload.adapter === "string" ? payload.adapter : "unknown",
      requestId: null,
    };
  }
  const terminalOutcome =
    event.eventType === "runtime_request.resolved"
      ? "resolved"
      : event.eventType === "runtime_request.expired" &&
          payload.reason === "durable_handoff"
        ? "durable_handoff"
        : event.eventType === "runtime_request.expired" &&
            payload.reason === "provider_process_lost"
          ? "provider_loss_handoff"
          : event.eventType === "runtime_request.expired"
            ? "expired"
            : event.eventType === "runtime_request.cancelled"
              ? "cancelled"
              : null;
  const requestType = payload.requestType ?? request.type;
  if (!terminalOutcome || requestType !== "input") return null;
  const origin = record(request.origin);
  return {
    outcome: terminalOutcome,
    adapter:
      typeof payload.adapter === "string"
        ? payload.adapter
        : typeof origin.adapter === "string"
          ? origin.adapter
          : "unknown",
    requestId:
      typeof payload.requestId === "string"
        ? payload.requestId
        : typeof request.requestId === "string"
          ? request.requestId
          : null,
  };
}

export function providerPlanMarkdown(payload: Record<string, unknown>): string {
  const completedMarkdown =
    typeof payload.markdown === "string" ? payload.markdown.trim() : "";
  if (completedMarkdown) return completedMarkdown.slice(0, 256_000);
  const explanation =
    typeof payload.explanation === "string" ? payload.explanation.trim() : "";
  const steps = Array.isArray(payload.steps) ? payload.steps : [];
  const lines = steps.slice(0, 256).flatMap((value) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    const step = value as Record<string, unknown>;
    const body =
      typeof step.body === "string" ? step.body.trim().slice(0, 4_000) : "";
    if (!body) return [];
    const status = step.status === "completed" ? "x" : " ";
    const suffix =
      step.status === "blocked"
        ? " _(blocked)_"
        : step.status === "in_progress"
          ? " _(in progress)_"
          : "";
    return [`- [${status}] ${body}${suffix}`];
  });
  return [explanation, lines.join("\n")]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 256_000);
}

export function semanticProviderPlanMarkdown(
  result: Record<string, unknown>,
): string | null {
  const artifacts = Array.isArray(result.artifacts) ? result.artifacts : [];
  for (const value of artifacts) {
    const artifact = record(value);
    if (
      artifact.kind !== "native_provider_plan" ||
      typeof artifact.ref !== "string"
    )
      continue;
    const match = artifact.ref.match(
      /<proposed_plan>\s*([\s\S]*?)\s*<\/proposed_plan>/i,
    );
    const completedMarkdown = match?.[1]?.trim();
    if (completedMarkdown) return completedMarkdown.slice(0, 256_000);

    const embedded = artifact.ref.match(
      /^native-provider-plan:([^\n]+)\n([\s\S]+)$/i,
    );
    if (embedded) {
      const title = embedded[1]!
        .replace(/^(?:DOT-\d+-)?/i, "")
        .replace(/-v\d+$/i, "")
        .replace(/-/g, " ")
        .trim();
      const body = embedded[2]!.trim();
      if (title && body) {
        return [`# ${title.charAt(0).toUpperCase()}${title.slice(1)}`, "", body]
          .join("\n")
          .slice(0, 256_000);
      }
    }

    if (/^\s*1\.\s+/.test(artifact.ref)) {
      const numberedPlan = artifact.ref
        .split(/\s+\|\s+(?=\d+\.\s+)/)
        .join("\n")
        .trim();
      if (numberedPlan) return `# Plan\n\n${numberedPlan}`.slice(0, 256_000);
    }

    // Some qualified Codex builds use the artifact reference itself as a
    // compact, human-readable plan. Accept only an explicitly numbered form;
    // arbitrary opaque artifact references must never become plan documents.
    const inlineNumbered = artifact.ref.trim();
    if (/\(1\)\s+.+\(2\)\s+/s.test(inlineNumbered)) {
      const body = inlineNumbered
        .replace(/^DOT-\d+\s+plan:\s*/i, "")
        .replace(/^\(1\)\s*/, "1. ")
        .replace(/;\s*\((\d+)\)\s*/g, "\n$1. ")
        .trim();
      if (body) return `# Plan\n\n${body}`.slice(0, 256_000);
    }

    const compact =
      artifact.ref.match(/^native-provider-plan:([^#]+)#(.+)$/i) ??
      artifact.ref.match(/^native-plan:\/\/[^/]+\/([^#]+)#(.+)$/i);
    if (!compact) continue;
    const humanize = (slug: string) =>
      slug
        .replace(
          /\b(GET|POST|PUT|PATCH|DELETE)-([a-z0-9][a-z0-9-]*)/gi,
          (_whole, method: string, path: string) =>
            `${method.toUpperCase()} /${path}`,
        )
        .replace(/-/g, " ")
        .replace(/\bjson\b/gi, "JSON")
        .replace(/\bapi\b/gi, "API")
        .replace(/\s+/g, " ")
        .trim();
    const title = humanize(compact[1]!.replace(/-v\d+$/i, ""));
    const steps = compact[2]!.split(";").flatMap((encoded) => {
      const parsed = encoded.match(/^\d+-(.+)$/);
      const sentence = humanize(parsed?.[1] ?? encoded);
      return sentence
        ? [sentence.charAt(0).toUpperCase() + sentence.slice(1)]
        : [];
    });
    if (!title || steps.length === 0) continue;
    return [
      `# ${title.charAt(0).toUpperCase()}${title.slice(1)}`,
      "",
      ...steps.map((step, index) => `${index + 1}. ${step}`),
    ]
      .join("\n")
      .slice(0, 256_000);
  }
  const hasNativePlanArtifact = artifacts.some(
    (value) => record(value).kind === "native_provider_plan",
  );
  const summary =
    typeof result.summary === "string" ? result.summary.trim() : "";
  const summaryPlan = hasNativePlanArtifact
    ? summary.match(
        /(?:^|:\s*)(1\)\s+[\s\S]+;\s*2\)\s+[\s\S]+;\s*3\)\s+[\s\S]+)$/,
      )
    : null;
  if (summaryPlan) {
    const body = summaryPlan[1]!
      .replace(/^1\)\s*/, "1. ")
      .replace(/;\s*(\d+)\)\s*/g, "\n$1. ")
      .trim();
    if (body) return `# Plan\n\n${body}`.slice(0, 256_000);
  }
  return null;
}

/**
 * Convert a server-owned pending interaction into the semantic wait that a
 * provider omitted. This is not a fabricated final response: it records that
 * the current turn intentionally yielded to a durable governance surface.
 */
export function nativeGovernedWaitResult(input: {
  interaction: { id: string; title: string | null; summary: string | null };
  completionContract: NativeExecutionInput["completionContract"]["contract"];
}): PrpStructuredRunResult {
  const interactionRef = `interaction:${input.interaction.id}`;
  const label =
    input.interaction.title?.trim() ||
    input.interaction.summary?.trim() ||
    "the requested response";
  return {
    schema: "paperclip.run_result.v1",
    reportedWorkDisposition: "yielded",
    summary: `Waiting for ${label}.`,
    completionClaim: {
      contractRevision: input.completionContract.revision,
      objectiveSatisfied: false,
      criteria: input.completionContract.criteria.map((criterion) => ({
        criterionId: criterion.id,
        status: "unknown",
        evidenceRefs: [interactionRef],
      })),
      remainingWork: [
        {
          description: "Resume after the durable interaction is resolved.",
          blocksCompletion: true,
        },
      ],
    },
    evidence: [{ ref: interactionRef }],
    verification: [],
    attentionRequests: [],
    artifacts: [{ kind: "issue_thread_interaction", ref: interactionRef }],
    continuation: {
      kind: "response_wake",
      summary:
        "Resume from the resolved interaction response without repeating prior work.",
      idempotencyKey: `interaction-response:${input.interaction.id}`,
    },
  };
}

/** A completed chat reply yields to the next message without claiming task completion. */
export function nativeConversationReplyResult(input: {
  conversation: boolean;
  terminalEvent: PrpEvent;
  replyEvent: PrpEvent | null;
  completionContract: NativeExecutionInput["completionContract"]["contract"];
}): PrpStructuredRunResult | null {
  const reply = input.replyEvent;
  const payload = record(reply?.payload);
  const text = typeof payload.text === "string" ? payload.text.trim() : "";
  if (!input.conversation || input.terminalEvent.eventType !== "turn.completed" ||
      !reply || reply.eventType !== "item.completed" || payload.kind !== "agentMessage" ||
      payload.channel !== "final" || !text || reply.runId !== input.terminalEvent.runId ||
      reply.turnId !== input.terminalEvent.turnId ||
      reply.normalizedSessionId !== input.terminalEvent.normalizedSessionId) return null;
  const ref = `run-event:${reply.sourceEventId}`;
  return {
    schema: "paperclip.run_result.v1",
    reportedWorkDisposition: "yielded",
    summary: text.slice(0, 12_000),
    completionClaim: {
      contractRevision: input.completionContract.revision,
      objectiveSatisfied: false,
      criteria: input.completionContract.criteria.map((criterion) => ({
        criterionId: criterion.id, status: "unknown", evidenceRefs: [ref],
      })),
      remainingWork: [],
    },
    evidence: [{ ref }],
    verification: [],
    attentionRequests: [],
    artifacts: [],
    continuation: {
      kind: "response_wake",
      summary: "Wait for the next user message in this conversation.",
      idempotencyKey: `conversation-reply:${reply.sourceEventId}`,
    },
  };
}

/**
 * Bridge an asynchronous durable-interaction lookup to the runner package's
 * synchronous governed-wait boundary. Observations are single-use and bound
 * to one exact source event so a delayed or replayed lookup cannot leak into a
 * later provider event.
 */
export function createGovernedWaitEventObservation(
  resolvePending: () => Promise<PrpStructuredRunResult | null>,
) {
  const pendingTools = new Set<string>();
  let providerLost = false;
  let generation = 0;
  let observation: {
    sourceInstanceId: string;
    sourceEventId: string;
    sourceSeq: number;
    result: PrpStructuredRunResult;
  } | null = null;

  return {
    async observe(event: PrpEvent, eligible: boolean): Promise<void> {
      const currentGeneration = ++generation;
      observation = null;
      const payload = record(event.payload);
      providerLost ||= event.eventType === "runtime_request.expired" && payload.reason === "provider_process_lost";
      const kind = payload.kind;
      const tool = ["dynamicToolCall", "mcpToolCall", "commandExecution"].includes(String(kind));
      if (event.itemId) {
        if (tool && event.eventType === "item.started") pendingTools.add(event.itemId);
        // Terminal error events can omit kind; the tracked ID owns cleanup.
        if (event.eventType === "item.completed" || event.eventType === "item.failed") {
          pendingTools.delete(event.itemId);
        }
      }
      // Usage/model messages can arrive while the tool creating the card is
      // still awaiting its response. Parking then interrupts that in-flight
      // response and cannot produce a durable suspension checkpoint.
      if (event.eventType === "item.completed" && (
        pendingTools.size > 0 || (!tool && !(kind === "agentMessage" && payload.channel === "final"))
      )) return;
      // A replacement question preserves human input after a provider crash;
      // it does not authorize a successful suspension of the failed execution.
      if (providerLost || !eligible) return;
      const result = await resolvePending();
      if (generation !== currentGeneration || result === null) return;
      // If the interaction is answered after this read, parking remains the
      // fail-closed outcome: the durable answer owns the response-wake path.
      // Continuing provider work on a possibly stale authorization does not.
      observation = {
        sourceInstanceId: event.sourceInstanceId,
        sourceEventId: event.sourceEventId,
        sourceSeq: event.sourceSeq,
        result,
      };
    },
    consume(event: PrpEvent): PrpStructuredRunResult | null {
      generation += 1;
      const current = observation;
      observation = null;
      if (
        current === null ||
        current.sourceInstanceId !== event.sourceInstanceId ||
        current.sourceEventId !== event.sourceEventId ||
        current.sourceSeq !== event.sourceSeq
      ) {
        return null;
      }
      return current.result;
    },
  };
}

export function nativeToolsRefreshWaitResult(input: {
  wakeId: string;
  key: string;
  completionContract: NativeExecutionInput["completionContract"]["contract"];
}): PrpStructuredRunResult {
  const ref = `wakeup:${input.wakeId}`;
  return {
    schema: "paperclip.run_result.v1",
    reportedWorkDisposition: "yielded",
    summary: "Continuing with the newly installed connection tools.",
    completionClaim: {
      contractRevision: input.completionContract.revision,
      objectiveSatisfied: false,
      criteria: input.completionContract.criteria.map((criterion) => ({
        criterionId: criterion.id,
        status: "unknown",
        evidenceRefs: [ref],
      })),
      remainingWork: [
        {
          description: "Continue in the queued session with updated tools.",
          blocksCompletion: true,
        },
      ],
    },
    evidence: [{ ref }],
    verification: [],
    attentionRequests: [],
    artifacts: [],
    continuation: {
      kind: "same_agent",
      summary: "Use the updated connection tools in a fresh session.",
      idempotencyKey: input.key,
    },
  };
}

export function nativeToolCallLoopWaitResult(input: {
  wakeId: string;
  key: string;
  completionContract: NativeExecutionInput["completionContract"]["contract"];
}): PrpStructuredRunResult {
  const ref = `wakeup:${input.wakeId}`;
  return {
    ...nativeToolsRefreshWaitResult(input),
    summary: "Paperclip stopped a tool call that kept failing the same way. The task continues in a fresh session.",
    completionClaim: {
      contractRevision: input.completionContract.revision,
      objectiveSatisfied: false,
      criteria: input.completionContract.criteria.map((criterion) => ({
        criterionId: criterion.id,
        status: "unknown",
        evidenceRefs: [ref],
      })),
      remainingWork: [{ description: "Continue the task in a fresh session.", blocksCompletion: true }],
    },
    continuation: { kind: "same_agent", summary: "Continue the task in a fresh session.", idempotencyKey: input.key },
  };
}

/**
 * Partial item-verdict responses deliberately leave their original durable
 * interaction pending. They are already authority-checked before entering the
 * closed native envelope, so that exact interaction may park the continuation
 * run without requiring the model to recreate a second request.
 */
/**
 * Cards whose tool tells the agent to finish its independent work (such as its
 * chat reply) before it yields. They park a turn only after the provider stops:
 * parking on the tool result drops the reply the agent is about to write.
 */
export const TURN_END_GOVERNED_WAIT_KINDS = ["connection_intent"] as const;

/**
 * The newest pending interaction that ends this run's turn as a governed wait.
 * `midTurn` is the eager check on a provider event; it skips the kinds in
 * `TURN_END_GOVERNED_WAIT_KINDS`, which the turn-end check still returns.
 */
export async function readPendingGovernedWaitInteraction(db: Db, input: {
  companyId: string;
  issueId: string;
  runId: string;
  agentId: string;
  continuingInteractionIds: readonly string[];
  midTurn: boolean;
}): Promise<{ id: string; title: string | null; summary: string | null } | null> {
  const rows = await db
    .select({
      id: issueThreadInteractions.id,
      title: issueThreadInteractions.title,
      summary: issueThreadInteractions.summary,
    })
    .from(issueThreadInteractions)
    .where(
      and(
        eq(issueThreadInteractions.companyId, input.companyId),
        eq(issueThreadInteractions.issueId, input.issueId),
        or(
          eq(issueThreadInteractions.sourceRunId, input.runId),
          and(
            eq(issueThreadInteractions.kind, "connection_intent"),
            eq(issueThreadInteractions.createdByAgentId, input.agentId),
          ),
          ...(input.continuingInteractionIds.length > 0
            ? [inArray(issueThreadInteractions.id, [...input.continuingInteractionIds])]
            : []),
        ),
        eq(issueThreadInteractions.status, "pending"),
        activeIssueInteractionCondition({ runId: input.runId }),
        // Live provider questions resume their current turn; only durable
        // wake-based cards park it. A timeout creates a separate fallback.
        sql`not (${issueThreadInteractions.kind} = 'ask_user_questions' and ${issueThreadInteractions.continuationPolicy} = 'none' and coalesce(${issueThreadInteractions.idempotencyKey}, '') like 'paperclip-runner-question:%')`,
        ...(input.midTurn
          ? [notInArray(issueThreadInteractions.kind, [...TURN_END_GOVERNED_WAIT_KINDS])]
          : []),
      ),
    )
    .orderBy(
      desc(issueThreadInteractions.createdAt),
      desc(issueThreadInteractions.id),
    )
    .limit(1);
  return rows[0] ?? null;
}

export function continuingPendingInteractionIds(
  execution: NativeExecutionInput,
): string[] {
  return execution.interactionResponses
    .filter(
      (response) =>
        response.kind === "request_item_verdicts" &&
        response.response.status === "pending",
    )
    .map((response) => response.interactionId);
}

/**
 * A planning run can synchronize its completed checklist before the harness's
 * full proposal arrives. The proposal then supersedes that same-run revision
 * (its pending review expires as stale); a revision written by anyone else
 * since the pinned base still fails the revision check.
 */
async function proposalBaseRevisionId(input: {
  db: Db;
  issueId: string;
  runId: string;
  pinnedRevisionId: string | null;
  proposal: boolean;
}): Promise<string | null> {
  if (!input.proposal) return input.pinnedRevisionId;
  const latest = await documentService(input.db).getIssueDocumentByKey(input.issueId, "plan");
  if (!latest?.latestRevisionId || latest.latestRevisionId === input.pinnedRevisionId) {
    return input.pinnedRevisionId;
  }
  const latestRevision = await input.db
    .select({ createdByRunId: documentRevisions.createdByRunId })
    .from(documentRevisions)
    .where(eq(documentRevisions.id, latest.latestRevisionId))
    .limit(1)
    .then((rows) => rows[0] ?? null);
  return latestRevision?.createdByRunId === input.runId
    ? latest.latestRevisionId
    : input.pinnedRevisionId;
}

export async function synchronizeCompletedProviderPlan(input: {
  db: Db;
  execution: NativeExecutionInput;
  event: {
    sourceEventId: string;
    turnId?: string;
    eventType: string;
    payload: Record<string, unknown>;
  };
}): Promise<PlanSynchronization | null> {
  const planMode =
    "executionMode" in input.execution &&
    input.execution.executionMode === "plan";
  // A harness's own proposed-plan document (Codex plan item, Claude
  // ExitPlanMode) asks for approval in any work mode: in Planning it is the
  // planning deliverable, and in Standard the agent opted to stop and ask.
  // A within-turn checklist only stands in for the plan in Planning mode.
  const proposal =
    input.event.eventType === "plan.proposed" &&
    input.event.payload.status === "completed";
  const completedChecklist =
    input.event.eventType === "plan.updated" &&
    input.event.payload.complete === true;
  if (!proposal && !(completedChecklist && planMode)) return null;
  // Only plan-capable work modes may write the Plan document. Ask and skill
  // test runs answer in the thread; a proposal there must not become a plan.
  const workMode = input.execution.task.workMode;
  if (proposal && workMode !== "standard" && workMode !== "planning") return null;
  const planningContext =
    "executionMode" in input.execution && input.execution.executionMode === "plan"
      ? input.execution.planningContext
      : null;
  if (planMode && !planningContext) return null;
  const baseRevisionId = planningContext
    ? await proposalBaseRevisionId({
        db: input.db,
        issueId: input.execution.binding.issueId,
        runId: input.execution.binding.runId,
        pinnedRevisionId: planningContext.baseRevisionId,
        proposal,
      })
    : ((
        await documentService(input.db).getIssueDocumentByKey(
          input.execution.binding.issueId,
          "plan",
        )
      )?.latestRevisionId ?? null);
  const planId = proposal
    ? typeof input.event.payload.proposalId === "string"
      ? input.event.payload.proposalId
      : ""
    : typeof input.event.payload.planId === "string"
      ? input.event.payload.planId
      : "";
  const providerRevision = proposal
    ? 1
    : Number.isSafeInteger(input.event.payload.revision)
      ? Number(input.event.payload.revision)
      : 0;
  const body = providerPlanMarkdown(input.event.payload);
  const digest = createHash("sha256").update(body).digest("hex");
  if (!planId || providerRevision < 1 || !body) {
    return {
      eventId: input.event.sourceEventId,
      planId,
      providerRevision,
      status: "invalid",
      baseRevisionId: baseRevisionId,
      digest,
      documentRevision: null,
      currentRevisionId: null,
      confirmationId: null,
    };
  }
  const provenance = `runner-plan-sync:v2 run=${input.execution.binding.runId} turn=${input.event.turnId ?? "unknown"} provider=${input.execution.provider.kind} plan=${planId} revision=${providerRevision} digest=${digest}`;
  const existingRevision = await input.db
    .select({
      revisionNumber: documentRevisions.revisionNumber,
      id: documentRevisions.id,
    })
    .from(documentRevisions)
    .innerJoin(
      issueDocuments,
      eq(issueDocuments.documentId, documentRevisions.documentId),
    )
    .where(
      and(
        eq(issueDocuments.issueId, input.execution.binding.issueId),
        eq(issueDocuments.key, "plan"),
        eq(documentRevisions.changeSummary, provenance),
      ),
    )
    .orderBy(desc(documentRevisions.revisionNumber))
    .limit(1)
    .then((rows) => rows[0] ?? null);
  const documents = documentService(input.db);
  let revision = existingRevision;
  let status: PlanSynchronization["status"] = existingRevision
    ? "already_synchronized"
    : "synchronized";
  if (!revision) {
    const latest = await documents.getIssueDocumentByKey(
      input.execution.binding.issueId,
      "plan",
    );
    if (latest?.latestRevisionId && latest.body === body) {
      const sameRunRevision = await input.db
        .select({
          id: documentRevisions.id,
          revisionNumber: documentRevisions.revisionNumber,
          createdByRunId: documentRevisions.createdByRunId,
        })
        .from(documentRevisions)
        .where(eq(documentRevisions.id, latest.latestRevisionId))
        .limit(1)
        .then((rows) => rows[0] ?? null);
      if (sameRunRevision?.createdByRunId === input.execution.binding.runId) {
        revision = sameRunRevision;
        status = "already_synchronized";
      }
    }
  }
  try {
    if (!revision) {
      const write = await documents.upsertIssueDocument({
        issueId: input.execution.binding.issueId,
        key: "plan",
        title: "Plan",
        format: "markdown",
        body,
        baseRevisionId: baseRevisionId,
        changeSummary: provenance,
        createdByAgentId: input.execution.binding.agentId,
        createdByRunId: input.execution.binding.runId,
      });
      revision = {
        revisionNumber: write.document.latestRevisionNumber,
        id: write.document.latestRevisionId!,
      };
    }
  } catch (error) {
    if (!(error instanceof HttpError) || error.status !== 409) throw error;
    const latest = await documents.getIssueDocumentByKey(
      input.execution.binding.issueId,
      "plan",
    );
    return {
      eventId: input.event.sourceEventId,
      planId,
      providerRevision,
      status: "conflict",
      baseRevisionId: baseRevisionId,
      digest,
      documentRevision: latest?.latestRevisionNumber ?? null,
      currentRevisionId: latest?.latestRevisionId ?? null,
      confirmationId: null,
    };
  }
  const current = await documents.getIssueDocumentByKey(
    input.execution.binding.issueId,
    "plan",
  );
  if (!current || !revision?.id || current.latestRevisionId !== revision.id) {
    return {
      eventId: input.event.sourceEventId,
      planId,
      providerRevision,
      status: "conflict",
      baseRevisionId: baseRevisionId,
      digest,
      documentRevision: current?.latestRevisionNumber ?? null,
      currentRevisionId: current?.latestRevisionId ?? null,
      confirmationId: null,
    };
  }
  let confirmationId: string;
  try {
    const confirmation = await issueThreadInteractionService(input.db).create(
      {
        id: input.execution.binding.issueId,
        companyId: input.execution.binding.companyId,
      },
      planReviewConfirmationInput({
        issueId: input.execution.binding.issueId,
        documentId: current.id,
        revisionId: revision.id,
        revisionNumber: revision.revisionNumber,
        sourceRunId: input.execution.binding.runId,
        source: "provider_plan",
        idempotencyKey: `runner-plan-approval:v1:${input.execution.binding.runId}:${planId}:${providerRevision}:${digest}`,
      }) as never,
      {
        agentId: input.execution.binding.agentId,
        runId: input.execution.binding.runId,
      },
    );
    confirmationId = confirmation.id;
  } catch {
    return {
      eventId: input.event.sourceEventId,
      planId,
      providerRevision,
      status: "approval_failed",
      baseRevisionId: baseRevisionId,
      digest,
      documentRevision: revision.revisionNumber,
      currentRevisionId: revision.id,
      confirmationId: null,
    };
  }
  // Synchronization runs while the native run still owns the task. Changing
  // the task status here would revoke the run's execution lease; the pending
  // confirmation is a governance gate that the run finalizer turns into the
  // review wait.
  return {
    eventId: input.event.sourceEventId,
    planId,
    providerRevision,
    status,
    baseRevisionId: baseRevisionId,
    digest,
    documentRevision: revision.revisionNumber,
    currentRevisionId: revision.id,
    confirmationId,
  };
}

export class SessionAuthorityEpoch {
  readonly runId: string;
  #authority: PaperclipRunnerToolAuthority;
  // Per run: a new run gets a new epoch and starts with no remembered failures.
  readonly #repeatedFailures = new RepeatedToolFailureGuard();
  #revoked = false;
  readonly #drainingRun?: { runId: string; capture?: (event: PrpEvent) => Promise<void> };

  constructor(runId: string, authority: PaperclipRunnerToolAuthority, private readonly toolTrace?: NativeToolTrace,
    private readonly onAccountingEvent?: (event: PrpEvent) => Promise<void>, previous?: SessionAuthorityEpoch) {
    this.runId = runId;
    this.#authority = authority;
    if (previous) {
      this.#drainingRun = previous.runId === runId ? previous.#drainingRun
        : { runId: previous.runId, capture: previous.onAccountingEvent };
    }
  }

  revoke(): void {
    this.#revoked = true;
    this.#authority.close();
  }

  #assertCurrent(): void {
    if (this.#revoked) {
      throw new Error("native_tool_authority_epoch_revoked");
    }
  }

  async acceptAccountingEvent(event: PrpEvent) {
    if (!isNativeUsageDeliveryEvent(event)) return;
    // A restore carries no usage; it never fails delivery for another run.
    if (!isNativeUsageAccountingEvent(event) && event.runId !== this.runId && event.runId !== this.#drainingRun?.runId) return;
    this.#assertCurrent();
    if (event.runId !== this.runId && event.runId !== this.#drainingRun?.runId) throw new Error("native_usage_run_binding_mismatch");
    await (event.runId === this.runId ? this.onAccountingEvent : this.#drainingRun?.capture)?.(event);
    this.#assertCurrent();
  }

  async acceptRecoveryAccountingEvent(event: PrpEvent, capture: () => Promise<void>) {
    if (!isNativeUsageAccountingEvent(event)) return;
    this.#assertCurrent();
    if (event.runId === this.runId) throw new Error("native_recovery_usage_source_unproven");
    if (event.runId === this.#drainingRun?.runId) {
      await this.acceptAccountingEvent(event);
      return;
    }
    await capture();
    this.#assertCurrent();
  }

  definitions() {
    this.#assertCurrent();
    return this.#authority.definitions();
  }

  /** Replay a durable receipt, or settle a callback a restart orphaned
   * (orphaned-tool-callback.ts). Never executes the tool again. */
  async recover(call: Parameters<PaperclipRunnerToolAuthority["recover"]>[0], admission?: SemanticInputAdmission) {
    this.#assertCurrent();
    const result = await recoverToolCallback({ runId: this.runId, call, admission,
      recover: () => this.#authority.recover(call) });
    this.#assertCurrent();
    return result;
  }

  async execute(call: Parameters<PaperclipRunnerToolAuthority["execute"]>[0]) {
    this.#assertCurrent();
    const execute = () => this.#repeatedFailures.run(call, () => this.#authority.execute(call)).catch(async (error: unknown) => {
      if (error instanceof ToolCallLoopError) {
        await this.#authority.scheduleToolCallLoopContinuation?.(error).catch((scheduleError: unknown) => {
          logger.warn({ err: scheduleError, runId: this.runId, tool: error.tool }, "tool-call loop continuation was not queued");
        });
      }
      throw error;
    });
    return dispatchToolCallback(this.runId, call.callId, async () => this.toolTrace
      ? await this.toolTrace.execute(call, execute)
      : await execute());
  }
}

const sessionToolAuthorityEpochs = new Map<string, SessionAuthorityEpoch>();
const sessionHarnessBackupOwners = new WeakMap<SessionAuthorityEpoch, Awaited<ReturnType<typeof nativeHarnessBackupOwner>>>();
const sessionAttachmentRegistrationContexts = new NativeRunnerAttachmentRegistry();
const initializingSessionToolAuthorities = new Set<string>();
const executingRunnerdSessionScopes = new Map<string, string>();
const executingNativeOwnerScopes = new Map<string, symbol>();
const executingNativeIngressAllocations = new Map<string, symbol>();
/** Session scope -> the run releasing it after its turn (warm release and
 * hand-back), which a follow-up's instruction claim may wait for. */
const settlingNativeSessionScopes = new Map<string, string>();

function releaseIdleSessionToolAuthority(scope: string): void {
  if (executingRunnerdSessionScopes.has(scope) || initializingSessionToolAuthorities.has(scope)
    || settlingNativeSessionScopes.has(scope) || warmNativeSessions.has(scope) || closingWarmNativeSessions.has(scope)) return;
  sessionAttachmentRegistrationContexts.clearScope(scope);
  const epoch = sessionToolAuthorityEpochs.get(scope);
  if (!epoch) return;
  sessionToolAuthorityEpochs.delete(scope);
  epoch.revoke();
}

export function sessionToolAuthorityCount(): number {
  return sessionToolAuthorityEpochs.size;
}

export function nativeSessionScopeDigestIsBusy(digest: string): boolean {
  const scopes = [
    ...executingRunnerdSessionScopes.keys(),
    ...initializingSessionToolAuthorities,
    ...warmNativeSessions.keys(),
    ...closingWarmNativeSessions.keys(),
  ];
  return scopes.some(
    (scope) => createHash("sha256").update(scope).digest("hex") === digest,
  );
}

function nativeSessionKey(execution: NativeExecutionInput): string {
  return (
    execution.session.normalizedSessionId ??
    `session-${execution.binding.runId}`
  );
}

export function nativeSessionWorkspaceScope(execution: { binding: Pick<NativeExecutionInput["binding"], "runId" | "executionWorkspaceId">; workspace: NativeExecutionInput["workspace"] }) {
  if ("access" in execution.workspace) return { kind: "none" as const };
  // Projectless local runs use the heartbeat run id as a durable placeholder
  // rather than fabricating an execution_workspaces row. Do not let that
  // per-run placeholder break continuity for the same provider session; the
  // immutable workspace descriptor is the stable identity in that case.
  const transientWorkspace =
    execution.binding.executionWorkspaceId === execution.binding.runId;
  return transientWorkspace
    ? {
        kind: "transient" as const,
        cwd: execution.workspace.cwd,
        repoUrl: execution.workspace.repoUrl,
        repoRef: execution.workspace.repoRef,
        branchName: execution.workspace.branchName,
      }
    : {
        kind: "managed" as const,
        executionWorkspaceId: execution.binding.executionWorkspaceId,
      };
}

function nativeProviderSessionScope(execution: NativeExecutionInput) {
  switch (execution.provider.kind) {
    case "muse":
    case "grok_bot":
    case "openai_dot": return { kind: execution.provider.kind, bindingId: execution.provider.binding.bindingId, generation: execution.provider.binding.bindingGeneration };
    case "claude_managed":
      return {
        kind: execution.provider.kind,
        profileId: execution.provider.managedProfile.profileId,
      };
    case "aws_agentcore":
      return {
        kind: execution.provider.kind,
        profileId: execution.provider.agentCoreProfile.profileId,
      };
    case "acpx":
      return {
        kind: execution.provider.kind,
        agent: execution.provider.agent,
        profile: execution.provider.profile,
      };
    case "codex":
    case "opencode":
      // These local providers have no separate persisted profile id. Company,
      // agent, and workspace bind their credential/session context; mutable
      // model and permission settings remain in nativeSessionConfigDigest so
      // they rotate an incompatible warm session within the same scope.
      return { kind: execution.provider.kind };
  }
}

function nativeSessionScopeKey(execution: NativeExecutionInput): string {
  return canonicalJson({
    schema: "paperclip.native-session-scope.v2",
    companyId: execution.binding.companyId,
    agentId: execution.binding.agentId,
    workspace: nativeSessionWorkspaceScope(execution),
    provider: {
      driverKind: execution.session.driverKind,
      identity: nativeProviderSessionScope(execution),
    },
    normalizedSessionId: nativeSessionKey(execution),
  });
}

function nativeGitHubLauncherKey(execution: NativeExecutionInput): string {
  return canonicalJson({
    schema: "paperclip.native-github-launcher.v1",
    session: nativeSessionScopeKey(execution),
    issueId: execution.binding.issueId,
  });
}

// A plan acceptance or explicit reset can rotate the provider/session identity
// while retaining the same task sandbox and its fixed ingress port.
function nativeSessionOwnerScope(
  execution: NativeExecutionInput,
  environmentId: string | null,
): string {
  return canonicalJson({
    companyId: execution.binding.companyId,
    agentId: execution.binding.agentId,
    issueId: execution.binding.issueId,
    workspace: nativeSessionWorkspaceScope(execution),
    environmentId,
  });
}

function warmRetirementBusyReasons(scope: string, entry: WarmNativeSession, ownReservationRunId?: string): NativeSupervisorBusyReason[] {
  return [
    ...(entry.busy ? ["busy" as const] : []),
    ...(entry.preparingRunId && entry.preparingRunId !== ownReservationRunId ? ["other_run_preparing" as const] : []),
    ...(executingRunnerdSessionScopes.has(scope) ? ["runner_executing" as const] : []),
  ];
}

async function retireSupersededWarmNativeSessions(
  ownerScope: string,
  nextSessionScope: string,
  nextSessionId: string,
  runId: string,
  ingress?: { db: Db; claim: NativeWarmIngressClaim },
  target?: AdapterExecutionTarget | null,
): Promise<void> {
  for (const [scope, entry] of warmNativeSessions) {
    if (scope === nextSessionScope) continue;
    const logicalOwner = entry.ownerScope === ownerScope;
    if (logicalOwner && forgetUnretiredOwnerOnOtherSandbox(scope, entry, target)) continue;
    const priorIngress = entry.ingressOwner;
    const physicalOwner = ingress && priorIngress && nativeWarmIngressAllocation(priorIngress.ingress) === nativeWarmIngressAllocation(ingress.claim.ingress);
    if (!logicalOwner && !physicalOwner) continue;
    // This run's own instruction-directory reservation on the prior owner of
    // the same task is not contention. A follow-up that cannot resume the
    // saved session reserves that directory, then must retire the old provider
    // while keeping the directory it adopted. Any other reservation is busy.
    const ownReservation = logicalOwner && entry.preparingRunId === runId;
    const owner = logicalOwner && physicalOwner ? "task_and_ingress" : logicalOwner ? "task" : "ingress";
    const busyReasons = warmRetirementBusyReasons(scope, entry, ownReservation ? runId : undefined);
    if (busyReasons.length) throw nativeSupervisorBusyError({ stage: "warm_retirement", owner, reasons: busyReasons });
    if (!logicalOwner) {
      await assertNativeWarmIngressRetirement(ingress!.db, ingress!.claim, priorIngress!);
      const recheckReasons: NativeSupervisorBusyReason[] = [
        ...(warmNativeSessions.get(scope) !== entry ? ["replaced_during_ingress_check" as const] : []),
        ...(entry.ingressOwner !== priorIngress ? ["ingress_owner_changed" as const] : []),
        ...warmRetirementBusyReasons(scope, entry),
      ];
      if (recheckReasons.length) {
        throw nativeSupervisorBusyError({ stage: "warm_ingress_recheck", owner, reasons: recheckReasons });
      }
    }
    if (entry.idleTimer !== null) clearTimeout(entry.idleTimer);
    entry.idleTimer = null;
    entry.busy = true;
    entry.closeOnReleaseReason = logicalOwner ? "warm native session identity changed" : "warm native ingress requires another session";
    try {
      await retireWarmPredecessor(entry, entry.closeOnReleaseReason, {
        discardUnsettledSession: logicalOwner && entry.normalizedSessionId !== nextSessionId,
        ...(ownReservation ? { preserveInstructionsForRunId: runId } : {}),
        ...(logicalOwner ? { otherSandboxTarget: target } : {}),
      });
      // A failed close keeps the reservation, so its release retries retirement.
      if (ownReservation) entry.preparingRunId = undefined;
      forgetWarmNativeSession(scope, entry);
      if (!logicalOwner) await assertNativeWarmIngressRetirement(ingress!.db, ingress!.claim, priorIngress!);
    } finally {
      // A failed close retains the owner and prevents launch. A later attempt
      // must retry retirement, never adopt this partially closed transport.
      entry.busy = false;
    }
  }
}

function legacyCompanyNativeSessionScopeKey(
  execution: NativeExecutionInput,
): string {
  return JSON.stringify([
    execution.binding.companyId,
    nativeSessionKey(execution),
  ]);
}

function runnerdStateBase(): string {
  return (
    process.env.PAPERCLIP_RUNNER_STATE_DIR ??
    resolve(
      resolvePaperclipInstanceRoot(),
      "runtime",
      "paperclip-runner",
      "durable-sessions",
    )
  );
}

/**
 * A runner launch requested without a recorded process identity leaves no PID
 * to verify. On this host it is proven absent when no process carries the
 * run's runner arguments and no saved runner state belongs to the run, or,
 * when the caller passes `launchRequestedAt` because every earlier runner of
 * the run was proven stopped, when that state's command journal and lineage
 * files all predate the launch request: a provider starts only from a command
 * the runner journals first.
 */
export async function unidentifiedLocalRunnerProvenAbsent(input: {
  runId: string; execution: unknown; launchRequestedAt?: number | null;
}): Promise<boolean> {
  let execution: NativeExecutionInput;
  try {
    execution = parseNativeExecutionInput(input.execution);
  } catch {
    return false;
  }
  if (execution.binding.runId !== input.runId) return false;
  if (!(await noLocalRunnerProcessForRun(input.runId))) return false;
  const root = scopedRunnerdStateRoot(execution);
  const candidates = [root];
  const quarantine = resolve(runnerdStateBase(), "quarantine");
  try {
    if (existsSync(quarantine)) {
      for (const name of readdirSync(quarantine)) {
        if (name.startsWith(`${basename(root)}.`)) candidates.push(resolve(quarantine, name));
      }
    }
  } catch {
    return false;
  }
  for (const candidate of candidates) {
    if (!existsSync(resolve(candidate, "control-plane", "control-plane-state.json"))) continue;
    try {
      if (record(readRunnerdControlPlaneState(candidate).identity).runId === input.runId &&
          !runnerStateUnchangedSince(candidate, input.launchRequestedAt)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

const COARSE_FILE_TIMESTAMP_MARGIN_MS = 2_000;

function runnerStateUnchangedSince(root: string, requestedAt: number | null | undefined): boolean {
  if (typeof requestedAt !== "number" || !Number.isFinite(requestedAt)) return false;
  const stateFile = resolve(root, "runner", "runner-state.json");
  const lineage = resolve(root, "runner", "process-lineage");
  const paths = [stateFile, ...existsSync(lineage) ? readdirSync(lineage).map(name => resolve(lineage, name)) : []];
  return paths.every(path => {
    const stats = lstatSync(path, { throwIfNoEntry: false });
    if (path === stateFile && !stats) return true;
    if (!stats?.isFile()) return false;
    const coarseTimestamp = stats.mtimeMs % 1000 === 0;
    return stats.mtimeMs + (coarseTimestamp ? COARSE_FILE_TIMESTAMP_MARGIN_MS : 0) < requestedAt;
  });
}

/** `paperclip-runnerd` is always launched with `--run-id <runId>`. A failed or
 * slow process listing proves nothing, so it keeps the caller blocked. */
export async function noLocalRunnerProcessForRun(runId: string): Promise<boolean> {
  const listing = await new Promise<string | null>(resolve => {
    execFile("ps", ["-axww", "-o", "command="], { encoding: "utf8", timeout: 5_000, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout) => resolve(error ? null : stdout));
  });
  return listing !== null && !listing.split("\n").some(line => line.includes(`--run-id ${runId}`));
}

export function scopedRunnerdStateRoot(execution: NativeExecutionInput): string {
  // The pending Antigravity candidate owns a fresh per-turn daemon. Its native
  // conversation is stored separately and may load under each new run's grant.
  // A qualified release keeps the ordinary per-session scope.
  const scope = antigravityUsesRunScopedState(execution)
    ? JSON.stringify([nativeSessionScopeKey(execution), execution.binding.runId])
    : nativeSessionScopeKey(execution);
  return resolve(
    runnerdStateBase(),
    createHash("sha256").update(scope).digest("hex"),
  );
}

function scrubRunnerdQuarantineLaunchState(root: string): void {
  const codexHome = resolve(root, "codex-home");
  const codexHomeStats = lstatSync(codexHome, { throwIfNoEntry: false });
  if (!codexHomeStats) return;
  if (!codexHomeStats.isDirectory() || codexHomeStats.isSymbolicLink()) {
    throw new Error("runner_state_directory_unsafe");
  }
  for (const name of CODEX_HOME_NON_PERSISTENT_ENTRIES) {
    const entry = resolve(codexHome, name);
    const stats = lstatSync(entry, { throwIfNoEntry: false });
    if (!stats) continue;
    // Remove symlinks themselves, never their targets. Real temporary
    // directories are safe to remove recursively inside the verified home.
    rmSync(entry, {
      recursive: stats.isDirectory() && !stats.isSymbolicLink(),
      force: true,
    });
  }
}

function retireFailedBeforeTurnSessionRoot(execution: NativeExecutionInput): void {
  const root = scopedRunnerdStateRoot(execution);
  if (existsSync(root)) quarantineRunnerdStateRoot(root, "identity_indeterminate");
}

function quarantineRunnerdStateRoot(
  root: string,
  reason: "identity_indeterminate" | "identity_mismatch",
): string {
  const stateBase = resolve(runnerdStateBase());
  const resolvedRoot = resolve(root);
  const stateKey = basename(resolvedRoot);
  // Callers pass only roots derived by this module. Keep that boundary explicit
  // so a future call site cannot turn quarantine into an arbitrary filesystem
  // move, and never follow or move a symlink in place of the state directory.
  if (
    dirname(resolvedRoot) !== stateBase ||
    !/^[a-f0-9]{64}$/.test(stateKey) ||
    !isSafeNativeStateDirectory(resolvedRoot)
  ) {
    throw new Error("runner_state_directory_unsafe");
  }
  // Quarantine retains durable session history for diagnosis and recovery, but
  // launch credentials and transient files are re-materializable and must not
  // survive after this state loses authority.
  scrubRunnerdQuarantineLaunchState(resolvedRoot);
  const quarantineRoot = resolve(stateBase, "quarantine");
  mkdirSync(quarantineRoot, { recursive: true, mode: 0o700 });
  if (!isSafeNativeStateDirectory(quarantineRoot)) {
    throw new Error("runner_state_directory_unsafe");
  }
  const quarantinedAt = Date.now();
  const destination = resolve(
    quarantineRoot,
    `${stateKey}.${reason}.${quarantinedAt}.${process.pid}.${randomUUID()}`,
  );
  renameSync(resolvedRoot, destination);
  noteNativeRunnerEvidence(quarantinedAt);
  return destination;
}

function legacyCompanyRunnerdStateRoot(
  execution: NativeExecutionInput,
): string {
  return resolve(
    runnerdStateBase(),
    createHash("sha256")
      .update(legacyCompanyNativeSessionScopeKey(execution))
      .digest("hex"),
  );
}

function legacyRunnerdStateRoot(execution: NativeExecutionInput): string {
  return resolve(
    runnerdStateBase(),
    createHash("sha256").update(nativeSessionKey(execution)).digest("hex"),
  );
}

function migrateLegacyRunnerdStateRoot(input: {
  legacy: string;
  scoped: string;
  execution: NativeExecutionInput;
  verifiedPriorRunId?: string;
}): string | null {
  if (!existsSync(input.legacy)) return null;
  if (!isSafeNativeStateDirectory(input.legacy)) {
    throw new Error("runner_state_directory_unsafe");
  }
  const legacyIdentity = readRunnerdDurableIdentity(input.legacy);
  const exactRun = durableIdentityMatchesExecution(
    legacyIdentity,
    input.execution,
  );
  const verifiedSettledPriorRun = Boolean(
    input.verifiedPriorRunId &&
    legacyIdentity?.runId === input.verifiedPriorRunId &&
    durableIdentityMatchesSession(legacyIdentity, input.execution),
  );
  if (!exactRun && !verifiedSettledPriorRun) {
    // A legacy path does not encode the full session scope. A mismatch may be
    // valid live state owned by another agent/workspace, so refusing the claim
    // is safe but moving that ambiguous directory is not.
    throw new Error("runner_state_identity_mismatch: legacy_owner_unverified");
  }
  if (
    exactRun &&
    legacyIdentity &&
    ["absent", "indeterminate"].includes(
      runnerdAuthorityLifecycle(
        input.legacy,
        legacyIdentity as RunnerdDurableIdentity,
      ),
    )
  ) {
    quarantineRunnerdStateRoot(input.legacy, "identity_indeterminate");
    throw new Error("runner_state_identity_mismatch: legacy_authority_indeterminate");
  }
  try {
    renameSync(input.legacy, input.scoped);
  } catch (error) {
    // Another in-process recovery may have won the atomic rename. The scoped
    // directory is authoritative once it exists; otherwise preserve the
    // original migration failure rather than silently starting empty state.
    if (!isSafeNativeStateDirectory(input.scoped)) throw error;
    const scopedIdentity = readRunnerdDurableIdentity(input.scoped);
    const exactScopedRun = durableIdentityMatchesExecution(
      scopedIdentity,
      input.execution,
    );
    const sameVerifiedPriorRun = Boolean(
      input.verifiedPriorRunId &&
      scopedIdentity &&
      scopedIdentity.runId === input.verifiedPriorRunId &&
      scopedIdentity.runnerInstanceId === legacyIdentity?.runnerInstanceId &&
      scopedIdentity.environmentLeaseId ===
        legacyIdentity?.environmentLeaseId &&
      durableIdentityMatchesSession(scopedIdentity, input.execution),
    );
    if (!exactScopedRun && !sameVerifiedPriorRun) {
      throw new Error("runner_state_identity_mismatch: migration_destination_owner_changed");
    }
  }
  return input.scoped;
}

function savePluginRunnerCheckpoint(root: string, state: Record<string, unknown>, identity: Record<string, unknown>) {
  const fields = ["runnerInstanceId", "environmentLeaseId", "runId", "normalizedSessionId", "turnId", "itemId"];
  if (state.schema !== RUNNERD_STATE_SCHEMA || !RUNNERD_STATE_LIFECYCLES.has(String(state.lifecycle))
    || fields.some(key => typeof identity[key] !== "string" || state[key] !== identity[key])) {
    throw new Error("Plugin Runner checkpoint identity mismatch");
  }
  const path = resolve(root, "plugin-runner-state.json");
  const temporary = `${path}.${randomUUID()}.tmp`;
  // Keep only the verified lifecycle identity. Provider state stays on the execution host.
  writeFileSync(temporary, JSON.stringify({ schema: state.schema, lifecycle: state.lifecycle,
    ...Object.fromEntries(fields.map(key => [key, state[key]])) }), { flag: "wx", mode: 0o600 });
  renameSync(temporary, path);
}

async function logPostTerminalEvents(root: string, onLog: ((stream: "stdout" | "stderr", chunk: string) => Promise<void> | void) | undefined) {
  let summary: string | null = null;
  try {
    summary = summarizePostTerminalEvents(record(JSON.parse(readBoundedNativeFile(
      resolve(root, "control-plane", "control-plane-state.json"), NATIVE_CONTROL_PLANE_STATE_MAX_BYTES,
      "runner_durable_identity_too_large").toString("utf8"))));
  } catch { /* Recovery reports an unreadable journal itself. */ }
  if (summary) await onLog?.("stdout", `[paperclip-runner] The previous run recorded these events after it finished: ${summary}.\n`);
}

function readPluginRunnerReceiptRunId(root: string): unknown {
  try {
    return record(JSON.parse(readBoundedNativeFile(resolve(root, "plugin-runner-state.json"),
      NATIVE_RUNNER_STATE_MAX_BYTES, "runner_state_too_large").toString("utf8"))).runId;
  } catch { return null; }
}

function pluginRunnerdAuthorityLifecycle(
  root: string,
  identity: RunnerdDurableIdentity,
): "absent" | "suspended" | "not_suspended" | "indeterminate" {
  try {
    const state = record(JSON.parse(readBoundedNativeFile(resolve(root, "plugin-runner-state.json"),
      NATIVE_RUNNER_STATE_MAX_BYTES, "runner_state_too_large").toString("utf8")));
    if (state.schema !== RUNNERD_STATE_SCHEMA || !RUNNERD_STATE_LIFECYCLES.has(String(state.lifecycle))
      || !Object.entries(identity).every(([key, value]) => state[key] === value)) return "indeterminate";
    return state.lifecycle === "suspended" ? "suspended" : "not_suspended";
  } catch (error) { return (error as NodeJS.ErrnoException).code === "ENOENT" ? "absent" : "indeterminate"; }
}

function runnerdAuthorityLifecycle(
  root: string,
  identity: RunnerdDurableIdentity,
): "absent" | "suspended" | "not_suspended" | "indeterminate" {
  const runnerRoot = resolve(root, "runner");
  if (!existsSync(runnerRoot)) return pluginRunnerdAuthorityLifecycle(root, identity);
  if (!isSafeNativeStateDirectory(runnerRoot)) return "indeterminate";
  const statePath = resolve(runnerRoot, "runner-state.json");
  if (!existsSync(statePath)) {
    try {
      // Older remote transports created this controller-side placeholder even
      // though runner state was owned by the sandbox. It carries no authority,
      // so a verified plugin receipt or failover backup may be consulted. Any non-empty direct
      // directory remains indeterminate and therefore blocks fallback.
      return readdirSync(runnerRoot).length === 0 ? pluginRunnerdAuthorityLifecycle(root, identity) : "indeterminate";
    } catch {
      return "indeterminate";
    }
  }
  try {
    const state = record(
      JSON.parse(
        readBoundedNativeFile(
          statePath,
          NATIVE_RUNNER_STATE_MAX_BYTES,
          "runner_state_too_large",
        ).toString("utf8"),
      ),
    );
    if (
      state.schema !== RUNNERD_STATE_SCHEMA ||
      typeof state.lifecycle !== "string" ||
      !RUNNERD_STATE_LIFECYCLES.has(state.lifecycle)
    ) {
      return "indeterminate";
    }
    if (
      state.runnerInstanceId === identity.runnerInstanceId &&
      state.environmentLeaseId === identity.environmentLeaseId &&
      state.runId === identity.runId &&
      state.normalizedSessionId === identity.normalizedSessionId
    ) {
      if (state.lifecycle === "suspended") return "suspended";
      return "not_suspended";
    }
    return "indeterminate";
  } catch {
    return "indeterminate";
  }
}

function runnerdAuthorityLifecycleWithVerifiedBackup(input: {
  root: string;
  identity: RunnerdDurableIdentity;
  execution: NativeExecutionInput;
  allowVerifiedBackup: boolean;
}): "suspended" | "not_suspended" | "indeterminate" {
  const direct = runnerdAuthorityLifecycle(input.root, input.identity);
  if (direct !== "absent") return direct;
  if (!input.allowVerifiedBackup) return "indeterminate";
  const backup = verifyNativeHarnessBackup({
    root: input.root,
    execution: input.execution,
    runnerInstanceId: input.identity.runnerInstanceId,
  });
  if (!backup) return "indeterminate";
  const backupLifecycle = runnerdAuthorityLifecycle(
    backup.root,
    input.identity,
  );
  return backupLifecycle === "absent" ? "indeterminate" : backupLifecycle;
}

type PriorRunnerdStateVerification =
  | "verified"
  | "retained_warm_runner"
  | "active"
  | "authority_indeterminate"
  | "scope_mismatch"
  | "terminal_state_indeterminate"
  | "unavailable";

const CLEANUP_CANONICAL_FILES = [
  "control-plane/control-plane-state.json",
  "runner/runner-state.json",
  "runner/codex-provider-state.json",
] as const;
const CLEANUP_ACTIVATION_FILE = "cleanup-activation.json";

function cleanupStateSnapshot(root: string, providerFile = "codex-provider-state.json") {
  if (
    ![root, resolve(root, "runner"), resolve(root, "control-plane")].every(
      isSafeNativeStateDirectory,
    )
  ) {
    throw new Error("native_cleanup_maintenance_unproven");
  }
  const files = [...CLEANUP_CANONICAL_FILES.slice(0, 2), `runner/${providerFile}`];
  const bytes = files.map((file) =>
    readBoundedNativeFile(
      resolve(root, file),
      file === "control-plane/control-plane-state.json"
        ? NATIVE_CONTROL_PLANE_STATE_MAX_BYTES
        : NATIVE_RUNNER_STATE_MAX_BYTES,
      "native_cleanup_maintenance_unproven",
    ),
  );
  const [control, runner, provider] = bytes.map((value) =>
    record(JSON.parse(value.toString("utf8"))),
  );
  const fileSha256 = bytes.map((value) =>
    createHash("sha256").update(value).digest("hex"),
  ) as [string, string, string];
  return {
    control: control!,
    runner: runner!,
    provider: provider!,
    fileSha256,
    fingerprint: createHash("sha256")
      .update(JSON.stringify(fileSha256))
      .digest("hex"),
  };
}

function cleanupProcessAbsent(pid: unknown): pid is number {
  if (
    process.platform === "win32" ||
    !Number.isSafeInteger(pid) ||
    Number(pid) <= 0
  )
    return false;
  return [Number(pid), -Number(pid)].every((target) => {
    try {
      process.kill(target, 0);
      return false;
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === "ESRCH";
    }
  });
}

function cleanupCanonicalVacancy(root: string) {
  const stat = lstatSync(root, { throwIfNoEntry: false });
  if (!stat) return null;
  if (!isSafeNativeStateDirectory(root) || readdirSync(root).length !== 0) {
    throw new Error("native_cleanup_maintenance_unproven");
  }
  return {
    device: stat.dev,
    inode: stat.ino,
    mode: stat.mode,
    modifiedAt: stat.mtimeMs,
  };
}

function cleanupArchiveRootIdentity(root: string) {
  if (!isSafeNativeStateDirectory(root))
    throw new Error("native_cleanup_maintenance_unproven");
  const stat = lstatSync(root);
  return { device: stat.dev, inode: stat.ino, mode: stat.mode };
}

/** Raw runner events and normalized driver events are distinct streams. Bind
 * the retained raw journal to the server-accepted result, not a guessed shared
 * event identifier. This is read-only and never interprets a tool as a request. */
export function retainedNativeCleanupJournalMatches(input: {
  run: Pick<
    typeof heartbeatRuns.$inferSelect,
    | "id"
    | "companyId"
    | "agentId"
    | "nativeIssueId"
    | "nativeSessionId"
    | "runnerInstanceId"
    | "completionContractId"
    | "completionContractSha256"
  >;
  execution: NativeExecutionInput;
  accepted: Pick<
    typeof nativeRunResults.$inferSelect,
    | "schemaStatus"
    | "resultJson"
    | "turnId"
    | "canonicalSha256"
    | "serverFingerprint"
  >;
  control: Record<string, unknown>;
  providerSessionId: string;
  providerAccountSessionId?: string | null;
  persistedEvents: Array<
    Pick<
      typeof heartbeatRunEvents.$inferSelect,
      | "eventType"
      | "payload"
      | "sourceInstanceId"
      | "sourceEventId"
      | "sourceSeq"
      | "sourcePayloadSha256"
    >
  >;
}): boolean {
  const { run, accepted, control } = input;
  const envelope = record(accepted.resultJson);
  const terminal = record(envelope.terminal);
  if (
    accepted.schemaStatus !== "accepted" ||
    !accepted.turnId ||
    terminal.turnTerminalState !== "completed" ||
    terminal.runTerminalState !== "succeeded" ||
    !Array.isArray(control.committedEvents) ||
    !Array.isArray(control.commands)
  )
    return false;
  const canonical = {
    result: envelope.result,
    terminal: envelope.terminal,
    turnId: accepted.turnId,
  };
  const fingerprint = nativeSha256({
    runId: run.id,
    completionContractSha256: run.completionContractSha256,
    canonicalSha256: accepted.canonicalSha256,
  });
  const validPersisted = input.persistedEvents.filter((row) => {
    const parsed = validatePrpEvent(record(row.payload).prpEvent);
    return (
      parsed.ok &&
      parsed.event.runId === run.id &&
      parsed.event.normalizedSessionId === run.nativeSessionId &&
      parsed.event.sourceInstanceId === row.sourceInstanceId &&
      parsed.event.sourceEventId === row.sourceEventId &&
      parsed.event.sourceSeq === row.sourceSeq &&
      row.sourcePayloadSha256 === nativeSha256(parsed.event)
    );
  });
  const identities = validPersisted.filter(
    (row) =>
      ["session.started", "session.resumed"].includes(row.eventType) &&
      row.sourceInstanceId === run.runnerInstanceId,
  );
  if (identities.length !== 1) return false;
  const identityEvent = record(record(identities[0]!.payload).prpEvent);
  const identityPayload = record(identityEvent.payload);
  if (
    identityPayload.providerSessionId !==
      (input.providerAccountSessionId ?? input.providerSessionId) ||
    identityPayload.driverSessionId !== input.providerSessionId ||
    identityEvent.sourceKind !== "runner" ||
    identityEvent.eventType !== identities[0]!.eventType ||
    identityEvent.sourceEventId !==
      `${run.runnerInstanceId}:${run.id}:${identityEvent.sourceSeq}`
  )
    return false;
  const boundDigest = validPersisted.some((row) => {
    const event = record(record(row.payload).prpEvent);
    return (
      event.sourceKind === "control_plane" &&
      nativeSha256({
        binding: {
          companyId: run.companyId,
          issueId: run.nativeIssueId,
          agentId: run.agentId,
          runId: run.id,
          sessionId: run.nativeSessionId,
          sourceInstanceId: run.runnerInstanceId,
          controlPlaneSourceInstanceId: row.sourceInstanceId,
          completionContractId: run.completionContractId,
          completionContractSha256: run.completionContractSha256,
        },
        ...canonical,
      }) === accepted.canonicalSha256
    );
  });
  if (!(
    (accepted.canonicalSha256 === `sha256:${nativeSha256(canonical)}` &&
      accepted.serverFingerprint === `sha256:${fingerprint}`) ||
    (accepted.serverFingerprint === fingerprint && boundDigest)
  ))
    return false;
  const events = control.committedEvents.map((entry) =>
    record(record(record(entry).envelope).payload),
  );
  const durableIdentity = record(control.identity);
  const boundRaw = (event: Record<string, unknown>) =>
    validatePrpEvent(event).ok &&
    event.runId === run.id &&
    event.sourceInstanceId === run.runnerInstanceId &&
    event.sourceKind === "runner" &&
    event.normalizedSessionId === run.nativeSessionId &&
    event.turnId === durableIdentity.turnId &&
    event.itemId === durableIdentity.itemId;
  const commands = control.commands.map(record);
  const contract = input.execution.completionContract.contract;
  if (
    !commands.some(
      (command) =>
        ["run.prepare", "run.attach"].includes(String(command.type)) &&
        command.status === "completed" &&
        canonicalJson(record(command.payload).completionContract) ===
          canonicalJson({
            revision: contract.revision,
            criterionIds: contract.criteria.map((criterion) => criterion.id),
          }),
    )
  )
    return false;
  if (
    !commands.some(
      (command) =>
        command.type === "turn.start" &&
        command.status === "completed" &&
        record(record(command.result).result).providerTurnId ===
          accepted.turnId,
    )
  )
    return false;
  if (
    !events.some(
      (event) =>
        event.eventType === "turn.accepted" &&
        boundRaw(event) &&
        record(event.payload).providerTurnId === accepted.turnId &&
        record(event.payload).providerSessionId === input.providerSessionId,
    )
  )
    return false;
  const submissions = events.filter(
    (event) =>
      event.eventType === "semantic_tool.input" &&
      record(event.payload).semantic_tool &&
      record(record(event.payload).semantic_tool).operationId ===
        "paperclip_finish",
  );
  if (submissions.length !== 1) return false;
  const event = submissions[0]!;
  const semantic = record(record(event.payload).semantic_tool);
  const correlation = record(semantic.correlation);
  const result = validatePrpStructuredRunResult(semantic.input);
  if (
    !boundRaw(event) ||
    !result.ok ||
    canonicalJson(result.result) !== canonicalJson(envelope.result) ||
    semantic.schema !== "paperclip.prp.semantic_tool.v1" ||
    semantic.schemaVersion !== 1 ||
    semantic.phase !== "input" ||
    typeof semantic.callId !== "string" ||
    !semantic.callId ||
    record(semantic.content).digest !==
      `sha256:${nativeSha256(semantic.input)}` ||
    event.runId !== run.id ||
    event.sourceInstanceId !== run.runnerInstanceId ||
    event.normalizedSessionId !== run.nativeSessionId ||
    correlation.runId !== run.id ||
    correlation.normalizedSessionId !== run.nativeSessionId ||
    correlation.turnId !== event.turnId ||
    correlation.itemId !== event.itemId
  )
    return false;
  return (
    events.some((candidate) => {
      const outcome = record(record(candidate.payload).semantic_tool);
      return (
        candidate.eventType === "semantic_tool.result" &&
        boundRaw(candidate) &&
        candidate.runId === run.id &&
        candidate.sourceInstanceId === run.runnerInstanceId &&
        candidate.normalizedSessionId === run.nativeSessionId &&
        outcome.schema === semantic.schema &&
        outcome.schemaVersion === 1 &&
        outcome.phase === "result" &&
        outcome.operationId === semantic.operationId &&
        outcome.callId === semantic.callId &&
        outcome.outcome === "succeeded" &&
        outcome.code === "semantic_tool_succeeded" &&
        outcome.operationReceiptId === `operation_${semantic.callId}` &&
        canonicalJson(outcome.correlation) ===
          canonicalJson(semantic.correlation)
      );
    }) &&
    commands.some((command) => {
      const payload = record(command.payload);
      return (
        command.type === "semantic_tool.result" &&
        command.status === "completed" &&
        payload.callId === semantic.callId &&
        payload.operationId === semantic.operationId &&
        payload.isError === false &&
        payload.sourceEventId === event.sourceEventId &&
        payload.sourceEventType === event.eventType &&
        // Current receipts retain a digest; older journals retain the input.
        // If both exist, both must bind to the accepted semantic input.
        (payload.inputDigest === undefined
          ? canonicalJson(payload.input) === canonicalJson(semantic.input)
          : payload.inputDigest === nativeSha256(semantic.input) &&
            (payload.input === undefined ||
              canonicalJson(payload.input) === canonicalJson(semantic.input))) &&
        canonicalJson(payload.correlation) ===
          canonicalJson(semantic.correlation) &&
        record(record(command.result).result).callId === semantic.callId
      );
    })
  );
}

/** Durable, content-free evidence for an authenticated maintenance event.
 * Never feed raw cleanup output into the normal driver/progress namespace. */
export async function appendRetainedNativeCleanupEvent(
  db: Db,
  input: {
    companyId: string;
    agentId: string;
    runId: string;
    nativeSessionId: string;
    runnerInstanceId: string;
    requestId: string;
    event: PrpEvent;
  },
): Promise<void> {
  const parsed = validatePrpEvent(input.event);
  if (
    !parsed.ok ||
    parsed.event.runId !== input.runId ||
    parsed.event.normalizedSessionId !== input.nativeSessionId ||
    parsed.event.sourceInstanceId !== input.runnerInstanceId ||
    parsed.event.sourceKind !== "runner" ||
    !input.requestId
  ) {
    throw new Error("native_cleanup_maintenance_unproven");
  }
  const event = parsed.event;
  const receipt = {
    schema: "paperclip.native_cleanup_event.v1",
    requestId: input.requestId,
    rawSourceInstanceId: event.sourceInstanceId,
    rawSourceEventId: event.sourceEventId,
    rawSourceSeq: event.sourceSeq,
    rawEventType: event.eventType,
    rawCanonicalSha256: nativeSha256(event),
  };
  await appendHeartbeatRunEvent(db, {
    companyId: input.companyId,
    agentId: input.agentId,
    runId: input.runId,
    eventType: "native.cleanup.event",
    stream: "system",
    level: "info",
    payload: { nativeCleanupEvent: receipt },
    nativeSource: {
      sourceInstanceId: `${input.runnerInstanceId}:cleanup:${input.requestId}`,
      sourceEventId: `cleanup:${input.requestId}:${event.sourceEventId}`,
      sourceSeq: event.sourceSeq,
      protocolSchemaVersion: 1,
      canonicalPayload: receipt,
    },
  });
}

function cleanupProviderHomeSnapshot(home: string, content: boolean) {
  const entries: Array<{
    path: string;
    directory: boolean;
    dev: number;
    ino: number;
    size: number;
    mtimeMs: number;
    ctimeMs: number;
    sha256?: string;
  }> = [];
  let bytes = 0;
  const visit = (relative: string, depth: number) => {
    if (depth > 32 || entries.length >= MAX_REMOTE_CHECKPOINT_ENTRIES)
      throw new Error("native_cleanup_maintenance_unproven");
    const path = resolve(home, relative);
    const metadata = lstatSync(path);
    if (
      metadata.isSymbolicLink() ||
      (!metadata.isFile() && !metadata.isDirectory())
    )
      throw new Error("native_cleanup_maintenance_unproven");
    const entry = {
      path: relative,
      directory: metadata.isDirectory(),
      dev: metadata.dev,
      ino: metadata.ino,
      size: metadata.isDirectory() ? 0 : metadata.size,
      mtimeMs: metadata.mtimeMs,
      ctimeMs: metadata.ctimeMs,
    };
    entries.push(entry);
    if (entry.directory) {
      const directory = opendirSync(path);
      const children: string[] = [];
      try {
        for (
          let child = directory.readSync();
          child !== null;
          child = directory.readSync()
        ) {
          if (
            !relative &&
            (CODEX_HOME_NON_PERSISTENT_ENTRIES as readonly string[]).includes(
              child.name,
            )
          )
            continue;
          if (children.length + entries.length >= MAX_REMOTE_CHECKPOINT_ENTRIES)
            throw new Error("native_cleanup_maintenance_unproven");
          children.push(child.name);
        }
      } finally {
        directory.closeSync();
      }
      for (const name of children.sort())
        visit(relative ? `${relative}/${name}` : name, depth + 1);
    } else {
      bytes += metadata.size;
      if (bytes > MAX_REMOTE_CHECKPOINT_EXPANDED_BYTES)
        throw new Error("native_cleanup_maintenance_unproven");
      if (content) {
        const value = readBoundedNativeFile(
          path,
          metadata.size,
          "native_cleanup_maintenance_unproven",
        );
        (entry as (typeof entries)[number]).sha256 = createHash("sha256")
          .update(value)
          .digest("hex");
      }
    }
    const after = lstatSync(path);
    if (
      after.dev !== metadata.dev ||
      after.ino !== metadata.ino ||
      after.mtimeMs !== metadata.mtimeMs ||
      after.ctimeMs !== metadata.ctimeMs ||
      after.size !== metadata.size
    )
      throw new Error("native_cleanup_maintenance_unproven");
  };
  visit("", 0);
  return {
    entries,
    bytes,
    metadataFingerprint: nativeSha256(
      entries.map(({ sha256: _sha, ...entry }) => entry),
    ),
    fingerprint: content
      ? nativeSha256(
          entries.map(({ path, directory, size, sha256 }) => ({
            path,
            directory,
            size,
            ...(sha256 ? { sha256 } : {}),
          })),
        )
      : null,
  };
}

function copyCleanupProviderHome(
  source: string,
  destination: string,
  snapshot: ReturnType<typeof cleanupProviderHomeSnapshot>,
) {
  for (const entry of snapshot.entries) {
    const target = resolve(destination, entry.path);
    if (entry.directory) mkdirSync(target, { mode: 0o700 });
    else {
      const value = readBoundedNativeFile(
        resolve(source, entry.path),
        entry.size,
        "native_cleanup_maintenance_unproven",
      );
      if (createHash("sha256").update(value).digest("hex") !== entry.sha256)
        throw new Error("native_cleanup_maintenance_unproven");
      writeFileSync(target, value, { flag: "wx", mode: 0o600 });
    }
  }
  if (
    cleanupProviderHomeSnapshot(source, false).metadataFingerprint !==
      snapshot.metadataFingerprint ||
    cleanupProviderHomeSnapshot(destination, true).fingerprint !==
      snapshot.fingerprint
  )
    throw new Error("native_cleanup_maintenance_unproven");
}

export function rebaseRetainedNativeCleanupProviderHome(
  home: string,
  canonicalHome: string,
  threadId: string,
  destination: "staging" | "canonical",
) {
  if (resolve(home) === resolve(canonicalHome))
    throw new Error("native_cleanup_maintenance_unproven");
  const snapshot = cleanupProviderHomeSnapshot(home, true);
  const rollouts = snapshot.entries.filter(
    (entry) =>
      !entry.directory &&
      entry.path.startsWith("sessions/") &&
      entry.path.endsWith(`-${threadId}.jsonl`),
  );
  if (rollouts.length !== 1)
    throw new Error("native_cleanup_maintenance_unproven");
  const rollout = rollouts[0]!;
  const bytes = readBoundedNativeFile(
    resolve(home, rollout.path),
    rollout.size,
    "native_cleanup_maintenance_unproven",
  );
  const newline = bytes.indexOf(10);
  if (newline < 0 || newline > 64 * 1024)
    throw new Error("native_cleanup_maintenance_unproven");
  const first = record(JSON.parse(bytes.subarray(0, newline).toString("utf8")));
  if (first.type !== "session_meta" || record(first.payload).id !== threadId)
    throw new Error("native_cleanup_maintenance_unproven");
  // Only open the NEW private copy. Codex 0.153.4 deliberately does not fall
  // back to a filesystem scan for paginated threads: SQLite selects the exact
  // immutable rollout, which can differ after thread/revert. Relocate only
  // that already-proven path, never choose another rollout or change its mode.
  const sqlite = resolve(home, "state_5.sqlite");
  if (
    snapshot.entries.some(
      (entry) =>
        /^state_\d+\.sqlite$/.test(entry.path) &&
        entry.path !== "state_5.sqlite",
    )
  )
    throw new Error("native_cleanup_maintenance_unproven");
  if (!existsSync(sqlite)) return;
  const database = new DatabaseSync(sqlite);
  try {
    database.exec("BEGIN IMMEDIATE");
    // The pinned schema has insert and timestamp-only triggers. None fire
    // for this column-only update; unknown/general update triggers deny it.
    if (
      database
        .prepare(
          "SELECT sql FROM sqlite_schema WHERE type = 'trigger' AND tbl_name COLLATE NOCASE = 'threads'",
        )
        .all()
        .some(
          (trigger) =>
            typeof trigger.sql !== "string" ||
            !/^CREATE\s+TRIGGER\s+[a-z_][a-z0-9_]*\s+AFTER\s+(?:INSERT|UPDATE\s+OF\s+(?:created_at|updated_at))\s+ON\s+threads\s/i.test(
              trigger.sql,
            ),
        )
    )
      throw new Error("native_cleanup_maintenance_unproven");
    // Foreign-key actions can also mutate other tables without an explicit
    // trigger. Unknown cascading topology is not an exact path relocation.
    if (
      database
        .prepare(
          `SELECT 1 FROM sqlite_schema AS s
           JOIN pragma_foreign_key_list(s.name) AS f
           WHERE s.type = 'table' AND f."table" COLLATE NOCASE = 'threads'
             AND f.on_update NOT IN ('NO ACTION', 'RESTRICT') LIMIT 1`,
        )
        .get()
    )
      throw new Error("native_cleanup_maintenance_unproven");
    const row = database
      .prepare("SELECT * FROM threads WHERE id = ?")
      .get(threadId);
    if (
      !row ||
      typeof row.rollout_path !== "string" ||
      ![
        resolve(home, rollout.path),
        resolve(canonicalHome, rollout.path),
      ].includes(row.rollout_path) ||
      !["legacy", "paginated"].includes(String(row.history_mode)) ||
      (record(first.payload).history_mode ?? "legacy") !== row.history_mode
    )
      throw new Error("native_cleanup_maintenance_unproven");
    const target = resolve(
      destination === "staging" ? home : canonicalHome,
      rollout.path,
    );
    if (row.rollout_path !== target) {
      const changed = database
        .prepare(
          "UPDATE threads SET rollout_path = ? WHERE id = ? AND rollout_path = ? AND history_mode = ?",
        )
        .run(target, threadId, row.rollout_path, row.history_mode);
      if (changed.changes !== 1)
        throw new Error("native_cleanup_maintenance_unproven");
    }
    const after = database
      .prepare("SELECT * FROM threads WHERE id = ?")
      .get(threadId);
    if (nativeSha256(after) !== nativeSha256({ ...row, rollout_path: target }))
      throw new Error("native_cleanup_maintenance_unproven");
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  } finally {
    database.close();
  }
}

/** Physical cleanup for an explicitly authorized NEW conversation turn. Unlike
 * automatic replacement, this does not certify or replay the interrupted actions.
 * The caller holds the issue/controller/run locks and preserves their history.
 * Retain the old durable root permanently; only the exact in-memory cleanup
 * owner is retired, and the successor must use a fresh normalized session.
 */
/** A provider launch that failed its own admission (for example a restore
 * that refused an ambiguous turn start), whose direct child exited and whose
 * process and process group are gone, owns nothing. Any other recorded
 * launch may own a process that never reported its session identity. */
function failedStartupRetired(attempt: unknown): boolean {
  if (attempt == null) return true;
  const startup = record(attempt);
  return startup.phase === "initialization_failed" && startup.directChildExitObserved === true &&
    cleanupProcessAbsent(startup.processId) &&
    (startup.processGroupId == null || cleanupProcessAbsent(startup.processGroupId));
}

/** The session's state root, or, when only the fence's quarantine holds it,
 * that one `identity_indeterminate` copy. Several copies are ambiguous. */
function quarantinedOwnerStateRoot(scoped: string): string {
  if (existsSync(scoped)) return scoped;
  const quarantine = resolve(runnerdStateBase(), "quarantine");
  if (!isSafeNativeStateDirectory(quarantine)) return scoped;
  const copies = readdirSync(quarantine).filter(name => name.startsWith(`${basename(scoped)}.identity_indeterminate.`));
  return copies.length === 1 ? resolve(quarantine, copies[0]!) : scoped;
}

export async function verifyStoppedNativeSessionForContinuation(
  db: Db,
  run: Pick<typeof heartbeatRuns.$inferSelect, "id" | "companyId" | "agentId" | "runtimeMode" |
    "status" | "finishedAt" | "nativeIssueId" | "nativeSessionId" | "runnerInstanceId" | "runnerProfileJson" |
    "errorCode" | "createdAt" | "processPid" | "processGroupId" | "processStartedAt">,
): Promise<{ evidence: Record<string, unknown>; retire: () => boolean } | null> {
  try {
    if (run.runtimeMode !== "native" || !["failed", "cancelled", "interrupted", "timed_out"].includes(run.status) ||
        !run.finishedAt || !run.nativeIssueId || !run.nativeSessionId || !run.runnerInstanceId) return null;
    const execution = parseNativeExecutionInput(record(run.runnerProfileJson).nativeExecutionInput);
    if (!(["codex", "acpx"] as string[]).includes(execution.provider.kind) ||
        execution.binding.runId !== run.id || execution.binding.companyId !== run.companyId ||
        execution.binding.agentId !== run.agentId || execution.binding.issueId !== run.nativeIssueId ||
        nativeSessionKey(execution) !== run.nativeSessionId) return null;
    const scope = nativeSessionScopeKey(execution);
    const idle = () => !activeNativeSessions.has(run.id) && !executingRunnerdSessionScopes.has(scope) &&
      !initializingSessionToolAuthorities.has(scope) && !warmNativeSessions.has(scope);
    if (!idle()) return null;
    const leases = await db.select().from(environmentLeases).where(and(
      eq(environmentLeases.companyId, run.companyId), eq(environmentLeases.heartbeatRunId, run.id)));
    if (leases.some(lease => lease.provider !== "local" || !lease.releasedAt ||
        lease.status === "pending_cleanup" || lease.cleanupStatus === "failed")) return null;
    // A run refused at the prior-owner fence moved the owner's state to
    // quarantine before it failed. That single exact copy is the owner's state.
    const root = quarantinedOwnerStateRoot(scopedRunnerdStateRoot(execution));
    const providerFile = runnerProviderStateFilename(execution);
    const snapshot = cleanupStateSnapshot(root, providerFile);
    const identity = record(snapshot.control.identity);
    let owner = run;
    let ownerExecution = execution;
    if (identity.runId !== run.id) {
      // Only a run refused before launch can stand in for the saved state's
      // owner: the cleanup quarantine or the prior-owner runner-state fence.
      const [fenced] = run.errorCode === "native_session_cleanup_quarantined" ? [] : await db.select({ id: heartbeatRunEvents.id })
        .from(heartbeatRunEvents).where(and(eq(heartbeatRunEvents.companyId, run.companyId), eq(heartbeatRunEvents.runId, run.id),
          isNull(heartbeatRunEvents.sourceEventId), eq(heartbeatRunEvents.eventType, PRIOR_OWNER_FENCE_REFUSED))).limit(1);
      if ((run.errorCode !== "native_session_cleanup_quarantined" && !fenced) || typeof identity.runId !== "string") return null;
      const [started] = await db.select({ id: heartbeatRunEvents.id }).from(heartbeatRunEvents).where(and(
        eq(heartbeatRunEvents.companyId, run.companyId), eq(heartbeatRunEvents.runId, run.id),
        inArray(heartbeatRunEvents.eventType, [PROCESS_START_REQUESTED, PROCESS_IDENTITY_RECORDED,
          "session.started", "session.resumed", "session.reconciled"]))).limit(1);
      if (started) return null;
      const [retainedRow] = await db.select().from(heartbeatRuns).where(and(
        eq(heartbeatRuns.companyId, run.companyId), eq(heartbeatRuns.id, identity.runId),
        eq(heartbeatRuns.agentId, run.agentId), eq(heartbeatRuns.nativeIssueId, run.nativeIssueId),
        eq(heartbeatRuns.nativeSessionId, run.nativeSessionId), eq(heartbeatRuns.runnerInstanceId, run.runnerInstanceId),
      )).for("update", { noWait: true }).limit(1);
      const retained = retainedRow ? await withReleasedNativeRunProcess(db, retainedRow) : null;
      if (!retained || retained.runtimeMode !== "native" ||
          !["succeeded", "failed", "cancelled", "interrupted", "timed_out"].includes(retained.status) ||
          !retained.finishedAt || retained.finishedAt > run.createdAt ||
          retained.controllerLeaseExpiresAt && retained.controllerLeaseExpiresAt > new Date() ||
          // A run refused before launch (no launch event, checked above) and
          // with no process record owns no process: only the previous owner's
          // stop evidence below can certify the session. A source that does
          // carry a process identity must still match the owner's exactly.
          (run.processPid || run.processGroupId || run.processStartedAt) &&
            (!retained.processStartedAt || !run.processStartedAt ||
              retained.processStartedAt.getTime() !== run.processStartedAt.getTime() ||
              retained.processPid !== run.processPid || retained.processGroupId !== run.processGroupId)) return null;
      const [coordinator] = await db.select().from(nativeRunFinalizations).where(and(
        eq(nativeRunFinalizations.companyId, run.companyId), eq(nativeRunFinalizations.issueId, run.nativeIssueId),
        eq(nativeRunFinalizations.runId, retained.id),
      )).for("update", { noWait: true }).limit(1);
      if (!coordinator || !["committed", "terminal_failure"].includes(coordinator.phase) || coordinator.leaseOwner ||
          coordinator.nextAttemptAt || coordinator.recoveryState) return null;
      ownerExecution = parseNativeExecutionInput(record(retained.runnerProfileJson).nativeExecutionInput);
      if (ownerExecution.binding.runId !== retained.id || ownerExecution.binding.companyId !== run.companyId ||
          ownerExecution.binding.agentId !== run.agentId || ownerExecution.binding.issueId !== run.nativeIssueId ||
          nativeSessionScopeKey(ownerExecution) !== scope || ownerExecution.workspace.cwd !== execution.workspace.cwd) return null;
      const ownerLeases = await db.select().from(environmentLeases).where(and(
        eq(environmentLeases.companyId, run.companyId), eq(environmentLeases.heartbeatRunId, retained.id)));
      if (ownerLeases.some(lease => lease.provider !== "local" || !lease.releasedAt ||
          lease.status === "pending_cleanup" || lease.cleanupStatus === "failed")) return null;
      owner = retained;
    }
    let stop = await readNativeLocalProcessStop(db, owner.companyId, owner.id);
    if (!stop && owner.processPid && owner.processPid > 1 && owner.processGroupId === owner.processPid &&
        await recordedLocalExecutionStopped(db, owner)) {
      stop = { processPid: owner.processPid, processGroupId: owner.processPid,
        ...(owner.processStartedAt ? { processStartedAt: owner.processStartedAt.toISOString() } : {}) };
    }
    const stopped = stop;
    if (!stopped || activeNativeSessions.has(owner.id)) return null;
    if (!durableIdentityMatchesExecution(identity, ownerExecution) || identity.runnerInstanceId !== owner.runnerInstanceId ||
        !["runnerInstanceId", "environmentLeaseId", "runId", "normalizedSessionId", "turnId", "itemId"].every(key =>
          typeof identity[key] === "string" && identity[key] && snapshot.runner[key] === identity[key]) ||
        !Array.isArray(snapshot.control.committedEvents)) return null;
    // An incomplete provider launch can own a process that never emitted its
    // session identity. It cannot be certified from an earlier owner's receipt.
    if (!RUNNERD_CONTROL_PLANE_STATE_SCHEMAS.has(String(snapshot.control.schema)) ||
        snapshot.runner.schema !== RUNNERD_STATE_SCHEMA ||
        snapshot.provider.schema !== (execution.provider.kind === "codex" ? "paperclip.runner.codex-provider-state.v1" : ACPX_PROVIDER_STATE_SCHEMA) ||
        !["turn_active", "prepared", "suspended", "session_open"].includes(String(snapshot.provider.lifecycle)) ||
        !failedStartupRetired(snapshot.provider.startupAttempt)) return null;
    const pending = JSON.stringify([snapshot.runner.outbox, snapshot.provider.pendingEvents, snapshot.provider.queuedEvents]);
    if (/session\.(started|resumed|reconciled)/.test(pending)) return null;
    const events = snapshot.control.committedEvents.map(entry => record(record(record(entry).envelope).payload));
    const providerEvents = events.filter(event => ["session.started", "session.resumed", "session.reconciled"].includes(String(event.eventType)));
    if (!providerEvents.length) return null;
    const receipts = await db.select().from(heartbeatRunEvents).where(and(
      eq(heartbeatRunEvents.companyId, run.companyId), eq(heartbeatRunEvents.runId, owner.id),
      eq(heartbeatRunEvents.sourceInstanceId, owner.runnerInstanceId!),
      inArray(heartbeatRunEvents.eventType, ["session.started", "session.resumed", "session.reconciled", "harness.diagnostic"])));
    const providerReceipts = receipts.filter(row => row.eventType !== "harness.diagnostic")
      .sort((a, b) => Number(a.sourceSeq) - Number(b.sourceSeq));
    if (providerReceipts.length !== providerEvents.length) return null;
    const providerPids = new Set<number>();
    for (const [index, event] of providerEvents.entries()) {
      const provider = record(event.payload);
      if (!validatePrpEvent(event).ok || event.sourceKind !== "runner" || event.sourceInstanceId !== owner.runnerInstanceId ||
          event.runId !== owner.id || event.normalizedSessionId !== run.nativeSessionId ||
          typeof provider.providerSessionId !== "string" || !provider.providerSessionId ||
          !cleanupProcessAbsent(provider.processId) || provider.processId === stopped.processPid) return null;
      if (event.eventType === "session.reconciled" &&
          (!providerPids.has(Number(provider.previousProcessId)) || !cleanupProcessAbsent(provider.previousProcessId))) return null;
      const receipt = providerReceipts[index];
      const durable = record(record(receipt?.payload).prpEvent);
      const durableProvider = record(durable.payload);
      if (!receipt || !validatePrpEvent(durable).ok || durable.sourceInstanceId !== event.sourceInstanceId ||
          durable.runId !== owner.id || durable.normalizedSessionId !== run.nativeSessionId ||
          // Normalized session-open receipts omit turn/item IDs. Those belong
          // to the durable runner identity checked above, not the open event.
          durable.sourceSeq !== receipt.sourceSeq || durable.eventType !== event.eventType ||
          receipt.eventType !== durable.eventType || receipt.sourceInstanceId !== durable.sourceInstanceId ||
          receipt.sourceEventId !== `${owner.runnerInstanceId}:${owner.id}:${durable.sourceSeq}` ||
          durable.sourceEventId !== receipt.sourceEventId ||
          receipt.sourcePayloadSha256 !== nativeSha256(durable) ||
          (durableProvider.processId !== undefined && durableProvider.processId !== provider.processId) ||
          (durableProvider.driverSessionId ?? durableProvider.providerSessionId) !== provider.providerSessionId) return null;
      providerPids.add(provider.processId);
    }
    // ACPX's sidecar is not its agent process. Include separately recorded
    // owners from both the durable journal and the independent DB/checkpoint.
    // Extra evidence can only add a stop requirement, never waive one.
    const owners: Record<string, unknown>[] = [record(record(run.runnerProfileJson?.sessionCheckpoint).process),
      record(record(owner.runnerProfileJson?.sessionCheckpoint).process),
      snapshot.provider, record(snapshot.provider.identity), record(snapshot.provider.descriptor)];
    for (const event of [...events, ...receipts.map(row => record(record(row.payload).prpEvent))]) {
      const payload = record(event.payload);
      if (["session.started", "session.resumed", "session.reconciled"].includes(String(event.eventType))) {
        owners.push(payload, record(payload.providerDescriptor), record(payload.providerIdentity), record(payload.runtimeIdentity));
      } else if (event.eventType === "harness.diagnostic" && payload.providerMethod === "acpx/process") {
        owners.push({ agentPid: payload.pid });
      }
    }
    for (const owner of owners) for (const key of [
      "processId", "process_id", "processGroupId", "providerPid", "codexPid", "sidecarPid", "agentPid", "agentProcessId",
    ]) {
      const pid = owner[key];
      if (pid === null || pid === undefined) continue;
      if (!cleanupProcessAbsent(pid)) return null;
      providerPids.add(pid);
    }
    const startup = record(snapshot.provider.startupAttempt);
    for (const pid of [startup.processId, startup.processGroupId]) if (pid != null) providerPids.add(pid as number);
    const unchanged = () => idle() && !activeNativeSessions.has(owner.id) && cleanupProcessAbsent(stopped.processPid) &&
      [...providerPids].every(cleanupProcessAbsent) && cleanupStateSnapshot(root, providerFile).fingerprint === snapshot.fingerprint;
    return {
      evidence: { schema: "paperclip.stopped_native_conversation.v1", runId: run.id,
        ownerRunId: owner.id,
        executionWorkspaceId: execution.binding.executionWorkspaceId, workspaceCwd: execution.workspace.cwd,
        nativeSessionId: run.nativeSessionId, runnerInstanceId: run.runnerInstanceId,
        processPid: stopped.processPid, providerPids: [...providerPids], stateFingerprint: snapshot.fingerprint },
      retire: () => {
        try { return unchanged() && [owner.id, run.id].every(runId => completeTerminatedLocalNativeSessionCleanup({
          companyId: run.companyId, runId, runnerInstanceId: run.runnerInstanceId!,
        })); } catch { return false; }
      },
    };
  } catch { return null; }
}

/** Prove that a crashed local Codex turn ended without external effects. No provider
 * is launched and no retained state is rewritten. The successor must use a fresh
 * normalized session; the old directory remains available for investigation. */
export async function verifyStoppedNativeSessionForReplacement(
  db: Db,
  run: typeof heartbeatRuns.$inferSelect,
): Promise<{ evidence: Record<string, unknown>; retire: () => boolean } | null> {
  try {
    if (run.runtimeMode !== "native" || run.status !== "failed" || !run.finishedAt ||
        !run.nativeIssueId || !run.nativeSessionId || !run.runnerInstanceId) return null;
    const execution = parseNativeExecutionInput(record(run.runnerProfileJson).nativeExecutionInput);
    if (execution.provider.kind !== "codex" || execution.session.driverKind !== "codex_app_server" ||
        execution.binding.runId !== run.id || execution.binding.companyId !== run.companyId ||
        execution.binding.agentId !== run.agentId || execution.binding.issueId !== run.nativeIssueId ||
        nativeSessionKey(execution) !== run.nativeSessionId ||
        record(run.runnerProfileJson).nativeToolContractFingerprint !== nativeToolContractFingerprintForTarget("local")) return null;
    const scope = nativeSessionScopeKey(execution);
    const idle = () => !activeNativeSessions.has(run.id) && !executingRunnerdSessionScopes.has(scope) &&
      !initializingSessionToolAuthorities.has(scope) && !warmNativeSessions.has(scope);
    if (!idle()) return null;
    const leases = await db.select().from(environmentLeases).where(and(
      eq(environmentLeases.companyId, run.companyId), eq(environmentLeases.heartbeatRunId, run.id)));
    if (leases.some(lease => lease.provider !== "local" || !lease.releasedAt)) return null;
    const stopped = await readNativeLocalProcessStop(db, run.companyId, run.id);
    if (!stopped) return null;
    const root = scopedRunnerdStateRoot(execution);
    const snapshot = cleanupStateSnapshot(root);
    const identity = record(snapshot.control.identity);
    if (!durableIdentityMatchesExecution(identity, execution) || identity.runnerInstanceId !== run.runnerInstanceId ||
        !["runnerInstanceId", "environmentLeaseId", "runId", "normalizedSessionId", "turnId", "itemId"].every(key =>
          typeof identity[key] === "string" && identity[key] && snapshot.runner[key] === identity[key]) ||
        snapshot.runner.lifecycle !== "ready" || snapshot.provider.lifecycle !== "turn_active" ||
        record(snapshot.provider.config).provider !== "codex" || record(snapshot.provider.config).cwd !== execution.workspace.cwd ||
        !Array.isArray(snapshot.control.committedEvents) || !Array.isArray(snapshot.control.commands)) return null;
    const events = snapshot.control.committedEvents.map(entry => record(record(record(entry).envelope).payload));
    const providerEvent = events.filter(event => ["session.started", "session.resumed"].includes(String(event.eventType))).at(-1);
    const provider = record(providerEvent?.payload);
    const bound = (event: Record<string, unknown>) => validatePrpEvent(event).ok && event.sourceKind === "runner" &&
      event.sourceInstanceId === run.runnerInstanceId && event.runId === run.id &&
      event.normalizedSessionId === run.nativeSessionId && event.turnId === identity.turnId && event.itemId === identity.itemId;
    if (!providerEvent || !bound(providerEvent) || !cleanupProcessAbsent(provider.processId) ||
        provider.processId === stopped.processPid || typeof provider.providerSessionId !== "string" ||
        snapshot.provider.threadId !== provider.providerSessionId ||
        typeof snapshot.provider.activeProviderTurnId !== "string") return null;
    const receipts = await db.select().from(heartbeatRunEvents).where(and(
      eq(heartbeatRunEvents.companyId, run.companyId), eq(heartbeatRunEvents.runId, run.id),
      eq(heartbeatRunEvents.sourceInstanceId, run.runnerInstanceId),
      inArray(heartbeatRunEvents.eventType, ["session.started", "session.resumed"]))).limit(2);
    const receipt = receipts.length === 1 ? receipts[0] : undefined;
    const durableEvent = record(record(receipt?.payload).prpEvent);
    // The persisted adapter enriches identity payloads with driverSessionId. Bind
    // the normalized and provider identities explicitly instead of comparing raw JSON.
    const durableProvider = record(durableEvent.payload);
    if (!receipt || !validatePrpEvent(durableEvent).ok || durableEvent.runId !== run.id ||
        durableEvent.sourceInstanceId !== run.runnerInstanceId || durableEvent.normalizedSessionId !== run.nativeSessionId ||
        receipt.sourceEventId !== `${run.runnerInstanceId}:${run.id}:${durableEvent.sourceSeq}` ||
        receipt.sourcePayloadSha256 !== nativeSha256(durableEvent) ||
        (durableProvider.processId !== undefined && durableProvider.processId !== provider.processId) ||
        (durableProvider.driverSessionId ?? durableProvider.providerSessionId) !== provider.providerSessionId) return null;
    const turnId = snapshot.provider.activeProviderTurnId;
    if (!snapshot.control.commands.map(record).some(command => command.type === "turn.start" && command.status === "completed" &&
        record(record(command.result).result).providerTurnId === turnId) ||
        !events.some(event => bound(event) && event.eventType === "turn.accepted" &&
          record(event.payload).providerTurnId === turnId && record(event.payload).providerSessionId === provider.providerSessionId)) return null;
    // Completion bookkeeping may precede the final answer. Its exact accepted
    // receipt is safe to preserve; arbitrary provider tools still prevent replay.
    const completedTaskControlCalls: Array<{ callId: string; input: unknown }> = [];
    for (const event of events.filter(event => event.eventType === "semantic_tool.input")) {
      const semantic = record(record(event.payload).semantic_tool);
      const correlation = record(semantic.correlation);
      if (!bound(event) || semantic.operationId !== "paperclip_finish" || semantic.phase !== "input" ||
          typeof semantic.callId !== "string" || !validatePrpStructuredRunResult(semantic.input).ok ||
          correlation.runId !== run.id || correlation.normalizedSessionId !== run.nativeSessionId ||
          correlation.turnId !== identity.turnId || correlation.itemId !== identity.itemId ||
          record(semantic.content).digest !== `sha256:${nativeSha256(semantic.input)}` ||
          !events.some(resultEvent => {
            const result = record(record(resultEvent.payload).semantic_tool);
            return bound(resultEvent) && resultEvent.eventType === "semantic_tool.result" &&
              result.operationId === semantic.operationId && result.callId === semantic.callId &&
              result.outcome === "succeeded" && result.operationReceiptId === `operation_${semantic.callId}` &&
              canonicalJson(result.correlation) === canonicalJson(semantic.correlation);
          }) || !snapshot.control.commands.map(record).some(command => {
            const payload = record(command.payload);
            return command.type === "semantic_tool.result" && command.status === "completed" &&
              payload.callId === semantic.callId && payload.operationId === semantic.operationId &&
              payload.sourceEventId === event.sourceEventId && payload.isError === false &&
              record(payload.result).success === true && canonicalJson(payload.input) === canonicalJson(semantic.input) &&
              canonicalJson(payload.correlation) === canonicalJson(semantic.correlation);
          })) return null;
      completedTaskControlCalls.push({ callId: semantic.callId, input: semantic.input });
    }
    if (completedTaskControlCalls.length > 1) return null;
    const pendingInventory = JSON.stringify([snapshot.runner.outbox, snapshot.provider.pendingEvents, snapshot.provider.queuedEvents]);
    if (/semantic_tool\.input|mcp_app\.tool_input|runtime\.input\.requested|runtime_request\.created/.test(pendingInventory) ||
        events.some(event => ["mcp_app.tool_input", "runtime.input.requested", "runtime_request.created"].includes(String(event.eventType)))) return null;
    if (snapshot.control.commands.map(record).some(command => command.status === "pending" &&
        !["turn.stop", "runner.drain", "runner.suspend"].includes(String(command.type)))) return null;
    const home = cleanupProviderHomeSnapshot(resolve(root, "codex-home"), false);
    const rollouts = home.entries.filter(entry => !entry.directory && entry.path.startsWith("sessions/") &&
      basename(entry.path).endsWith(`-${provider.providerSessionId}.jsonl`));
    if (rollouts.length !== 1 || rollouts[0]!.size > 32 * 1024 * 1024) return null;
    const rolloutPath = resolve(root, "codex-home", rollouts[0]!.path);
    const bytes = readBoundedNativeFile(rolloutPath, 32 * 1024 * 1024, "native_crash_inventory_unproven");
    // A partial final write is not a closed transcript.
    if (!bytes.toString("utf8").endsWith("\n")) return null;
    const rows = bytes.toString("utf8").trimEnd().split("\n").map(line => JSON.parse(line));
    if (!stoppedCodexTurnIsTextOnly({ rows, threadId: provider.providerSessionId, turnId, cwd: execution.workspace.cwd ?? "", completedTaskControlCalls })) return null;
    const rolloutSha256 = nativeSha256(bytes.toString("utf8"));
    const evidence = { schema: "paperclip.stopped_text_turn.v1", runId: run.id, nativeSessionId: run.nativeSessionId,
      runnerInstanceId: run.runnerInstanceId, processPid: stopped.processPid, providerPid: provider.processId,
      providerSessionId: provider.providerSessionId, providerTurnId: turnId,
      stateFingerprint: snapshot.fingerprint, rolloutSha256,
      completedTaskControlCallIds: completedTaskControlCalls.map(call => call.callId) };
    return {
      evidence,
      retire: () => idle() && cleanupProcessAbsent(stopped.processPid) && cleanupProcessAbsent(provider.processId) &&
        cleanupStateSnapshot(root).fingerprint === snapshot.fingerprint &&
        nativeSha256(readBoundedNativeFile(rolloutPath, 32 * 1024 * 1024, "native_crash_inventory_unproven").toString("utf8")) === rolloutSha256 &&
        completeTerminatedLocalNativeSessionCleanup({ companyId: run.companyId, runId: run.id, runnerInstanceId: run.runnerInstanceId! }),
    };
  } catch { return null; }
}

export async function verifyStoppedNativeSessionForAutomaticReplacement(
  db: Db,
  run: typeof heartbeatRuns.$inferSelect,
): Promise<{ evidence: Record<string, unknown>; retire: () => boolean } | null> {
  const replacement = await verifyStoppedNativeSessionForReplacement(db, run);
  if (replacement || run.errorCode !== "native_session_cleanup_quarantined") return replacement;
  return verifyStoppedNativeSessionForContinuation(db, run);
}

const SESSION_OPEN_EVENT_TYPES = ["session.started", "session.resumed", "session.reconciled"] as const;

/** This local run's exact runner process and group are durably recorded as
 * stopped (no later launch), and every provider process it recorded is gone.
 * Remote process IDs belong to another host, so remote runs never qualify. */
export async function provenStoppedOwnNativeSession(
  db: Db,
  run: Pick<typeof heartbeatRuns.$inferSelect, "id" | "companyId" | "runtimeMode" | "runnerInstanceId" | "runnerProfileJson"
    | "processPid" | "processGroupId" | "processStartedAt">,
): Promise<{ processPid: number; processGroupId: number; providerPids: number[] } | null> {
  if (run.runtimeMode !== "native" || !run.runnerInstanceId || process.platform === "win32") return null;
  if (activeNativeSessions.has(run.id)) return null;
  const leases = await db.select({ provider: environmentLeases.provider }).from(environmentLeases).where(and(
    eq(environmentLeases.companyId, run.companyId), eq(environmentLeases.heartbeatRunId, run.id)));
  if (leases.some(lease => lease.provider !== "local")) return null;
  // A finished run whose process fields were never cleared proves its stop
  // from the recorded launch identity instead (the same prover as above).
  const stopped = await readNativeLocalProcessStop(db, run.companyId, run.id)
    ?? (run.processPid && run.processPid > 1 && run.processGroupId === run.processPid
      && await recordedLocalExecutionStopped(db, run) ? { processPid: run.processPid, processGroupId: run.processPid } : null);
  if (!stopped) return null;
  const events = await db.select({ eventType: heartbeatRunEvents.eventType, payload: heartbeatRunEvents.payload })
    .from(heartbeatRunEvents).where(and(eq(heartbeatRunEvents.companyId, run.companyId), eq(heartbeatRunEvents.runId, run.id),
      inArray(heartbeatRunEvents.eventType, [...SESSION_OPEN_EVENT_TYPES, "harness.diagnostic"])));
  // Every recorded provider process identity, from the durable projection,
  // the saved checkpoint and the run's own raw runner journal. Codex session
  // opens carry the PID only in the raw journal; ACPX reports its sidecar in
  // a diagnostic. Extra identities can only add a stop requirement.
  const providerPids: unknown[] = [];
  const pidKeys = ["processId", "process_id", "pid", "processGroupId", "providerPid", "codexPid", "sidecarPid", "agentPid",
    "agentProcessId", "previousProcessId"];
  const collect = (...owners: unknown[]) => {
    for (const owner of owners) for (const key of pidKeys) {
      const value = record(owner)[key];
      if (value != null) providerPids.push(value);
    }
  };
  const collectSessionOpen = (payload: Record<string, unknown>) =>
    collect(payload, payload.runtimeIdentity, payload.providerDescriptor, payload.providerIdentity, payload.started);
  let sessionOpens = 0;
  for (const event of events) {
    const payload = record(record(record(event.payload).prpEvent).payload);
    if (event.eventType === "harness.diagnostic") {
      if (payload.providerMethod === "acpx/process") providerPids.push(payload.pid);
      if (payload.code === "acpx_process") {
        const details = record(payload.details);
        // A sidecar in its own group may leave its agent behind, which no record names.
        if (details.processGroupId != null) return null;
        providerPids.push(details.pid);
      }
      continue;
    }
    sessionOpens += 1;
    collectSessionOpen(payload);
  }
  const checkpoint = record(record(run.runnerProfileJson).sessionCheckpoint);
  collect(checkpoint.process);
  // Without a parseable execution input there is no raw journal to locate;
  // the projection and checkpoint above remain the evidence.
  let execution: NativeExecutionInput | null = null;
  try {
    execution = parseNativeExecutionInput(record(run.runnerProfileJson).nativeExecutionInput);
  } catch {
    execution = null;
  }
  // An existing journal that cannot be read may name a live provider, so it fails closed.
  try {
    const root = execution ? scopedRunnerdStateRoot(execution) : null;
    if (execution && root && existsSync(root)) {
      const snapshot = cleanupStateSnapshot(root, runnerProviderStateFilename(execution));
      if (record(snapshot.control.identity).runId === run.id) {
        collect(snapshot.provider, record(snapshot.provider).identity, record(snapshot.provider).startupAttempt);
        for (const entry of Array.isArray(snapshot.control.committedEvents) ? snapshot.control.committedEvents : []) {
          const event = record(record(record(entry).envelope).payload);
          if (!(SESSION_OPEN_EVENT_TYPES as readonly string[]).includes(String(event.eventType))) continue;
          sessionOpens += 1;
          collectSessionOpen(record(event.payload));
        }
      }
    }
  } catch {
    return null;
  }
  // A provider that opened a session but left no process identity cannot be proven gone.
  if (sessionOpens > 0 && providerPids.length === 0) return null;
  if (!providerPids.every(cleanupProcessAbsent)) return null;
  return { processPid: stopped.processPid, processGroupId: stopped.processGroupId, providerPids: providerPids as number[] };
}

type CleanupGateOwner = Pick<typeof heartbeatRuns.$inferSelect, "id" | "companyId" | "agentId" | "runtimeMode"
  | "nativeIssueId" | "runnerInstanceId" | "runnerProfileJson" | "processPid" | "processGroupId" | "processStartedAt">;
// Runs the gate refused before launch also count toward this bound, so it is
// wide enough for a long refused-Retry history behind the owner.
const CLEANUP_GATE_OWNER_SCAN_LIMIT = 50;

/**
 * A local session close can fail without proof that its runner suspended (for
 * example while the server was paused), which leaves an operator-required
 * cleanup gate in this process. It refuses every later session of the task:
 * the run's own same-run recovery, and a follow-up run for a new message.
 * The gate guards process ownership only. When the host proves that the
 * owner's exact runner process and group stopped, and every provider process
 * the owner recorded is gone, nothing can still own that session, so the gate
 * is retired before the next session is admitted.
 *
 * This never authorizes provider work: the caller's own recovery or admission
 * decision, made from durable records, still decides how the task continues.
 * Returns true when no operator-required gate blocks the task afterwards.
 */
export async function retireStoppedSessionCleanupGates(
  db: Db,
  input: { companyId: string; issueId: string; run?: CleanupGateOwner;
    /** Read-only: true when some finished owner of the task is proven stopped. Retires nothing. */
    preview?: boolean },
): Promise<boolean> {
  const blocked = () => nativeSessionCleanupBlock({ companyId: input.companyId, issueId: input.issueId }) === "operator_required";
  if (!blocked()) return true;
  const finished = await db.select().from(heartbeatRuns).where(and(
    eq(heartbeatRuns.companyId, input.companyId), eq(heartbeatRuns.nativeIssueId, input.issueId),
    eq(heartbeatRuns.runtimeMode, "native"), isNotNull(heartbeatRuns.finishedAt), isNotNull(heartbeatRuns.runnerInstanceId),
    inArray(heartbeatRuns.status, ["succeeded", "failed", "cancelled", "timed_out", "interrupted"]),
  )).orderBy(desc(heartbeatRuns.createdAt)).limit(CLEANUP_GATE_OWNER_SCAN_LIMIT);
  const owners: CleanupGateOwner[] = [...(input.run ? [input.run] : []), ...finished.filter(row => row.id !== input.run?.id)];
  for (const owner of owners) {
    if (!blocked()) break;
    if (!owner.runnerInstanceId || owner.companyId !== input.companyId) continue;
    const stopped = await provenStoppedOwnNativeSession(db, owner);
    if (!stopped) continue;
    if (input.preview) return true;
    let retired = false;
    try {
      retired = completeTerminatedLocalNativeSessionCleanup({
        companyId: owner.companyId, runId: owner.id, runnerInstanceId: owner.runnerInstanceId,
      });
    } catch {
      continue;
    }
    // True also when this owner held no entry; record only a real release.
    if (!retired || blocked()) continue;
    await appendHeartbeatRunEvent(db, {
      companyId: owner.companyId, runId: owner.id, agentId: owner.agentId,
      eventType: "native.session_cleanup_gate_retired", stream: "system", level: "info",
      message: "The run's runner and provider processes are verified stopped, so its session cleanup gate was retired.",
      payload: { processPid: stopped.processPid, processGroupId: stopped.processGroupId, providerPids: stopped.providerPids },
    }).catch(() => undefined);
  }
  return !blocked();
}

/** Exact local cleanup only: the accepted result and original quarantine are
 * never rewritten. A failed/interrupted maintenance attempt is retained for
 * inspection, not retried from an older snapshot with unknown process owners. */
export async function reconcileRetainedNativeSessionCleanup(
  db: Db,
  input: { companyId: string; runId: string },
): Promise<NativeCleanupOutcome> {


  const outcome = await inspectRetainedNativeSessionCleanup(db, input)
    .finally(() => drainRetainedRunnerdMaintenanceOperations());
  if (outcome.status === "deferred" && outcome.waitFor === "maintenance_settlement") {
    releaseRetainedNativeSessionCleanup(db, input);
  }
  return outcome;
}

async function inspectRetainedNativeSessionCleanup(
  db: Db,
  input: { companyId: string; runId: string },
): Promise<NativeCleanupOutcome> {
  const denied = () => new Error("native_cleanup_maintenance_unproven");
  const leaseOwner = `native-cleanup:${randomUUID()}`;
  let reservedScope: string | null = null;
  const releaseScope = () => {
    if (
      reservedScope &&
      executingRunnerdSessionScopes.get(reservedScope) === leaseOwner
    ) {
      executingRunnerdSessionScopes.delete(reservedScope);
    }
  };
  type CleanupClaim = {
    execution: NativeExecutionInput;
    run: typeof heartbeatRuns.$inferSelect;
    quarantine: string;
    root: string;
    emptyRoot: ReturnType<typeof cleanupCanonicalVacancy>;
    source: ReturnType<typeof cleanupStateSnapshot>;
    providerHome: ReturnType<typeof cleanupProviderHomeSnapshot>;
    sourceArchive: {
      intent: Record<string, unknown>;
      fromCanonical: boolean;
      completed: boolean;
    } | null;
    copySource: {
      directory: string;
      snapshot: ReturnType<typeof cleanupStateSnapshot>;
      requestId: string;
    } | null;
    providerPid: number;
    providerSessionId: string;
    identity: {
      runnerInstanceId: string;
      environmentLeaseId: string;
      runId: string;
      normalizedSessionId: string;
      turnId: string;
      itemId: string;
    };
    history: Array<Record<string, unknown>>;
  };
  type DeferredCleanup = Extract<NativeCleanupOutcome, { status: "deferred" }>;
  const defer = (waitFor: Exclude<DeferredCleanup["waitFor"], "lease_expiry">): DeferredCleanup => ({
    runId: input.runId, status: "deferred", waitFor,
  });
  let claim: CleanupClaim | DeferredCleanup | null = null;
  try {
    claim = await db.transaction(async (tx) => {
      const row = await tx
        .select()
        .from(heartbeatRuns)
        .where(
          and(
            eq(heartbeatRuns.id, input.runId),
            eq(heartbeatRuns.companyId, input.companyId),
          ),
        )
        .for("update", { noWait: true })
        .limit(1)
        .then((rows) => rows[0]);
      const run = row
        ? await withReleasedNativeRunProcess(tx as unknown as Db, row)
        : row;
      if (
        !run ||
        run.runtimeMode !== "native" ||
        !run.nativeIssueId ||
        !run.nativeSessionId ||
        !run.runnerInstanceId ||
        !["succeeded", "failed"].includes(run.status) ||
        !run.finishedAt ||
        process.platform === "win32" ||
        !Number.isSafeInteger(run.processPid) || Number(run.processPid) <= 0 ||
        run.processGroupId !== run.processPid
      )
        return null;
      if (!cleanupProcessAbsent(run.processPid)) return defer("process_exit");
      const execution = parseNativeExecutionInput(
        record(run.runnerProfileJson).nativeExecutionInput,
      );
      const failure = record(record(run.resultJson).recoveredExecutionFailure);
      const errorCode = run.errorCode ?? failure.errorCode;
      const error = run.error ?? failure.error;
      if (
        !["adapter_failed", "provider_transport_failed"].includes(String(errorCode)) ||
        error !==
          "provider_transport_failed: runner did not durably suspend before checkpoint" ||
        execution.binding.companyId !== run.companyId ||
        execution.binding.agentId !== run.agentId ||
        execution.binding.issueId !== run.nativeIssueId ||
        execution.binding.runId !== run.id ||
        nativeSessionKey(execution) !== run.nativeSessionId ||
        execution.provider.kind !== "codex" ||
        execution.session.driverKind !== "codex_app_server" ||
        record(run.runnerProfileJson).nativeToolContractFingerprint !==
          nativeToolContractFingerprintForTarget("local")
      )
        return null;
      const scope = nativeSessionScopeKey(execution);
      if (
        activeNativeSessions.has(run.id) ||
        executingRunnerdSessionScopes.has(scope) ||
        initializingSessionToolAuthorities.has(scope) ||
        warmNativeSessions.has(scope)
      )
        return defer("session_release");
      executingRunnerdSessionScopes.set(scope, leaseOwner);
      reservedScope = scope;
      const coordinator = await tx
        .select()
        .from(nativeRunFinalizations)
        .where(
          and(
            eq(nativeRunFinalizations.runId, run.id),
            eq(nativeRunFinalizations.companyId, run.companyId),
            eq(nativeRunFinalizations.issueId, run.nativeIssueId),
          ),
        )
        .for("update", { noWait: true })
        .limit(1)
        .then((rows) => rows[0]);
      if (
        !coordinator ||
        coordinator.phase !== "committed" ||
        !coordinator.resultId ||
        !coordinator.assessmentId ||
        !coordinator.decisionId ||
        coordinator.nextAttemptAt ||
        coordinator.recoveryHistory.some(
          (event) => event.kind === "native_cleanup_runner_epoch",
        )
      )
        return null;
      if (coordinator.leaseOwner && coordinator.leaseExpiresAt && coordinator.leaseExpiresAt > new Date()) {
        return { runId: input.runId, status: "deferred" as const, waitFor: "lease_expiry" as const, retryAt: coordinator.leaseExpiresAt };
      }
      const result = await tx
        .select()
        .from(nativeRunResults)
        .where(
          and(
            eq(nativeRunResults.id, coordinator.resultId),
            eq(nativeRunResults.runId, run.id),
            eq(nativeRunResults.companyId, run.companyId),
            eq(nativeRunResults.issueId, run.nativeIssueId),
          ),
        )
        .for("share", { noWait: true })
        .limit(1)
        .then((rows) => rows[0]);
      if (!result || result.schemaStatus !== "accepted") return null;
      const environment = await tx
        .select({ id: environmentLeases.id })
        .from(environmentLeases)
        .where(
          and(
            eq(environmentLeases.companyId, run.companyId),
            eq(environmentLeases.heartbeatRunId, run.id),
            inArray(environmentLeases.status, ["active", "pending_cleanup"]),
          ),
        )
        .limit(1);
      if (environment.length) return defer("environment_release");
      const root = scopedRunnerdStateRoot(execution);
      const maintenanceHistory = coordinator.recoveryHistory.filter(
        (event) => event.kind === "native_cleanup_maintenance",
      );
      const archiveHistory = coordinator.recoveryHistory.filter(
        (event) => event.kind === "native_cleanup_source_archive",
      );
      const parent = resolve(runnerdStateBase(), "quarantine");
      if (existsSync(parent) && !isSafeNativeStateDirectory(parent))
        return null;
      const entries = existsSync(parent) ? readdirSync(parent) : [];
      if (entries.length > 4096) return null;
      const candidates = entries.filter((name) =>
        name.startsWith(`${basename(root)}.identity_indeterminate.`),
      );
      let emptyRoot: ReturnType<typeof cleanupCanonicalVacancy> = null;
      let sourceDirectory: string;
      let quarantine: string;
      let sourceArchive: CleanupClaim["sourceArchive"] = null;
      const rootExists = !!lstatSync(root, { throwIfNoEntry: false });
      if (rootExists && !isSafeNativeStateDirectory(root)) return null;
      if (archiveHistory.length) {
        const prepared = archiveHistory[0]!;
        const archived = archiveHistory[1];
        if (
          maintenanceHistory.length ||
          archiveHistory.length > 2 ||
          prepared.version !== 1 ||
          prepared.phase !== "prepared" ||
          prepared.companyId !== run.companyId ||
          prepared.agentId !== run.agentId ||
          prepared.runId !== run.id ||
          prepared.nativeSessionId !== run.nativeSessionId ||
          prepared.runnerInstanceId !== run.runnerInstanceId ||
          prepared.stateKey !== basename(root) ||
          typeof prepared.requestId !== "string" ||
          !prepared.requestId.startsWith("native-cleanup:") ||
          typeof prepared.archiveName !== "string" ||
          prepared.archiveName.length > 192 ||
          basename(prepared.archiveName) !== prepared.archiveName ||
          !prepared.archiveName.startsWith(
            `${basename(root)}.identity_indeterminate.cleanup.`,
          ) ||
          typeof prepared.sourceFingerprint !== "string" ||
          !/^[0-9a-f]{64}$/.test(prepared.sourceFingerprint) ||
          typeof prepared.providerHomeFingerprint !== "string" ||
          !/^[0-9a-f]{64}$/.test(prepared.providerHomeFingerprint) ||
          (archived &&
            (archived.phase !== "archived" ||
              Object.entries(prepared).some(
                ([key, value]) =>
                  key !== "phase" &&
                  canonicalJson(archived[key]) !== canonicalJson(value),
              )))
        )
          return null;
        quarantine = resolve(parent, prepared.archiveName);
        if (rootExists) {
          if (archived || candidates.length || existsSync(quarantine))
            return null;
          sourceDirectory = root;
        } else {
          if (candidates.length !== 1 || candidates[0] !== prepared.archiveName)
            return null;
          sourceDirectory = quarantine;
        }
        sourceArchive = {
          intent: prepared,
          fromCanonical: rootExists,
          completed: !!archived,
        };
      } else if (rootExists && readdirSync(root).length) {
        if (maintenanceHistory.length || candidates.length) return null;
        sourceDirectory = root;
        quarantine = resolve(
          parent,
          `${basename(root)}.identity_indeterminate.cleanup.${randomUUID()}`,
        );
        sourceArchive = {
          intent: {},
          fromCanonical: true,
          completed: false,
        };
      } else {
        // A refused successor may create only the directory before admission
        // fails. Inventory that exact empty inode, never replace another owner.
        emptyRoot = cleanupCanonicalVacancy(root);
        if (candidates.length !== 1) return null;
        quarantine = resolve(parent, candidates[0]!);
        sourceDirectory = quarantine;
      }
      const archiveRootIdentity = sourceArchive
        ? cleanupArchiveRootIdentity(sourceDirectory)
        : null;
      if (sourceArchive) {
        const scopeEntries = readdirSync(runnerdStateBase());
        if (
          scopeEntries.length > 4096 ||
          scopeEntries.some((name) =>
            name.startsWith(`${basename(root)}.cleanup-`),
          )
        )
          return null;
      }
      const source = cleanupStateSnapshot(sourceDirectory);
      const identity = record(source.control.identity);
      if (
        !durableIdentityMatchesExecution(identity, execution) ||
        identity.runnerInstanceId !== run.runnerInstanceId ||
        ![
          "runnerInstanceId",
          "environmentLeaseId",
          "runId",
          "normalizedSessionId",
          "turnId",
          "itemId",
        ].every(
          (key) =>
            typeof identity[key] === "string" &&
            identity[key] &&
            source.runner[key] === identity[key],
        ) ||
        source.runner.lifecycle !== "ready" ||
        source.provider.lifecycle !== "turn_active" ||
        record(source.provider.config).provider !== "codex" ||
        record(source.provider.config).command !== "codex" ||
        record(source.provider.config).cwd !== execution.workspace.cwd ||
        !Array.isArray(source.control.committedEvents)
      )
        return null;
      const providerEvents = source.control.committedEvents
        .map((entry) => record(record(record(entry).envelope).payload))
        .filter((event) =>
          ["session.started", "session.resumed"].includes(
            String(event.eventType),
          ),
        );
      const providerEvent = providerEvents.at(-1);
      const provider = record(providerEvent?.payload);
      if (
        !providerEvent ||
        !validatePrpEvent(providerEvent).ok ||
        providerEvent.sourceKind !== "runner" ||
        providerEvent.turnId !== identity.turnId ||
        providerEvent.itemId !== identity.itemId ||
        !Number.isSafeInteger(provider.processId) || Number(provider.processId) <= 0 ||
        typeof provider.providerSessionId !== "string" ||
        source.provider.threadId !== provider.providerSessionId ||
        providerEvent.runId !== run.id ||
        providerEvent.sourceInstanceId !== run.runnerInstanceId ||
        providerEvent.normalizedSessionId !== run.nativeSessionId ||
        typeof providerEvent.sourceEventId !== "string"
      )
        return null;
      if (!cleanupProcessAbsent(provider.processId)) return defer("process_exit");
      const persisted = await tx
        .select()
        .from(heartbeatRunEvents)
        .where(
          and(
            eq(heartbeatRunEvents.runId, run.id),
            eq(heartbeatRunEvents.companyId, run.companyId),
            or(
              and(
                eq(heartbeatRunEvents.sourceInstanceId, run.runnerInstanceId),
                inArray(heartbeatRunEvents.eventType, [
                  "session.started",
                  "session.resumed",
                ]),
              ),
              sql`${heartbeatRunEvents.payload}->'prpEvent'->>'sourceKind' = 'control_plane'`,
            ),
          ),
        )
        .limit(20);
      if (
        persisted.length >= 20 ||
        !retainedNativeCleanupJournalMatches({
          run,
          execution,
          accepted: result,
          control: source.control,
          providerSessionId: provider.providerSessionId,
          providerAccountSessionId:
            typeof provider.providerAccountSessionId === "string"
              ? provider.providerAccountSessionId
              : null,
          persistedEvents: persisted,
        })
      )
        return null;
      let copySource: {
        directory: string;
        snapshot: ReturnType<typeof cleanupStateSnapshot>;
        requestId: string;
      } | null = null;
      const providerHome = cleanupProviderHomeSnapshot(
        resolve(sourceDirectory, "codex-home"),
        true,
      );
      if (sourceArchive) {
        if (archiveHistory.length) {
          if (
            sourceArchive.intent.sourceFingerprint !== source.fingerprint ||
            sourceArchive.intent.providerHomeFingerprint !==
              providerHome.fingerprint ||
            canonicalJson(sourceArchive.intent.rootIdentity) !==
              canonicalJson(archiveRootIdentity)
          )
            return null;
        } else {
          sourceArchive.intent = {
            kind: "native_cleanup_source_archive",
            version: 1,
            phase: "prepared",
            requestId: leaseOwner,
            companyId: run.companyId,
            agentId: run.agentId,
            runId: run.id,
            nativeSessionId: run.nativeSessionId,
            runnerInstanceId: run.runnerInstanceId,
            stateKey: basename(root),
            archiveName: basename(quarantine),
            rootIdentity: archiveRootIdentity,
            sourceFingerprint: source.fingerprint,
            providerHomeFingerprint: providerHome.fingerprint,
          };
        }
      }
      if (maintenanceHistory.length) {
        if (
          maintenanceHistory.length !== 2 ||
          typeof maintenanceHistory[0]?.requestId !== "string"
        )
          return null;
        const priorRequestId = maintenanceHistory[0].requestId;
        const scopeEntries = readdirSync(runnerdStateBase());
        if (scopeEntries.length > 4096) return null;
        const attemptedNames = scopeEntries.filter((name) =>
          name.startsWith(`${basename(root)}.cleanup-`),
        );
        if (attemptedNames.length !== 1) return null;
        const directory = resolve(runnerdStateBase(), attemptedNames[0]!);
        if (lstatSync(resolve(directory, CLEANUP_ACTIVATION_FILE), { throwIfNoEntry: false })) return null;
        if (!retainedRunnerdMaintenanceIsIdle(directory)) return defer("maintenance_settlement");
        const attempted = cleanupStateSnapshot(directory);
        const receipts = await tx
          .select()
          .from(heartbeatRunEvents)
          .where(
            and(
              eq(heartbeatRunEvents.companyId, run.companyId),
              eq(heartbeatRunEvents.runId, run.id),
              eq(heartbeatRunEvents.eventType, "native.cleanup.event"),
              eq(
                heartbeatRunEvents.sourceInstanceId,
                `${run.runnerInstanceId}:cleanup:${priorRequestId}`,
              ),
            ),
          )
          .limit(513);
        if (
          receipts.length > 512 ||
          !verifyRetainedMaintenanceNoLaunch({
            companyId: run.companyId,
            agentId: run.agentId,
            identity: identity as {
              runnerInstanceId: string;
              environmentLeaseId: string;
              runId: string;
              normalizedSessionId: string;
              turnId: string;
              itemId: string;
            },
            original: source,
            attempted,
            requestId: priorRequestId,
            requestHistory: coordinator.recoveryHistory,
            receipts,
            now: new Date(),
          })
        )
          return null;
        copySource = {
          directory,
          snapshot: attempted,
          requestId: priorRequestId,
        };
      }
      const history = [
        ...coordinator.recoveryHistory,
        ...(sourceArchive
          ? archiveHistory.length
            ? []
            : [sourceArchive.intent]
          : [
              {
                kind: "native_cleanup_maintenance",
                version: 1,
                phase: "started",
                requestId: leaseOwner,
                sourceFingerprint:
                  copySource?.snapshot.fingerprint ?? source.fingerprint,
                ...(copySource
                  ? {
                      originalFingerprint: source.fingerprint,
                      copiedFromRequestId: copySource.requestId,
                      copiedFromStagingName: basename(copySource.directory),
                    }
                  : {}),
                startedAt: new Date().toISOString(),
              },
            ]),
      ];
      await notifyNativeTokenLeaseClaimed(tx, { companyId: run.companyId, runId: run.id });
      await tx
        .update(nativeRunFinalizations)
        .set({
          leaseOwner,
          leaseExpiresAt: new Date(Date.now() + 60_000),
          // This process, bound to the token (shared ownership path).
          leaseHolder: nativeLeaseHolder(leaseOwner),
          recoveryHistory: history,
          updatedAt: new Date(),
        })
        .where(eq(nativeRunFinalizations.runId, run.id));
      return {
        execution,
        run,
        quarantine,
        root,
        emptyRoot,
        source,
        providerHome,
        sourceArchive,
        copySource,
        providerPid: provider.processId,
        providerSessionId: provider.providerSessionId,
        identity: identity as {
          runnerInstanceId: string;
          environmentLeaseId: string;
          runId: string;
          normalizedSessionId: string;
          turnId: string;
          itemId: string;
        },
        history,
      };
    });
  } catch (error) {
    releaseScope();



    const code = record(error).code;
    if (error instanceof SyntaxError || code === "native_execution_input_invalid"
      || code === "ENOENT" || code === "ENOTDIR" || code === "ELOOP"
      || (error instanceof Error && ["native_cleanup_maintenance_unproven", "native_state_file_changed"].includes(error.message))) {
      return { status: "not_eligible", runId: input.runId };
    }
    throw error;
  }
  if (!claim) {
    releaseScope();
    return { status: "not_eligible", runId: input.runId };
  }
  if ("status" in claim) {
    releaseScope();
    return claim;
  }
  const owned = claim;
  let stagingDirectory: string | null = null;
  let maintenanceStarted = !owned.sourceArchive;
  const archiveReference = owned.sourceArchive
    ? { sourceArchiveRequestId: owned.sourceArchive.intent.requestId }
    : {};
  const assertLease = async () => {
    const lease = await db
      .select({ runId: nativeRunFinalizations.runId })
      .from(nativeRunFinalizations)
      .where(
        and(
          eq(nativeRunFinalizations.runId, owned.run.id),
          eq(nativeRunFinalizations.companyId, owned.run.companyId),
          eq(nativeRunFinalizations.phase, "committed"),
          eq(nativeRunFinalizations.leaseOwner, leaseOwner),
          gt(nativeRunFinalizations.leaseExpiresAt, sql`now()`),
        ),
      )
      .limit(1);
    if (
      !lease.length ||
      !reservedScope ||
      executingRunnerdSessionScopes.get(reservedScope) !== leaseOwner ||
      !cleanupProcessAbsent(owned.run.processPid) ||
      !cleanupProcessAbsent(owned.providerPid)
    )
      throw denied();
  };
  const authorize = async () => {
    await assertLease();
    if (
      cleanupStateSnapshot(owned.quarantine).fingerprint !==
        owned.source.fingerprint ||
      cleanupProviderHomeSnapshot(
        resolve(owned.quarantine, "codex-home"),
        false,
      ).metadataFingerprint !== owned.providerHome.metadataFingerprint ||
      (owned.copySource &&
        (!retainedRunnerdMaintenanceIsIdle(owned.copySource.directory) ||
          cleanupStateSnapshot(owned.copySource.directory).fingerprint !==
            owned.copySource.snapshot.fingerprint ||
          lstatSync(
            resolve(owned.copySource.directory, CLEANUP_ACTIVATION_FILE),
            { throwIfNoEntry: false },
          ))) ||
      canonicalJson(cleanupCanonicalVacancy(owned.root)) !==
        canonicalJson(owned.emptyRoot)
    )
      throw denied();
  };
  const appendMaintenanceHistory = async (entry: Record<string, unknown>) => {
    const history = await db.transaction(async (tx) => {
      const current = await tx
        .select()
        .from(nativeRunFinalizations)
        .where(
          and(
            eq(nativeRunFinalizations.runId, owned.run.id),
            eq(nativeRunFinalizations.companyId, owned.run.companyId),
            eq(nativeRunFinalizations.phase, "committed"),
            eq(nativeRunFinalizations.leaseOwner, leaseOwner),
            gt(nativeRunFinalizations.leaseExpiresAt, sql`now()`),
          ),
        )
        .for("update")
        .limit(1)
        .then((rows) => rows[0]);
      if (!current || current.leaseOwner !== leaseOwner) throw denied();
      const next = [
        ...current.recoveryHistory,
        {
          ...entry,
          ...(entry.kind === "native_cleanup_source_archive"
            ? {}
            : archiveReference),
        },
      ];
      await tx
        .update(nativeRunFinalizations)
        .set({ recoveryHistory: next, updatedAt: new Date() })
        .where(eq(nativeRunFinalizations.runId, owned.run.id));
      return next;
    });
    owned.history = history;
  };
  try {
    if (owned.sourceArchive) {
      const archive = owned.sourceArchive;
      await assertLease();
      const sourceDirectory = archive.fromCanonical
        ? owned.root
        : owned.quarantine;
      if (
        canonicalJson(cleanupArchiveRootIdentity(sourceDirectory)) !==
          canonicalJson(archive.intent.rootIdentity) ||
        cleanupStateSnapshot(sourceDirectory).fingerprint !==
          owned.source.fingerprint ||
        cleanupProviderHomeSnapshot(
          resolve(sourceDirectory, "codex-home"),
          true,
        ).fingerprint !== owned.providerHome.fingerprint ||
        (archive.fromCanonical
          ? existsSync(owned.quarantine)
          : existsSync(owned.root))
      )
        throw denied();
      if (archive.fromCanonical) {
        const parent = dirname(owned.quarantine);
        mkdirSync(parent, { recursive: true, mode: 0o700 });
        if (!isSafeNativeStateDirectory(parent)) throw denied();
        // Preserve the original inode and every byte. In particular, do not
        // invoke ordinary quarantine scrubbing on this evidence-only archive.
        renameSync(owned.root, owned.quarantine);
        archive.fromCanonical = false;
      }
      const archivedHome = cleanupProviderHomeSnapshot(
        resolve(owned.quarantine, "codex-home"),
        true,
      );
      if (
        cleanupStateSnapshot(owned.quarantine).fingerprint !==
          owned.source.fingerprint ||
        archivedHome.fingerprint !== owned.providerHome.fingerprint ||
        canonicalJson(cleanupArchiveRootIdentity(owned.quarantine)) !==
          canonicalJson(archive.intent.rootIdentity) ||
        existsSync(owned.root)
      )
        throw denied();
      owned.providerHome = archivedHome;
      if (!archive.completed) {
        await appendMaintenanceHistory({
          ...archive.intent,
          phase: "archived",
        });
        archive.completed = true;
      }
      await authorize();
      await appendMaintenanceHistory({
        kind: "native_cleanup_maintenance",
        version: 1,
        phase: "started",
        requestId: leaseOwner,
        sourceFingerprint: owned.source.fingerprint,
        startedAt: new Date().toISOString(),
      });
      maintenanceStarted = true;
    }
    await authorize();
    const copy = mkdtempSync(
      resolve(runnerdStateBase(), `${basename(owned.root)}.cleanup-`),
    );
    stagingDirectory = copy;
    chmodSync(copy, 0o700);
    for (const folder of ["runner", "control-plane"])
      mkdirSync(resolve(copy, folder), { mode: 0o700 });
    for (const file of CLEANUP_CANONICAL_FILES) {
      copyFileSync(
        resolve(owned.copySource?.directory ?? owned.quarantine, file),
        resolve(copy, file),
        constants.COPYFILE_EXCL,
      );
      chmodSync(resolve(copy, file), 0o600);
    }
    copyCleanupProviderHome(
      resolve(owned.quarantine, "codex-home"),
      resolve(copy, "codex-home"),
      owned.providerHome,
    );
    rebaseRetainedNativeCleanupProviderHome(
      resolve(copy, "codex-home"),
      resolve(owned.root, "codex-home"),
      owned.providerSessionId,
      "staging",
    );
    await authorize();
    await appendMaintenanceHistory({
      kind: "native_cleanup_maintenance",
      version: 1,
      phase: "staged",
      requestId: leaseOwner,
      sourceFingerprint:
        owned.copySource?.snapshot.fingerprint ?? owned.source.fingerprint,
      stagingName: basename(copy),
      providerHomeFingerprint: owned.providerHome.fingerprint,
      providerHomeBytes: owned.providerHome.bytes,
      stagedProviderHomeFingerprint: cleanupProviderHomeSnapshot(
        resolve(copy, "codex-home"),
        true,
      ).fingerprint,
    });
    const proof = await settleRetainedRunnerdSession({
      requestId: leaseOwner,
      binding: {
        companyId: owned.run.companyId,
        issueId: owned.run.nativeIssueId!,
        agentId: owned.run.agentId,
        runId: owned.run.id,
        sessionId: owned.run.nativeSessionId!,
      },
      identity: owned.identity,
      backend: { kind: "runner", name: "codex_app_server" },
      stateDirectory: copy,
      activationDirectory: owned.root,
      sourceFingerprint:
        owned.copySource?.snapshot.fingerprint ?? owned.source.fingerprint,
      providerSessionId: owned.providerSessionId,
      originalRunnerPid: owned.run.processPid!,
      originalProviderPid: owned.providerPid,
      // The control-only provider resume still needs normal host discovery
      // and auth-file lookup. Inherit only the existing host allowlist.
      environment: buildNativeProviderEnvironment(
        {},
        process.env,
        owned.execution.workspace.cwd ?? undefined,
      ),
      authorize,
      recordEpoch: async (receipt) => {
        if (receipt.requestId !== leaseOwner || receipt.stateDirectory !== copy)
          throw denied();
        await appendMaintenanceHistory({
          kind: "native_cleanup_runner_epoch",
          version: 1,
          ...receipt,
        });
      },
      appendEvent: async (event) => {
        await appendRetainedNativeCleanupEvent(db, {
          companyId: owned.run.companyId,
          agentId: owned.run.agentId,
          runId: owned.run.id,
          nativeSessionId: owned.run.nativeSessionId!,
          runnerInstanceId: owned.run.runnerInstanceId!,
          requestId: leaseOwner,
          event,
        });
      },
    });
    // Commit intent before the filesystem handoff. A crash can then be
    // distinguished from an unattempted quarantine; never replay its source.
    if (
      cleanupProviderHomeSnapshot(resolve(owned.quarantine, "codex-home"), true)
        .fingerprint !== owned.providerHome.fingerprint
    )
      throw denied();
    rebaseRetainedNativeCleanupProviderHome(
      resolve(copy, "codex-home"),
      resolve(owned.root, "codex-home"),
      owned.providerSessionId,
      "canonical",
    );
    const settledHome = cleanupProviderHomeSnapshot(
      resolve(copy, "codex-home"),
      true,
    );
    const emptyRootArchive = owned.emptyRoot
      ? `${basename(owned.root)}.empty-before-cleanup.${leaseOwner}`
      : null;
    const preparedHistory = [
      ...owned.history,
      {
        kind: "native_cleanup_maintenance",
        version: 1,
        phase: "activation_prepared",
        ...archiveReference,
        requestId: leaseOwner,
        sourceFingerprint: proof.sourceFingerprint,
        settledFingerprint: proof.settledFingerprint,
        settledProviderHomeFingerprint: settledHome.fingerprint,
        stagingName: basename(copy),
        ...(emptyRootArchive
          ? { emptyRootArchive, emptyRoot: owned.emptyRoot }
          : {}),
        nativeSessionId: owned.run.nativeSessionId,
        runnerInstanceId: owned.run.runnerInstanceId,
        providerSessionId: owned.providerSessionId,
      },
    ];
    writeFileSync(
      resolve(copy, CLEANUP_ACTIVATION_FILE),
      JSON.stringify({
        schema: "paperclip.native_cleanup_activation.v1",
        companyId: owned.run.companyId,
        issueId: owned.run.nativeIssueId,
        runId: owned.run.id,
        requestId: leaseOwner,
        sourceFingerprint: proof.sourceFingerprint,
        settledFingerprint: proof.settledFingerprint,
        settledProviderHomeFingerprint: settledHome.fingerprint,
      }),
      { flag: "wx", mode: 0o600 },
    );
    const prepared = await db
      .update(nativeRunFinalizations)
      .set({ recoveryHistory: preparedHistory, updatedAt: new Date() })
      .where(
        and(
          eq(nativeRunFinalizations.runId, owned.run.id),
          eq(nativeRunFinalizations.leaseOwner, leaseOwner),
          gt(nativeRunFinalizations.leaseExpiresAt, sql`now()`),
        ),
      )
      .returning({ runId: nativeRunFinalizations.runId });
    if (!prepared.length) throw denied();
    owned.history = preparedHistory;
    await db.transaction(async (tx) => {
      const current = await tx
        .select()
        .from(nativeRunFinalizations)
        .where(
          and(
            eq(nativeRunFinalizations.runId, owned.run.id),
            eq(nativeRunFinalizations.leaseOwner, leaseOwner),
            gt(nativeRunFinalizations.leaseExpiresAt, sql`now()`),
          ),
        )
        .for("update")
        .limit(1)
        .then((rows) => rows[0]);
      if (!current || current.phase !== "committed") throw denied();
      await authorize();
      if (
        cleanupProviderHomeSnapshot(resolve(copy, "codex-home"), false)
          .metadataFingerprint !== settledHome.metadataFingerprint
      )
        throw denied();
      if (emptyRootArchive) {
        const archive = resolve(runnerdStateBase(), emptyRootArchive);
        if (lstatSync(archive, { throwIfNoEntry: false })) throw denied();
        // Preserve even an empty predecessor directory as evidence. The
        // scope reservation and durable prepared intent cover this handoff.
        renameSync(owned.root, archive);
      }
      renameSync(copy, owned.root);
      await notifyNativeFinalizationWork(tx, { companyId: owned.run.companyId, runId: owned.run.id });
      await tx
        .update(nativeRunFinalizations)
        .set({
          leaseOwner: null,
          leaseExpiresAt: null,
          recoveryHistory: [
            ...owned.history,
            {
              kind: "native_cleanup_maintenance",
              version: 1,
              phase: "settled",
              ...archiveReference,
              requestId: leaseOwner,
              sourceFingerprint: proof.sourceFingerprint,
              settledFingerprint: proof.settledFingerprint,
              settledProviderHomeFingerprint: settledHome.fingerprint,
              nativeSessionId: owned.run.nativeSessionId,
              runnerInstanceId: owned.run.runnerInstanceId,
              providerSessionId: owned.providerSessionId,
              settledAt: new Date().toISOString(),
            },
          ],
          updatedAt: new Date(),
        })
        .where(eq(nativeRunFinalizations.runId, owned.run.id));
    });
    if (
      cleanupProviderHomeSnapshot(resolve(owned.root, "codex-home"), true)
        .fingerprint !== settledHome.fingerprint
    )
      throw denied();
    completeRetainedNativeSessionCleanup(proof);
    rmSync(resolve(owned.root, CLEANUP_ACTIVATION_FILE));
    return { status: "settled", runId: input.runId };
  } catch {
    if (stagingDirectory && existsSync(stagingDirectory)) {
      // Keep the failed journal, not transient copied provider credentials.
      try {
        scrubRunnerdQuarantineLaunchState(stagingDirectory);
      } catch {
        /* retain fail-closed ownership */
      }
    }
    await db.transaction(async (tx) => {
      const current = await tx
        .select()
        .from(nativeRunFinalizations)
        .where(
          and(
            eq(nativeRunFinalizations.runId, owned.run.id),
            eq(nativeRunFinalizations.leaseOwner, leaseOwner),
          ),
        )
        .for("update")
        .limit(1)
        .then((rows) => rows[0]);
      if (!current || current.leaseOwner !== leaseOwner) return;
      await notifyNativeFinalizationWork(tx, { companyId: owned.run.companyId, runId: owned.run.id });
      await tx
        .update(nativeRunFinalizations)
        .set({
          leaseOwner: null,
          leaseExpiresAt: null,
          // A timed-out epoch callback may have committed before this lock.
          // Preserve its evidence rather than replacing it from a stale copy.
          recoveryHistory: [
            ...current.recoveryHistory,
            {
              kind: maintenanceStarted
                ? "native_cleanup_maintenance"
                : "native_cleanup_source_archive",
              version: 1,
              phase: "operator_required",
              requestId: leaseOwner,
              ...archiveReference,
              code: "native_cleanup_maintenance_unproven",
            },
          ],
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(nativeRunFinalizations.runId, owned.run.id),
            eq(nativeRunFinalizations.leaseOwner, leaseOwner),
          ),
        );
    });
    return { status: "operator_required", runId: input.runId };
  } finally {
    releaseScope();
  }
}

/** Read-only scoped admission fence; never grants provider or recovery authority. */
export async function assertRetainedNativeSourceArchiveSettled(
  db: Db,
  input: { companyId: string; issueId: string; stateKey: string },
): Promise<void> {
  if (!/^[a-f0-9]{64}$/.test(input.stateKey))
    throw new NativeSessionCleanupQuarantinedError();
  const owners = await db
    .select()
    .from(nativeRunFinalizations)
    .where(
      and(
        eq(nativeRunFinalizations.companyId, input.companyId),
        eq(nativeRunFinalizations.issueId, input.issueId),
        sql`exists (
      select 1 from jsonb_array_elements(${nativeRunFinalizations.recoveryHistory}) prepared
      where prepared->>'kind' = 'native_cleanup_source_archive'
        and prepared->>'phase' = 'prepared'
        and jsonb_typeof(prepared->'stateKey') = 'string'
        and prepared->>'stateKey' = ${input.stateKey}
        and not coalesce(${nativeRunFinalizations.phase} = 'committed'
          and (select count(*) from jsonb_array_elements(${nativeRunFinalizations.recoveryHistory}) duplicate
            where duplicate->>'kind' = 'native_cleanup_source_archive'
              and duplicate->>'phase' = 'prepared'
              and duplicate->'stateKey' = prepared->'stateKey') = 1
          and prepared->'version' = '1'::jsonb
          and jsonb_typeof(prepared->'requestId') = 'string'
          and prepared->>'requestId' like 'native-cleanup:%'
          and jsonb_typeof(prepared->'sourceFingerprint') = 'string'
          and prepared->>'sourceFingerprint' ~ '^[a-f0-9]{64}$'
          and (
          select settled.value->>'phase' = 'settled'
            and jsonb_typeof(settled.value->'sourceArchiveRequestId') = 'string'
            and jsonb_typeof(settled.value->'sourceFingerprint') = 'string'
            and settled.value->>'sourceFingerprint' = prepared->>'sourceFingerprint'
          from jsonb_array_elements(${nativeRunFinalizations.recoveryHistory})
            with ordinality as settled(value, position)
          where settled.value->>'kind' = 'native_cleanup_maintenance'
            and settled.value->>'sourceArchiveRequestId' = prepared->>'requestId'
          order by settled.position desc limit 1
        ), false)
    )`,
      ),
    )
    .limit(1);
  for (const owner of owners) {
    const history = Array.isArray(owner.recoveryHistory)
      ? owner.recoveryHistory
      : [];
    const intents = history.filter(
      (entry) =>
        entry.kind === "native_cleanup_source_archive" &&
        entry.phase === "prepared" &&
        entry.stateKey === input.stateKey,
    );
    if (!intents.length) continue;
    const intent = intents[0]!;
    const settlement = history.findLast(
      (entry) =>
        entry.kind === "native_cleanup_maintenance" &&
        entry.sourceArchiveRequestId === intent.requestId,
    );
    if (
      intents.length !== 1 ||
      owner.phase !== "committed" ||
      intent.version !== 1 ||
      typeof intent.requestId !== "string" ||
      !intent.requestId.startsWith("native-cleanup:") ||
      typeof intent.sourceFingerprint !== "string" ||
      !/^[a-f0-9]{64}$/.test(intent.sourceFingerprint) ||
      settlement?.phase !== "settled" ||
      settlement.sourceFingerprint !== intent.sourceFingerprint
    )
      throw new NativeSessionCleanupQuarantinedError();
  }
}
async function assertCleanupActivationCommitted(
  db: Db,
  root: string,
  execution: NativeExecutionInput,
): Promise<void> {
  const path = resolve(root, CLEANUP_ACTIVATION_FILE);
  if (!lstatSync(path, { throwIfNoEntry: false })) return;
  const marker = record(
    JSON.parse(
      readBoundedNativeFile(
        path,
        4096,
        "native_cleanup_maintenance_unproven",
      ).toString("utf8"),
    ),
  );
  if (
    marker.schema !== "paperclip.native_cleanup_activation.v1" ||
    marker.companyId !== execution.binding.companyId ||
    marker.issueId !== execution.binding.issueId ||
    typeof marker.runId !== "string" ||
    typeof marker.requestId !== "string"
  ) {
    throw new NativeSessionCleanupQuarantinedError();
  }
  const coordinator = await db
    .select()
    .from(nativeRunFinalizations)
    .where(
      and(
        eq(nativeRunFinalizations.runId, marker.runId),
        eq(nativeRunFinalizations.companyId, execution.binding.companyId),
        eq(nativeRunFinalizations.issueId, execution.binding.issueId),
      ),
    )
    .limit(1)
    .then((rows) => rows[0]);
  const receipt = coordinator?.recoveryHistory.findLast(
    (entry) =>
      entry.kind === "native_cleanup_maintenance" &&
      entry.requestId === marker.requestId,
  );
  const snapshot = cleanupStateSnapshot(root);
  if (
    marker.settledProviderHomeFingerprint !== undefined ||
    receipt?.settledProviderHomeFingerprint !== undefined
  ) {
    if (
      typeof marker.settledProviderHomeFingerprint !== "string" ||
      !/^[0-9a-f]{64}$/.test(marker.settledProviderHomeFingerprint) ||
      receipt?.settledProviderHomeFingerprint !==
        marker.settledProviderHomeFingerprint ||
      cleanupProviderHomeSnapshot(resolve(root, "codex-home"), true)
        .fingerprint !== marker.settledProviderHomeFingerprint
    )
      throw new NativeSessionCleanupQuarantinedError();
  }
  if (
    coordinator?.phase !== "committed" ||
    receipt?.phase !== "settled" ||
    receipt.sourceFingerprint !== marker.sourceFingerprint ||
    receipt.settledFingerprint !== marker.settledFingerprint ||
    snapshot.fingerprint !== marker.settledFingerprint ||
    snapshot.runner.runId !== marker.runId ||
    snapshot.runner.lifecycle !== "suspended" ||
    snapshot.provider.lifecycle !== "prepared" ||
    !Array.isArray(snapshot.control.committedEvents)
  )
    throw new NativeSessionCleanupQuarantinedError();
  const owners = snapshot.control.committedEvents
    .map((entry) => record(record(record(entry).envelope).payload))
    .filter((event) =>
      ["session.started", "session.resumed"].includes(String(event.eventType)),
    )
    .map((event) => record(event.payload).processId);
  if (!owners.length || !owners.every(cleanupProcessAbsent))
    throw new NativeSessionCleanupQuarantinedError();
  // A committed receipt survived a crash after rename. Normal admission now
  // applies its existing exact old-owner/session fences; no process is started here.
  rmSync(path);
}

/** Read-only admission evidence for an explicit retry of a terminal failed
 * run. Never migrate/archive state, release an owner, or contact a provider.
 * Normal executor admission independently verifies the state again. */
export function nativeFailedRunRetryStateIsSafe(input: {
  execution: unknown;
  companyId: string;
  issueId: string;
  agentId: string;
  runId: string;
  nativeSessionId: string;
  runnerInstanceId: string;
  providerSessionId: string | null;
  providerBackendSessionId: string | null;
  processPid: number | null;
  processGroupId: number | null;
  recoveryMode: "bootstrap_retry" | "exact_checkpoint_resume";
  allowVerifiedBackup: boolean;
}): boolean {
  try {
    const execution = parseNativeExecutionInput(input.execution);
    if (
      execution.binding.companyId !== input.companyId ||
      execution.binding.issueId !== input.issueId ||
      execution.binding.agentId !== input.agentId ||
      execution.binding.runId !== input.runId ||
      nativeSessionKey(execution) !== input.nativeSessionId ||
      !input.runnerInstanceId
    )
      return false;
    const scope = nativeSessionScopeKey(execution);
    if (
      executingRunnerdSessionScopes.has(scope) ||
      initializingSessionToolAuthorities.has(scope) ||
      warmNativeSessions.has(scope)
    )
      return false;
    for (const [id, group] of [
      [input.processPid, false],
      [input.processGroupId, true],
    ] as const) {
      if (id === null) continue;
      if (!Number.isSafeInteger(id) || id <= 0) return false;
      try {
        process.kill(group ? -id : id, 0);
        return false;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ESRCH") return false;
      }
    }
    const root = scopedRunnerdStateRoot(execution);
    if (!lstatSync(root, { throwIfNoEntry: false })) {
      if (
        input.recoveryMode !== "bootstrap_retry" ||
        lstatSync(legacyRunnerdStateRoot(execution), {
          throwIfNoEntry: false,
        }) ||
        lstatSync(legacyCompanyRunnerdStateRoot(execution), {
          throwIfNoEntry: false,
        })
      )
        return false;
      // A missing root after quarantine is not proof of a clean bootstrap.
      const quarantine = resolve(runnerdStateBase(), "quarantine");
      if (lstatSync(quarantine, { throwIfNoEntry: false })) {
        if (!isSafeNativeStateDirectory(quarantine)) return false;
        const directory = opendirSync(quarantine);
        try {
          const prefixes = [
            root,
            legacyRunnerdStateRoot(execution),
            legacyCompanyRunnerdStateRoot(execution),
          ].map((path) => `${basename(path)}.`);
          for (let count = 0; ; count++) {
            const entry = directory.readSync();
            if (!entry) break;
            if (
              count >= 4096 ||
              prefixes.some((prefix) => entry.name.startsWith(prefix))
            )
              return false;
          }
        } finally {
          directory.closeSync();
        }
      }
      return true;
    }
    const identity = readRunnerdDurableIdentity(root);
    if (
      !durableIdentityMatchesSession(identity, execution) ||
      !durableIdentityMatchesExecution(identity, execution) ||
      identity.runnerInstanceId !== input.runnerInstanceId
    )
      return false;
    let stateRoot = root;
    const direct = runnerdAuthorityLifecycle(root, identity);
    if (direct === "absent" && input.allowVerifiedBackup) {
      const backup = verifyNativeHarnessBackup({
        root,
        execution,
        runnerInstanceId: input.runnerInstanceId,
      });
      if (!backup) return false;
      stateRoot = backup.root;
    }
    if (runnerdAuthorityLifecycle(stateRoot, identity) !== "suspended")
      return false;
    const runnerState = record(
      JSON.parse(
        readBoundedNativeFile(
          resolve(stateRoot, "runner", "runner-state.json"),
          NATIVE_RUNNER_STATE_MAX_BYTES,
          "runner_state_too_large",
        ).toString("utf8"),
      ),
    );
    if (
      runnerState.schema !== RUNNERD_STATE_SCHEMA ||
      runnerState.lifecycle !== "suspended" ||
      runnerState.runId !== identity.runId ||
      runnerState.runnerInstanceId !== identity.runnerInstanceId ||
      runnerState.normalizedSessionId !== identity.normalizedSessionId ||
      runnerState.environmentLeaseId !== identity.environmentLeaseId ||
      !Array.isArray(runnerState.outbox) ||
      runnerState.outbox.length !== 0
    )
      return false;
    const providerFile = resolve(
      stateRoot,
      "runner",
      runnerProviderStateFilename(execution),
    );
    if (input.recoveryMode === "bootstrap_retry") return false;
    const providerState = record(
      JSON.parse(
        readBoundedNativeFile(
          providerFile,
          NATIVE_RUNNER_STATE_MAX_BYTES,
          "runner_provider_state_too_large",
        ).toString("utf8"),
      ),
    );
    if (
      !Array.isArray(providerState.pendingEvents) ||
      providerState.pendingEvents.length !== 0 ||
      !Array.isArray(providerState.queuedEvents) ||
      providerState.queuedEvents.length !== 0 ||
      Object.keys(record(record(providerState.toolBridge).pending)).length !==
        0 ||
      providerState.activeProviderResultFingerprint != null
    )
      return false;
    const providerIdentity = providerSessionIdentityFromDurableProviderState({
      execution,
      providerState,
    });
    return (
      !!input.providerSessionId &&
      providerIdentity.providerSessionId === input.providerSessionId &&
      providerIdentity.providerBackendSessionId ===
        input.providerBackendSessionId
    );
  } catch {
    return false;
  }
}

/** Physical half of retrying a request rejected before provider admission.
 * The caller separately proves the failed receipt/coordinator has no native
 * events or result and selects exactly one committed cleanup owner. */
export function nativePreProviderRetryAfterCleanupStateIsSafe(input: {
  failedExecution: unknown;
  retiredExecution: unknown;
  companyId: string;
  issueId: string;
  agentId: string;
  failedRunId: string;
  retiredRunId: string;
  nativeSessionId: string;
  runnerInstanceId: string;
  providerSessionId: string;
  providerBackendSessionId: string | null;
  processPid: number;
  processGroupId: number;
  receipt: Record<string, unknown>;
}): boolean {
  try {
    const failed = parseNativeExecutionInput(input.failedExecution);
    const retired = parseNativeExecutionInput(input.retiredExecution);
    if (
      input.failedRunId === input.retiredRunId ||
      failed.binding.runId !== input.failedRunId ||
      retired.binding.runId !== input.retiredRunId ||
      failed.binding.companyId !== input.companyId ||
      failed.binding.issueId !== input.issueId ||
      failed.binding.agentId !== input.agentId ||
      nativeSessionScopeKey(failed) !== nativeSessionScopeKey(retired) ||
      input.receipt.kind !== "native_cleanup_maintenance" ||
      input.receipt.version !== 1 ||
      input.receipt.phase !== "settled" ||
      input.receipt.nativeSessionId !== input.nativeSessionId ||
      input.receipt.runnerInstanceId !== input.runnerInstanceId ||
      input.receipt.providerSessionId !== input.providerSessionId ||
      typeof input.receipt.requestId !== "string" ||
      input.receipt.requestId.length === 0 ||
      typeof input.receipt.sourceFingerprint !== "string" ||
      !/^[a-f0-9]{64}$/.test(input.receipt.sourceFingerprint) ||
      typeof input.receipt.settledFingerprint !== "string" ||
      !/^[a-f0-9]{64}$/.test(input.receipt.settledFingerprint) ||
      !nativeFailedRunRetryStateIsSafe({
        execution: retired,
        companyId: input.companyId,
        issueId: input.issueId,
        agentId: input.agentId,
        runId: input.retiredRunId,
        nativeSessionId: input.nativeSessionId,
        runnerInstanceId: input.runnerInstanceId,
        providerSessionId: input.providerSessionId,
        processPid: input.processPid,
        processGroupId: input.processGroupId,
        providerBackendSessionId: input.providerBackendSessionId,
        recoveryMode: "exact_checkpoint_resume",
        allowVerifiedBackup: false,
      })
    )
      return false;
    const root = scopedRunnerdStateRoot(retired);
    const markerPath = resolve(root, CLEANUP_ACTIVATION_FILE);
    if (lstatSync(markerPath, { throwIfNoEntry: false })) {
      // A crash after receipt commit may leave the activation marker. This
      // read-only proof accepts only that exact committed handoff; normal
      // executor admission independently reconciles the marker before launch.
      const marker = record(
        JSON.parse(
          readBoundedNativeFile(
            markerPath,
            4096,
            "native_cleanup_maintenance_unproven",
          ).toString("utf8"),
        ),
      );
      if (
        marker.schema !== "paperclip.native_cleanup_activation.v1" ||
        marker.companyId !== input.companyId ||
        marker.issueId !== input.issueId ||
        marker.runId !== input.retiredRunId ||
        marker.requestId !== input.receipt.requestId ||
        marker.sourceFingerprint !== input.receipt.sourceFingerprint ||
        marker.settledFingerprint !== input.receipt.settledFingerprint
      )
        return false;
    }
    return (
      cleanupStateSnapshot(root).fingerprint ===
      input.receipt.settledFingerprint
    );
  } catch {
    return false;
  }
}

async function verifyPriorRunnerdStateForSessionScope(input: {
  db: Db;
  root: string;
  identity: RunnerdDurableIdentity;
  execution: NativeExecutionInput;
  allowVerifiedBackup: boolean;
  retainedWarmOwnerRunId?: string;
}): Promise<PriorRunnerdStateVerification> {
  let priorRun: {
    status: string;
    runnerProfileJson: unknown;
  } | null;
  try {
    priorRun = await input.db
      .select({
        status: heartbeatRuns.status,
        runnerProfileJson: heartbeatRuns.runnerProfileJson,
      })
      .from(heartbeatRuns)
      .where(
        and(
          eq(heartbeatRuns.id, input.identity.runId),
          eq(heartbeatRuns.companyId, input.execution.binding.companyId),
          eq(heartbeatRuns.agentId, input.execution.binding.agentId),
        ),
      )
      .limit(1)
      .then((rows) => rows[0] ?? null);
  } catch {
    return "unavailable";
  }
  if (!priorRun) return "authority_indeterminate";
  if (!TERMINAL_HEARTBEAT_RUN_STATUSES.has(priorRun.status)) {
    return "active";
  }
  const persistedInput = record(
    priorRun.runnerProfileJson,
  ).nativeExecutionInput;
  if (persistedInput === undefined) return "authority_indeterminate";
  try {
    const priorExecution = parseNativeExecutionInput(persistedInput);
    const sameScope =
      priorExecution.binding.runId === input.identity.runId &&
      nativeSessionScopeKey(priorExecution) ===
        nativeSessionScopeKey(input.execution);
    if (!sameScope) return "scope_mismatch";
    const lifecycle = runnerdAuthorityLifecycleWithVerifiedBackup(input);
    if (lifecycle === "suspended") return "verified";
    const directLifecycle = runnerdAuthorityLifecycle(
      input.root,
      input.identity,
    );
    if (
      input.retainedWarmOwnerRunId === input.identity.runId &&
      (lifecycle === "not_suspended" ||
        // A remote runner keeps runner-state.json in the sandbox rather than
        // beside the controller's PRP journal. During a genuinely warm handoff
        // there is intentionally no suspended failover backup yet. The exact
        // idle in-memory session owner is the authority for this one case;
        // after a restart that owner is absent and this remains fail-closed.
        (input.allowVerifiedBackup && directLifecycle === "absent"))
    ) {
      return "retained_warm_runner";
    }
    return "terminal_state_indeterminate";
  } catch {
    return "authority_indeterminate";
  }
}

function isWarmTransitionSchema(state: Record<string, unknown> | null): boolean {
  return state !== null && (
    state.schema === "paperclip.runner.durable.control-plane-state.warm-transition.v1" ||
    state.schema === "paperclip.runner.durable.state.warm-transition.v1"
  );
}

function hasRetainedWarmTransitionEvidence(root: string): boolean {
  for (const [directory, filename, maximum] of [
    [
      "control-plane",
      "control-plane-state.json",
      NATIVE_CONTROL_PLANE_STATE_MAX_BYTES,
    ],
    ["runner", "runner-state.json", NATIVE_RUNNER_STATE_MAX_BYTES],
  ] as const) {
    const path = resolve(root, directory, filename);
    if (!lstatSync(path, { throwIfNoEntry: false })) continue;
    let bytes: string;
    try {
      bytes = readBoundedNativeFile(
        path,
        maximum,
        "runner_state_too_large",
      ).toString("utf8");
    } catch {
      // The ordinary verifier still owns unreadable legacy state. Inspect the
      // other file before deciding whether this is a forward-protocol fence.
      continue;
    }
    try {
      const state = record(JSON.parse(bytes));
      if (
        Object.prototype.hasOwnProperty.call(state, "warmTransition") ||
        isWarmTransitionSchema(state)
      )
        return true;
    } catch {
      // This is detection only, never admission. A damaged forward receipt
      // must remain available to its owner rather than become legacy state.
      if (
        bytes.includes("warm-transition.v1") ||
        bytes.includes('"warmTransition"')
      )
        return true;
    }
  }
  return false;
}

type VerifiedWarmTransitionBinding = {
  runnerInstanceId: string;
  environmentLeaseId: string;
  transitionId: string;
  stateFingerprint: string;
};

function readWarmTransitionSnapshot(root: string) {
  if (
    ![root, resolve(root, "control-plane"), resolve(root, "runner")].every(
      isSafeNativeStateDirectory,
    )
  ) {
    throw new Error("native_runner_warm_transition_recovery_unproven");
  }
  const core = readBoundedNativeFile(
    resolve(root, "control-plane", "control-plane-state.json"),
    NATIVE_CONTROL_PLANE_STATE_MAX_BYTES,
    "native_runner_warm_transition_recovery_unproven",
  );
  const runner = readBoundedNativeFile(
    resolve(root, "runner", "runner-state.json"),
    NATIVE_RUNNER_STATE_MAX_BYTES,
    "native_runner_warm_transition_recovery_unproven",
  );
  try {
    return {
      controlPlaneState: JSON.parse(core.toString("utf8")) as unknown,
      runnerState: JSON.parse(runner.toString("utf8")) as unknown,
      stateFingerprint: nativeSha256([
        core.toString("base64"),
        runner.toString("base64"),
      ]),
    };
  } catch {
    throw new Error("native_runner_warm_transition_recovery_unproven");
  }
}

/** Forward receipts select a protocol boundary, never a process owner. */
async function verifyWarmTransitionRestart(input: {
  db: Db;
  execution: NativeExecutionInput;
  restartRecovery?: NativeRestartRecoveryClaim;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
}): Promise<VerifiedWarmTransitionBinding> {
  const deny = (): never => {
    throw new Error("native_runner_warm_transition_recovery_unproven");
  };
  const claim = input.restartRecovery;
  // A surviving runner needs its own authenticated reattach path. Do not
  // reinterpret that claim, remote evidence, or an incomplete bootstrap as
  // permission to launch another process against a retained transition.
  if (
    claim?.kind !== "resume_dead_runner" ||
    input.runnerExecutionTarget?.kind === "remote" ||
    input.execution.provider.kind !== "codex" ||
    input.execution.session.driverKind !== "codex_app_server" ||
    claim.runId !== input.execution.binding.runId
  )
    return deny();
  const root = scopedRunnerdStateRoot(input.execution);
  const snapshot = readWarmTransitionSnapshot(root);
  const artifact = readRunnerdArtifactBinding(resolvePaperclipRunnerBinary());
  const controller = await currentNativeControllerIdentity();
  const binding = input.execution.binding;
  let finalAuthorityCheck: (() => boolean) | undefined;
  const verified = await input.db.transaction(async (tx) => {
    const current = await tx
      .select()
      .from(heartbeatRuns)
      .where(
        and(
          eq(heartbeatRuns.id, binding.runId),
          eq(heartbeatRuns.companyId, binding.companyId),
        ),
      )
      .for("update")
      .limit(1)
      .then((rows) => rows[0]);
    const coordinator = await tx
      .select()
      .from(nativeRunFinalizations)
      .where(
        and(
          eq(nativeRunFinalizations.runId, binding.runId),
          eq(nativeRunFinalizations.companyId, binding.companyId),
        ),
      )
      .for("update")
      .limit(1)
      .then((rows) => rows[0]);
    const issue = await tx
      .select()
      .from(issues)
      .where(
        and(
          eq(issues.id, binding.issueId),
          eq(issues.companyId, binding.companyId),
        ),
      )
      .for("update")
      .limit(1)
      .then((rows) => rows[0]);
    const now = new Date();
    if (
      !current ||
      !coordinator ||
      !issue ||
      issue.executionRunId !== binding.runId ||
      current.agentId !== binding.agentId ||
      current.nativeIssueId !== binding.issueId ||
      current.runtimeMode !== "native" ||
      current.status !== "running" ||
      current.finishedAt !== null ||
      current.nativeSessionId !== nativeSessionKey(input.execution) ||
      !current.runnerInstanceId ||
      isNativeRunnerOwnershipHeld(current) ||
      coordinator.issueId !== binding.issueId ||
      coordinator.phase !== "observed" ||
      coordinator.resultId !== null ||
      coordinator.leaseOwner !== claim.leaseOwner ||
      !coordinator.leaseExpiresAt ||
      coordinator.leaseExpiresAt <= now ||
      coordinator.controllerBootId !== controller.bootId ||
      coordinator.controllerPid !== controller.pid ||
      coordinator.controllerProcessStartedAt?.getTime() !==
        controller.processStartedAt.getTime() ||
      coordinator.controllerGeneration !== claim.controllerGeneration
    )
      return deny();
    const profile = record(current.runnerProfileJson);
    let frozen: NativeExecutionInput;
    try {
      frozen = parseNativeExecutionInput(profile.nativeExecutionInput);
    } catch {
      return deny();
    }
    if (nativeSha256(frozen) !== nativeSha256(input.execution)) return deny();
    const cancellation = record(record(current.resultJson).nativeCancellation);
    if (
      cancellation.scope === "run" &&
      ["pending", "acknowledged"].includes(String(cancellation.dispatchState))
    )
      return deny();
    let expectedEnvironmentLeaseId = binding.executionWorkspaceId;
    if (binding.executionWorkspaceId === binding.runId) {
      // Projectless runs retain the first run's lease while their workspace
      // placeholder changes. The receipt only SELECTS that origin: its frozen
      // DB execution, full scope and terminal ownership independently prove it.
      const selectedLease = record(
        record(record(snapshot.runnerState).warmTransition).receipt,
      ).newIdentity;
      const originId = record(selectedLease).environmentLeaseId;
      if (
        typeof originId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          originId,
        )
      )
        return deny();
      const origin = await tx
        .select()
        .from(heartbeatRuns)
        .where(
          and(
            eq(heartbeatRuns.id, originId),
            eq(heartbeatRuns.companyId, binding.companyId),
          ),
        )
        .for("update")
        .limit(1)
        .then((rows) => rows[0]);
      if (
        !origin ||
        origin.agentId !== binding.agentId ||
        origin.nativeIssueId !== binding.issueId ||
        origin.runtimeMode !== "native" ||
        !["succeeded", "failed", "cancelled", "timed_out"].includes(
          origin.status,
        ) ||
        origin.finishedAt === null ||
        isNativeRunnerOwnershipHeld(origin) ||
        origin.runnerInstanceId !== current.runnerInstanceId ||
        origin.nativeSessionId !== current.nativeSessionId
      )
        return deny();
      let originExecution: NativeExecutionInput;
      try {
        originExecution = parseNativeExecutionInput(
          record(origin.runnerProfileJson).nativeExecutionInput,
        );
      } catch {
        return deny();
      }
      if (
        originExecution.binding.runId !== origin.id ||
        originExecution.binding.executionWorkspaceId !== origin.id ||
        originExecution.binding.companyId !== binding.companyId ||
        originExecution.binding.agentId !== binding.agentId ||
        originExecution.binding.issueId !== binding.issueId ||
        nativeSessionScopeKey(originExecution) !==
          nativeSessionScopeKey(input.execution)
      )
        return deny();
      expectedEnvironmentLeaseId = origin.id;
    }
    const inspectionInput = {
      ...snapshot,
      expectedNewIdentity: {
        runnerInstanceId: current.runnerInstanceId,
        environmentLeaseId: expectedEnvironmentLeaseId,
        runId: binding.runId,
        normalizedSessionId: nativeSessionKey(input.execution),
        turnId: `turn-${binding.runId}`,
        itemId: `item-${binding.runId}`,
      },
      expectedRunnerVersion: artifact.version,
      expectedRunnerDigest: artifact.digest,
    };
    const proof = inspectWarmRunTransition({
      ...inspectionInput,
      now: Date.now(),
    });
    if (!proof) return deny();
    const priorRow = await tx
      .select()
      .from(heartbeatRuns)
      .where(
        and(
          eq(heartbeatRuns.id, proof.receipt.oldIdentity.runId),
          eq(heartbeatRuns.companyId, binding.companyId),
        ),
      )
      .for("update")
      .limit(1)
      .then((rows) => rows[0]);
    const prior = priorRow
      ? await withReleasedNativeRunProcess(tx as unknown as Db, priorRow)
      : priorRow;
    if (
      !prior ||
      prior.agentId !== binding.agentId ||
      prior.nativeIssueId !== binding.issueId ||
      prior.runtimeMode !== "native" ||
      !["succeeded", "failed", "cancelled", "timed_out"].includes(
        prior.status,
      ) ||
      prior.finishedAt === null ||
      isNativeRunnerOwnershipHeld(prior) ||
      prior.runnerInstanceId !== current.runnerInstanceId ||
      prior.nativeSessionId !== current.nativeSessionId ||
      proof.receipt.oldIdentity.runnerInstanceId !== prior.runnerInstanceId ||
      proof.receipt.oldIdentity.normalizedSessionId !== prior.nativeSessionId ||
      proof.receipt.oldIdentity.environmentLeaseId !==
        expectedEnvironmentLeaseId ||
      proof.receipt.oldIdentity.turnId !== `turn-${prior.id}` ||
      proof.receipt.oldIdentity.itemId !== `item-${prior.id}`
    )
      return deny();
    let previousExecution: NativeExecutionInput;
    try {
      previousExecution = parseNativeExecutionInput(
        record(prior.runnerProfileJson).nativeExecutionInput,
      );
    } catch {
      return deny();
    }
    if (
      previousExecution.binding.runId !== prior.id ||
      previousExecution.binding.companyId !== binding.companyId ||
      previousExecution.binding.agentId !== binding.agentId ||
      previousExecution.binding.issueId !== binding.issueId ||
      nativeSessionScopeKey(previousExecution) !==
        nativeSessionScopeKey(input.execution)
    )
      return deny();
    const history = coordinator.recoveryHistory.at(-1);
    const checkpoint = record(profile.sessionCheckpoint);
    const checkpointIdentity = record(checkpoint.identity);
    const processEvidence = record(checkpoint.process);
    if (
      !history ||
      history.disposition !== claim.kind ||
      history.controllerBootId !== controller.bootId ||
      history.controllerPid !== controller.pid ||
      history.controllerGeneration !== claim.controllerGeneration ||
      history.recoveryRequestId !== claim.recoveryRequestId ||
      history.providerAttempt !== claim.providerAttempt ||
      history.stateRootAction !== "reuse_exact_root" ||
      history.hasCheckpoint !== true ||
      history.checkpointIdentityMatches !== true ||
      history.hasProviderEvidence !== true ||
      checkpointIdentity.runId !== binding.runId ||
      checkpointIdentity.companyId !== binding.companyId ||
      checkpointIdentity.issueId !== binding.issueId ||
      checkpointIdentity.agentId !== binding.agentId ||
      checkpointIdentity.sessionId !== current.nativeSessionId ||
      history.processPid !== prior.processPid ||
      history.processStartedAt !== prior.processStartedAt?.toISOString() ||
      processEvidence.runnerPid !== prior.processPid ||
      processEvidence.runnerProcessGroupId !== prior.processGroupId ||
      prior.processGroupId !== prior.processPid ||
      !cleanupProcessAbsent(prior.processPid)
    )
      return deny();
    // Recheck every independently retained provider owner, including process
    // groups. These are DB/checkpoint facts, not claims in a copied journal.
    const known = history.knownProviderPids;
    if (
      !Array.isArray(known) ||
      known.length === 0 ||
      known.length > 16 ||
      ![
        history.liveProviderPids,
        history.ambiguousProviderPids,
        history.recycledProviderPids,
      ].every((pids) => Array.isArray(pids) && pids.length === 0)
    )
      return deny();
    const checkpointPids = new Set<number>();
    for (const [pidKey, startedKey] of [
      ["providerPid", "providerProcessStartedAt"],
      ["codexPid", "codexProcessStartedAt"],
      ["sidecarPid", "sidecarProcessStartedAt"],
      ["agentPid", "agentProcessStartedAt"],
    ] as const) {
      const pid = processEvidence[pidKey];
      if (pid === null || pid === undefined) continue;
      if (
        typeof processEvidence[startedKey] !== "string" ||
        !Number.isFinite(Date.parse(processEvidence[startedKey] as string)) ||
        !cleanupProcessAbsent(pid)
      )
        return deny();
      checkpointPids.add(pid);
    }
    if (
      checkpointPids.size === 0 ||
      new Set(known).size !== checkpointPids.size ||
      known.some(
        (pid) =>
          typeof pid !== "number" ||
          !checkpointPids.has(pid) ||
          !cleanupProcessAbsent(pid),
      )
    )
      return deny();
    // These fences remain relevant if maintenance evidence appears after
    // initial construction. Every later registration/launch/auth gate repeats
    // them; no settled receipt or pending transition bypasses quarantine.
    await assertRetainedNativeSourceArchiveSettled(tx as unknown as Db, {
      companyId: binding.companyId,
      issueId: binding.issueId,
      stateKey: basename(root),
    });
    await assertCleanupActivationCommitted(
      tx as unknown as Db,
      root,
      input.execution,
    );
    finalAuthorityCheck = () => {
      if (
        readWarmTransitionSnapshot(root).stateFingerprint !==
        snapshot.stateFingerprint
      )
        return false;
      const selected = readRunnerdArtifactBinding(
        resolvePaperclipRunnerBinary(),
      );
      if (
        selected.version !== artifact.version ||
        selected.digest !== artifact.digest
      )
        return false;
      const finalProof = inspectWarmRunTransition({
        ...inspectionInput,
        now: Date.now(),
      });
      return (
        coordinator.leaseExpiresAt!.getTime() > Date.now() &&
        finalProof?.receipt.transitionId === proof.receipt.transitionId &&
        finalProof.receipt.leaseExpiresAtUnixMs > Date.now()
      );
    };
    if (!finalAuthorityCheck()) return deny();
    return {
      runnerInstanceId: current.runnerInstanceId,
      environmentLeaseId: expectedEnvironmentLeaseId,
      transitionId: proof.receipt.transitionId,
      stateFingerprint: snapshot.stateFingerprint,
    };
  });
  // A lock wait or the transaction completion itself can outlive a lease.
  // Never carry a timestamp sampled before those awaits into admission.
  if (!finalAuthorityCheck?.()) return deny();
  return verified;
}

async function recoverPluginRunnerCheckpoint(input: {
  db: Db;
  execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
}, scoped: string): Promise<{ checkpointUnavailable?: true } | void> {
  const target = input.runnerExecutionTarget;
  if (target?.kind !== "remote" || target.transport !== "sandbox" || !target.runnerTask || !target.leaseId ||
      target.sandboxLeaseAcquisition?.outcome === "resumed") return;
  let root = scoped;
  const quarantined = !existsSync(scoped);
  const deny = (reason: string): never => { throw new Error(`runner_state_identity_mismatch: plugin_checkpoint_recovery_unproven: ${reason}`); };
  if (quarantined) {
    const quarantine = resolve(runnerdStateBase(), "quarantine");
    if (!existsSync(quarantine)) return;
    if (!isSafeNativeStateDirectory(quarantine)) return deny("quarantine_unsafe");
    const candidates = readdirSync(quarantine).filter(name => name.startsWith(`${basename(scoped)}.identity_indeterminate.`));
    if (candidates.length === 0) return;
    if (candidates.length !== 1) return deny("quarantine_ambiguous");
    root = resolve(quarantine, candidates[0]!);
  }
  if (!existsSync(root)) return;
  if (!isSafeNativeStateDirectory(root)) return deny("root_unsafe");
  if (hasRetainedWarmTransitionEvidence(root)) {
    if (quarantined) return deny("quarantined_warm_transition");
    return;
  }
  const identity = readRunnerdDurableIdentity(root);
  if (!durableIdentityMatchesSession(identity, input.execution) || identity.runId === input.execution.binding.runId) {
    if (quarantined) return deny("quarantined_identity_mismatch");
    return;
  }
  const direct = runnerdAuthorityLifecycle(root, identity);
  const verifiedPluginReceipt = direct === "suspended" &&
    !existsSync(resolve(root, "runner", "runner-state.json")) && pluginRunnerdAuthorityLifecycle(root, identity) === "suspended";
  // Never hide contradictory direct authority behind a remote checkpoint.
  if (direct !== "absent" && !(quarantined && direct === "suspended") && !verifiedPluginReceipt) {
    if (quarantined) return deny("quarantined_authority_conflict");
    return;
  }
  await assertCleanupActivationCommitted(input.db, root, input.execution);
  const prior = await verifyPriorRunnerdStateForSessionScope({ ...input, root, identity, allowVerifiedBackup: true });
  if (prior !== "terminal_state_indeterminate" && !((quarantined || verifiedPluginReceipt || direct === "absent") && prior === "verified")) {
    if (quarantined) return deny("quarantined_prior_owner_unverified");
    return;
  }
  const controlPath = resolve(root, "control-plane", "control-plane-state.json");
  const controlBytes = readBoundedNativeFile(controlPath,
    NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "runner_durable_identity_too_large").toString("utf8");
  const control = record(JSON.parse(controlBytes));
  const pendingSuspend = pendingPluginRunnerSuspend(control, identity);
  if (!isSettledRemoteWarmControlState(control, identity) && !pendingSuspend) return deny("journal_not_settled");
  const journalUnchanged = () => {
    try {
      return readBoundedNativeFile(controlPath,
        NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "runner_durable_identity_too_large").toString("utf8") === controlBytes;
    } catch {
      return false;
    }
  };
  const resumeFrom = await resolvePluginTaskResume(input.db, { companyId: input.execution.binding.companyId,
    leaseId: target.leaseId, priorIdentity: identity, inspectCheckpoint: true });
  let checkpoint: ReturnType<typeof environmentTaskResultSchema.parse>;
  try {
    checkpoint = environmentTaskResultSchema.parse(await target.runnerTask({ kind: "read_state", identity, resumeFrom }));
  } catch (error) {
    // When the provider explicitly attests that the prior task stopped and its
    // retained session state is no longer available, allow the caller to retire
    // the settled prior root cleanly into a fresh session instead of failing.
    if (!quarantined && isConfirmedStoppedUnavailablePluginCheckpoint(error)) {
      if (!journalUnchanged()) return deny("journal_changed");
      return { checkpointUnavailable: true };
    }
    throw error;
  }
  if (checkpoint.kind !== "state") return deny("checkpoint_not_settled");
  const settlement = inspectPluginRunnerCheckpointSettlement(control, identity, checkpoint.state);
  if (settlement === "identity_mismatch") throw new Error("Plugin Runner checkpoint identity mismatch");
  if (settlement !== "settled") return deny("checkpoint_not_settled");
  if (!journalUnchanged()) return deny("journal_changed");
  savePluginRunnerCheckpoint(root, checkpoint.state, identity);
  if (await verifyPriorRunnerdStateForSessionScope({ ...input, root, identity, allowVerifiedBackup: true }) !== "verified") return deny("checkpoint_unverified");
  if (!journalUnchanged()) return deny("journal_changed");
  if (quarantined) {
    if (existsSync(scoped)) return deny("quarantine_destination_exists");
    renameSync(root, scoped);
  }
}

function moveNativeContinuityState(root: string, archiveRoot: string, extraEntries: readonly string[] = []): void {
  for (const name of [...NATIVE_CONTINUITY_STATE_ENTRIES, ...extraEntries]) {
    const source = resolve(root, name);
    if (existsSync(source)) renameSync(source, resolve(archiveRoot, name));
  }
}

/**
 * Returns the journal bytes when a root holds only a settled controller
 * journal for this exact owner. The controller acknowledged its terminal,
 * completed every command and answered every tool input, so the unreadable
 * Runner outbox can hold only post-terminal telemetry. Local lifecycle
 * evidence, even an unsuspended receipt, and unknown entries are owner
 * claims that this proof never overrides.
 *
 * `localRunner` names a local Runner that wrote its own lifecycle receipt in
 * this root. Its unsuspended receipt and its own unfinished lifecycle commands
 * (suspend, drain, shutdown) are claims of that one process. The caller must
 * separately prove that process stopped before it relies on this projection.
 */
type SettledRunnerdProjection = { bytes: string; refused?: never } | { bytes?: never; refused: string };

const LOCAL_RUNNER_LIFECYCLE_COMMANDS = new Set(["runner.suspend", "runner.drain", "runner.shutdown"]);
/** Commands that only deliver something to the Runner that held this journal:
 * its attachment, an answer to a tool it already called, or a read. None
 * carries new user intent, and none can run without that Runner. When its
 * sandbox lease ended on another sandbox, no process remains to receive them. */
const GONE_REMOTE_RUNNER_DELIVERY_COMMANDS = new Set(["run.attach", "semantic_tool.result", "session.snapshot",
  "session.goal.get"]);

function readSettledRunnerdProjection(root: string, identity: Record<string, string>,
  options: { localRunner?: boolean; controlBytes?: string; remoteRunnerGone?: boolean; parkedGovernedWait?: boolean; confirmedGonePluginTask?: boolean } = {}): SettledRunnerdProjection {
  const refuse = (refused: string): SettledRunnerdProjection => ({ refused });
  try {
    if (!isSafeNativeStateDirectory(root)) return refuse("root_unsafe");
    const lifecycle = runnerdAuthorityLifecycle(root, identity as RunnerdDurableIdentity);
    const verifiedPluginReceipt = options.confirmedGonePluginTask && lifecycle === "suspended"
      && !existsSync(resolve(root, "runner", "runner-state.json"))
      && pluginRunnerdAuthorityLifecycle(root, identity as RunnerdDurableIdentity) === "suspended";
    if (lifecycle !== "absent" && !(options.localRunner && lifecycle === "not_suspended") && !verifiedPluginReceipt) {
      return refuse(`runner_lifecycle_${lifecycle}`);
    }
    // Every legitimate writer's entry is classified in native-session-root-entries.ts.
    // Held entries are known evidence that needs its own settlement; anything
    // else is writer drift. Name each kind separately.
    const unknown = readdirSync(root).filter(
      name => !isKnownNativeSessionRootEntry(name) && !(verifiedPluginReceipt && name === "plugin-runner-state.json"),
    );
    const held = unknown.filter(name => NATIVE_SESSION_ROOT_HELD_ENTRIES.includes(name));
    if (held.length > 0) return refuse(`held_root_entry(${describeUnexpectedNativeSessionRootEntries(held)})`);
    if (unknown.length > 0) return refuse(`unexpected_root_entry(${describeUnexpectedNativeSessionRootEntries(unknown)})`);
    const bytes = options.controlBytes ?? readBoundedNativeFile(resolve(root, "control-plane", "control-plane-state.json"),
      NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "runner_durable_identity_too_large").toString("utf8");
    const control = record(JSON.parse(bytes));
    const commands = (Array.isArray(control.commands) ? control.commands : []).map(record);
    // A stopped local Runner can no longer act on its own lifecycle commands.
    // A remote Runner whose sandbox lease ended elsewhere also cannot receive
    // a delivery that it never acknowledged.
    const goneCommandTypes = options.remoteRunnerGone ? new Set([...LOCAL_RUNNER_LIFECYCLE_COMMANDS, ...GONE_REMOTE_RUNNER_DELIVERY_COMMANDS])
      : LOCAL_RUNNER_LIFECYCLE_COMMANDS;
    const settledCommands = ((options.localRunner && lifecycle === "not_suspended") || options.remoteRunnerGone) && Array.isArray(control.commands)
      ? commands.filter(command => !goneCommandTypes.has(String(command.type)) || command.status === "completed")
      : commands;
    const settledControl = settledCommands === commands ? control : { ...control, commands: settledCommands };
    // The controller journals a tool's answer after the tool ran. Only its
    // delivery can be outstanding, and only to a Runner that is gone.
    const answered = new Set(commands
      .filter(command => command.type === "semantic_tool.result" && (command.status === "completed" || options.remoteRunnerGone))
      .map(command => record(command.payload).sourceEventId));
    if (!RUNNERD_CONTROL_PLANE_STATE_SCHEMAS.has(String(control.schema))) return refuse("journal_schema_unsupported");
    if (control.warmTransition != null) return refuse("journal_warm_transition");
    if (control.stagedRunAttachment != null) return refuse("journal_staged_attachment");
    if (Object.entries(identity).some(([key, value]) => record(control.identity)[key] !== value)) {
      return refuse("journal_identity_mismatch");
    }
    if (!isSettledRemoteWarmControlState(settledControl, identity)) {
      // Closed vocabulary only: known command types and statuses, never payloads.
      const unsettled = unsettledControllerCommands(settledCommands)
        .map(command => `${retirementReasonName("commandType", command.type)}.${retirementReasonName("commandStatus", command.status)}`);
      return refuse(unsettled.length > 0 ? `journal_commands_unsettled(${[...new Set(unsettled)].slice(0, 4).join(",")})`
        : "journal_terminal_unsettled");
    }
    // A turn parked on a durable governed interaction leaves its question's
    // tool input unanswered by design: the answer reaches a new provider turn
    // through that interaction, never this Runner. Once that Runner is gone,
    // the committed park settles the input.
    if (!(options.remoteRunnerGone && options.parkedGovernedWait)) {
      const orphaned = (event: Record<string, unknown>) => {
        const callId = toolInputCallId(event);
        return options.remoteRunnerGone === true && callId !== null
          && !toolCallbackRunningInThisProcess(identity.runId, callId);
      };
      const unanswered = (control.committedEvents as unknown[]).map(record)
        .filter(event => isToolInputEvent(event) && !answered.has(event.sourceEventId) && !orphaned(event));
      // Name which input and what its answer looks like, in closed vocabulary only.
      if (unanswered.length > 0) {
        return refuse(`journal_tool_input_unanswered(${describeUnansweredToolInputs(unanswered, commands)})`);
      }
    }
    return { bytes };
  } catch {
    return refuse("journal_unreadable");
  }
}

// Refusal reasons reach run errors, so they draw only from these closed sets.
// Any other persisted value reports as "other".
const RETIREMENT_REASON_NAMES = {
  // Mirrors the durable controller's stored-journal contract (commandTypes and
  // the command status union in paperclip-runner's durable PRP control plane).
  commandType: new Set(["run.prepare", "run.attach", "session.open", "turn.start", "turn.steer", "turn.interrupt",
    "turn.stop", "request.resolve", "interaction.receipt", "semantic_tool.result", "external_provider.operation",
    "session.snapshot", "session.goal.get", "session.goal.set", "session.goal.clear", "session.close",
    "session.budget.increase", "session.destroy", "run.cancel", "runner.drain", "runner.suspend", "runner.shutdown"]),
  commandStatus: new Set(["pending", "failed", "rejected", "indeterminate"]),
  ownerPhase: new Set(["observed", "retryable_failure", "terminal_failure", "workspace_finalizing",
    "recovery_needed"]),
  recoveryState: new Set(["blocked", "resuming_session", "awaiting_evidence", "awaiting_runner_reattach"]),
  controllerReason: new Set(["controller_still_alive", "coordinated_controller_still_alive", "remote_controller_lease_live",
    "expired_lease_without_controller_identity", "live_legacy_lease_without_controller_identity",
    "controller_host_unprovable", "controller_host_unrecorded", "controller_pid_start_inconsistent"]),
  sandboxOutcome: new Set(["created", "resumed", "replacement"]),
} as const;

function retirementReasonName(kind: keyof typeof RETIREMENT_REASON_NAMES, value: unknown): string {
  return typeof value === "string" && RETIREMENT_REASON_NAMES[kind].has(value) ? value : "other";
}

/**
 * A per-turn sandbox turn can finish through recovery after its post-turn
 * checkpoint copy failed: the result is committed and the controller lease is
 * released, but no suspended Runner receipt or failover backup ever reached
 * this root. Its database projection can never prove that suspension, so
 * quarantine only lets the next run rebuild and reject it again. When the
 * owner is provably finished and this run uses a different sandbox, archive
 * that authority as a continuity break instead. This run then bootstraps its
 * own authority, and the provider session follows the ordinary
 * resume-or-replace policy. Any missing proof keeps the original rejection.
 *
 * A local per-turn Runner can end the same way: the result is accepted but its
 * suspend command does not finish, so its own receipt stays unsuspended. That
 * receipt is a claim of one recorded Runner process. Once that process and its
 * recorded provider processes are proven stopped by exact PID and start time,
 * the claim has no owner left and the same retirement applies.
 *
 * A warm sandbox owner keeps its Runner `ready` in its own sandbox after the
 * turn, waiting for live adoption. A restart or deploy that replaces its
 * controller leaves that Runner without anyone who could adopt it, and when
 * this run received a different sandbox (created or replacement) it can never
 * be adopted here. Its terminal state is then as knowable as a per-turn
 * owner's: the same committed result, released lease, stopped controller and
 * settled journal prove it finished, so the same retirement applies. A local
 * warm Runner, or a resumed sandbox that still holds it, keeps the live path.
 */
async function inspectFinishedPerTurnRunnerdOwner(input: {
  db: Db;
  root: string;
  identity: RunnerdDurableIdentity;
  execution: NativeExecutionInput;
  projectedControlBytes?: string;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  pluginCheckpointUnavailableConfirmed?: boolean;
  onLog?: (stream: "stdout" | "stderr", chunk: string) => Promise<void>;
}): Promise<{ finished: true; run: typeof heartbeatRuns.$inferSelect; recheck: () => Promise<string | null> }
  | { finished: false; refused: string }> {
  const target = input.runnerExecutionTarget;
  // A resumed sandbox still holds the prior Runner's own lifecycle, which its
  // existing recovery path reads. Plugin tasks own a separate saved checkpoint,
  // unless the provider explicitly confirmed it is stopped and no state remains.
  const refuse = (refused: string) => ({ finished: false as const, refused });
  const lifecycle = input.execution.session.lifecyclePolicy.mode;
  const localRunner = !target || target.kind === "local";
  if (lifecycle !== "per_turn" && !(lifecycle === "warm" && !localRunner)) return refuse("lifecycle_not_per_turn");
  let confirmedGonePluginTask = false;
  if (!localRunner) {
    confirmedGonePluginTask = Boolean(
      input.pluginCheckpointUnavailableConfirmed
      && target.kind === "remote" && target.transport === "sandbox" && target.runnerTask
      && await remoteExecutionHasStopped(input.db, input.execution.binding.companyId, input.identity.runId),
    );
    if (target.kind !== "remote" || target.transport !== "sandbox"
      || (!confirmedGonePluginTask && (!target.runner || target.runnerTask))) {
      return refuse("target_not_sandbox_runner");
    }
  }
  const identity: Record<string, string> = {};
  for (const key of ["runId", "normalizedSessionId", "runnerInstanceId", "environmentLeaseId", "turnId", "itemId"]) {
    const value = input.identity[key];
    if (typeof value !== "string" || !value) return refuse("durable_identity_incomplete");
    identity[key] = value;
  }
  if (!localRunner && target.kind === "remote" && target.transport === "sandbox") {
    const outcome = target.sandboxLeaseAcquisition?.outcome ?? "";
    // A retry resuming an untouched replacement sandbox that never held this
    // owner's ended leases cannot hold its live Runner; same-sandbox resumes stay on the live path.
    const resumedOtherSandbox = outcome === "resumed"
      && Boolean(target.sandboxLeaseAcquisition?.providerLeaseId)
      && await priorRemoteSandboxLeasesEnded(input.db, {
        companyId: input.execution.binding.companyId,
        runId: identity.runId,
        currentProviderLeaseId: target.sandboxLeaseAcquisition?.providerLeaseId,
      });
    if (!["created", "replacement"].includes(outcome) && !resumedOtherSandbox) {
      return refuse(`sandbox_${retirementReasonName("sandboxOutcome", outcome)}`);
    }
  }
  const statePath = resolve(input.root, "control-plane", "control-plane-state.json");
  if (!isSafeNativeStateDirectory(resolve(input.root, "control-plane"))) return refuse("journal_unreadable");
  let originalBytes: string;
  try { originalBytes = readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "runner_durable_identity_too_large").toString("utf8"); }
  catch { return refuse("journal_unreadable"); }
  const { binding } = input.execution;
  const remoteRunnerGone = !localRunner && await priorRemoteSandboxLeasesEnded(input.db, {
    companyId: binding.companyId, runId: identity.runId,
    currentProviderLeaseId: target?.kind === "remote" && target.transport === "sandbox"
      ? target.sandboxLeaseAcquisition?.providerLeaseId : undefined,
  });
  if (confirmedGonePluginTask && !remoteRunnerGone) {
    return refuse("prior_lease_active");
  }
  const parkedGovernedWait = remoteRunnerGone && await priorRunParkedOnGovernedWait(input.db, {
    companyId: binding.companyId, issueId: binding.issueId, runId: identity.runId });
  const projectionOptions = { localRunner, controlBytes: input.projectedControlBytes, remoteRunnerGone, parkedGovernedWait, confirmedGonePluginTask };
  const projection = readSettledRunnerdProjection(input.root, identity, projectionOptions);
  if (projection.refused !== undefined) {
    // A remote Runner counts as gone only once every prior sandbox lease ended.
    // Record which lease states kept this unanswered input outstanding.
    if (!localRunner && !remoteRunnerGone && projection.refused.startsWith("journal_tool_input_unanswered(")) {
      const leases = await describePriorRemoteSandboxLeases(input.db, {
        companyId: binding.companyId, runId: identity.runId,
        currentProviderLeaseId: target?.kind === "remote" && target.transport === "sandbox"
          ? target.sandboxLeaseAcquisition?.providerLeaseId : undefined,
      });
      return refuse(`${projection.refused.slice(0, -1)};lease=${leases})`);
    }
    return refuse(projection.refused);
  }
  const controlBytes = projection.bytes;
  let prior: { run: typeof heartbeatRuns.$inferSelect; owner: typeof nativeRunFinalizations.$inferSelect } | undefined;
  try {
    [prior] = await input.db.select({ run: heartbeatRuns, owner: nativeRunFinalizations }).from(heartbeatRuns)
      .innerJoin(nativeRunFinalizations, and(eq(nativeRunFinalizations.runId, heartbeatRuns.id),
        eq(nativeRunFinalizations.companyId, heartbeatRuns.companyId)))
      .where(and(eq(heartbeatRuns.id, identity.runId), eq(heartbeatRuns.companyId, binding.companyId),
        eq(heartbeatRuns.agentId, binding.agentId), eq(heartbeatRuns.nativeIssueId, binding.issueId),
        eq(nativeRunFinalizations.issueId, binding.issueId)))
      .limit(1);
  } catch {
    return refuse("owner_unavailable");
  }
  if (!prior || prior.run.runtimeMode !== "native") return refuse("owner_missing");
  if (!TERMINAL_HEARTBEAT_RUN_STATUSES.has(prior.run.status)) return refuse("owner_run_not_terminal");
  const stoppedOwner = remoteRunnerGone && prior.run.status === "cancelled"
    && prior.owner.phase === "terminal_failure" && prior.owner.failureCode === "native_retry_cancelled"
    && !prior.owner.resultId && hasAcknowledgedNativeRunStopReceipt(prior.run);
  if (!stoppedOwner && prior.owner.phase !== "committed") return refuse(`owner_${retirementReasonName("ownerPhase", prior.owner.phase)}`);
  if (!stoppedOwner && !prior.owner.resultId) return refuse("owner_result_missing");
  if (prior.owner.leaseOwner) return refuse("owner_lease_held");
  if (prior.owner.recoveryState) return refuse(`owner_recovery_${retirementReasonName("recoveryState", prior.owner.recoveryState)}`);
  // A durable controller is fenced by its released database lease; a legacy
  // controller still needs process evidence, exactly as for warm recovery.
  const finishedHere = () => isCurrentNativeControllerProcess(prior!.owner) &&
    !activeNativeSessions.has(identity.runId) && !nativeSessionStartups.has(identity.runId);
  const profile = record(prior.run.runnerProfileJson);
  const stopped: NativeControllerTakeoverDecision = finishedHere() ? { allowed: true, reason: "finished_here" } : await evaluateNativeControllerTakeover({ owner: prior.owner,
    now: new Date(), requireStoppedController: true,
    remoteLeaseFenced: readNativeControllerRecovery(profile.nativeControllerRecovery, profile.sessionCheckpoint) !== null });
  if (!stopped.allowed) return refuse(`controller_${retirementReasonName("controllerReason", stopped.reason)}`);
  await recordLegacyHostFallbackProof(input.db, prior.run, stopped, "native_retirement");
  const provenFinishedHere = finishedHere();
  const proveLocalRunnerStopped = async (): Promise<NativeLocalRunnerStopProof> => {
    const run = prior!.run;
    // Settlement may already have cleared the process fields after it saved a
    // server-authored stop receipt; that receipt is the identity to check.
    const released = run.processPid === null && run.processGroupId === null && run.processStartedAt === null;
    const receipt = released ? await readNativeLocalProcessStop(input.db, run.companyId, run.id) : null;
    if (released && !receipt) return { stopped: false, reason: "runner_process_identity_missing" };
    const providerEvents = await input.db.select({ payload: heartbeatRunEvents.payload }).from(heartbeatRunEvents)
      .where(and(eq(heartbeatRunEvents.companyId, run.companyId), eq(heartbeatRunEvents.runId, run.id),
        inArray(heartbeatRunEvents.eventType, [...NATIVE_PROVIDER_PROCESS_EVENT_TYPES])))
      .orderBy(desc(heartbeatRunEvents.id)).limit(100);
    return proveNativeLocalRunnerStopped({
      processPid: receipt?.processPid ?? run.processPid,
      processGroupId: receipt?.processGroupId ?? run.processGroupId,
      processStartedAt: receipt ? null : run.processStartedAt,
      runnerStopRecorded: receipt !== null,
      providerProcesses: nativeProviderProcessIdentities(record(profile.sessionCheckpoint), providerEvents),
    });
  };
  if (localRunner) {
    const runnerStopped = await proveLocalRunnerStopped();
    if (!runnerStopped.stopped) return refuse(runnerStopped.reason);
  }
  // Earlier rejected admissions can quarantine the same projection. Each copy
  // must pass the same proof: a rebuilt root never carries the local Runner
  // evidence that held an earlier attempt, so that evidence stays decisive.
  const quarantine = resolve(runnerdStateBase(), "quarantine");
  if (existsSync(quarantine)) {
    if (!isSafeNativeStateDirectory(quarantine)) return refuse("quarantine_unsafe");
    for (const name of readdirSync(quarantine)) {
      if (!name.startsWith(`${basename(input.root)}.`)) continue;
      if (quarantinedBootstrapOfOwnerHeldNoProviderWork(resolve(quarantine, name), identity, localRunner)) continue;
      const copy = readSettledRunnerdProjection(resolve(quarantine, name), identity, { localRunner, remoteRunnerGone, parkedGovernedWait, confirmedGonePluginTask });
      if (copy.refused !== undefined) return refuse(`quarantine_${copy.refused}`);
    }
  }
  const recheck = async (): Promise<string | null> => {
    // Database reads can await. Retire only the exact evidence proven above.
    if (readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "runner_durable_identity_too_large").toString("utf8") !== originalBytes
      || readSettledRunnerdProjection(input.root, identity, projectionOptions).bytes !== controlBytes) return "journal_changed";
    if (provenFinishedHere && !finishedHere()) return "controller_restarted_here";
    if (localRunner && !(await proveLocalRunnerStopped()).stopped) return "runner_process_restarted";
    return null;
  };
  return { finished: true, run: prior.run, recheck };
}

export function quarantinedBootstrapOfOwnerHeldNoProviderWork(root: string, identity: Record<string, string>,
  localRunner: boolean): boolean {
  if (!isSafeNativeStateDirectory(root)) return false;
  const copied = readRunnerdDurableIdentity(root);
  if (!copied || Object.entries(identity).some(([key, value]) => copied[key] !== value)) return false;
  return runnerdStateProvesIncompleteBootstrap(root, { localProcesses: localRunner })
    || (!localRunner && runnerdStateProvesNoRemoteProviderTurn(root));
}

/** The prior run committed a governed-wait park: its accepted result waits on a durable task interaction. */
async function priorRunParkedOnGovernedWait(db: Db, input: { companyId: string; issueId: string; runId: string }): Promise<boolean> {
  try {
    const [row] = await db.select({ result: nativeRunResults.resultJson }).from(nativeRunFinalizations)
      .innerJoin(nativeRunResults, and(eq(nativeRunResults.id, nativeRunFinalizations.resultId),
        eq(nativeRunResults.companyId, nativeRunFinalizations.companyId), eq(nativeRunResults.runId, nativeRunFinalizations.runId)))
      .where(and(eq(nativeRunFinalizations.companyId, input.companyId), eq(nativeRunFinalizations.issueId, input.issueId),
        eq(nativeRunFinalizations.runId, input.runId), eq(nativeRunFinalizations.phase, "committed")))
      .limit(1);
    const result = record(row?.result);
    return record(result.continuation).kind === "response_wake" && Array.isArray(result.artifacts)
      && result.artifacts.some(artifact => record(artifact).kind === "issue_thread_interaction"
        && typeof record(artifact).ref === "string" && String(record(artifact).ref).startsWith("interaction:"));
  } catch {
    return false;
  }
}

export const priorLeaseReleaseWait = { timeoutMs: 5_000, pollMs: 100 };

async function inspectPriorRemoteSandboxLeases(db: Db, input: {
  companyId: string; runId: string; currentProviderLeaseId?: string;
}): Promise<"ended" | "active" | "permanent_refusal"> {
  try {
    const leases = await db.select({
      status: environmentLeases.status,
      releasedAt: environmentLeases.releasedAt,
      cleanupStatus: environmentLeases.cleanupStatus,
      providerLeaseId: environmentLeases.providerLeaseId,
    }).from(environmentLeases)
      .where(and(eq(environmentLeases.companyId, input.companyId), eq(environmentLeases.heartbeatRunId, input.runId)));
    if (
      leases.length === 0
      || (input.currentProviderLeaseId !== undefined
        && leases.some(lease => lease.providerLeaseId === input.currentProviderLeaseId))
    ) {
      return "permanent_refusal";
    }
    const allEnded = leases.every(lease =>
      (lease.status === "released" || lease.status === "expired"
        || (lease.status === "failed" && lease.cleanupStatus === "success"))
      && lease.cleanupStatus !== "failed"
      && lease.releasedAt !== null
      && lease.providerLeaseId !== input.currentProviderLeaseId);
    return allEnded ? "ended" : "active";
  } catch {
    return "permanent_refusal";
  }
}

async function describePriorRemoteSandboxLeases(db: Db, input: {
  companyId: string; runId: string; currentProviderLeaseId?: string;
}): Promise<string> {
  try {
    const leases = await db.select({
      status: environmentLeases.status,
      releasedAt: environmentLeases.releasedAt,
      cleanupStatus: environmentLeases.cleanupStatus,
      providerLeaseId: environmentLeases.providerLeaseId,
    }).from(environmentLeases)
      .where(and(eq(environmentLeases.companyId, input.companyId), eq(environmentLeases.heartbeatRunId, input.runId)));
    return describePriorSandboxLeaseStatuses(leases, input.currentProviderLeaseId);
  } catch {
    return "unreadable";
  }
}

async function priorRemoteSandboxLeasesEnded(db: Db, input: {
  companyId: string; runId: string; currentProviderLeaseId?: string;
}): Promise<boolean> {
  return await inspectPriorRemoteSandboxLeases(db, input) === "ended";
}

async function waitForPriorRemoteSandboxLeasesToEnd(db: Db, input: {
  companyId: string; runId: string; currentProviderLeaseId?: string;
}): Promise<boolean> {
  if (priorLeaseReleaseWait.timeoutMs <= 0) return false;
  const deadline = Date.now() + priorLeaseReleaseWait.timeoutMs;
  const pollMs = Math.max(1, priorLeaseReleaseWait.pollMs);
  for (;;) {
    const state = await inspectPriorRemoteSandboxLeases(db, input);
    if (state === "ended") return true;
    if (state === "permanent_refusal") return false;
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) return false;
    await new Promise(resolve => setTimeout(resolve, Math.min(pollMs, remainingMs)));
  }
}

async function retireFinishedPerTurnRunnerdOwner(input: Parameters<typeof inspectFinishedPerTurnRunnerdOwner>[0])
  : Promise<{ retired: true } | { retired: false; refused: string }> {
  let proof = await inspectFinishedPerTurnRunnerdOwner(input);
  if (!proof.finished && proof.refused === "prior_lease_active" && typeof input.identity.runId === "string" && input.identity.runId) {
    const target = input.runnerExecutionTarget;
    const currentProviderLeaseId = target?.kind === "remote" && target.transport === "sandbox"
      ? target.sandboxLeaseAcquisition?.providerLeaseId
      : undefined;
    if (await waitForPriorRemoteSandboxLeasesToEnd(input.db, {
      companyId: input.execution.binding.companyId,
      runId: input.identity.runId,
      currentProviderLeaseId,
    })) {
      proof = await inspectFinishedPerTurnRunnerdOwner(input);
    }
  }
  if (!proof.finished) return { retired: false, refused: proof.refused };
  const changed = await proof.recheck();
  if (changed) return { retired: false, refused: changed };
  const archivedAt = Date.now();
  const archiveRoot = resolve(input.root, "continuity-breaks", `${archivedAt}-${randomUUID()}`);
  mkdirSync(archiveRoot, { recursive: true, mode: 0o700 });
  noteNativeRunnerEvidence(archivedAt);
  moveNativeContinuityState(
    input.root,
    archiveRoot,
    input.pluginCheckpointUnavailableConfirmed ? ["plugin-runner-state.json"] : [],
  );
  await input.onLog?.(
    "stdout",
    `[paperclip-runner] Run ${input.identity.runId} finished without a saved runner checkpoint; starting a new runner for this conversation.\n`,
  );
  return { retired: true };
}

function latestSuspendedArchivedEpoch(root: string, matches: (prior: Record<string, unknown>) => boolean): string | null {
  const archives = resolve(root, "authority-epochs");
  if (!isSafeNativeStateDirectory(archives)) return null;
  const candidates = readdirSync(archives).map(name => resolve(archives, name)).filter(epoch => {
    const state = resolve(epoch, "control-plane", "control-plane-state.json");
    return isSafeNativeStateDirectory(epoch) && existsSync(state) && existsSync(resolve(epoch, "runner-state.json"));
  }).sort((left, right) => lstatSync(resolve(right, "control-plane", "control-plane-state.json")).mtimeMs
    - lstatSync(resolve(left, "control-plane", "control-plane-state.json")).mtimeMs);
  const latest = candidates[0];
  if (!latest) return null;
  const prior = record(readRunnerdControlPlaneState(latest).identity);
  const runner = record(JSON.parse(readBoundedNativeFile(resolve(latest, "runner-state.json"),
    NATIVE_RUNNER_STATE_MAX_BYTES, "runner_state_too_large").toString("utf8")));
  const digest = createHash("sha256").update(JSON.stringify(prior)).digest("hex").slice(0, 24);
  if (basename(latest) !== `epoch-${digest}` || !matches(prior) ||
      runner.schema !== RUNNERD_STATE_SCHEMA || runner.lifecycle !== "suspended" ||
      ["runnerInstanceId", "environmentLeaseId", "runId", "normalizedSessionId"].some(key => runner[key] !== prior[key])) return null;
  return latest;
}

function interruptedRotationSource(root: string, execution: NativeExecutionInput): string | null {
  try {
    if (existsSync(resolve(root, "runner", "runner-state.json"))) return null;
    if (!existsSync(resolve(root, "control-plane", "control-plane-state.json"))) {
      if (existsSync(resolve(root, "control-plane")) && readdirSync(resolve(root, "control-plane")).length > 0) return null;
      return latestSuspendedArchivedEpoch(root, prior => typeof prior.runId === "string" &&
        prior.runId !== execution.binding.runId && prior.normalizedSessionId === nativeSessionKey(execution));
    }
    const control = readRunnerdControlPlaneState(root);
    const identity = record(control.identity);
    const commands = Array.isArray(control.commands) ? control.commands.map(record) : [];
    const history = record(control.bootstrapHistory);
    if (!RUNNERD_CONTROL_PLANE_STATE_SCHEMAS.has(String(control.schema)) ||
        !durableIdentityMatchesExecution(identity, execution) ||
        control.connectionCount !== 0 || control.ackedSourceSeq !== 0 ||
        !Array.isArray(control.committedEvents) || control.committedEvents.length !== 0 ||
        Object.keys(record(control.commandDeliveryCounts)).length !== 0 ||
        control.warmTransition != null || control.completedWarmTransition != null || control.stagedRunAttachment != null ||
        history.adopted === true || history.credentialsIssued !== 0 ||
        commands.length !== 1 || commands[0]!.type !== "run.attach" || commands[0]!.status !== "pending") return null;
    return latestSuspendedArchivedEpoch(root, prior => prior.runId !== identity.runId &&
      ["runnerInstanceId", "environmentLeaseId", "normalizedSessionId"].every(key => prior[key] === identity[key]));
  } catch {
    return null;
  }
}

async function rollBackUndeliveredAttachRotation(root: string, execution: NativeExecutionInput,
  onLog?: (stream: "stdout" | "stderr", chunk: string) => Promise<void>): Promise<void> {
  if (!existsSync(root) || !isSafeNativeStateDirectory(root)) return;
  const epoch = interruptedRotationSource(root, execution);
  if (!epoch) return;
  const archivedAt = Date.now();
  noteNativeRunnerEvidence(archivedAt);
  if (existsSync(resolve(root, "control-plane"))) {
    const breakRoot = resolve(root, "continuity-breaks", `${archivedAt}-${randomUUID()}`);
    mkdirSync(breakRoot, { recursive: true, mode: 0o700 });
    renameSync(resolve(root, "control-plane"), resolve(breakRoot, "control-plane"));
  }
  mkdirSync(resolve(root, "runner"), { recursive: true, mode: 0o700 });
  renameSync(resolve(epoch, "runner-state.json"), resolve(root, "runner", "runner-state.json"));
  renameSync(resolve(epoch, "control-plane"), resolve(root, "control-plane"));
  rmdirSync(epoch);
  if (readdirSync(resolve(root, "authority-epochs")).length === 0) rmdirSync(resolve(root, "authority-epochs"));
  await onLog?.("stdout",
    `[paperclip-runner] Run ${execution.binding.runId} stopped before its runner received the session; resuming from the previous turn.\n`);
}

/** The fence refused this run before any launch, because another run's saved
 * state could not be proven finished. Retry and new input read this event as
 * proof that the run never had a runner (native-local-process-stop.ts). A
 * failed write leaves the run held, which is the safe side. */
async function recordPriorOwnerFenceRefusal(input: { db: Db; execution: NativeExecutionInput }, reason: string): Promise<void> {
  const { binding } = input.execution;
  await appendHeartbeatRunEvent(input.db, {
    companyId: binding.companyId, runId: binding.runId, agentId: binding.agentId,
    eventType: PRIOR_OWNER_FENCE_REFUSED, stream: "system", level: "warn",
    message: "The saved runner state of a previous run could not be proven finished; this run started no runner.",
    payload: { reason },
  }).catch(() => undefined);
}

async function assertPluginTaskReattachmentBinding(input: {
  db: Db;
  execution: NativeExecutionInput;
  restartRecovery?: NativeRestartRecoveryClaim;
}, target: Extract<AdapterExecutionTarget, { kind: "remote" }>, identity: Record<string, unknown> | null | undefined) {
  const claim = input.restartRecovery;
  const leaseId = target.leaseId;
  if (claim?.kind !== "reattach_remote_runner" || claim.remote.kind !== "plugin_task" ||
      claim.runId !== input.execution.binding.runId || !leaseId || claim.remote.leaseId !== leaseId ||
      !identity || !durableIdentityMatchesExecution(identity, input.execution) ||
      typeof identity.turnId !== "string" || !identity.turnId || typeof identity.itemId !== "string" || !identity.itemId) {
    throw new Error("native_plugin_recovery_lease_mismatch");
  }
  const taskId = target.transport === "sandbox" ? target.sandboxLeaseAcquisition?.providerLeaseId : undefined;
  if (identity.environmentLeaseId !== leaseId) {
    if (!taskId) throw new Error("native_plugin_recovery_lease_mismatch");
    await assertAttachedPortableTask(input.db, {
      companyId: input.execution.binding.companyId, leaseId, taskId, runId: claim.runId, identity,
    });
  }
  return taskId;
}

async function readAndSavePluginRunnerCheckpoint(
  root: string,
  runnerTask: NonNullable<Extract<AdapterExecutionTarget, { kind: "remote"; transport: "sandbox" }>["runnerTask"]>,
  identity: RunnerdDurableIdentity,
  resumeFrom?: string,
): Promise<void> {
  const operation = resumeFrom !== undefined
    ? { kind: "read_state" as const, identity, resumeFrom }
    : { kind: "read_state" as const, identity };
  const result = environmentTaskResultSchema.parse(await runnerTask(operation));
  if (result.kind !== "state") throw new Error("Plugin Runner checkpoint unavailable");
  savePluginRunnerCheckpoint(root, result.state, identity);
}

async function migrateRunnerdStateRootForExecution(
  input: Omit<Parameters<typeof migrateRunnerdStateRoot>[0], "onPriorOwnerRetired">,
): Promise<{ binding?: VerifiedWarmTransitionBinding; priorOwnerRetired: boolean }> {
  let priorOwnerRetired = false;
  const binding = await migrateRunnerdStateRoot({ ...input, onPriorOwnerRetired: () => { priorOwnerRetired = true; } });
  return { binding, priorOwnerRetired };
}

async function migrateRunnerdStateRoot(input: {
  db: Db;
  execution: NativeExecutionInput;
  preparedExecutionAdmission?: NativePreparedExecutionAdmission;
  allowVerifiedBackup: boolean;
  retainedWarmOwnerRunId?: string;
  allowLocalRecovery: boolean;
  onLog?: (stream: "stdout" | "stderr", chunk: string) => Promise<void>;
  restartRecovery?: NativeRestartRecoveryClaim;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  bootstrapRetryLeaseOwner?: string;
  pluginCheckpointUnavailableConfirmed?: boolean;
  skipWarmRestore?: boolean;
  pluginCheckpointRecoveryAttempted?: boolean;
  onPriorOwnerRetired?: () => void;
}): Promise<VerifiedWarmTransitionBinding | undefined> {
  const scoped = scopedRunnerdStateRoot(input.execution);
  if (!input.skipWarmRestore) await restoreWarmRunnerdController(input);
  await restorePerTurnRunnerdController(input);
  // A crash can leave a source archive intent before/after its rename. Until
  // that exact maintenance is settled, absence of a canonical root is not
  // permission to bootstrap a replacement provider session.
  await assertRetainedNativeSourceArchiveSettled(input.db, {
    companyId: input.execution.binding.companyId,
    issueId: input.execution.binding.issueId,
    stateKey: basename(scoped),
  });
  let pluginCheckpointUnavailableConfirmed = input.pluginCheckpointUnavailableConfirmed === true;
  if (!input.restartRecovery && !input.retainedWarmOwnerRunId && !pluginCheckpointUnavailableConfirmed && !input.pluginCheckpointRecoveryAttempted) {
    const recovered = await recoverPluginRunnerCheckpoint(input, scoped);
    if (recovered?.checkpointUnavailable) pluginCheckpointUnavailableConfirmed = true;
  }
  if (
    input.allowLocalRecovery &&
    !input.retainedWarmOwnerRunId &&
    !input.restartRecovery
  ) {
    await recoverQuiescentRunnerdState({ ...input, scoped });
  }
  if (input.restartRecovery?.kind === "reattach_remote_runner" && !existsSync(scoped)) {
    throw new Error("runner_state_identity_mismatch: remote_reattach_root_missing");
  }
  await captureClaimTimeRemoteBootstrapProof(input);
  await restoreRemoteBootstrapCheckpointForRecovery({ ...input, root: scoped });
  if (existsSync(scoped)) {
    if (!isSafeNativeStateDirectory(scoped)) {
      throw new Error("runner_state_directory_unsafe");
    }
    const staged = await verifyStagedAttachmentRestart(input);
    if (staged) {
      // Physical inspection belongs to backend admission after lease renewal
      // starts. This phase only validates the immutable source/target proof.
      return;
    }
    if (hasRetainedWarmTransitionEvidence(scoped)) {
      // A copied receipt is not restart/process authority. Keep both valid
      // unsupported and invalid forward evidence out of destructive legacy
      // migration until the exact transition admission path proves its owner.
      const verified = await verifyWarmTransitionRestart(input);
      return verified;
    }
    await assertCleanupActivationCommitted(input.db, scoped, input.execution);
    if (input.restartRecovery?.kind === "resume_dead_runner" && input.restartRecovery.runId === input.execution.binding.runId
      && (!input.runnerExecutionTarget || input.runnerExecutionTarget.kind === "local")) {
      await rollBackUndeliveredAttachRotation(scoped, input.execution, input.onLog);
    }
    const identity = readRunnerdDurableIdentity(scoped);
    if (!identity && !input.retainedWarmOwnerRunId &&
        (!input.restartRecovery || input.restartRecovery.kind === "bootstrap_incomplete") &&
        hasRetiredSessionContinuityBreak(scoped, input.execution)) {
      input.onPriorOwnerRetired?.();
      return;
    }
    if (!identity && input.restartRecovery?.kind === "bootstrap_incomplete" &&
        !existsSync(resolve(scoped, "control-plane", "control-plane-state.json")) &&
        (input.runnerExecutionTarget?.kind === "remote" || await noLocalRunnerProcessForRun(input.execution.binding.runId))) {
      // The server was killed between creating the root and the local runner's
      // first state write. No runner for the run is alive on this host and none
      // connected, so no provider started and no command was acknowledged.
      // Keep the partial root for inspection and start the bootstrap again.
      quarantineRunnerdStateRoot(scoped, "identity_indeterminate");
      return;
    }
    if (!identity) {
      if (input.restartRecovery?.kind !== "reattach_existing_runner" &&
          input.restartRecovery?.kind !== "reattach_remote_runner") {
        quarantineRunnerdStateRoot(scoped, "identity_indeterminate");
      }
      throw new Error("runner_state_identity_mismatch: durable_identity_unreadable");
    }
    if (!durableIdentityMatchesSession(identity, input.execution)) {
      if (input.restartRecovery?.kind !== "reattach_existing_runner" &&
          input.restartRecovery?.kind !== "reattach_remote_runner") {
        quarantineRunnerdStateRoot(scoped, "identity_mismatch");
      }
      throw new Error("runner_state_identity_mismatch: session_scope_mismatch");
    }
    const taskTarget = input.runnerExecutionTarget;
    if (durableIdentityMatchesExecution(identity, input.execution)
      && taskTarget?.kind === "remote" && taskTarget.transport === "sandbox" && taskTarget.runnerTask && taskTarget.leaseId
      && (input.restartRecovery?.kind === "resume_dead_runner"
        || (!input.restartRecovery && identity.environmentLeaseId !== taskTarget.leaseId))) {
      const resumeFrom = taskTarget.sandboxLeaseAcquisition?.outcome === "resumed" ? undefined : await resolvePluginTaskResume(input.db, { companyId: input.execution.binding.companyId,
        leaseId: taskTarget.leaseId, priorIdentity: identity, inspectCheckpoint: true });
      await readAndSavePluginRunnerCheckpoint(scoped, taskTarget.runnerTask, identity, resumeFrom);
    }
    if (input.restartRecovery?.kind === "bootstrap_incomplete" && identity.runId === input.execution.binding.runId) {
      // A local runner's process ids belong to this host, so a fresh provider
      // session it opened before any turn can be proven gone here.
      const localProcesses = !input.runnerExecutionTarget || input.runnerExecutionTarget.kind === "local";
      const target = input.runnerExecutionTarget;
      const remoteSandbox = target?.kind === "remote" && target.transport === "sandbox" && !target.runnerTask;
      // A remote controller record restored from Postgres is complete once its
      // lease expired. A runner that opened its session but got no turn there
      // holds no provider work (RC-29d).
      if (runnerdStateProvesIncompleteBootstrap(scoped, { localProcesses })
        || (remoteSandbox && runnerdStateProvesNoRemoteProviderTurn(scoped))) {
        if (remoteSandbox) {
          takeRemoteBootstrapRestartProof(input.execution.binding.runId);
          recordRemoteBootstrapRestartProof(input.execution.binding.runId,
            await stopStaleRemoteRunnerBeforeBootstrap({ ...input, identity }));
        }
        quarantineRunnerdStateRoot(scoped, "identity_indeterminate");
        return;
      }
      // Database evidence alone cannot distinguish a never-connected runner
      // from a partially-persisted provider bootstrap. Only the durable PRP
      // root can authorize a fresh bootstrap; anything else stays fail-closed.
      throw new Error("runner_state_identity_mismatch: bootstrap_not_proven_incomplete");
    }
    if (input.restartRecovery?.kind === "reattach_remote_runner") {
      if (input.restartRecovery.remote.kind === "plugin_task") {
        const target = input.runnerExecutionTarget;
        if (target?.kind !== "remote" || target.transport !== "sandbox" || !target.runnerTask) {
          throw new Error("native_plugin_recovery_lease_mismatch");
        }
        const taskId = await assertPluginTaskReattachmentBinding(input, target, identity);
        try {
          await verifyPluginRunnerTaskReattachment(operation => target.runnerTask!(operation,
            taskId ? { expectedTaskId: taskId } : undefined), identity);
        } catch (error) {
          throw withRemoteRunnerTurnProof(error, scoped);
        }
        return;
      }
      try {
        await verifyRemoteRunnerOrSettledExit({
          claim: input.restartRecovery, target: input.runnerExecutionTarget, identity,
          runId: input.execution.binding.runId, normalizedSessionId: nativeSessionKey(input.execution),
          providerAttempt: input.restartRecovery.providerAttempt,
          controlPlaneRoot: scoped,
        });
      } catch (error) {
        throw withRemoteRunnerTurnProof(error, scoped);
      }
      return;
    }
    if (durableIdentityMatchesExecution(identity, input.execution)) {
      if (!input.restartRecovery && !input.retainedWarmOwnerRunId
        && (!input.runnerExecutionTarget || input.runnerExecutionTarget.kind === "local")
        && await retireNeverOpenedCandidateRunRoot(input.execution, scoped)) return;
      if (!input.restartRecovery && !input.retainedWarmOwnerRunId && input.bootstrapRetryLeaseOwner
        && input.runnerExecutionTarget?.kind === "remote"
        && runnerdAuthorityLifecycle(scoped, identity) === "absent"
        && await admitUnclaimedNativeBootstrapRetry({ db: input.db, execution: input.execution,
          leaseOwner: input.bootstrapRetryLeaseOwner, preparedExecutionAdmission: input.preparedExecutionAdmission,
          localStateContents: readBoundedNativeFile(resolve(scoped, "control-plane", "control-plane-state.json"),
            8 * 1024 * 1024, "native_runner_checkpoint_invalid").toString("utf8") })) return;
      if (!input.restartRecovery
        && taskTarget?.kind === "remote" && taskTarget.transport === "sandbox" && taskTarget.runnerTask && taskTarget.leaseId
        && identity.environmentLeaseId === taskTarget.leaseId
        && runnerdAuthorityLifecycle(scoped, identity) === "absent") {
        await readAndSavePluginRunnerCheckpoint(scoped, taskTarget.runnerTask, identity);
      }
      if (
        runnerdAuthorityLifecycleWithVerifiedBackup({
          root: scoped,
          identity,
          execution: input.execution,
          allowVerifiedBackup: input.allowVerifiedBackup,
        }) === "indeterminate"
      ) {
        if (input.restartRecovery?.kind !== "reattach_existing_runner") {
          quarantineRunnerdStateRoot(scoped, "identity_indeterminate");
        }
        throw new Error("runner_state_identity_mismatch: authority_indeterminate");
      }
    } else {
      const verification = await verifyPriorRunnerdStateForSessionScope({
        db: input.db,
        root: scoped,
        identity,
        execution: input.execution,
        allowVerifiedBackup: input.allowVerifiedBackup,
        retainedWarmOwnerRunId: input.retainedWarmOwnerRunId,
      });
      // Name the failed retirement proof: the shared error otherwise hides
      // which of several independent fences held the follow-up.
      let retirementRefusedReason: string | null = null;
      if ((verification === "terminal_state_indeterminate"
        || (pluginCheckpointUnavailableConfirmed && verification === "verified"))
        && !input.retainedWarmOwnerRunId
        && (!input.restartRecovery || input.restartRecovery.kind === "bootstrap_incomplete")) {
        const retirement = await retireFinishedPerTurnRunnerdOwner({ ...input, root: scoped, identity, pluginCheckpointUnavailableConfirmed });
        if (retirement.retired) {
          input.onPriorOwnerRetired?.();
          return;
        }
        retirementRefusedReason = retirement.refused;
      }
      const retirementRefusal = retirementRefusedReason && retirementRefusedReason !== "lifecycle_not_per_turn"
        ? `; retirement_refused=${retirementRefusedReason}`
        : "";
      if (
        verification !== "verified" &&
        verification !== "retained_warm_runner"
      ) {
        if (
          verification !== "active"
          && verification !== "unavailable"
          && retirementRefusedReason !== "prior_lease_active"
        ) {
          quarantineRunnerdStateRoot(
            scoped,
            verification === "scope_mismatch"
              ? "identity_mismatch"
              : "identity_indeterminate",
          );
        }
        await recordPriorOwnerFenceRefusal(input, `prior_owner_${verification}`);
        const refusal = new Error(`runner_state_identity_mismatch: prior_owner_${verification}${retirementRefusal}`);
        // A terminal owner on this reused sandbox can be retired only from a
        // different sandbox, where its Runner cannot be. Send the next attempt there.
        const target = input.runnerExecutionTarget;
        if (verification === "terminal_state_indeterminate" && target?.kind === "remote" && target.transport === "sandbox"
          && !target.runnerTask && target.sandboxLeaseAcquisition?.outcome === "resumed") {
          throw new NativePredecessorRetirementUnprovenError(identity.runId ?? null,
            target.sandboxLeaseAcquisition.providerLeaseId ?? null, refusal);
        }
        throw refusal;
      }
    }
    return;
  }
  for (const legacy of [
    legacyCompanyRunnerdStateRoot(input.execution),
    legacyRunnerdStateRoot(input.execution),
  ]) {
    if (!existsSync(legacy)) continue;
    const identity = readRunnerdDurableIdentity(legacy);
    if (
      !identity ||
      !durableIdentityMatchesSession(identity, input.execution)
    ) {
      // Unlike the full-scope target above, this legacy name can legitimately
      // belong to another scope. Leave it in place for its owner and fail the
      // attempted migration visibly.
      throw new Error("runner_state_identity_mismatch: legacy_session_scope_mismatch");
    }
    let verifiedPriorRunId: string | undefined;
    if (!durableIdentityMatchesExecution(identity, input.execution)) {
      const verification = await verifyPriorRunnerdStateForSessionScope({
        db: input.db,
        root: legacy,
        identity,
        execution: input.execution,
        allowVerifiedBackup: input.allowVerifiedBackup,
        retainedWarmOwnerRunId: input.retainedWarmOwnerRunId,
      });
      if (
        verification !== "verified" &&
        verification !== "retained_warm_runner"
      ) {
        if (verification === "terminal_state_indeterminate") {
          // The database proves this ambiguous legacy path belongs to the same
          // full session scope and its owner is terminal, so it is now safe to
          // move aside. Scope mismatches and active/unavailable owners remain
          // untouched because the legacy name may still belong to them.
          quarantineRunnerdStateRoot(legacy, "identity_indeterminate");
        }
        await recordPriorOwnerFenceRefusal(input, `legacy_prior_owner_${verification}`);
        throw new Error(`runner_state_identity_mismatch: legacy_prior_owner_${verification}`);
      }
      verifiedPriorRunId = identity.runId;
    }
    migrateLegacyRunnerdStateRoot({
      legacy,
      scoped,
      execution: input.execution,
      ...(verifiedPriorRunId ? { verifiedPriorRunId } : {}),
    });
    return;
  }
}

// A terminal warm run can lose its controller before session.suspend. Older
// controllers quarantined even fully settled state in that case. Recover the
// exact provider thread, never bootstrap a replacement from an ambiguous root.
async function recoverQuiescentRunnerdState(input: {
  db: Db;
  execution: NativeExecutionInput;
  scoped: string;
  onLog?: (stream: "stdout" | "stderr", chunk: string) => Promise<void>;
}): Promise<void> {
  if (input.execution.provider.kind !== "codex") return;
  const quarantine = resolve(runnerdStateBase(), "quarantine");
  const scopedExists = existsSync(input.scoped);
  if (scopedExists && !isSafeNativeStateDirectory(input.scoped)) return;
  // Never hide corrupt or contradictory current authority behind an older
  // checkpoint. Only an absent/empty root may recover from quarantine.
  const currentEmpty = !scopedExists || readdirSync(input.scoped).length === 0;
  const candidates = currentEmpty
    ? isSafeNativeStateDirectory(quarantine)
      ? readdirSync(quarantine)
          .filter((name) =>
            name.startsWith(
              `${basename(input.scoped)}.identity_indeterminate.`,
            ),
          )
          .map((name) => resolve(quarantine, name))
      : []
    : [input.scoped];
  if (
    currentEmpty &&
    candidates.filter(
      (root) =>
        isSafeNativeStateDirectory(root) && readdirSync(root).length > 0,
    ).length > 1
  ) {
    // Do not roll back to an older valid checkpoint when a newer quarantined
    // root contains unconfirmed work, even if the newer root is unreadable.
    throw new Error("runner_state_identity_mismatch: quarantine_candidates_ambiguous");
  }
  const verified: Array<{
    root: string;
    runnerBytes: string;
    controlBytes: string;
    providerBytes: string;
    runner: Record<string, unknown>;
    runId: string;
    processPid: number;
    processGroupId: number;
  }> = [];
  for (const root of candidates) {
    if (!isSafeNativeStateDirectory(root)) continue;
    const identity = readRunnerdDurableIdentity(root);
    if (!durableIdentityMatchesSession(identity, input.execution)) continue;
    if (identity.runId === input.execution.binding.runId) continue;
    try {
      const readState = (directory: string, name: string) => {
        if (!isSafeNativeStateDirectory(resolve(root, directory)))
          throw new Error("unsafe_recovery_state");
        return readBoundedNativeFile(
          resolve(root, directory, name),
          directory === "control-plane" && name === "control-plane-state.json"
            ? NATIVE_CONTROL_PLANE_STATE_MAX_BYTES
            : NATIVE_RUNNER_STATE_MAX_BYTES,
          "recovery_state_too_large",
        ).toString("utf8");
      };
      const runnerBytes = readState("runner", "runner-state.json");
      const controlBytes = readState(
        "control-plane",
        "control-plane-state.json",
      );
      const providerBytes = readState("runner", "codex-provider-state.json");
      const runner = record(JSON.parse(runnerBytes));
      const control = record(JSON.parse(controlBytes));
      const provider = record(JSON.parse(providerBytes));
      const events = control.committedEvents;
      // A warm runner whose controller died exits after its reconnect grace
      // with settled, preserved state; it is as recoverable as a dead "ready"
      // runner. Any other recoverable failure stays unproven.
      const graceExpired = runner.lifecycle === "recoverable_failure"
        && runner.recoverableFailure === "transport_reconnect_grace_exceeded";
      if (
        runner.schema !== RUNNERD_STATE_SCHEMA ||
        (!["ready", "suspended"].includes(String(runner.lifecycle)) && !graceExpired) ||
        (!currentEmpty && runner.lifecycle === "suspended") ||
        [
          "runId",
          "normalizedSessionId",
          "runnerInstanceId",
          "environmentLeaseId",
          "turnId",
          "itemId",
        ].some((key) => runner[key] !== identity[key]) ||
        !Array.isArray(runner.outbox) ||
        runner.outbox.length !== 0 ||
        runner.pendingTerminalDelivery !== null ||
        !Array.isArray(events) ||
        !isSettledRemoteWarmControlState(control, identity) ||
        provider.completedTurnAuthoritative !== true
      )
        continue;
      const providerIdentity = providerSessionIdentityFromDurableProviderState({
        execution: input.execution,
        providerState: provider,
      });
      if (!providerIdentity.providerSessionId) continue;
      const prior = await input.db
        .select({
          status: heartbeatRuns.status,
          runnerProfileJson: heartbeatRuns.runnerProfileJson,
          processPid: heartbeatRuns.processPid,
          processGroupId: heartbeatRuns.processGroupId,
          contextSnapshot: heartbeatRuns.contextSnapshot,
        })
        .from(heartbeatRuns)
        .where(
          and(
            eq(heartbeatRuns.id, identity.runId),
            eq(heartbeatRuns.companyId, input.execution.binding.companyId),
            eq(heartbeatRuns.agentId, input.execution.binding.agentId),
          ),
        )
        .limit(1)
        .then((rows) => rows[0] ?? null);
      if (!prior || !TERMINAL_HEARTBEAT_RUN_STATUSES.has(prior.status))
        continue;
      const priorProcess =
        prior.processPid === null && prior.processGroupId === null
          ? await readNativeLocalProcessStop(
              input.db,
              input.execution.binding.companyId,
              identity.runId,
            )
          : { processPid: prior.processPid, processGroupId: prior.processGroupId };
      const profile = record(prior.runnerProfileJson);
      const previous = parseNativeExecutionInput(profile.nativeExecutionInput);
      const checkpoint = record(profile.sessionCheckpoint);
      const checkpointIdentity = record(checkpoint.identity);
      const current = await input.db
        .select({ runnerProfileJson: heartbeatRuns.runnerProfileJson })
        .from(heartbeatRuns)
        .where(
          and(
            eq(heartbeatRuns.id, input.execution.binding.runId),
            eq(heartbeatRuns.companyId, input.execution.binding.companyId),
            eq(heartbeatRuns.agentId, input.execution.binding.agentId),
          ),
        )
        .limit(1)
        .then((rows) => rows[0] ?? null);
      const latestCheckpoint = record(
        record(current?.runnerProfileJson).sessionCheckpoint,
      );
      const latestIdentity = record(latestCheckpoint.identity);
      if (
        previous.binding.runId !== identity.runId ||
        previous.binding.issueId !== input.execution.binding.issueId ||
        nativeSessionScopeKey(previous) !==
          nativeSessionScopeKey(input.execution) ||
        nativeSessionConfigDigest(previous) !==
          nativeSessionConfigDigest(input.execution) ||
        record(record(prior.contextSnapshot).paperclipEnvironment).driver !==
          "local" ||
        checkpointIdentity.runId !== identity.runId ||
        checkpointIdentity.sessionId !== identity.normalizedSessionId ||
        checkpointIdentity.companyId !== previous.binding.companyId ||
        checkpointIdentity.agentId !== previous.binding.agentId ||
        checkpointIdentity.issueId !== previous.binding.issueId ||
        checkpoint.driverKind !== previous.session.driverKind ||
        checkpoint.providerSessionId !== providerIdentity.providerSessionId ||
        latestCheckpoint.providerSessionId !==
          providerIdentity.providerSessionId ||
        latestIdentity.sessionId !== identity.normalizedSessionId ||
        latestIdentity.companyId !== previous.binding.companyId ||
        latestIdentity.agentId !== previous.binding.agentId ||
        latestIdentity.issueId !== previous.binding.issueId ||
        checkpoint.activeTurnId !== null ||
        !Array.isArray(checkpoint.pendingRuntimeRequests) ||
        checkpoint.pendingRuntimeRequests.length !== 0 ||
        !localProcessDefinitelyGone(priorProcess?.processPid) ||
        !localProcessDefinitelyGone(priorProcess?.processGroupId, true)
      )
        continue;
      // Provider processes are normally inside the runner group. Check any
      // independently recorded child identities too, including detached ones.
      const processIds = [
        ...Object.entries(record(checkpoint.process))
          .filter(([key]) => /^(provider|codex|sidecar|agent)Pid$/.test(key))
          .map(([, value]) => value),
        ...events
          .map(
            (event) => record(record(record(event).envelope).payload).payload,
          )
          .map((payload) => record(payload).processId)
          .filter((pid) => pid !== undefined),
      ];
      if (processIds.some((pid) => !localProcessDefinitelyGone(pid))) continue;
      // No mutation if any evidence changed while the database was read.
      if (
        runnerBytes !== readState("runner", "runner-state.json") ||
        controlBytes !==
          readState("control-plane", "control-plane-state.json") ||
        providerBytes !== readState("runner", "codex-provider-state.json")
      )
        continue;
      verified.push({
        root,
        runnerBytes,
        controlBytes,
        providerBytes,
        runner,
        runId: identity.runId,
        processPid: priorProcess!.processPid!,
        processGroupId: priorProcess!.processGroupId!,
      });
    } catch {
      // Unreadable, unsafe, unscoped, or unprovable state stays quarantined.
    }
  }
  if (verified.length !== 1) {
    if (
      currentEmpty &&
      candidates.some(
        (root) =>
          isSafeNativeStateDirectory(root) && readdirSync(root).length > 0,
      )
    ) {
      // Known provider history is not permission to start a replacement when
      // recovery cannot prove a unique, settled owner.
      throw new Error("runner_state_identity_mismatch: quarantine_owner_unverified");
    }
    return;
  }
  const candidate = verified[0]!;
  // Candidate enumeration can await other database reads. Revalidate the
  // selected evidence and dead owner immediately before the atomic moves.
  for (const [relativePath, expected, maxBytes] of [
    ["runner/runner-state.json", candidate.runnerBytes, NATIVE_RUNNER_STATE_MAX_BYTES],
    ["runner/codex-provider-state.json", candidate.providerBytes, NATIVE_RUNNER_STATE_MAX_BYTES],
    ["control-plane/control-plane-state.json", candidate.controlBytes, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES],
  ] as const) {
    if (
      readBoundedNativeFile(
        resolve(candidate.root, relativePath),
        maxBytes,
        "recovery_state_too_large",
      ).toString("utf8") !== expected
    ) {
      throw new Error("runner_state_identity_mismatch: recovery_evidence_changed");
    }
  }
  if (
    !localProcessDefinitelyGone(candidate.processPid) ||
    !localProcessDefinitelyGone(candidate.processGroupId, true)
  ) {
    throw new Error("runner_state_identity_mismatch: recovery_process_not_gone");
  }
  if (candidate.root !== input.scoped) {
    if (existsSync(input.scoped)) {
      if (
        !isSafeNativeStateDirectory(input.scoped) ||
        readdirSync(input.scoped).length !== 0
      )
        return;
      quarantineRunnerdStateRoot(input.scoped, "identity_indeterminate");
    }
    renameSync(candidate.root, input.scoped);
  }
  // The provider and its process group are gone and all work is settled. Seal
  // this old authority so the standard epoch rotation archives it before the
  // next run, retaining the provider's history and exact thread identity.
  const statePath = resolve(input.scoped, "runner", "runner-state.json");
  const temporary = `${statePath}.${randomUUID()}.tmp`;
  writeFileSync(
    temporary,
    // A grace-expired runner's failure cause is resolved by this proof.
    JSON.stringify({ ...candidate.runner, lifecycle: "suspended",
      ...(candidate.runner.recoverableFailure === "transport_reconnect_grace_exceeded" ? { recoverableFailure: null } : {}) }),
    { encoding: "utf8", mode: 0o600, flag: "wx" },
  );
  renameSync(temporary, statePath);
  await input.onLog?.(
    "stdout",
    `[paperclip-runner] Automatically recovered settled session from run ${candidate.runId}; preserving the existing provider thread.\n`,
  );
}

function localProcessDefinitelyGone(value: unknown, group = false): boolean {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 1)
    return false;
  try {
    process.kill(group ? -value : value, 0);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ESRCH";
  }
}

/** `undefined` when the runner never journaled, `null` when unreadable. */
function readRunnerdBootstrapJournal(root: string): Record<string, unknown> | null | undefined {
  const runnerRoot = resolve(root, "runner");
  if (!existsSync(runnerRoot)) return undefined;
  if (!isSafeNativeStateDirectory(runnerRoot)) return null;
  const statePath = resolve(runnerRoot, "runner-state.json");
  if (!existsSync(statePath)) return undefined;
  try {
    const state = record(JSON.parse(readBoundedNativeFile(statePath, NATIVE_RUNNER_STATE_MAX_BYTES,
      "runner_state_too_large").toString("utf8")));
    return state.schema === "paperclip.runner.durable.state.v1" ? state : null;
  } catch {
    return null;
  }
}

function readRunnerdControlPlaneState(root: string): Record<string, unknown> {
  return record(
    JSON.parse(
      readBoundedNativeFile(
        resolve(root, "control-plane", "control-plane-state.json"),
        NATIVE_CONTROL_PLANE_STATE_MAX_BYTES,
        "runner_durable_identity_too_large",
      ).toString("utf8"),
    ),
  );
}

/**
 * A remote runner's controller state lives in Postgres; its local root holds
 * only a fail-closed marker. Before a `bootstrap_incomplete` recovery checks
 * that root, restore the exact checkpoint so the same incomplete-bootstrap
 * proof applies. A missing checkpoint leaves the marker, which stays fail-closed.
 */
export async function restoreRemoteBootstrapCheckpointForRecovery(input: {
  db: Db; execution: NativeExecutionInput; root: string;
  restartRecovery?: NativeRestartRecoveryClaim;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
}): Promise<void> {
  const target = input.runnerExecutionTarget;
  if (input.restartRecovery?.kind !== "bootstrap_incomplete" || target?.kind !== "remote"
    || target.transport !== "sandbox" || target.runnerTask || !isSafeNativeStateDirectory(input.root)) return;
  // Preparation can create the session root before the executor opens any
  // controller state. An empty root holds no evidence; remove it so the fresh
  // bootstrap does not read it as an unreadable identity.
  if (readdirSync(input.root).length === 0) {
    try {
      rmdirSync(input.root);
      return;
    } catch (error) {
      // An entry that appeared after the read goes through the checks below.
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOENT") return;
      if (code !== "ENOTEMPTY" && code !== "EEXIST") throw error;
    }
  }
  if (readRunnerdDurableIdentity(input.root) !== null) return;
  const marker = readRunnerdDurableIdentity(input.root, true);
  if (!marker || marker.runId !== input.execution.binding.runId) return;
  await restoreNativeRunnerCheckpoint(input.db, input.execution.binding, input.root, nativeSessionKey(input.execution));
}

/**
 * A session.open timeout leaves an indeterminate root: the runner may have
 * opened a provider session after the controller stopped waiting. A same-run
 * bootstrap retry may start only from an empty root. A local root that proves
 * no turn began (the restart-recovery proof) is quarantined; any other root,
 * and any remote runner, keeps the run fail-closed.
 */
export function prepareNativeSessionOpenTimeoutRetry(execution: NativeExecutionInput, localRunner: boolean): boolean {
  if (!localRunner) return false;
  const root = scopedRunnerdStateRoot(execution);
  if (!lstatSync(root, { throwIfNoEntry: false })) return true;
  if (!isSafeNativeStateDirectory(root)) return false;
  const identity = readRunnerdDurableIdentity(root);
  if (!identity || identity.runId !== execution.binding.runId) return false;
  if (!runnerdStateProvesIncompleteBootstrap(root, { localProcesses: true })) return false;
  quarantineRunnerdStateRoot(root, "identity_indeterminate");
  return true;
}

/**
 * The pending Antigravity candidate's runner refuses every prior activation in
 * its run-scoped root. A same-run startup retry after a session.open that never
 * recorded a provider identity has nothing to adopt, so its root is retired and
 * the retry bootstraps fresh. A root whose provider state recorded an identity,
 * a turn, or anything unreadable is kept, and the runner's gate refuses it.
 */
export async function retireNeverOpenedCandidateRunRoot(execution: NativeExecutionInput, root: string): Promise<boolean> {
  if (!antigravityUsesRunScopedState(execution) || !isSafeNativeStateDirectory(root)) return false;
  const identity = readRunnerdDurableIdentity(root);
  if (!durableIdentityMatchesExecution(identity, execution)) return false;
  let state: Record<string, unknown>;
  try {
    state = record(JSON.parse(readBoundedNativeFile(resolve(root, "runner", "acpx-provider-state.json"),
      NATIVE_RUNNER_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8")));
  } catch {
    return false;
  }
  const empty = (value: unknown) => value == null || (Array.isArray(value) ? value.length === 0 : Object.keys(record(value)).length === 0);
  if (state.schema !== ACPX_PROVIDER_STATE_SCHEMA || !["prepared", "closed"].includes(String(state.lifecycle))
    || state.identity !== null || state.activeTurnId !== null || state.providerExitUnconfirmed !== false
    || state.semanticResult != null || !empty(state.pendingEvents) || !empty(state.pendingRuntimeRequests)
    || !empty(state.openSemanticCalls)) return false;
  if (!(await noLocalRunnerProcessForRun(execution.binding.runId))) return false;
  quarantineRunnerdStateRoot(root, "identity_indeterminate");
  return true;
}

export function runnerdStateProvesIncompleteBootstrap(
  root: string,
  options: { localProcesses: boolean } = { localProcesses: false },
): boolean {
  try {
    const state = readRunnerdControlPlaneState(root);
    const journal = readRunnerdBootstrapJournal(root);
    return runnerdStateIsIncompleteBootstrap(state, journal) ||
      runnerdStateIsOpenedSessionBeforeTurn(state, journal, {
        localProcesses: options.localProcesses,
        processGone: (id, group) => localProcessDefinitelyGone(id, group),
      });
  } catch {
    return false;
  }
}

const STALE_REMOTE_RUNNER_STOP_WAIT_MS = 10_000;

/**
 * The same-run bootstrap reuses the run's sandbox. A runner from the
 * interrupted attempt can still be alive there (its reconnect grace is
 * minutes) and still hold the runner ingress port, so the new runner would fail
 * with runner_ingress_bind_conflict. Stop that exact runner first, using the
 * same verified identity marker and process check as reattachment, which only
 * signals a process whose identity matches this run. Best effort: if no prior
 * runner can be verified there is nothing to stop, and a remaining conflict is
 * still caught by the bounded same-run bootstrap retry.
 */
const provenRemoteBootstrapRestarts = new Map<string, "absent_confirmed" | "stopped" | "killed">();

export function noteRemoteBootstrapRestartProven(runId: string, stopped: "absent_confirmed" | "stopped" | "killed"): void {
  provenRemoteBootstrapRestarts.set(runId, stopped);
}

type RemoteBootstrapRestartProofOutcome = Awaited<ReturnType<typeof stopStaleRemoteRunnerBeforeBootstrap>>;
const REMOTE_BOOTSTRAP_RESTART_PROOF_OUTCOME_LIMIT = 1_000;
const remoteBootstrapRestartProofOutcomes = new Map<string, RemoteBootstrapRestartProofOutcome>();

export function recordRemoteBootstrapRestartProof(runId: string,
  stopped: RemoteBootstrapRestartProofOutcome): boolean {
  provenRemoteBootstrapRestarts.delete(runId);
  remoteBootstrapRestartProofOutcomes.delete(runId);
  remoteBootstrapRestartProofOutcomes.set(runId, stopped);
  if (remoteBootstrapRestartProofOutcomes.size > REMOTE_BOOTSTRAP_RESTART_PROOF_OUTCOME_LIMIT) {
    const oldest = remoteBootstrapRestartProofOutcomes.keys().next().value;
    if (oldest !== undefined) remoteBootstrapRestartProofOutcomes.delete(oldest);
  }
  if (stopped !== "absent_confirmed" && stopped !== "stopped" && stopped !== "killed") return false;
  provenRemoteBootstrapRestarts.set(runId, stopped);
  return true;
}

/**
 * The controller checkpoint proof read before this server registers its own
 * controller for the run. A new controller rewrites that checkpoint with its
 * own bootstrap commands, so a later read would no longer describe what the
 * interrupted runner received.
 */
const claimTimeRemoteBootstrapProofs = new Map<string, string>();

export async function captureClaimTimeRemoteBootstrapProof(input: {
  db: Pick<Db, "select">;
  execution: NativeExecutionInput;
  restartRecovery?: NativeRestartRecoveryClaim;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
}): Promise<void> {
  const runId = input.execution.binding.runId;
  claimTimeRemoteBootstrapProofs.delete(runId);
  const target = input.runnerExecutionTarget;
  if (input.restartRecovery?.kind !== "bootstrap_incomplete" || input.restartRecovery.runId !== runId
    || target?.kind !== "remote" || target.transport !== "sandbox" || target.runnerTask) return;
  const evidence = await nativeRunnerCheckpointRemoteBootstrapEvidence(input.db, input.execution.binding,
    nativeSessionKey(input.execution));
  if (evidence) claimTimeRemoteBootstrapProofs.set(runId, evidence.runnerInstanceId);
}

export function claimTimeRemoteBootstrapProofHolds(runId: string, runnerInstanceId: unknown): boolean {
  return typeof runnerInstanceId === "string" && claimTimeRemoteBootstrapProofs.get(runId) === runnerInstanceId;
}

export function hasRemoteBootstrapRestartProof(runId: string): boolean {
  return provenRemoteBootstrapRestarts.has(runId);
}

export function takeRemoteBootstrapRestartProof(runId: string): boolean {
  return provenRemoteBootstrapRestarts.delete(runId);
}

export function remoteBootstrapRestartRefusalDiagnostic(input: {
  restartKind: string | null;
  sameRun: boolean;
  providerUnopened: boolean;
  runId: string;
}): string {
  if (input.restartKind !== "bootstrap_incomplete") return "";
  const proof = hasRemoteBootstrapRestartProof(input.runId)
    ? "held"
    : remoteBootstrapRestartProofOutcomes.get(input.runId) ?? "not_recorded";
  remoteBootstrapRestartProofOutcomes.delete(input.runId);
  return `; bootstrap_restart=${input.sameRun ? "same_run" : "other_run"},`
    + `provider=${input.providerUnopened ? "unopened" : "opened"},proof=${proof}`;
}

export async function stopStaleRemoteRunnerBeforeBootstrap(input: {
  execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  identity: Record<string, unknown>;
  runId?: string;
  onLog?: (stream: "stdout" | "stderr", chunk: string) => Promise<void>;
}, options: {
  verify?: typeof verifyRemoteRunnerReattachment;
  waitMs?: number;
  pollMs?: number;
} = {}): Promise<"no_prior_runner" | "absent_confirmed" | "stopped" | "killed" | "stop_failed" | "stop_unproven"> {
  const target = input.runnerExecutionTarget;
  if (target?.kind !== "remote" || target.transport !== "sandbox" || !target.runner) return "no_prior_runner";
  const providerLeaseId = target.sandboxLeaseAcquisition?.providerLeaseId;
  if (!providerLeaseId) return "no_prior_runner";
  const runId = input.runId ?? input.execution.binding.runId;
  const verify = options.verify ?? verifyRemoteRunnerReattachment;
  let runner: Awaited<ReturnType<typeof verifyRemoteRunnerReattachment>>;
  try {
    runner = await verify({
      claim: { runId, remote: { providerLeaseId, remoteCwd: target.remoteCwd } },
      target, identity: input.identity, runId, normalizedSessionId: nativeSessionKey(input.execution),
    });
  } catch (error) {
    // No runner with this run's exact identity and generation is alive here.
    return error instanceof RemoteRunnerRecoveryError && error.remoteRunnerRecovery.reason === "process_not_running"
      ? "absent_confirmed" : "stop_unproven";
  }
  try {
    let outcome: "stopped" | "killed" = "stopped";
    if (await runner.signal("SIGTERM")) {
      const deadline = Date.now() + (options.waitMs ?? STALE_REMOTE_RUNNER_STOP_WAIT_MS);
      while (Date.now() < deadline && await runner.isAlive()) {
        await new Promise(done => setTimeout(done, options.pollMs ?? 500));
      }
      if (await runner.isAlive()) {
        await runner.signal("SIGKILL");
        outcome = "killed";
        const killDeadline = Date.now() + (options.waitMs ?? STALE_REMOTE_RUNNER_STOP_WAIT_MS);
        while (Date.now() < killDeadline && await runner.isAlive()) {
          await new Promise(done => setTimeout(done, options.pollMs ?? 500));
        }
        if (await runner.isAlive()) return "stop_failed";
      }
    }
    await input.onLog?.("stdout", `[paperclip-runner] Stopped the interrupted runner ${runner.pid} before restarting the bootstrap.\n`);
    return outcome;
  } catch (error) {
    await input.onLog?.("stderr", `[paperclip-runner] Could not stop the interrupted runner before restarting the bootstrap: ${
      error instanceof Error ? error.message : String(error)}\n`);
    return "stop_failed";
  }
}

/** Resolve and stop (or confirm absent) the exact remote runner identity before continuity archiving. */
async function stopRemoteRunnerForReplacement(input: {
  execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  root: string;
  durableIdentity: Record<string, unknown> | null;
  stagedRecovery: NativeStagedAttachmentRecovery | null;
  onLog?: (stream: "stdout" | "stderr", chunk: string) => Promise<void>;
}): Promise<Awaited<ReturnType<typeof stopStaleRemoteRunnerBeforeBootstrap>>> {
  const target = input.runnerExecutionTarget;
  if (target?.kind !== "remote" || target.transport !== "sandbox" || !target.runner) return "no_prior_runner";
  if (!target.sandboxLeaseAcquisition?.providerLeaseId) return "no_prior_runner";

  if (!input.stagedRecovery) {
    const latestIdentity = readRunnerdDurableIdentity(input.root) ?? input.durableIdentity;
    return stopStaleRemoteRunnerBeforeBootstrap({
      execution: input.execution,
      runnerExecutionTarget: target,
      identity: latestIdentity ?? {},
      onLog: input.onLog,
    });
  }

  let latestControlPlane: Record<string, unknown> | null;
  try {
    latestControlPlane = readSafeRunnerdControlPlaneState(input.root);
  } catch {
    return "stop_unproven";
  }

  const staged = input.stagedRecovery;
  const matchesIdentity = (candidate: Record<string, unknown> | null, expected: DurableRecoveryIdentity) =>
    candidate !== null && REMOTE_RUNNER_IDENTITY_FIELDS.every(
      field => typeof candidate[field] === "string" && candidate[field].length > 0 && candidate[field] === expected[field],
    );

  let runnerState: Record<string, unknown>;
  try {
    runnerState = await readRemoteRunnerState({
      runner: target.runner,
      stateDirectory: remoteRunnerStateDirectory(target.remoteCwd, staged.sourceIdentity.normalizedSessionId),
    });
  } catch {
    return "stop_unproven";
  }

  const warm = latestControlPlane
    ? inspectWarmRunTransition({
        controlPlaneState: latestControlPlane,
        runnerState,
        expectedNewIdentity: staged.targetIdentity,
        expectedRunnerVersion: staged.runnerVersion,
        expectedRunnerDigest: staged.runnerDigest,
      })
    : null;
  const hasWarmEvidence = (state: Record<string, unknown> | null) =>
    state !== null && (state.warmTransition != null || isWarmTransitionSchema(state));
  if (!warm && (hasWarmEvidence(latestControlPlane) || hasWarmEvidence(runnerState))) {
    return "stop_unproven";
  }

  const latestControlIdentity = latestControlPlane ? record(latestControlPlane.identity) : null;
  const activatedTarget =
    matchesIdentity(latestControlIdentity, staged.targetIdentity) &&
    (latestControlPlane?.stagedRunAttachment == null ||
      inspectStagedRunAttachment(latestControlPlane, staged.targetIdentity) !== null) &&
    matchesIdentity(runnerState, staged.targetIdentity)
      ? staged.targetIdentity
      : null;

  const verificationIdentity = warm?.runnerIdentity
    ?? activatedTarget
    ?? (matchesIdentity(runnerState, staged.protocolIdentity) ? staged.protocolIdentity : null);
  if (!verificationIdentity) return "stop_unproven";

  return stopStaleRemoteRunnerBeforeBootstrap({
    execution: input.execution,
    runnerExecutionTarget: target,
    identity: { ...verificationIdentity },
    runId: verificationIdentity.runId,
    onLog: input.onLog,
  });
}

/**
 * A refused reattachment whose Runner process is proven gone records whether
 * this run's controller journal proves that no turn command was ever issued.
 * The controller writes each turn command there before sending it, so only
 * that positive record (never an absence of run events) allows an automatic
 * relaunch that cannot repeat provider work.
 */
export function withRemoteRunnerTurnProof(error: unknown, root: string): unknown {
  const diagnostic = readRemoteRunnerRecoveryError(error);
  if (diagnostic?.stage !== "process_verification" || diagnostic.reason !== "process_not_running" ||
      !runnerdStateProvesNoRemoteTurnCommand(root)) return error;
  return attachRemoteRunnerRecoveryDiagnostic(error, { ...diagnostic, providerTurnIssued: false });
}

/** The remote controller record proves its runner was never sent a turn. */
export function runnerdStateProvesNoRemoteProviderTurn(root: string): boolean {
  try {
    return runnerdStateHasNoProviderTurn(readRunnerdControlPlaneState(root));
  } catch {
    return false;
  }
}

function runnerdStateProvesNoRemoteTurnCommand(root: string): boolean {
  try {
    return runnerdStateHasNoTurnCommand(readRunnerdControlPlaneState(root));
  } catch {
    return false;
  }
}

function runnerdStateProvesUnconnectedAuthority(
  root: string,
  expected: UnconnectedAuthorityIdentity,
): boolean {
  try {
    return runnerdStateIsUnconnectedAuthority(readRunnerdControlPlaneState(root), expected);
  } catch {
    return false;
  }
}

function unconnectedAuthorityIdentity(
  identity: Record<string, unknown>,
  runId: string,
  normalizedSessionId: string,
): UnconnectedAuthorityIdentity {
  return {
    runId,
    normalizedSessionId,
    runnerInstanceId: String(identity.runnerInstanceId ?? ""),
    environmentLeaseId: String(identity.environmentLeaseId ?? ""),
    turnId: String(identity.turnId ?? ""),
    itemId: String(identity.itemId ?? ""),
  };
}

function runnerdStateProvesUnconnectedBootstrap(root: string): boolean {
  try {
    return runnerdStateIsUnconnectedBootstrap(readRunnerdControlPlaneState(root));
  } catch {
    return false;
  }
}

function isSafeNativeStateDirectory(path: string): boolean {
  if (!existsSync(path)) return false;
  const stats = lstatSync(path);
  return stats.isDirectory() && !stats.isSymbolicLink();
}

type RunnerdDurableIdentity = Record<string, unknown> & {
  runId: string;
  normalizedSessionId: string;
  runnerInstanceId: string;
  environmentLeaseId: string;
};

function readRunnerdControllerAckedSourceSeq(root: string): number | null {
  const statePath = resolve(root, "control-plane", "control-plane-state.json");
  if (!isSafeNativeStateDirectory(root) || !existsSync(statePath)) return null;
  try {
    const acked = record(JSON.parse(readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES,
      "runner_durable_identity_too_large").toString("utf8"))).ackedSourceSeq;
    return typeof acked === "number" && Number.isSafeInteger(acked) && acked >= 0 ? acked : null;
  } catch {
    return null;
  }
}

function readSafeRunnerdControlPlaneState(root: string): Record<string, unknown> | null {
  if (!isSafeNativeStateDirectory(root)) return null;
  const controlPlaneRoot = resolve(root, "control-plane");
  if (!isSafeNativeStateDirectory(controlPlaneRoot)) return null;
  if (!existsSync(resolve(controlPlaneRoot, "control-plane-state.json"))) return null;
  return readRunnerdControlPlaneState(root);
}

function readRunnerdDurableIdentity(
  root: string,
  allowExternal = false,
): Record<string, unknown> | null {
  try {
    const state = readSafeRunnerdControlPlaneState(root);
    if (!state) return null;
    if (state.schema === "paperclip.runner.durable.control-plane-state.staged-attachment.v1") {
      const staged = inspectStagedRunAttachment(state);
      if (!staged) throw new Error("native_runner_staged_attachment_binding_mismatch");
      return { ...staged.sourceIdentity };
    }
    if (!RUNNERD_CONTROL_PLANE_STATE_SCHEMAS.has(String(state.schema)) &&
        !(allowExternal && state.schema === "paperclip.runner.external-control-plane-state.v1")) return null;
    return record(state.identity);
  } catch {
    return null;
  }
}

function readStagedRunnerdAttachment(root: string) {
  const path = resolve(root, "control-plane", "control-plane-state.json");
  if (!existsSync(path)) return null;
  let state: Record<string, unknown>;
  try {
    state = record(JSON.parse(readBoundedNativeFile(path, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES,
      "runner_durable_identity_too_large").toString("utf8")));
  } catch {
    // Detection must not preempt the existing forward-evidence fence or
    // unreadable legacy identity quarantine. Neither path admits this state.
    return null;
  }
  if (state.stagedRunAttachment === undefined &&
      state.schema !== "paperclip.runner.durable.control-plane-state.staged-attachment.v1") return null;
  const staged = inspectStagedRunAttachment(state);
  if (!staged) throw new Error("native_runner_staged_attachment_binding_mismatch");
  return staged;
}

/** A staged attachment has not published a target session. Re-establish its
 * exact source and target from private durable evidence before any remote RPC. */
type NativePreparedExecutionAdmission = Readonly<{ admissionSha256: string; preparedSha256: string }>;

async function verifyStagedAttachmentRestart(input: {
  db: Db; execution: NativeExecutionInput; restartRecovery?: NativeRestartRecoveryClaim;
  preparedExecutionAdmission?: NativePreparedExecutionAdmission;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
}, expected?: NativeStagedAttachmentRecovery,
check: NativeStagedAttachmentCheck = "restart_proof"): Promise<NativeStagedAttachmentRecovery | null> {
  const root = scopedRunnerdStateRoot(input.execution);
  const localStage = readStagedRunnerdAttachment(root);
  const staged = expected ?? localStage;
  if (!staged) return null;
  const deny = (refusedBy: NativeStagedAttachmentRefusal[]): never => {
    throw nativeStagedAttachmentRefusal({ check, refusedBy });
  };
  const target = input.runnerExecutionTarget;
  const claimedRemote = input.restartRecovery?.kind === "reattach_remote_runner" &&
    input.restartRecovery.remote.kind !== "plugin_task" ? input.restartRecovery.remote : null;
  const sandboxTarget = target?.kind === "remote" && target.transport === "sandbox" && !target.runnerTask ? target : null;
  const targetRefusals: NativeStagedAttachmentRefusal[] = [];
  if (!claimedRemote) targetRefusals.push("restart_not_remote_reattach");
  if (!sandboxTarget) targetRefusals.push("target_not_sandbox_runner");
  else {
    if (sandboxTarget.sandboxLeaseAcquisition?.outcome === "replacement") targetRefusals.push("sandbox_replaced");
    if (claimedRemote && claimedRemote.providerLeaseId !== sandboxTarget.sandboxLeaseAcquisition?.providerLeaseId) {
      targetRefusals.push("provider_lease_changed");
    }
    if (claimedRemote && claimedRemote.remoteCwd !== sandboxTarget.remoteCwd) targetRefusals.push("remote_cwd_changed");
  }
  if (targetRefusals.length) return deny(targetRefusals);
  const [current] = await input.db.select().from(heartbeatRuns).where(and(
    eq(heartbeatRuns.id, input.execution.binding.runId), eq(heartbeatRuns.companyId, input.execution.binding.companyId),
    eq(heartbeatRuns.agentId, input.execution.binding.agentId), eq(heartbeatRuns.nativeIssueId, input.execution.binding.issueId)));
  const header = await loadNativeRunnerCheckpointHeader(input.db, input.execution.binding);
  const runRefusals: NativeStagedAttachmentRefusal[] = [];
  if (!current || current.status !== "running") runRefusals.push("run_not_running");
  if (!header) runRefusals.push("checkpoint_header_missing");
  if (!current || current.status !== "running" || !header) return deny(runRefusals);
  const verified = await resolveNativeStagedAttachmentRecovery({ db: input.db, currentRun: current, header,
    expectedTarget: staged.targetIdentity,
    matchesExecution: (previous, execution) => nativeSessionScopeKey(previous) === nativeSessionScopeKey(execution) &&
      nativeSessionConfigDigest(previous, "remote") === nativeSessionConfigDigest(execution, "remote"),
  });
  if (!verified) return deny(["recovery_unresolved"]);
  const executionSha256 = nativeSha256(input.execution);
  const proofRefusals: NativeStagedAttachmentRefusal[] = [];
  if (nativeSha256(verified.currentExecution) !== (input.preparedExecutionAdmission?.admissionSha256 ?? executionSha256)) {
    proofRefusals.push("admission_changed");
  }
  if (input.preparedExecutionAdmission && executionSha256 !== input.preparedExecutionAdmission.preparedSha256) {
    proofRefusals.push("preparation_changed");
  }
  if (verified.templateDigest !== staged.templateDigest) proofRefusals.push("template_changed");
  if (nativeSha256(verified.sourceIdentity) !== nativeSha256(staged.sourceIdentity)) proofRefusals.push("source_identity_changed");
  if (proofRefusals.length) return deny(proofRefusals);
  if (localStage && nativeSha256(readStagedRunnerdAttachment(root)) !== nativeSha256(localStage)) return deny(["local_stage_changed"]);
  return verified;
}

function durableIdentityMatchesExecution(
  identity: Record<string, unknown> | null,
  execution: NativeExecutionInput,
): boolean {
  return Boolean(
    identity &&
    identity.runId === execution.binding.runId &&
    durableIdentityMatchesSession(identity, execution),
  );
}

function durableIdentityMatchesSession(
  identity: Record<string, unknown> | null,
  execution: NativeExecutionInput,
): identity is RunnerdDurableIdentity {
  return Boolean(
    identity &&
    identity.normalizedSessionId === nativeSessionKey(execution) &&
    typeof identity.runId === "string" &&
    identity.runId.length > 0 &&
    typeof identity.runnerInstanceId === "string" &&
    identity.runnerInstanceId.length > 0 &&
    typeof identity.environmentLeaseId === "string" &&
    identity.environmentLeaseId.length > 0,
  );
}

/**
 * Pre-v2 state is migrated for an exact active run, or for a suspended prior
 * run whose persisted, validated execution input proves the same full native
 * session scope. Ambiguous company/session-only state can never be claimed by
 * another agent, workspace, or provider profile.
 */
function runnerdStateRoot(execution: NativeExecutionInput): string {
  const scoped = scopedRunnerdStateRoot(execution);
  if (existsSync(scoped)) {
    if (!isSafeNativeStateDirectory(scoped)) {
      throw new Error("runner_state_directory_unsafe");
    }
    return scoped;
  }
  if (antigravityUsesRunScopedState(execution)) return scoped;
  for (const legacy of [
    legacyCompanyRunnerdStateRoot(execution),
    legacyRunnerdStateRoot(execution),
  ]) {
    const migrated = migrateLegacyRunnerdStateRoot({
      legacy,
      scoped,
      execution,
    });
    if (migrated) return migrated;
  }
  return scoped;
}

function loadRunnerdDurableBinding(
  execution: NativeExecutionInput,
  transition?: VerifiedWarmTransitionBinding,
): {
  runnerInstanceId: string;
  environmentLeaseId: string;
} | null {
  if (transition) {
    if (
      readWarmTransitionSnapshot(runnerdStateRoot(execution))
        .stateFingerprint !== transition.stateFingerprint
    ) {
      throw new Error("native_runner_warm_transition_recovery_unproven");
    }
    return transition;
  }
  const identity = readRunnerdDurableIdentity(runnerdStateRoot(execution));
  // The run id is intentionally different during a continuation. Reuse only
  // the verified runner/lease binding from the same company-scoped durable
  // session root; rotateAuthorityEpoch then requires that exact binding
  // before it can archive the prior per-run authority.
  if (!durableIdentityMatchesSession(identity, execution)) return null;
  return {
    runnerInstanceId: identity.runnerInstanceId,
    environmentLeaseId: identity.environmentLeaseId,
  };
}

function nativeSessionConfigDigest(
  execution: NativeExecutionInput,
  executionTargetKind: "local" | "remote" = "local",
  legacyProjectlessRunId?: string,
  recordedToolContractFingerprint?: string,
): string {
  const executionLocation = {
    executionKind: "local_process",
    // Use the same workspace identity as the durable session scope. For a
    // projectless task, executionWorkspaceId is a per-run placeholder, not a
    // workspace change. Real workspace/provider/policy changes still fence
    // retained processes and checkpoints through the rest of this digest.
    workspaceId:
      execution.binding.executionWorkspaceId === execution.binding.runId
        ? (legacyProjectlessRunId ?? nativeSessionWorkspaceScope(execution))
        : execution.binding.executionWorkspaceId,
    cwd: execution.workspace.cwd,
  };
  return `sha256:${createHash("sha256")
    .update(
      JSON.stringify({
        companyId: execution.binding.companyId,
        ...(execution.binding.agentKeyId ? { agentKeyId: execution.binding.agentKeyId } : {}),
        normalizedSessionId: nativeSessionKey(execution),
        executionLocation,
        provider: execution.provider,
        driverKind: execution.session.driverKind,
        lifecyclePolicy: execution.session.lifecyclePolicy,
        ...("homeMode" in execution ? { homeMode: execution.homeMode } : {}),
        executionMode:
          "executionMode" in execution ? execution.executionMode : "default",
        runtimeContextDigest:
          "runtimeContext" in execution
            ? execution.runtimeContext.aggregateDigest
            : null,
        // Provider threads retain their tool declarations across resume. Bump
        // this revision whenever the server-authorized native tool surface
        // changes so an older thread is rotated instead of falsely resuming
        // without newly required tools.
        nativeToolContractFingerprint:
          recordedToolContractFingerprint ?? nativeToolContractFingerprintForTarget(executionTargetKind, execution.provider.kind),
        runtimeContract: nativeRuntimeContractForProvider(execution.provider),
      }),
    )
    .digest("hex")}`;
}

function matchesRemoteWarmExecution(
  previous: NativeExecutionInput,
  current: NativeExecutionInput,
  toolRefreshOnResume?: boolean,
): boolean {
  if (nativeSessionScopeKey(previous) !== nativeSessionScopeKey(current)) return false;
  const currentDigest = nativeSessionConfigDigest(current, "remote");
  if (nativeSessionConfigDigest(previous, "remote") === currentDigest) return true;
  return toolRefreshOnResume === true && "runtimeContext" in previous && "runtimeContext" in current &&
    nativeRuntimeContextsMatch(previous.runtimeContext, current.runtimeContext, toolRefreshOnResume) &&
    nativeSessionConfigDigest({ ...previous, runtimeContext: current.runtimeContext }, "remote") === currentDigest;
}

export function nativeControllerMigrationDescriptor(execution: NativeExecutionInput, recordedToolContractFingerprint: unknown) {
  if (typeof recordedToolContractFingerprint !== "string" || !/^sha256:[a-f0-9]{64}$/.test(recordedToolContractFingerprint)) {
    throw new Error("native_controller_migration_tool_contract_missing");
  }
  return {
    root: scopedRunnerdStateRoot(execution),
    supervisorPath: resolve(resolvePaperclipInstanceRoot(), "runtime", "paperclip-runner", "sessions",
      `${createHash("sha256").update(nativeSessionScopeKey(execution)).digest("hex")}.json`),
    configDigest: nativeSessionConfigDigest(execution, "remote", undefined, recordedToolContractFingerprint),
  };
}

function idleWarmNativeSessionOwnerRunId(input: {
  execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  ignoreWarmOwner?: boolean;
}): string | undefined {
  if (input.ignoreWarmOwner || input.execution.session.lifecyclePolicy.mode !== "warm") return undefined;
  const entry = warmNativeSessions.get(nativeSessionScopeKey(input.execution));
  if (!entry || (entry.busy && entry.instructionPreparationRunId !== input.execution.binding.runId)) return undefined;
  const environmentId = input.runnerExecutionTarget?.environmentId ?? null;
  return entry.companyId === input.execution.binding.companyId && entry.environmentId === environmentId
    ? entry.runId
    : undefined;
}

async function restorePerTurnRunnerdController(input: {
  db: Db; execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  restartRecovery?: NativeRestartRecoveryClaim;
}): Promise<void> {
  if ((input.restartRecovery && input.restartRecovery.kind !== "bootstrap_incomplete") ||
      input.runnerExecutionTarget?.kind !== "remote" ||
      input.execution.session.lifecyclePolicy.mode !== "per_turn") return;
  const root = scopedRunnerdStateRoot(input.execution);
  if (input.restartRecovery) {
    const prior = readRunnerdDurableIdentity(root) ?? readRunnerdDurableIdentity(root, true);
    if (!prior || prior.runId === input.execution.binding.runId) return;
  }
  const retiredContinuityBreak = hasRetiredSessionContinuityBreak(root, input.execution);
  if (!retiredContinuityBreak) {
    await restoreDurableHarnessForExecution(input.db, input.execution, root);
  }
  const identity = readRunnerdDurableIdentity(root);
  const reference = identity ?? readRunnerdDurableIdentity(root, true);
  if (!reference) {
    if (existsSync(resolve(root, "control-plane", "control-plane-state.json"))) return;
    if (!await restoreNativeControllerProjections(input.db, input.execution, root, {
      allowLocalUnsupportedFallback: retiredContinuityBreak,
    })) return;
    if (retiredContinuityBreak) {
      await restoreDurableHarnessForExecution(input.db, input.execution, root);
    }
  } else {
    if (!durableIdentityMatchesSession(reference, input.execution)) return;
    if (identity?.runId === input.execution.binding.runId) return;
    const referenceBytes = readBoundedNativeFile(resolve(root, "control-plane", "control-plane-state.json"),
      NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8");
    if (reference.runId === input.execution.binding.runId) {
      const checkpoint = await loadNativeRunnerCheckpoint(input.db, input.execution.binding);
      if (!checkpoint) throw new Error("native_runner_checkpoint_missing");
      const scratch = mkdtempSync(join(tmpdir(), "paperclip-current-controller-"));
      try {
        checkpoint.restoreSessionDirectory(scratch);
        const saved = readRunnerdDurableIdentity(scratch);
        if (["runId", "runnerInstanceId", "environmentLeaseId", "normalizedSessionId", "turnId", "itemId"]
          .some(key => saved?.[key] !== reference[key])) throw new Error("native_runner_checkpoint_binding_mismatch");
        if (readBoundedNativeFile(resolve(root, "control-plane", "control-plane-state.json"),
          NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8") !== referenceBytes) {
          throw new Error("native_runner_checkpoint_projection_held:journal_changed");
        }
        checkpoint.restoreSessionDirectory(root);
      } finally { rmSync(scratch, { recursive: true, force: true }); }
      return;
    }
    const recovered = await resolveNativeControllerRecovery(input.db, {
      ...input.execution.binding, currentRunId: input.execution.binding.runId, normalizedSessionId: nativeSessionKey(input.execution),
    });
    if (recovered.kind === "recoverable") {
      await refreshFinishedPerTurnRunnerdProjection(input, root, reference, recovered.checkpoint.runId, !identity, referenceBytes);
    } else {
      if (recovered.kind === "waiting_for_owner") throw new NativeControllerRecoveryWaitingError(recovered.deadline);
      if (recovered.kind !== "unsupported" && recovered.kind !== "no_prior_execution") {
        throw new Error(`native_controller_recovery_${recovered.kind}:${"reason" in recovered ? recovered.reason : "prior_reference"}`);
      }
      const restored = await restoreNativeRunnerCheckpoint(input.db,
        { companyId: input.execution.binding.companyId, issueId: input.execution.binding.issueId, runId: reference.runId },
        root, nativeSessionKey(input.execution));
      if (!restored && !identity) throw new Error("native_runner_checkpoint_missing");
    }
  }
  await restoreRemoteSuspendedRunnerCheckpoint(input, root);
}

async function refreshFinishedPerTurnRunnerdProjection(
  input: Parameters<typeof restorePerTurnRunnerdController>[0], root: string, reference: RunnerdDurableIdentity, sourceRunId: string, external: boolean, referenceBytes: string,
): Promise<void> {
  const refuse = (reason: string): never => { throw new Error(`native_runner_checkpoint_projection_held:${reason}`); };
  await input.db.transaction(async tx => {
    await lockSourceRecoveryCoordinators(tx, input.execution.binding.companyId,
      [reference.runId, sourceRunId, input.execution.binding.runId]);
    const recovered = await resolveNativeControllerRecovery(tx as unknown as Db, {
      ...input.execution.binding, currentRunId: input.execution.binding.runId, normalizedSessionId: nativeSessionKey(input.execution),
    });
    if (recovered.kind !== "recoverable" || recovered.checkpoint.runId !== sourceRunId) return refuse("source_changed");
    const scratch = mkdtempSync(join(tmpdir(), "paperclip-controller-projection-"));
    const sourceRoot = resolve(scratch, "source"), oldRoot = resolve(scratch, "prior");
    try {
      recovered.checkpoint.restoreSessionDirectory(sourceRoot);
      const sourceIdentity = readRunnerdDurableIdentity(sourceRoot);
      if (!durableIdentityMatchesSession(sourceIdentity, input.execution) || sourceIdentity.runId !== sourceRunId) return refuse("source_identity");
      const statePath = resolve(root, "control-plane", "control-plane-state.json");
      const sourceBytes = readBoundedNativeFile(resolve(sourceRoot, "control-plane", "control-plane-state.json"),
        NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8");
      const originalBytes = readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8");
      if (originalBytes !== referenceBytes) return refuse("journal_changed");
      if (!external && sourceRunId === reference.runId && originalBytes === sourceBytes) return;
      let projectedControlBytes: string | undefined;
      if (external) {
        const marker = record(JSON.parse(originalBytes));
        if (marker.schema !== "paperclip.runner.external-control-plane-state.v1" ||
          ["runId", "runnerInstanceId", "environmentLeaseId", "normalizedSessionId", "turnId", "itemId"]
            .some(key => record(marker.identity)[key] !== reference[key])) return refuse("prior_identity");
        if (sourceRunId === reference.runId) {
          if (["runId", "runnerInstanceId", "environmentLeaseId", "normalizedSessionId", "turnId", "itemId"]
            .some(key => sourceIdentity[key] !== reference[key])) return refuse("prior_identity");
          if (readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8") !== referenceBytes) {
            return refuse("journal_changed");
          }
          recovered.checkpoint.restoreSessionDirectory(root);
          return;
        }
        const previous = await loadNativeRunnerCheckpoint(tx as unknown as Db, { ...input.execution.binding, runId: reference.runId });
        if (!previous) return refuse("prior_checkpoint_missing");
        previous.restoreSessionDirectory(oldRoot);
        const previousIdentity = readRunnerdDurableIdentity(oldRoot);
        if (["runId", "runnerInstanceId", "environmentLeaseId", "normalizedSessionId", "turnId", "itemId"]
          .some(key => previousIdentity?.[key] !== reference[key])) return refuse("prior_identity");
        projectedControlBytes = readBoundedNativeFile(resolve(oldRoot, "control-plane", "control-plane-state.json"),
          NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8");
      }
      const oldProof = await inspectFinishedPerTurnRunnerdOwner({ ...input, db: tx as unknown as Db, root, identity: reference, projectedControlBytes });
      if (!oldProof.finished) return refuse(oldProof.refused);
      const sourceProof = await inspectFinishedPerTurnRunnerdOwner({ ...input, db: tx as unknown as Db, root: sourceRoot, identity: sourceIdentity });
      if (!sourceProof.finished) return refuse(`source_${sourceProof.refused}`);
      if (reference.runId !== sourceRunId && oldProof.run.createdAt >= sourceProof.run.createdAt) return refuse("source_not_newer");
      for (const run of [oldProof.run, sourceProof.run]) {
        let previous: NativeExecutionInput;
        try { previous = parseNativeExecutionInput(record(run.runnerProfileJson).nativeExecutionInput); }
        catch { return refuse("source_scope"); }
        if (previous.binding.runId !== run.id || nativeSessionScopeKey(previous) !== nativeSessionScopeKey(input.execution)) {
          return refuse("source_scope");
        }
      }
      const sourceChanged = await sourceProof.recheck(), oldChanged = await oldProof.recheck();
      if (sourceChanged || oldChanged) return refuse(sourceChanged ?? oldChanged!);
      if (readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8") !== referenceBytes) {
        return refuse("journal_changed");
      }
      const archiveParent = resolve(root, "continuity-breaks");
      mkdirSync(archiveParent, { recursive: true, mode: 0o700 });
      if (!isSafeNativeStateDirectory(archiveParent)) return refuse("archive_unsafe");
      const archivedAt = Date.now(), archiveRoot = resolve(archiveParent, `${archivedAt}-${randomUUID()}`);
      mkdirSync(archiveRoot, { mode: 0o700 });
      renameSync(resolve(root, "control-plane"), resolve(archiveRoot, "control-plane"));
      recovered.checkpoint.restoreSessionDirectory(root);
      noteNativeRunnerEvidence(archivedAt);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });
}

/** The controller checkpoint and Runner lifecycle have separate authorities.
 * Rehydrate a missing suspension receipt before choosing live warm adoption.
 * Exported for the provider-boundary regression only. */
export async function restoreRemoteSuspendedRunnerCheckpoint(input: {
  db: Db; execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
}, root: string): Promise<void> {
  const target = input.runnerExecutionTarget;
  const prior = readRunnerdDurableIdentity(root);
  // PRP and lifecycle evidence have different owners. A failed remote read can
  // leave a valid PRP projection, so its presence must not suppress this retry.
  // Never overwrite contradictory local Runner evidence with a remote receipt.
  if (target?.kind !== "remote" || target.transport !== "sandbox" || target.sandboxLeaseAcquisition?.outcome !== "resumed"
    || !durableIdentityMatchesSession(prior, input.execution) || prior.runId === input.execution.binding.runId
    || runnerdAuthorityLifecycle(root, prior) !== "absent") return;
  if (!target.runnerTask && target.sandboxLeaseAcquisition.providerLeaseId && await priorRemoteSandboxLeasesEnded(input.db, {
    companyId: input.execution.binding.companyId,
    runId: prior.runId,
    currentProviderLeaseId: target.sandboxLeaseAcquisition.providerLeaseId,
  })) return;
  let state: Record<string, unknown>;
  // A Runner left in an abandoned allocation is never adopted live: the new
  // execution restored the last save into its own root of the same sandbox.
  let movedAllocation = false;
  if (target.runnerTask) {
    // The admitted task owner binds this read to the surviving physical task;
    // its suspended identity still belongs to the previous business turn.
    const result = environmentTaskResultSchema.parse(await target.runnerTask({ kind: "read_state", identity: prior }));
    if (result.kind !== "state") throw new Error("Plugin Runner checkpoint unavailable");
    state = result.state;
  } else {
    if (!target.runner) throw new Error("native_controller_recovery_dependency_unavailable:runner_state_reader");
    // The retained Runner wrote under its own lease's directory, which differs
    // from this target when the workspace moved within the same sandbox.
    const retained = await assertNativeRetainedSandboxBinding(input.db, { ...input.execution.binding, runId: prior.runId, target });
    movedAllocation = retained.remoteCwd !== target.remoteCwd;
    state = await readRemoteRunnerState({ runner: target.runner,
      stateDirectory: remoteRunnerStateDirectory(retained.remoteCwd, nativeSessionKey(input.execution)) });
  }
  await reconcileControllerJournalWithRunner({ ...controllerProjectionInput(input, { runId: prior.runId, issueId: input.execution.binding.issueId }), runnerState: state });
  // A running warm source keeps the existing live-adoption identity, idle,
  // controller-fencing and physical-process checks. Only suspension is cached.
  if (!movedAllocation && input.execution.session.lifecyclePolicy.mode === "warm" && state.lifecycle !== "suspended") return;
  if (!readsControlPlaneSuspendSettlement(state, root)) {
    throw new Error("native_controller_recovery_missing_evidence:runner_not_settled");
  }
  savePluginRunnerCheckpoint(root, state, prior);
}

/**
 * Only staged follow-ups (which persist `stagedRunAttachment`) carry the client
 * cleanup step that clears `pendingProviderCleanup` and drops unexecuted probes.
 * Non-staged checkpoint restores still admit only an exact undelivered
 * `runner.suspend` terminal receipt with no trailing commands.
 */
function readsControlPlaneSuspendSettlement(state: Record<string, unknown>, root: string): boolean {
  try {
    const control = record(JSON.parse(readBoundedNativeFile(resolve(root, "control-plane", "control-plane-state.json"),
      NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "runner_durable_identity_too_large").toString("utf8")));
    const staged = Boolean(control.stagedRunAttachment && typeof control.stagedRunAttachment === "object");
    return inspectReconcilableSuspendReceiptState({
      runnerState: state,
      controlPlaneState: control,
      allowPendingProviderCleanup: staged,
      allowReadyCleanupWindow: staged,
      allowTrailingRecoveryProbes: staged,
    }).ok;
  } catch {
    return false;
  }
}

function controllerProjectionInput(input: { db: Db; execution: NativeExecutionInput }, owner: { runId: string; issueId: string }) {
  const root = scopedRunnerdStateRoot(input.execution);
  const statePath = resolve(root, "control-plane", "control-plane-state.json");
  return {
    db: input.db, root, normalizedSessionId: nativeSessionKey(input.execution),
    binding: { companyId: input.execution.binding.companyId, issueId: owner.issueId, runId: owner.runId },
    readControlState: () => existsSync(statePath)
      ? readBoundedNativeFile(statePath, NATIVE_CONTROL_PLANE_STATE_MAX_BYTES, "native_runner_checkpoint_invalid").toString("utf8")
      : null,
  };
}

/**
 * Returns true only when `root` holds no active/held/unexpected entries and
 * contains a `continuity-breaks/<archive>` entry for a retired prior run of
 * this same native session.
 */
function hasRetiredSessionContinuityBreak(
  root: string,
  execution: NativeExecutionInput,
): boolean {
  if (!isSafeNativeStateDirectory(root)) return false;
  let rootEntries: string[];
  try {
    rootEntries = readdirSync(root);
  } catch {
    return false;
  }
  if (!rootEntries.includes(NATIVE_CONTINUITY_ARCHIVE_ENTRY) ||
      rootEntries.some(entry => !NATIVE_SESSION_ROOT_RETIRED_ENTRIES.includes(entry))) {
    return false;
  }
  const archiveRoot = resolve(root, "continuity-breaks");
  if (!isSafeNativeStateDirectory(archiveRoot)) return false;
  let archiveEntries: string[];
  try {
    archiveEntries = readdirSync(archiveRoot);
  } catch {
    return false;
  }
  for (const entry of archiveEntries) {
    const archiveDir = resolve(archiveRoot, entry);
    if (!isSafeNativeStateDirectory(archiveDir)) continue;
    const identity = readRunnerdDurableIdentity(archiveDir) ?? readRunnerdDurableIdentity(archiveDir, true);
    if (identity && durableIdentityMatchesSession(identity, execution) && identity.runId !== execution.binding.runId) {
      return true;
    }
  }
  return false;
}

export async function resolveResumedIncompleteHarnessRecovery(input: {
  root: string;
  backupAvailable: boolean;
  incompleteReason: string | null | undefined;
  reusableLeaseConfigured: boolean | undefined;
  restartableBootstrap: boolean;
  restoreDurableBackup: () => Promise<void>;
  takeProvenBootstrapRestart: () => Promise<boolean>;
  retiredSourceBackupAuthorized: () => Promise<boolean>;
  claimUntouchedRemoteSession: () => Promise<boolean>;
}): Promise<"proven_restart" | "restore_retired_source" | "untouched_session" | "fail_closed"> {
  let resumedBackupAvailable = input.backupAvailable;
  if (!resumedBackupAvailable) {
    // A warm fast path may have skipped eager failover backup prefetch when a
    // live owner was retained; lazily load any durable backup now that resumed
    // remote state is incomplete.
    await input.restoreDurableBackup();
    resumedBackupAvailable = harnessBackupCandidates(input.root).some(
      (candidate) => existsSync(resolve(candidate, "manifest.json")),
    );
  }
  const provenRestart = input.restartableBootstrap && !resumedBackupAvailable
    && await input.takeProvenBootstrapRestart();
  // A resumed allocation that never held this session (for example the created
  // lease of a run that failed before restoring) takes the backup under the
  // same retired-or-idle source proof.
  const restoresRetiredSource = !provenRestart && input.incompleteReason === "unavailable"
    && resumedBackupAvailable && input.reusableLeaseConfigured === true
    && await input.retiredSourceBackupAuthorized();
  if (restoresRetiredSource) return "restore_retired_source";
  if ((input.incompleteReason !== "unavailable" && !provenRestart) || resumedBackupAvailable
    || !(await input.claimUntouchedRemoteSession())) {
    return "fail_closed";
  }
  return provenRestart ? "proven_restart" : "untouched_session";
}

export function shouldFastPathWarmControllerRestore(input: {
  execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  retiredContinuityBreak: boolean;
  retainedRunId: string | undefined;
  existingIdentity: Record<string, unknown> | null;
}): boolean {
  if (input.retiredContinuityBreak || !input.retainedRunId) return false;
  if (input.runnerExecutionTarget?.kind !== "remote") return false;
  // Require explicit proven sandbox lease reuse for sandbox targets; created,
  // replacement, or unproven leases still prefetch durable failover backups.
  if (input.runnerExecutionTarget.transport === "sandbox"
    && input.runnerExecutionTarget.sandboxLeaseAcquisition?.outcome !== "resumed") {
    return false;
  }
  return durableIdentityMatchesSession(input.existingIdentity, input.execution)
    && input.existingIdentity.runId === input.retainedRunId;
}

/** Materialize opaque controller state before ordinary warm admission reads it.
 * A retained owner or server checkpoint identifies the last completed run;
 * the original external marker can precede several in-process warm turns. */
async function restoreWarmRunnerdController(input: {
  db: Db; execution: NativeExecutionInput;
  runnerExecutionTarget?: AdapterExecutionTarget | null;
  restartRecovery?: NativeRestartRecoveryClaim;
  ignoreWarmOwner?: boolean;
}): Promise<void> {
  if (input.restartRecovery || input.runnerExecutionTarget?.kind !== "remote" ||
      input.execution.session.lifecyclePolicy.mode !== "warm") return;
  const root = scopedRunnerdStateRoot(input.execution);
  const retiredContinuityBreak = hasRetiredSessionContinuityBreak(root, input.execution);
  // Fast-path an active in-memory warm owner reusing a proven resumed sandbox
  // when the durable identity on disk already matches that owner. Retaining
  // that owner makes the checkpoint restore steps below no-ops; if a resumed
  // sandbox later discovers incomplete remote harness state, that path lazily
  // restores the durable backup before deciding recovery or fail-closed.
  if (shouldFastPathWarmControllerRestore({
    execution: input.execution,
    runnerExecutionTarget: input.runnerExecutionTarget,
    retiredContinuityBreak,
    retainedRunId: idleWarmNativeSessionOwnerRunId(input),
    existingIdentity: readRunnerdDurableIdentity(root),
  })) {
    return;
  }
  if (!retiredContinuityBreak) {
    await restoreDurableHarnessForExecution(input.db, input.execution, root);
  }
  const identity = readRunnerdDurableIdentity(root);
  const reference = identity ?? readRunnerdDurableIdentity(root, true);
  if (!idleWarmNativeSessionOwnerRunId(input) && (!reference || !existsSync(nativeSessionCheckpointPath(input.execution)))) {
    if (await restoreNativeControllerProjections(input.db, input.execution, root, {
      allowLocalUnsupportedFallback: reference !== null || retiredContinuityBreak,
    })) {
      if (retiredContinuityBreak) {
        await restoreDurableHarnessForExecution(input.db, input.execution, root);
      }
      await restoreRemoteSuspendedRunnerCheckpoint(input, root);
      return;
    }
  }
  if (!durableIdentityMatchesSession(reference, input.execution)) return;
  const retainedRunId = idleWarmNativeSessionOwnerRunId(input);
  let runId = retainedRunId ?? reference.runId;
  let issueId = retainedRunId ? warmNativeSessions.get(nativeSessionScopeKey(input.execution))!.issueId
    : input.execution.binding.issueId;
  if (!retainedRunId) {
    const saved = nativeSessionCheckpointPath(input.execution);
    if (existsSync(saved)) {
      const envelope = record(JSON.parse(readBoundedNativeFile(saved,
        NATIVE_WARM_CHECKPOINT_MAX_BYTES, "native_session_supervisor_checkpoint_too_large").toString("utf8")));
      const prior = record(record(envelope.snapshot).identity);
      if (envelope.schema !== "paperclip.native-session-supervisor.v1" ||
          prior.companyId !== input.execution.binding.companyId || prior.agentId !== input.execution.binding.agentId ||
          prior.sessionId !== nativeSessionKey(input.execution) || typeof prior.runId !== "string" || !prior.runId ||
          typeof prior.issueId !== "string" || !prior.issueId) throw new Error("native_session_supervisor_checkpoint_mismatch");
      runId = prior.runId;
      issueId = prior.issueId;
    }
  }
  // A prior admission can leave a full projection before later commits under
  // the same run ID. Without a retained owner, refresh it from its canonical
  // checkpoint; current-run state still belongs to the active controller.
  if (identity?.runId !== runId || (!retainedRunId && runId !== input.execution.binding.runId)) {
    const restored = await restoreNativeRunnerCheckpoint(input.db,
      { companyId: input.execution.binding.companyId, issueId, runId }, rootßŸ8ç¦òµë(š+myÖæræ6ö×ç”–B’À¢’’æÆ–Ö—Bƒ“°¢6öç7BVæF–æu7F÷Ò&V6÷&B‡&V6÷&B‡7F÷'Vãòç&W7VÇD§6öâ’ææF—fT6æ6VÆÆF–öâ“°¢–b‡VæF–æu7F÷ç66÷RÓÓÒ''Vâ"bbVæF–æu7F÷æF—7F6…7FFRÓÓÒ'VæF–ær"’°¢v—B6æ6VÄæF—fU6W76–öâ†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ%7F÷&WVW7FVBGW&–æræF—fR7F'GW"À¢²F#¢–çWBæF"Â66÷S¢''Vâ"Â&Vf÷&U&÷f–FW%GW&ã¢7F÷&Vf÷&U&÷f–FW%GW&âÒ“°¢Ð¢Ò6F6‚†W'&÷"’°¢òò&W7BVff÷'C¢F†R–âÖÖVÖ÷'’7F÷&VÆ÷r7F–ÆÂfVæ6W2F†—0¢òò†æFÆS²F†R–çFVçB7F—2VæF–ærf÷"6æ6VÆÆF–öâ&V6÷fW'’à¢ÆövvW"çv&â‡²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂW'#¢W'&÷"ÒÀ¢$ÆFRæF—fR7F'GW7F÷6÷VÆBæ÷B6¶æ÷vÆVFvR—G2GW&&ÆR–çFVçB"“°¢Ð¢v—B6æ6VÄæF—fU6W76–öâ†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ%7F÷&WVW7FVBGW&–æræF—fR7F'GW"“°¢F‡&÷ræWrW'&÷"‚&æF—fUöf–æÆ—¦F–öåöÖ—76–æs¢6W76–öâ&WGW&æVBæò6VÖçF–2&W7VÇB"“°¢Ð¢òò7F÷6âv–âgFW"F†R6ö÷&F–æF÷"6Æ–Òv†–ÆRF†R&÷f–FW ¢òò6W76–öâ—27F–ÆÂ÷Væ–ærâV&Æ—6†–ærF†R†æFÆR&Vf÷&RF†—0¢òò&VB6Æ÷6W2&÷F‚6–FW2öbF†R&6S¢V&Æ–W"7F÷—2GW&&ÆS°¢òòÆFW"7F÷6â6æ6VÂF†—2W†7B7F—fR6W76–öâà¢6öç7B¶7W'&VçE'VåÒÒv—B–çWBæF"ç6VÆV7B‚’æg&öÒ††V'F&VE'Vç2’çv†W&R†æB€¢W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W††V'F&VE'Vç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W††V'F&VE'Vç2ævVçD–BÂ–çWBæW†V7WF–öâæ&–æF–ærævVçD–B’À¢’’æÆ–Ö—Bƒ“°¢6öç7B6æ6VÆÆF–öâÒ&V6÷&B†7W'&VçE'Vãòç&W7VÇD§6öãòææF—fT6æ6VÆÆF–öâ“°¢–b†7F—fRæ6æ6VÅ&WVW7FVB’°¢òò7F÷6â7V—&RF†RV&Æ—6†VB†æFÆRv†–ÆRF†RWF†÷&—G¢òò&VB&÷fR—2–âfÆ–v‡Bâ¶VW—G24²ö6ÆVçW÷væW"&Vf÷&P¢òòVçv–æF–ærFÖ—76–öã²æV—F†W"FWF6‚æ÷"vVæW&–26Æ÷6Rv–ç2à¢v—B7F—fRæ6æ6VÆÆF–öå6WGFÆVC°¢F‡&÷ræWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢–b†6Æ–ÖVE7F÷6ÆVçW’°¢–b‚7W'&VçE'VâÇÂv—B&VD6Æ–ÖVDæF—fU7F÷&V6÷fW'’†–çWBæF"Â7W'&VçE'VâÂÆV6T÷væW"’’°¢F‡&÷ræWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢v—B6æ6VÄæF—fU6W76–öâ†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ%&V6÷fW&VBGW&&ÆRæF—fR'Vâ6æ6VÆÆF–öâ"Â²F#¢–çWBæF"Â66÷S¢''Vâ"Ò“°¢F‡&÷ræWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢–b‚7W'&VçE'VâÇÂ7W'&VçE'Vâç7FGW2ÓÒ''Vææ–ær"ÇÀ¢7W'&VçE'Vâç&W7VÇD§6öãòç7F'GW6æ6VÆÆF–öâÇÀ¢†6æ6VÆÆF–öâç66÷RÓÓÒ''Vâ"b`¢²'VæF–ær"Â&6¶æ÷vÆVFvVB%Òæ–æ6ÇVFW2…7G&–ær†6æ6VÆÆF–öâæF—7F6…7FFR’’’’°¢–b†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""’°¢v—B6æ6VÄæF—fU6W76–öâ†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ%'Vâ7F÷VBGW&–æræF—fR6W76–öâ7F'GW"Â²F#¢–çWBæF"Â66÷S¢''Vâ"Ò“°¢ÒVÇ6R°¢v—B6æ6VÄæF—fU6W76–öâ†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ%'Vâ7F÷VBGW&–æræF—fR6W76–öâ7F'GW"“°¢Ð¢òòF†RW†V7WF–öâÖ÷væVBf–æÆÇ’6Æ÷6W2F†R6W76–öâv†VâF†—0¢òò6ÆÆ&6²f–Ç3²æò&÷f–FW"GW&âÖ’föÆÆ÷rV&Æ–6F–öâà¢F‡&÷ræWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢–b†æF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’’°¢–b‡6W76–öâæFWF6„6öçG&öÆÆW$f÷%&W7F'B’v—BFWF6„7F—fTæF—fU6W76–öäf÷%&W7F'B†7F—fR“°¢F‡&÷ræWræF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"‚“°¢Ð¢G'’°¢6öç7BFÖ—76–öåfW&–f–VBÒv—B&V6÷&DæF—fU&÷f–FW%6´FÖ—76–öâ†–çWBæF"Â°¢6W76–öâÀ¢FÖ—76–öäWö6ƒ¢&÷f–FW%6´FÖ—76–öäWö6‚À¢–FVçF—G“¢²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢vVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÂ—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’ÒÀ¢6Æ–Ó¢²ÆV6T÷væW"ÂGFV×BÂ6öçG&öÆÆW$vVæW&F–öâÂ6öçG&öÆÆW$&ö÷D–C¢6öçG&öÆÆW"æ&ö÷D–BÒÀ¢v—Df÷$6Æ–Ó¢'VææW&D&6¶VæCòç&÷f–FW$FÖ—76–öå&WV—&VCòâ‚’ÓÓÒG'VRÀ¢Ò“°¢–b‚FÖ—76–öåfW&–f–VBbb'VææW&D&6¶VæCòç&÷f–FW$FÖ—76–öå&WV—&VCòâ‚’ÓÓÒG'VR’°¢ÆövvW"çv&â‡²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒÂ&æF—fR&÷f–FW"×6²FÖ—76–öâv2æ÷BfW&–f–VBf÷"F†—26W76–öâ"“°¢G'’²v—B–çWBæöäÆösòâ‚'7FFW'""Â%·W&6Æ—×'VææW%ÒæF—fR&÷f–FW"×6²FÖ—76–öâv2æ÷BfW&–f–VBf÷"F†—26W76–öåÆâ"“²Ò6F6‚·Ð¢Ð¢Ò6F6‚†W'&÷"’°¢òòæÖRF†RFF&6R6W6R†5Å5DDRöæÇ’’Â6òÆ÷7@¢òòFÖ—76–öâ—2F–væ÷6&ÆRg&öÒF†R'VâÆörà¢6öç7B6W6RÒæF—fU&÷f–FW%6´FÖ—76–öäf–ÇW&T6öFR†W'&÷"¢óò†W'&÷"–ç7Fæ6VöbW'&÷"bbõææF—fUõ¶×¥õÒ²BòçFW7B†W'&÷"æÖW76vR’òW'&÷"æÖW76vR¢'Væ¶æ÷vâ"“°¢G'’²v—B–çWBæöäÆösòâ‚'7FFW'""Â·W&6Æ—×'VææW%ÒæF—fR&÷f–FW"×6²FÖ—76–öâ&V6V—B6÷VÆBæ÷B&R6fVB†6W6SÒG¶6W6WÒ•Ææ“²Ò6F6‚·Ð¢Ð¢6öç7BFÖ—76–öä&6¶VæC¢–6³ÄÖævVE'VææW&D&6¶VæBÂ'&÷f–FW$FÖ—76–öåW'6—7FVB"Â'&÷f–FW%GW&äæWfW$—77VVB#âÂçVÆÂÐ¢'VææW&D&6¶VæBóò†–çWBæ&6¶VæB2ÖævVE'VææW&D&6¶VæBÂVæFVf–æVB’óòçVÆÃ°¢G'’°¢v—BFÖ—76–öä&6¶VæCòç&÷f–FW$FÖ—76–öåW'6—7FVCòâ†7F—fRæFÖ—76–öä&÷'Bç6–væÂ“°¢Ò6F6‚†FÖ—76–öäW'&÷"’°¢–b†7F—fRæ6æ6VÅ&WVW7FVBÇÂ7F—fRæFÖ—76–öä&÷'Bç6–væÂæ&÷'FV@¢ÇÂFÖ—76–öä&6¶VæCòç&÷f–FW%GW&äæWfW$—77VVCòâ‚’ÓÒG'VR’F‡&÷rFÖ—76–öäW'&÷#°¢6öç7B&Vf÷&UGW&âÒæWræF—fTf–ÆVD&Vf÷&U&÷f–FW%GW&äW'&÷"‡6æF&÷…&÷f–FW$ÆV6T–B†–çWBç'VææW$W†V7WF–öåF&vWB’ÂFÖ—76–öäW'&÷"“°¢6öç7BFWF–ÂÒFÖ—76–öäW'&÷"–ç7Fæ6VöbæF—fU&÷f–FW$'F–f7EG&ç6fW%F–ÖV÷WDW'&÷"ò¢G¶FÖ—76–öäW'&÷"æÖW76vWÖ¢"#°¢ÆövvW"çv&â‡²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂFV6†æ–6Ä6W6S¢&Vf÷&UGW&âçFV6†æ–6Ä6W6RÀ¢W'#¢FÖ—76–öäW'&÷"–ç7Fæ6VöbW'&÷"òFÖ—76–öäW'&÷"æÖW76vR¢7G&–ær†FÖ—76–öäW'&÷"’ÒÀ¢&æF—fR6W76–öâf–ÆVB&Vf÷&R—G2f—'7B&÷f–FW"GW&ã²6öçF–çV–æröâg&W6‚6æF&÷‚"“°¢G'’²v—B–çWBæöäÆösòâ‚'7FFW'""Â·W&6Æ—×'VææW%ÒF†R6W76–öâf–ÆVB&Vf÷&R—G2f—'7B&÷f–FW"GW&â†6W6SÒG¶&Vf÷&UGW&âçFV6†æ–6Ä6W6WÒG¶FWF–ÇÒ•Ææ“²Ò6F6‚·Ð¢F‡&÷r&Vf÷&UGW&ã°¢Ð¢–b‡6W76–öâç&W6öÇfU'VçF–ÖU&WVW7B’v—BÆ—fUVW7F–öç2æGF6‚‚“°¢–b†7F—fRæ6æ6VÅ&WVW7FVB’°¢v—B7F—fRæ6æ6VÆÆF–öå6WGFÆVC°¢F‡&÷ræWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢W†V7WF–öä6öçFW‡Còæ76W'D÷Vâ‚“°¢W†V7WF–öä6öçFW‡Còæf–æ—6‚‚“°¢ÒVÇ6R°¢Æ—fUVW7F–öç2æ6Æ÷6R‚“°¢7F—fTæF—fU6W76–öç2æFVÆWFR†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6ÆV%7FVW&–ætFVÆ—fW&–W2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6ÆV$æF—fU'VçF–ÖU&WVW7E&W6öÇWF–öç2€¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢“°¢Ð¢ÒÀ¢Ò“°¢Ó°¢ÆWB&W7VÇC¢v—FVCÅ&WGW&åG—SÇG—Vöb'VäW†V7WF–öããã°¢G'’°¢&W7VÇBÒv—BG&6Rç'Vâ‡'VææW%6W76–öå7F'GW66÷RÂ'VäW†V7WF–öâ“°¢Ò6F6‚†W'&÷"’°¢–b‡&VÆVæ6…&VÆV6VBbb&VÆVæ6…&VÆV6VBçV&Æ—6†VBbb&VÆVæ6…&VÆV6VBæ÷væW#òç&VÆVæ6„Ö”†fU7F'FVB‚’’°¢&WfW'EVæGF6†VE&VÆVæ6…&÷FF–öâ‡66÷VE'VææW&E7FFU&ö÷B†–çWBæW†V7WF–öâ’Â&VÆVæ6…&VÆV6VBç6÷W&6R“°¢Ð¢–b‚v—B6öçF–çVTgFW%Væf–Æ&ÆU&WW6R†W'&÷"’’F‡&÷rW'&÷#°¢&W7VÇBÒv—BG&6Rç'Vâ‡'VææW%6W76–öå7F'GW66÷RÂ'VäW†V7WF–öâ“°¢Ð¢v—BG&6RæVæB‡'VææW%6W76–öå7F'GW66÷RÂ°¢÷WF6öÖS ¢&W7VÇBçFW&Ö–æÂç'VåFW&Ö–æÅ7FFRÓÓÒ'7V66VVFVB"ò&ö²"¢&f–ÆVB"À¢Ò“°¢&WGW&â&W7VÇC°¢ÒÀ¢²&VçDæÖS¢'F6²ç&÷f–FW%÷6W76–öâ"ÒÀ¢“°¢òòFWF6†VB6öç7VÖW"6â&W6öÇfR7V66W76gVÆÇ’gFW"—G27G&VÒ6Æ÷6W2à¢òòöæÇ’F†R&WÆ6VÖVçB6öçG&öÆÆW"Ö’6WGFÆRF†R'Vâ÷"6W'F–g’66÷VçF–ærà¢76W'D6öçG&öÆÆW$7F—fR‚“°¢òòW'6—7B&÷f–FW"66÷VçF–ær&Vf÷&Rç’v÷&·76Rö—77VRf–æÆ—¦F–öââ¢òòFWF6†VB6öçG&öÆÆW"÷"f–ÆVBf–æÆ—¦W"×W7Bæ÷BÆ÷6R6ö×ÆWFVBGW&âà¢òò6W76–öâçW6vR‚’Ö’&RâGF6†ÖVçB&6VÆ–æRÂ'F–Â&W÷'BÂ÷"¢òò7V×VÆF—fR6W76–öâF÷FÂâW6RF†Rö'6W'fVB'VâFVÇFÂæB&WV—&R—G0¢òòGW&âFòÖF6‚F†RFW&Ö–æÂ&W7VÇB&Vf÷&R6W'F–g––ær—B26ö×ÆWFRà¢–b†7W'6÷$6Æ÷VD66÷VçF–ær’æF—fT66÷VçF–æt6ö×ÆWFRÒæF—fRçGW&ä–BÓÒçVÆÂbb7W'6÷$6Æ÷VD66÷VçF–ærævWB†æF—fRçGW&ä–B’ÓÓÒG'VS°¢VÇ6R–b‡GW&ä66÷VçF–ær’°¢6öç7B6æ6†÷BÒGW&ä66÷VçF–æræf–æ—6‚†æF—fRçGW&ä–B“°¢ö'6W'fVD66÷VçF–æuW6vRÒ6æ6†÷BçW6vS°¢æF—fT66÷VçF–æt6ö×ÆWFRÒ6æ6†÷Bæ6ö×ÆWFRbb6æ6†÷BçGW&ä–BÓÓÒæF—fRçGW&ä–C°¢ÒVÇ6RæF—fT66÷VçF–æt6ö×ÆWFRÒö'6W'fVD66÷VçF–æuW6vRÓÒçVÆÀ¢bbö'6W'fVD66÷VçF–æuGW&âÓÒVæFVf–æVBbbö'6W'fVD66÷VçF–æuGW&âÓÓÒæF—fRçGW&ä–C°¢æF—fRÒ²ââææF—fRÂW6vS¢ö'6W'fVD66÷VçF–æuW6vRÓ°¢v—BW'6—7D66÷VçF–æuW6vR†æF—fRçW6vRÂæF—fT66÷VçF–æt6ö×ÆWFR“°¢G'’°¢v—B6ö×ÆWFTÖævVDæF—fT7&VFVçF–ÅGW&â†ÖævVD7&VFVçF–Å6W76–öâ“°¢Ò6F6‚°¢òòGW&&ÆR&W7VÇB&VÖ–ç27V66W76gVÂ–b÷F–öæÂ7&VFVçF–Â&Vg&W6€¢òòf–Ç2â&WF—&RF†—2÷væW"6ò—B6ææ÷B¶VW7FÆRWF‚öâv&ÒGW&âà¢–b‡v&Õ6W76–öä–BÓÒçVÆÂbbÆ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò"’°¢v—BF–ÖT6öçG&öÆÆW"‚'v&Õ÷&VÆV6R"Â‚’Óâ&VÆV6Uv&ÔæF—fU6W76–öâ‡v&Õ6W76–öä–BÂv&Õ6W76–öä÷væW%Fö¶VâÂÆ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2ÂG'VR’“°¢Ð¢v—B–çWBæöäÆösòâ‚'7FFW'""Â%·W&6Æ—×'VææW%ÒÖævVB7&VFVçF–Â&Vg&W6‚f–ÆVC²&÷f–FW"6W76–öâ&WF—&VBåÆâ"“°¢Ð¢66WFVD÷WF6öÖRÒv—B&VE6fVDæF—fT66WFVD÷WF6öÖR†–çWBæF"Â–çWBæW†V7WF–öâæ&–æF–ærÂæF—fRçGW&ä–B“°¢–b†æF—fRçFW&Ö–æÂç'VåFW&Ö–æÅ7FFRÓÓÒ'7V66VVFVB"ÇÂ66WFVD÷WF6öÖR’°¢òòG'Væ6FVBÂfW&–f–VBW‡FW&æÂÖ6†Bv¶R6ææ÷B6WGFÆRg&öÒF†P¢òò&÷f–FW"w2'F–Â–æÆ–æR&ö×BâF†R'Vâ×66÷VB&VFW"&V6÷&G2¢òòGW&&ÆR6ö×ÆWFR×vR&V6V—C²F†—2fVæ6R&WfÆ–FFW2F†BW†7@¢òò7W'&VçB6æ6†÷B&Vf÷&Rç’æF—fRf–æÆ—¦F–öâ6â&V6öÖRWF†÷&—FF—fRà¢v—B76W'D7W'&VçEv¶T6öÖÖVçG5&VB€¢–çWBæF"À¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢W‡V7FVD7W'&VçEv¶T6öÖÖVçG2À¢“°¢Ð¢v—BG&6Rç&V6÷&B‡°¢æÖS¢&æF—fRç&W7VÇBæf–æÆ—¦R"À¢&VçDæÖS¢'F6²ç6WGFÆR"À¢7F'FVDD×3¢GW&ä6ö×ÆWFVDD×2óòæF—fU6W76–öäW†V7WFU7F'FVDD×2À¢VæFVDD×3¢FFRææ÷r‚’À¢Ò“°¢Æ—fUVW7F–öç2æ6Æ÷6R‚“°¢7F—fTæF—fU6W76–öç2æFVÆWFR†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6ÆV%7FVW&–ætFVÆ—fW&–W2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6ÆV$æF—fU'VçF–ÖU&WVW7E&W6öÇWF–öç2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢Ò6F6‚†W'&÷"’°¢òòf–ÆVBGW&â&VÆV6W2—G2v&Ò6W76–öâ†W&RÂ&Vf÷&RF†Rf–æÆÇ’&VÆ÷s ¢òòÖ&²F†R66÷R6WGFÆ–ærf—'7B6òföÆÆ÷r×Wv—G2f÷"F†B&VÆV6RFöòà¢6WGFÆ–ætæF—fU6W76–öå66÷W2ç6WB†æF—fU6W76–öå66÷T¶W’†–çWBæW†V7WF–öâ’Â–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢W†V7WF–öä6öçFW‡Còæ&÷'B†W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"¢æWrW'&÷"‚&æF—fUöW†V7WF–öå÷7F'GWöf–ÆVB"’“°¢6öç7B7F'GWVç6WGFÆVBÒW†V7WF–öä6öçFW‡Bò†v—BW†V7WF–öä6öçFW‡BæG&–â‚’’¢fÇ6S°¢–b‡7F'GWVç6WGFÆVB’F‡&÷ræWræF—fU7F'GW6ÆVçWVæF–ætW'&÷"†W†V7WF–öä6öçFW‡Bæ–BÂW†V7WF–öä6öçFW‡BæFVFÆ–æTD×2À¢ÆV6T÷væW"ÂW†V7WF–öä6öçFW‡BçÇVv–å7W÷'FVBÂ–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"ò–çWBç'VææW$W†V7WF–öåF&vWBæÆV6T–BóòVæFVf–æVB¢VæFVf–æVB“°¢òò&W6W'fRG—VBf–ÇW&R6VÖçF–72v†–ÆR&VÖ÷f–ær7&VFVçF–Ç2&Vf÷&Rç¢òòW'6—7FVæ6RÂ&W÷'F–ærÂÆövv–ærÂ÷"&WF‡&÷rBF†—2&÷VæF'’à¢–b†W'&÷"–ç7Fæ6VöbW'&÷"’°¢W'&÷"Ò&VF7DæF—fTf–ÇW&TW'&÷"†W'&÷"Â&VF7D–FVçF—G•FW‡B“°¢ÒVÇ6R°¢W'&÷"Ò–FVçF—G•&VF7F÷"ç&VF7B†W'&÷"“°¢Ð¢òò6Æ÷6VB'VçF–ÖR’Æ—7FVæW"ÖVç2F†—2&ö6W72—26‡WGF–ærF÷vã²—@¢òò6Æ÷6W2…EEFÖ—76–öâ&Vf÷&R—BG&–ç2'Vç2âf÷"Æö6Â'VææW"Â¶VWF†P¢òò6Æ–Òf÷"F†RG&–âFò7W7VæC¢F†RæW‡B6öçG&öÆÆW"&÷fW2F†R'VææW ¢òò&ö6W72–FVçF—G’æBF÷G2F†R'Vâv—F†÷WB7VæF–ærf–ÇW&R÷"¢òò6ÖR×'Vâ&WG'’â&VÖ÷FR'VææW"†2æò&ö6W72Wf–FVæ6RöâF†—2†÷7BÂ6ð¢òò—B¶VW2F†R&ö÷G7G&&WG'’&VÆ÷rà¢–b†æF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B¢ÇÂ†W'&÷"–ç7Fæ6VöbÆö6Å'VçF–ÖT”Æ—7FVæW$6Æ÷6VDW'&÷"bb–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÒ'&VÖ÷FR"’’°¢v—BÆV6U&VæWvÂç7F÷‚’æ6F6‚‚‚’ÓâVæFVf–æVB“°¢Æ—fUVW7F–öç2æ6Æ÷6R‚“°¢7F—fTæF—fU6W76–öç2æFVÆWFR†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢òòF—66öææV7F–ærFVÆ–&W&FVÇ’VæG2F†RöÆBWfVçB6öç7VÖW"â—B—2æ÷B¢òò&÷f–FW"f–ÇW&RæB×W7Bæ÷B÷fW'w&—FRF†R6‡WFF÷vâF÷F–öâ&V6÷&@¢òòv—F‚&WG'’÷"&VÆV6RF†R7F–ÆÂÖÆ—fR'VææW"w2ÆV6Rà¢F‡&÷ræWræF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"‚“°¢Ð¢6öç7B&÷Fö6öÄ–çFVw&—G”f–ÇW&RÐ¢W'&÷"–ç7Fæ6VöbæF—fU6W76–öå&÷Fö6öÄ–çFVw&—G”W'&÷"òW'&÷"¢çVÆÃ°¢6öç7B÷væW'6†—VçfW&–f–VBÐ¢æF—fU6W76–öäf–ÇW&U6÷W&6T6öFR†W'&÷"’ÓÓÐ¢äD•dUôDõDTEõ%TääU%ôUD„TåD”4D”ôåõD”ÔTõUC°¢6öç7BGFV×Df–ÇW&U7FWÒ7–æ2†÷W&F–öã¢‚’ÓâVæ¶æ÷vâ’Óâ°¢G'’°¢v—B÷W&F–öâ‚“°¢Ò6F6‚‡6V6öæF'”W'&÷"’°¢–b‡&÷Fö6öÄ–çFVw&—G”f–ÇW&RÓÓÒçVÆÂ’F‡&÷r6V6öæF'”W'&÷#°¢Ð¢Ó°¢6öç7B7F÷VDÆV6U&VæWvÂÒÆV6U&VæWvÂç7F÷‚’æ6F6‚‚‚’ÓâVæFVf–æVB“°¢G'’°¢v—Bw&—FTW†V7WF–öä6öçG&öÂ†–çWBæF"ÂDTÄ•dU%•õTUTU2æW†V7WF–öäf–æÆ—¦F–öâÂG‚ÓâG€¢çWFFR†æF—fU'Väf–æÆ—¦F–öç2¢ç6WB‡°¢6öçG&öÄFVFÆ–æTC¢æWrFFR€¢FFRææ÷r‚’²U„T5UD”ôåô4ôåE$ôÅôDTDÄ”äUôÕ2À¢’À¢Ò¢çv†W&R€¢æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢’À¢’Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒ“° ¢6öç7Bf–ÆVDD×2ÒFFRææ÷r‚“°¢6öç7BW†V7WF–öäf–ÇW&TÖW76vRÒ&VF7D÷WGWEFW‡B€¢W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"æÖW76vR¢7G&–ær†W'&÷"’À¢’ç6Æ–6R‚ÓEó“b“°¢–b‚F6µ6WGFÆU66÷R’°¢F6µ6WGFÆU66÷RÒG&6Rç7F'B‚'F6²ç6WGFÆR"Â°¢&VçDæÖS¢'F6²ç&÷f–FW%÷6W76–öâ"À¢7F'FVDD×3¢f–ÆVDD×2À¢Ò“°¢Ð¢G&6Ræ7F—fFR‡F6µ6WGFÆU66÷R“°¢Æ—fUVW7F–öç2æ6Æ÷6R‚“°¢6öç7B7F—fTDf–ÇW&RÒ7F—fTæF—fU6W76–öç2ævWB†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢7F—fTæF—fU6W76–öç2æFVÆWFR†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6ÆV%7FVW&–ætFVÆ—fW&–W2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6ÆV$æF—fU'VçF–ÖU&WVW7E&W6öÇWF–öç2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢òò7F÷–çFW''WG2F†R&÷f–FW"&Vf÷&R—B6fW2—G26¶æ÷vÆVFvVÖVçBà¢òòv†VâF†R–çFW''WFVBGW&âVæG2f—'7BÂv—Bf÷"F†B7F÷Fò6WGFÆRÂ6ð¢òòF†R6†V6·2&VÆ÷r§VFvR—G26fVB&V6V—BÂæ÷Bf–ÇW&Rà¢–b†7F—fTDf–ÇW&Sòæ6æ6VÅ&WVW7FVB’v—B7F—fTDf–ÇW&Ræ6æ6VÆÆF–öå6WGFÆVCòæ6F6‚‚‚’ÓâVæFVf–æVB“°¢òò7F÷&Vf÷&RW&6Æ—öf–æ—6‚—2æ÷&ÖÂâ&÷VæFVB&÷f–FW"FV&F÷vâ†0¢òòf–æ—6†VC²Ö—76–ær&W7VÇB×W7Bæ÷B÷fW'w&—FR6æ6VÆÆF–öâ÷"G&–vvW ¢òòæ÷F†W"GW&âFòW&f÷&Ò6ö×ÆWF–öâ&öö¶¶VW–ærà¢6öç7B7F÷VD&Vf÷&Tf—'7EGW&âÒW'&÷"–ç7Fæ6VöbW'&÷"bbW'&÷"æÖW76vRÓÓÒ&æF—fU÷6W76–öåö6æ6VÆÆVB#°¢–b‚7F'GWVç6WGFÆVBbb&÷Fö6öÄ–çFVw&—G”f–ÇW&RÓÓÒçVÆÂbbW'&÷"–ç7Fæ6VöbW'&÷"b`¢‡7F÷VD&Vf÷&Tf—'7EGW&âÇÂW'&÷"–ç7Fæ6VöbæF—fUW&Ö—76–öäFV6Æ–æVDW'&÷"ÇÂW'&÷"–ç7Fæ6VöbæF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"ÇÂW'&÷"æÖW76vRÓÓÒ&æF—fUöf–æÆ—¦F–öåöÖ—76–æs¢6W76–öâ&WGW&æVBæò6VÖçF–2&W7VÇB"’’°¢6öç7B·7F÷VE'VåÒÒv—B–çWBæF"ç6VÆV7B‚’æg&öÒ††V'F&VE'Vç2’çv†W&R†æB€¢W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W††V'F&VE'Vç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W††V'F&VE'Vç2ævVçD–BÂ–çWBæW†V7WF–öâæ&–æF–ærævVçD–B’À¢W††V'F&VE'Vç2ææF—fT—77VT–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢’’æÆ–Ö—Bƒ“°¢6öç7B7F÷–çFVçBÒ&V6÷&B‡7F÷VE'Vãòç&W7VÇD§6öãòææF—fT6æ6VÆÆF–öâ“°¢òòF†R&6¶VæB6â&V¦V7BF†Rf—'7BGW&âv†–ÆRF†R7F÷’—27F–ÆÀ¢òò&V6÷&F–ær—G26¶æ÷vÆVFvVÖVçBâ&W6W'fRF†BVF—FVBÂW†7FÇ’&÷Væ@¢òò6æ6VÆÆF–öâ–ç7FVBöb&6–ær—Bv—F‚vVæW&–2&÷f–FW"f–ÇW&Rà¢6öç7BVæF–æu7F'GW7F÷Ò7F÷VD&Vf÷&Tf—'7EGW&âb`¢7F÷–çFVçBç66†VÖÓÓÒ'W&6Æ—ææF—fRÖ6æ6VÆÆF–öâçc"b`¢7F÷–çFVçBæ6ö×ç”–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–Bb`¢7F÷–çFVçBç'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–Bb`¢7F÷–çFVçBæ—77VT–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–Bb`¢7F÷–çFVçBç66÷RÓÓÒ''Vâ"b`¢G—Vöb7F÷–çFVçBæ–çFVçDVF—D–BÓÓÒ'7G&–ær"bb7F÷–çFVçBæ–çFVçDVF—D–BæÆVæwF‚âb`¢²'VæF–ær"Â&6¶æ÷vÆVFvVB%Òæ–æ6ÇVFW2…7G&–ær‡7F÷–çFVçBæF—7F6…7FFR’“°¢òòv÷fW&ææ6RW6R†'VFvWBÂ6ö×ç’÷"vVçBW6R’7F÷—2F†R6ÖP¢òò¶–æBöb–çFVçF–öæÂ7F÷âF†RfVæ6R&V6÷&G2—G26æ6VÆÆF–öâ&Vf÷&P¢òòF—7F6‚Â6ò§VFvR—Bv†WF†W"÷"æ÷BF†RFW&Ö–æÂw&—FR†2ÆæFVC°¢òò&W7VÖR6öçF–çVW2—B†'VFvWB×&W7VÖRÖ6öçF–çVF–öâçG2’à¢6öç7Bv÷fW&ææ6UW6U7F÷Ò7F÷VE'Vâbb†46¶æ÷vÆVFvVDæF—fU'Vå7F÷&V6V—B‡7F÷VE'Vâ¢bb—4v÷fW&ææ6UW6U7F÷‡²7FGW3¢&6æ6VÆÆVB"Â&W7VÇD§6öã¢7F÷VE'Vâç&W7VÇD§6öâÒ“°¢–b‡7F÷VE'Vâbb‡VæF–æu7F'GW7F÷ÇÂ†46¶æ÷vÆVFvVDæF—fU7F÷–çFVçB‡7F÷VE'Vâ’ÇÂ†46¶æ÷vÆVFvVDæF—fU&V76–væÖVçE7F÷–çFVçB‡7F÷VE'Vâ¢ÇÂv÷fW&ææ6UW6U7F÷ÇÂ†46¶æ÷vÆVFvVDæF—fTÆ–fV7–6ÆU7F÷–çFVçB‡7F÷VE'Vâ¢ÇÂ†46¶æ÷vÆVFvVDæF—fTv—D‡V%7WW'6W76–öå7F÷–çFVçB‡7F÷VE'Vâ¢ÇÂ‡7F÷VE'Vâç7FGW2ÓÓÒ&6æ6VÆÆVB"bb†46¶æ÷vÆVFvVDæF—fU'Vå7F÷&V6V—B‡7F÷VE'Vâ’¢ÇÂ†W'&÷"–ç7Fæ6VöbæF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"bb†46¶æ÷vÆVFvVDæF—fU'Vå7F÷&V6V—B‡7F÷VE'Vâ’’’’°¢6öç7B·6WGFÆVEÒÒv—Bw&—FTW†V7WF–öä6öçG&öÂ†–çWBæF"Â´DTÄ•dU%•õTUTU2æW†V7WF–öäf–æÆ—¦F–öâÂDTÄ•dU%•õTUTU2æ66÷VçF–æuÒÂG‚ÓâG‚çWFFR†æF—fU'Väf–æÆ—¦F–öç2’ç6WB‡°¢†6S¢'FW&Ö–æÅöf–ÇW&R"Âf–ÇW&T6öFS¢&æF—fU÷&WG'•ö6æ6VÆÆVB"ÂæW‡DGFV×DC¢çVÆÂÀ¢ÆV6T÷væW#¢çVÆÂÂÆV6TW‡—&W4C¢çVÆÂÂ6öçG&öÄFVFÆ–æTC¢çVÆÂÂ&V6÷fW'•7FFS¢çVÆÂÀ¢WFFVDC¢æWrFFR‚’À¢Ò’çv†W&R†æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢W†æF—fU'Väf–æÆ—¦F–öç2æGFV×BÂGFV×B’À¢—4çVÆÂ†æF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–B’À¢’’ç&WGW&æ–ær‡²'Vä–C¢æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÒ’Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒ“°¢–b‡6WGFÆVB’°¢v—B7F÷VDÆV6U&VæWvÃ°¢–b‡v&Õ6W76–öä–BÓÒçVÆÂbbÆ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò"’°¢v—BF–ÖT6öçG&öÆÆW"‚'v&Õ÷&VÆV6R"Â‚’Óâ&VÆV6Uv&ÔæF—fU6W76–öâ‡v&Õ6W76–öä–BÂv&Õ6W76–öä÷væW%Fö¶VâÂÆ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2ÂG'VR’“°¢Ð¢W'&÷"ÒæWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢Ð¢Ð¢6öç7B&UGW&åÇVv–äf–ÇW&T6öFRÒGW&å7F'FVDD×2ÓÓÒçVÆÀ¢ò†—5'VææW%&Wf—6–öäÖ—6ÖF6‚†W'&÷"¢ò%TääU%õ$Ud•4”ôåôÔ•4ÔD4…ô4ôDP¢¢†f–æE&WG'–&ÆUv÷&·76U7F÷&vU6WGW6öFR†W'&÷"’óòf–æEW&ÖæVçEv÷&·76U&÷f–FW$f–ÇW&T6öFR†W'&÷"’’¢¢çVÆÃ°¢–b‡&UGW&åÇVv–äf–ÇW&T6öFRÓÒçVÆÂ’°¢òò'VææW"&Wf—6–öâÖ—6ÖF6‚÷"v÷&·76R&÷f–FW"f–ÇW&Rg&öÒÇVv–à¢òòFW67&–&R÷&W&R÷7V&Ö—B†Vç2&Vf÷&Rç’'VææW"÷"&÷f–FW"GW&à¢òò7F'G3¢6WGFÆRF†—2W†7B&R×GW&â6ö÷&F–æF÷"6Æ–Ò‡&W6W'f–ærç¢òòW†—7F–ær&W7VÇB÷"6ö×WF–ær÷væW"’6ò&÷VæFVBv—B7V66W76÷"—0¢òòæ÷B†VÆB'’&VFV6W76÷%ö6ÆVçW÷VæF–æræBW&ÖæVçB7F÷&vRw&ç@¢òòW'&÷'2Fòæ÷B÷VââÖ&–wV÷W2×7FFR&V6÷fW'’Æö÷à¢6öç7B·6WGFÆVEÒÒv—Bw&—FTW†V7WF–öä6öçG&öÂ†–çWBæF"Â´DTÄ•dU%•õTUTU2æW†V7WF–öäf–æÆ—¦F–öâÂDTÄ•dU%•õTUTU2æ66÷VçF–æuÒÂG‚ÓâG‚çWFFR†æF—fU'Väf–æÆ—¦F–öç2’ç6WB‡°¢†6S¢'FW&Ö–æÅöf–ÇW&R"À¢f–ÇW&T6öFS¢&UGW&åÇVv–äf–ÇW&T6öFRÀ¢æW‡DGFV×DC¢çVÆÂÀ¢ÆV6T÷væW#¢çVÆÂÀ¢ÆV6TW‡—&W4C¢çVÆÂÀ¢6öçG&öÄFVFÆ–æTC¢çVÆÂÀ¢&V6÷fW'•7FFS¢çVÆÂÀ¢WFFVDC¢æWrFFR‚’À¢Ò’çv†W&R†æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢W†æF—fU'Väf–æÆ—¦F–öç2æGFV×BÂGFV×B’À¢—4çVÆÂ†æF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–B’À¢’’ç&WGW&æ–ær‡²'Vä–C¢æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÒ’Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒ“°¢v—B7F÷VDÆV6U&VæWvÃ°¢–b‡6WGFÆVBbbv&Õ6W76–öä–BÓÒçVÆÂbbÆ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò"’°¢v—BF–ÖT6öçG&öÆÆW"‚'v&Õ÷&VÆV6R"Â‚’Óâ&VÆV6Uv&ÔæF—fU6W76–öâ‡v&Õ6W76–öä–BÂv&Õ6W76–öä÷væW%Fö¶VâÂÆ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2ÂG'VR’“°¢Ð¢–b‡F6µ6WGFÆU66÷R’°¢v—BG&6RæVæB‡F6µ6WGFÆU66÷RÂ²÷WF6öÖS¢&ö²"Ò“°¢Ð¢v—B6öçG&öÅÆæRæfÇW6„WfVçEW'6—7FVæ6Tö'6W'fW'2‚’æ6F6‚‚‚’Óâ·Ò“°¢v—BG&6Ræf–æ—6‚‚&ö²"“°¢F‡&÷rW'&÷#°¢Ð¢–b€¢W'&÷"–ç7Fæ6VöbæF—fU&W7VÇEVæF–ætf–æÆ—¦F–öäW'&÷"ÇÀ¢W'&÷"–ç7Fæ6VöbæF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"ÇÀ¢òòâVç&WF—&VB&VFV6W76÷"f–ÆVBF†—2'Vâ&Vf÷&R—BÆVæ6†VB'VææW"à¢òò—B—2æ÷B&÷f–FW"f–ÇW&S¢F†R†V'F&VB&÷VæF'’6VæG2F†RæW‡@¢òòGFV×BFòg&W6‚6æF&÷‚Â÷"¶VW2FöF’w2&W6W'fF–öâà¢f–æDæF—fU&VFV6W76÷%&WF—&VÖVçEVç&÷fVâ†W'&÷"’ÇÀ¢f–æDæF—fTf–ÆVD&Vf÷&U&÷f–FW%GW&â†W'&÷"¢’°¢–b†f–æDæF—fTf–ÆVD&Vf÷&U&÷f–FW%GW&â†W'&÷"’’&WF—&Tf–ÆVD&Vf÷&UGW&å6W76–öå&ö÷B†–çWBæW†V7WF–öâ“°¢òòF†—2—2æ÷B&÷f–FW"f–ÇW&RæB×W7Bæ÷B÷fW'w&—FRF†RGW&&ÆP¢òò&W7VÇBö6ö÷&F–æF÷"7FFRâF†R†V'F&VB&÷VæF'’v–ÆÂV—F†W"†æBà¢òòÇ&VG’ÖÖFW&–Æ—¦VB&W7VÇBFòF†Rf–æÆ—¦W"÷"&WF–âF†RGW&&ÆP¢òò6æ6VÆÆF–öâ–çFVçBf÷"6æ6VÆÆF–öâ&V6÷fW'’à¢–b‡F6µ6WGFÆU66÷R’°¢v—BG&6RæVæB‡F6µ6WGFÆU66÷RÂ²÷WF6öÖS¢&ö²"Ò“°¢Ð¢v—B6öçG&öÅÆæRæfÇW6„WfVçEW'6—7FVæ6Tö'6W'fW'2‚’æ6F6‚‚‚’Óâ·Ò“°¢v—BG&6Ræf–æ—6‚‚&ö²"“°¢F‡&÷rW'&÷#°¢Ð¢6öç7Bæ÷rÒæWrFFR‚“°¢6öç7B7F'GW6Æ76–f–VDf–ÇW&T6öFRÒæF—fU6W76–öäf–ÇW&U6÷W&6T6öFR†W'&÷"À¢GFV×DF–væ÷7F–4ÆV6W2ç6öÖR†ÆV6RÓâÆV6Rç6æF&÷„F—6´gVÆÄö'6W'fVB‚’’“°¢òòF–ÖVBÖ÷WB6W76–öâæ÷VâÖ’7F–ÆÂ†fR÷VæVB&÷f–FW"6W76–öà¢òò&Vf÷&R—G2'VææW"7F÷VBâF†R6ÖR×'Vâ&WG'’×W7Bæ÷B&WW6R—Bà¢6öç7B6Æ76–f–VDf–ÇW&T6öFRÒ7F'GW6Æ76–f–VDf–ÇW&T6öFRÓÓÒ'&÷f–FW%÷6W76–öåö÷Vå÷F–ÖV÷WB"b`¢&W&TæF—fU6W76–öä÷VåF–ÖV÷WE&WG'’†–çWBæW†V7WF–öâÂ–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÒ'&VÖ÷FR"¢ò&æF—fU÷6W76–öåö–çFW''WFVB"26öç7@¢¢7F'GW6Æ76–f–VDf–ÇW&T6öFS°¢òòF†R&Wf–÷W2GFV×Bw26fVBf–ÇW&R7W'f—fW2F†R&WG'’6Æ–Ó²¢òò&VÖ÷FR7F'GW&V¦V7F–öâ6ö×&W2v–ç7B—BFò7F÷&WVBà¢6öç7B&VÖ÷FU7F'GW&V¦V7F–öâÒ6Æ76–f–VDf–ÇW&T6öFRÓÓÒ'&÷f–FW%÷6W76–öåö÷Vå÷&V¦V7FVB ¢bb–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR#°¢6öç7B&Wf–÷W57F'GW6–væGW&RÒ&VÖ÷FU7F'GW&V¦V7F–öà¢òv—B–çWBæF"ç6VÆV7B‡²&V6÷fW'”†—7F÷'“¢æF—fU'Väf–æÆ—¦F–öç2ç&V6÷fW'”†—7F÷'’Ò’æg&öÒ†æF—fU'Väf–æÆ—¦F–öç2¢çv†W&R†æB†W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’’¢æÆ–Ö—Bƒ’çF†Vâ‡&÷w2ÓâæF—fU&Wf–÷W57F'GWf–ÇW&U6–væGW&R‡&÷w5³Óòç&V6÷fW'”†—7F÷'’’¢òòv—F†÷WBF†R†—7F÷'’æò&WVB—2&÷f&ÆS²F†RGFV×B'VFvWB7F–ÆÂ&÷VæG2&WG&–W2à¢æ6F6‚‚‚’ÓâçVÆÂ¢¢çVÆÃ°¢6öç7B&WVFVE&VÖ÷FU7F'GWf–ÇW&RÒ&VÖ÷FU7F'GW&V¦V7F–öà¢bbæF—fU&WVFVE7F'GWf–ÇW&R†W'&÷"Â&Wf–÷W57F'GW6–væGW&R“°¢6öç7B6÷W&6Tf–ÇW&T6öFRÐ¢6Æ76–f–VDf–ÇW&T6öFRÓÓÒ&æF—fUöWfVçE÷&WÆ•ö6öæfÆ–7B ¢ò6Æ76–f–VDf–ÇW&T6öFP¢¢&÷f–FW%W6vTÆ–Ö—Dö'6W'fV@¢ò&æF—fU÷&÷f–FW%÷W6vUöÆ–Ö—B ¢¢æF—fU&VÖ÷FU7F'GW&V¦V7F–öä6öFR†6Æ76–f–VDf–ÇW&T6öFRÂW'&÷"Â–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"À¢&Wf–÷W57F'GW6–væGW&R“°¢6öç7B&ö÷G7G&Ò–çWBçW6U'VææW&Bbb–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR ¢bbGFV×DÆVæ6†W4g&W6„&ö÷G7G&†–çWBç&W7F'E&V6÷fW'’’bb&WF–æVEG&ç6—F–öâbb&VÖ÷FUv&Õ&V6÷fW'¢ò°¢&–æF–æs¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢–FVçF—G“¢²'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçDÆV6T–C¢GW&&ÆU'VææW$&–æF–æsòæVçf—&öæÖVçDÆV6T–Bóò–çWBæW†V7WF–öâæ&–æF–æræW†V7WF–öåv÷&·76T–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢GW&ä–C¢GW&âÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÂ—FVÔ–C¢—FVÒÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÒÀ¢G&ç6–VçD–æw&W74f–ÇW&S¢6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%ö–æw&W75ö7V—6—F–öåöf–ÆVB"bbW'&÷"–ç7Fæ6VöbæF—fU'VææW$–æw&W747V—6—F–öäW'&÷ ¢bb†W'&÷"æf–ÇW&Ræ‡GG7FGW2ÓÓÒC#’ÇÂW'&÷"æf–ÇW&Ræ‡GG7FGW2ãÒS’À¢Ò¢VæFVf–æVC°¢6öç7B&V6÷fW'”Wf–FVæ6RÒv—BæF—fU&÷f–FW%&V6÷fW'”Wf–FVæ6R‡°¢F#¢–çWBæF"À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢W†V7WF–öåF&vWD¶–æC¢–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBóò&Æö6Â"À¢6÷W&6Tf–ÇW&T6öFRÀ¢&ö÷G7G&À¢Ò“°¢6öç7BF÷FVE'VææW%Væç7vW&VBÒ–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR ¢bb–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢bb–çWBç&W7F'E&V6÷fW'’ç&VÖ÷FRæ¶–æBÓÒ'ÇVv–å÷F6²"bbæF—fU&V6÷fW'”6öÖÖæEVæç7vW&VB†W'&÷"“°¢6öç7BF—7÷6—F–öâÒæF—fUVæç7vW&VE'VææW%&WÆ6VÖVçDF—7÷6—F–öâ†æF—fU6W76–öäf–ÇW&TF—7÷6—F–öâ€¢GFV×BÀ¢æ÷rÀ¢6÷W&6Tf–ÇW&T6öFRÀ¢²g&W6„&ö÷G7G&¢&ö÷G7G&ÓÒVæFVf–æVBÒÀ¢’Â°¢GFV×BÂæ÷rÂF÷FVE'VææW%Væç7vW&VBÀ¢&WÆ6–æs¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""bb–çWBç&W7F'E&V6÷fW'’ç&WÆ6UVæç7vW&VE'VææW"ÓÓÒG'VRÀ¢Ò“°¢6öç7B†6RÐ¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&Ö&–wV÷W5÷7FFR ¢ò‚'FW&Ö–æÅöf–ÇW&R"26öç7B¢¢F—7÷6—F–öâç†6S°¢6öç7Bf–ÇW&T6öFRÐ¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&Ö&–wV÷W5÷7FFR ¢ò6÷W&6Tf–ÇW&T6öFP¢¢F—7÷6—F–öâæf–ÇW&T6öFS°¢6öç7B&÷f–FW%&VgW6VE&W7VÖRÒ6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ5DDUô”ä4ôÕD”$ÄRbb–çWBç&W7F'E&V6÷fW'¢bbW'&÷"–ç7Fæ6VöbW'&÷"bb'VäGF6…&VgW6VE6fVE6W76–öâ†W'&÷"æÖW76vR¢bbv—B6öçG&öÅÆæRç&÷fW4æõ'Vå&÷f–FW%v÷&²‡²6–væÃ¢&÷'E6–væÂçF–ÖV÷WBƒ3ó’Ò’æ6F6‚‚‚’ÓâfÇ6R“°¢òòÆFW"W'&÷"†'W7’vVçBÖF—&V7F÷'’6†V6·ö–çBÂ6’’6âVæBà¢òòGFV×Bv†÷6RGW&âÇ&VG’f–ÆVBv—F‚G—VBW6vRÆ–Ö—Bâ¶VWF†@¢òòÆ–Ö—B2F†R'Vâw2f–ÇW&R6ò—G2†öÆBÂ&W÷'Bf–ÇFW"æBÖW76vR†öÆBà¢6öç7BGFV×Df–ÇW&RÒæF—fTGFV×E&÷f–FW$f–ÇW&R‡°¢6÷W&6Tf–ÇW&T6öFRÀ¢W'&÷$f–ÇW&S¢&÷f–FW$f–ÇW&Tg&öÔW'&÷"†W'&÷"’À¢ö'6W'fVEW6vTÆ–Ö—C¢&÷f–FW$f–ÇW&Tö'6W'fF–öâçW6vTÆ–Ö—Df–ÇW&R‚’À¢W'&÷$ÖW76vS¢W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"æÖW76vR¢7G&–ær†W'&÷"’À¢Ò“°¢6öç7B&÷f–FW$f–ÇW&RÒGFV×Df–ÇW&Rç&÷f–FW$f–ÇW&S°¢6öç7B7F'GWf–ÇW&U6–væGW&RÒ&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&&ö÷G7G&÷&WG'’"ÇÂ&VÖ÷FU7F'GW&V¦V7F–öà¢òæF—fU7F'GWf–ÇW&U6–væGW&R‡&÷f–FW$f–ÇW&R’¢çVÆÃ°¢6öç7B7F'GW&V¦V7FVD7F–öâÒ&WVFVE&VÖ÷FU7F'GWf–ÇW&Rbb&÷f–FW$f–ÇW&P¢òæF—fU&WVFVE7F'GWf–ÇW&T7F–öâ‡&÷f–FW$f–ÇW&RæÖW76vR’¢äD•dUõ$õd”DU%õ5D%EUõ$T¤T5DTEô5D”ôã°¢òò&R×&÷f–FW"7F'GW&WG&–W2&6²öfbæBv—B÷WB¶æ÷vâ&÷f–FW ¢òòÆ–Ö—C²F†V—"W††W7F–öâW‡Æ–ç2F†R7F'GWf–ÇW&Rà¢6öç7B7F'GW&WG'”W††W7FVBÐ¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&&ö÷G7G&÷&WG'’"b`¢f–ÇW&T6öFRÓÓÒ&æF—fU÷6W76–öå÷&WG'•öW††W7FVB#°¢6öç7B7F'GWW††W7FVD7F–öâÒ6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%ö–æw&W75ö7V—6—F–öåöf–ÆVB ¢òW&6Æ—6÷VÆBæ÷B7V—&RF†R6ö×WFW"w26öææV7F–öâVæGö–çBgFW"G¶GFV×GÒGFV×G2âWFöÖF–2&WG&–W2&R7F÷VBâ–ç7V7BF†R6ö×WFW"&÷f–FW"w26W'f–6R7FGW2&Vf÷&R&WG'––æræ ¢¢çVÆÃ°¢6öç7B7F'GW&WG'’Ð¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&&ö÷G7G&÷&WG'’"b`¢‡†6RÓÓÒ'&WG'–&ÆUöf–ÇW&R"ÇÂ7F'GW&WG'”W††W7FVB¢òv—BÆäæF—fU7F'GW&WG'’‡°¢F#¢–çWBæF"À¢&–æF–æs¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢GFV×BÀ¢&WG'–&ÆS¢†6RÓÓÒ'&WG'–&ÆUöf–ÇW&R"À¢f–ÇW&S¢&÷f–FW$f–ÇW&RÀ¢æ÷rÀ¢Ò¢¢çVÆÃ°¢6öç7B&÷f–FW$6ööÆF÷väBÒ7F'GW&WG'“òç&÷f–FW$6ööÆF÷väBóòçVÆÃ°¢6öç7BæW‡DGFV×DBÐ¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&Ö&–wV÷W5÷7FFR ¢òçVÆÀ¢¢7F'GW&WG'¢ò7F'GW&WG'’ææW‡DGFV×D@¢¢F—7÷6—F–öâææW‡DGFV×DC°¢òò6ÆVçWÖvFR&VgW6ÂgFW"F†—2'Vâw2÷vâGW&â6ö×ÆWFVB†f÷"W†×ÆP¢òò6ÖR×'VâF—7÷6—F–öâ&V6÷fW'’’ÆVfW26fVBv÷&³²6’6òÆ–æÇ’âF†P¢òòF6²F—7÷6—F–öâÖ’7F–ÆÂ&RÖ—76–ærÂ6ò÷væW'6†——2Væ6†ævVBà¢6öç7B6ö×ÆWFVEGW&ä6ÆVçWÒ6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ4U54”ôåô4ÄTåUõT$åD”äT@¢bb†6RÓÓÒ'FW&Ö–æÅöf–ÇW&R"bbv—B–çWBæF ¢ç6VÆV7B‡²–C¢†V'F&VE'Vç2æ–BÂ'VææW%&öf–ÆT§6öã¢†V'F&VE'Vç2ç'VææW%&öf–ÆT§6öâÒ¢æg&öÒ††V'F&VE'Vç2’çv†W&R†W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’¢çF†Vâ‡&÷w2Óâ&÷w2ç6öÖR‡&÷rÓâæF—fT6†V6·ö–çE&V6÷&G46ö×ÆWFVEGW&â‡&÷rç'VææW%&öf–ÆT§6öâÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’’¢æ6F6‚‚‚’ÓâfÇ6R“°¢òòâW††W7FVB&÷f–FW"ÆÆ÷væ6R—2æ÷BÖ&–wV÷W26W76–öâ7FFS¢F†P¢òò&÷f–FW"VæFVB—G2GW&ââ6’v†Vâ—B&W6WG2æBv†WF†W"W&6Æ—v–ÆÀ¢òò&WG'’F†Vââf–ÆVB&VBöæÇ’Æ÷6W2F†BFWF–Âà¢òòÆ–Ö—BB6W76–öâ7F'B†2æòGW&âWfVçC²—G2&W6WB6öÖW2g&öÒF†—0¢òòf–ÇW&RâF†R†öÆB¶VW2—C¢F†R'Vâ&÷r¶VW2âV&Æ–W"GFV×Bw2f–ÇW&Rà¢6öç7B7F'GW&÷f–FW$Æ–Ö—BÒ6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%÷W6vUöÆ–Ö—B"bb&÷f–FW$f–ÇW&Sòç†6RÓÓÒ'7F'GW ¢ò²f–ÇW&S¢&÷f–FW$f–ÇW&RÂö'6W'fVDC¢æ÷rÒ¢VæFVf–æVC°¢6öç7B&÷f–FW$Æ–Ö—BÒ6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%÷W6vUöÆ–Ö—B"bb†6RÓÓÒ'FW&Ö–æÅöf–ÇW&R ¢òv—B–×÷'B‚"â÷&÷f–FW"ÖÆ–Ö—B×&W7VÖRæ§2"’çF†Vâ†7–æ2‡²Æå&÷f–FW$Æ–Ö—E&W7VÖRÂ&÷f–FW$Æ–Ö—DæW‡D7F–öâÒ’Óâ°¢6öç7BÆâÒv—BÆå&÷f–FW$Æ–Ö—E&W7VÖR†–çWBæF"Â–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ7F'GW&÷f–FW$Æ–Ö—B“°¢&WGW&â²ÆâÂæW‡D7F–öã¢&÷f–FW$Æ–Ö—DæW‡D7F–öâ‡Æâ’Ó°¢Ò’æ6F6‚‚†f–ÇW&S¢Væ¶æ÷vâ’Óâ°¢ÆövvW"çv&â‡²W'#¢f–ÇW&RÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒÂ'&÷f–FW"Æ–Ö—B&W6WBVæf–Æ&ÆR"“°¢&WGW&âçVÆÃ°¢Ò¢¢çVÆÃ°¢6öç7B&V6÷fW'•&ö¦V7F–öâÒæF—fU6W76–öå&V6÷fW'•&ö¦V7F–öâ‡°¢†6RÀ¢f–ÇW&T6öFRÀ¢vVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢Ò“°¢6öç7B²W††W7FVBÒÒ&V6÷fW'•&ö¦V7F–öã°¢6öç7B–çFVw&—G”f–ÇW&RÐ¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fUöWfVçE÷&WÆ•ö6öæfÆ–7B#°¢6öç7BFF&6Tf–ÇW&TÖW76vRÒ6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ%Tåõ$U$D”ôåôDD$4Uôd”ÄT@¢òæF—fU&W&F–öäFF&6Tf–ÇW&TÖW76vR†W'&÷"’¢çVÆÃ°¢6öç7B÷&–v–æÄÖW76vRÒ&VF7D÷WGWEFW‡B€¢FF&6Tf–ÇW&TÖW76vRóò†W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"æÖW76vR¢7G&–ær†W'&÷"’’À¢’ç6Æ–6RƒÂ%ó“°¢6öç7BÖW76vRÒæF—fU7F'GWf–ÇW&TÖW76vR‡6÷W&6Tf–ÇW&T6öFRÀ¢&VF7D÷WGWEFW‡B†FF&6Tf–ÇW&TÖW76vRóòGFV×Df–ÇW&RæÖW76vR’ç6Æ–6RƒÂ%ó’Â&÷f–FW$f–ÇW&R“°¢òòF†R7FFW'"F–Â¶VW2F†RW'&÷"F†BVæFVBF†RGFV×Bf÷"F–væ÷7F–72à¢6öç7B6æ—F—¦VE7FFW'%F–ÂÒ÷&–v–æÄÖW76vRç6Æ–6R‚ÓEó“b“°¢6öç7B&VÖ÷FU'VææW%&V6÷fW'’Ò&VE&VÖ÷FU'VææW%&V6÷fW'”W'&÷"†W'&÷"“°¢6öç7BÇVv–åF6´W'&÷"Ò&VEÇVv–åF6´W'&÷"†W'&÷"“°¢òò6WB–ç6–FRF†RG&ç67F–öâöæÇ’v†VâF†Rw&—FR&VÆ÷rvVçV–æVÇ¢òòG&ç6—F–öç2F†R'Vâ–çFò&f–ÆVB"â&VBgFW"F†RG&ç67F–öà¢òò6öÖÖ—G2Â6ò&öÆÆVBÖ&6²w&—FRæWfW"&W÷'G2fÇ6Rf–ÇW&Rà¢ÆWBFW&Ö–æÅ'VåFõ&W÷'C¢G—Vöb†V'F&VE'Vç2âF–æfW%6VÆV7BÂçVÆÂÒçVÆÃ°¢òòÆö6²F–ÖV÷WB&öÆÇ2F†—2w&—FR&6²v†öÆRÂ6òg&W6‚GFV×B—26fRà¢òòv—F†÷WB—B'&–VfÇ’†VÆB&÷r7G&æG2F†R'VâVæFW"—G2FVBÆV6Ræ@¢òòF†RF6²æVVG2&V6öæ6–Æ–F–öâ–ç7FVBöb—G2&V6÷&FVB&V6÷fW'’à¢v—B&WG'•G&ç6–VçDÆö6´6öçFVçF–öâ‚‚’Óâ–çWBæF"çG&ç67F–öâ†7–æ2‡G‚’Óâ°¢FW&Ö–æÅ'VåFõ&W÷'BÒçVÆÃ°¢v—BG‚æW†V7WFR€¢7Æ6VÆV7B6WEö6öæf–r‚w7FFVÖVçE÷F–ÖV÷WBrÂsSrÂG'VR’Â6WEö6öæf–r‚vÆö6µ÷F–ÖV÷WBrÂsrÂG'VR–À¢“°¢òòW6RF†R6ÖR—77VRÖ&Vf÷&R×'VâÆö6²÷&FW"2FÖ—76–öââÆFRf–ÇW&P¢òò6âFW&Ö–æÆ—¦R—G2÷vâ'VâÂ'WB6ææ÷B6†ævR&V76–væVBF6²à¢6öç7B¶f–ÇW&UF6µÒÒv—BG€¢ç6VÆV7B‚¢æg&öÒ†—77VW2¢çv†W&R€¢æB€¢W†—77VW2æ–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢W†—77VW2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢’À¢¢æf÷"‚'WFFR"“°¢òò—77VR(i"6ö÷&F–æF÷"(i"'VâÂ2&VÆ÷râÆV6RF†BÆ6VBVçF÷V6†V@¢òò††÷7B6ÆVW’—27F–ÆÂF†—2÷væW"w2Fò6WGFÆS²6VRF†R†VÆB6öæF—F–öâà¢v—BÆö6´æF—fTW†V7WF–öäÆV6Tf÷%&V7V—&R‡G‚Â²ââæ–çWBæW†V7WF–öâæ&–æF–ærÂÆV6T÷væW"Â&U&W7VÇDöæÇ“¢G'VRÒ“°¢v—Bæ÷F–g”W†V7WF–öå'Våv÷&²‡G‚Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒ“°¢v—Bæ÷F–g”æF—fTf–æÆ—¦F–öåv÷&²‡G‚Â–çWBæW†V7WF–öâæ&–æF–ær“°¢6öç7BWFFVBÒv—BG€¢çWFFR†æF—fU'Väf–æÆ—¦F–öç2¢ç6WB‡°¢†6RÀ¢6öçG&öÄFVFÆ–æTC¢çVÆÂÀ¢ÆV6T÷væW#¢çVÆÂÀ¢ÆV6TW‡—&W4C¢çVÆÂÀ¢&V6÷fW'•7FFS ¢†6RÓÓÒ'&WG'–&ÆUöf–ÇW&R"ò'&W7VÖ–æu÷6W76–öâ"¢&&Æö6¶VB"À¢f–ÇW&T6öFRÀ¢f–ÇW&TFWF–Ã¢÷WGWE&VF7F÷"ç&VF7B‡°¢ÖW76vRÀ¢âââ‡&÷f–FW$f–ÇW&Rò²&÷f–FW$f–ÇW&RÒ¢·Ò’À¢âââ‡&VÖ÷FU'VææW%&V6÷fW'’ò²&VÖ÷FU'VææW%&V6÷fW'’Ò¢·Ò’À¢âââ‡ÇVv–åF6´W'&÷"ò²ÇVv–åF6´W'&÷"Ò¢·Ò’À¢âââ†W'&÷"–ç7Fæ6VöbæF—fU'VææW$–æw&W747V—6—F–öäW'&÷"ò²'VææW$–æw&W74f–ÇW&S¢W'&÷"æf–ÇW&RÒ¢·Ò’À¢÷&–v–æÄf–ÇW&T6öFS ¢W'&÷"–ç7Fæ6VöbæF—fU&÷f–FW%FW&Ö–æÄf–ÇW&P¢òW'&÷"ç&÷f–FW$6öFP¢¢6÷W&6Tf–ÇW&T6öFRÀ¢&V6÷fW&&ÆS ¢W'&÷"–ç7Fæ6VöbæF—fU&÷f–FW%FW&Ö–æÄf–ÇW&P¢òW'&÷"ç&V6÷fW&&ÆP¢¢†6RÓÓÒ'&WG'–&ÆUöf–ÇW&R"À¢&V6÷fW'”ÖöFS¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÀ¢&÷f–FW%6W76–öäW7F&Æ—6†VC ¢&V6÷fW'”Wf–FVæ6Rç&÷f–FW%6W76–öäW7F&Æ—6†VBÀ¢&÷f–FW$WfVçG4W†—7C¢&V6÷fW'”Wf–FVæ6Rç&÷f–FW$WfVçG4W†—7BÀ¢6†V6·ö–çDW†—7G3¢&V6÷fW'”Wf–FVæ6Ræ6†V6·ö–çDW†—7G2À¢òò&W7F'B&V6÷fW'’&VÆVæ6†W2&VÖ÷FR'VææW"f÷"F†—2&WG'’öæÇ¢òòv—F‚F†—2&ööbF†BF†Rf–ÆVB'VææW"—2vöæRà¢âââ‡&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&&ö÷G7G&÷&WG'’"bbæF—fU'VææW$W†—D6öæf—&ÖVB†W'&÷"¢ò²'VææW$W†—D6öæf—&ÖVC¢G'VRÒ¢·Ò’À¢âââ†–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"bbæF—fU'VææW$W†—FVD&Vf÷&U6W76–öä÷Vâ†W'&÷"¢ò²'VææW$W†—FVD&Vf÷&U6W76–öä÷Vã¢G'VRÒ¢·Ò’À¢âââ†F÷FVE'VææW%Væç7vW&VBò²F÷FVE'VææW%Væç7vW&VC¢G'VRÒ¢·Ò’À¢âââ‡&÷f–FW$6ööÆF÷väBò²&÷f–FW$6ööÆF÷väC¢&÷f–FW$6ööÆF÷väBçFô•4õ7G&–ær‚’Ò¢·Ò’À¢âââ‡&÷f–FW$Æ–Ö—CòçÆâç&W6WDBò²&÷f–FW$Æ–Ö—E&W6WDC¢&÷f–FW$Æ–Ö—BçÆâç&W6WDBçFô•4õ7G&–ær‚’Ò¢·Ò’À¢&V6÷fW'”÷væW#¢&V6÷fW'•&ö¦V7F–öâç&V6÷fW'”÷væW"À¢æW‡D7F–öã ¢&÷f–FW$Æ–Ö—@¢ò&÷f–FW$Æ–Ö—BææW‡D7F–öà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷W&Ö—76–öåöFV6Æ–æVB ¢ò%&÷f–FW"W&Ö—76–öâv2FV6Æ–æVBâ–ç7V7BF†RF6²æBv—fRW‡Æ–6—BF—&V7F–öâ&Vf÷&R7F'F–ærgW'F†W"&÷f–FW"v÷&²âWFöÖF–2&V6÷fW'’—27F÷VBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%ö&÷fÅ÷&WV—&VB ¢ò$&÷fÂ&WV—&VBâ&Wf–WrF†R÷W&F–öâæBWFFRF†RvVçBw2W&Ö—76–öâ6WGF–ær&Vf÷&R&WG'––ærâF†—2'VææW"†2æò–çFW&7F—fR&÷fÂ†æFÆW"â ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ4U54”ôåô4Äõ4T@¢òäD•dUõ$õd”DU%õ4U54”ôåô4Äõ4TEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ5D%EUõ$T¤T5DT@¢ò7F'GW&V¦V7FVD7F–öà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUô4ôåE$ôÄÄU%ô¤õU$äÅô$T„”äEõ%TääU ¢òäD•dUô4ôåE$ôÄÄU%ô¤õU$äÅô$T„”äEõ%TääU%ô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷6W76–öåö6ÆVçW÷V&çF–æVB ¢òæF—fT6ÆVçW&VgW6Ä7F–öâ†6ö×ÆWFVEGW&ä6ÆVçW¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%÷&VÖ÷FU÷&÷f–FW%÷fW&–f–6F–öå÷Væf–Æ&ÆR ¢ò%&÷f–FW"f–ÆW26÷VÆBæ÷B&RfW&–f–VBgFW"Gvò&VBGFV×G2â–ç7V7BF†R&WF–æVBv÷&·76RæB6öÖÖæBG&ç7÷'B&Vf÷&R&WG'––ærF†R÷&–v–æÂ'Vââ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%÷F6µöFÖ—76–öå÷&V¦V7FVB ¢ò%TääU%õD4µôDÔ•54”ôåõ$T¤T5DTEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%ö–æw&W75ö66W75÷&V¦V7FVB ¢ò%F†R6ö×WFW"&÷f–FW"&V¦V7FVB66W72â&W7F÷&RF†RVçf—&öæÖVçBw27&VFVçF–Ç2÷"W&Ö—76–öç2&Vf÷&R&WG'––ærâWFöÖF–2&WG&–W2&R7F÷VBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ4äD$õ…ôD•4µôeTÄÀ¢òäD•dUõ4äD$õ…ôD•4µôeTÄÅô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ%Tåõ”ÄôEõDôõôÄ$tP¢òäD•dUõ%Tåõ”ÄôEõDôõôÄ$tUô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%÷FW&Ö–æÅöf–ÆVB ¢ò%F†R&÷f–FW"6W76–öâ—2W&ÖæVçFÇ’VçW6&ÆRâfW&–g’7F÷VBW†V7WF–öâÂ6ö×ÆWFVB7F–öç2ÂæBF6²6öçFW‡B&Vf÷&R7F'F–ærÆ–æ¶VB6öçF–çVF–öââ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fUöv÷fW&æVE÷v—E÷6WGFÆVÖVçE÷VæF–ær ¢ò%F†Rv÷&²æBv—F–ær7FFR&R6fVBâ6öæf—&Ò6‡WFF÷vâöbF†R&WF–æVBW†V7WF–öâæB6WGFÆRF†B6ÖR†æFöfbv—F†÷WB&WVF–ær&÷f–FW"v÷&²â ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%öÖöFVÅ÷&V¦V7FVB"bb&V6÷fW'”Wf–FVæ6Rç&÷f–FW%6W76–öäW7F&Æ—6†V@¢òäD•dUõ5D%EUôÔôDTÅõ$T¤T5DTEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%öÖöFVÅ÷&V¦V7FVB ¢òäD•dUõEU$åôÔôDTÅõ$T¤T5DTEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ5DDUô”ä4ôÕD”$ÄP¢òäD•dUõ$õd”DU%õ5DDUô”ä4ôÕD”$ÄUô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ4”DUôTddT5EõTäD”äp¢òäD•dUõ$õd”DU%õ4”DUôTddT5EõTäD”äuô5D”ôà¢¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&Ö&–wV÷W5÷7FFR ¢ò$–ç7V7BF†R÷&–v–æÂ&÷f–FW"f–ÇW&RæBGW&&ÆRWfVçG3²7FFR—2Ö&–wV÷W2æB&WÆ6VÖVçB&÷f–FW"6W76–öâ—2f÷&&–FFVââ ¢¢–çFVw&—G”f–ÇW&P¢ò$–ç7V7BF†RW'6—7FVB'VææW"WfVçG2æB6†V6·ö–çBf÷"6÷W&6R×6WVVæ6R–çFVw&—G’6öæfÆ–7C²WFöÖF–2&V6÷fW'’—27F÷VBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%÷W6vUöÆ–Ö—B ¢ò%&W7F÷&RÖöFVÂ&÷f–FW"W6vR66—G’ÂF†VâW‡Æ–6—FÇ’&WG'’F†RF6²âWFöÖF–2&WG&–W26ææ÷B&W6öÇfRâW††W7FVB&÷f–FW"ÆÆ÷væ6Râ ¢¢÷væW'6†—VçfW&–f–V@¢ò$–ç7V7BF†R&WF–æVB'VææW"w2W†V7WF&ÆRæBWF†VçF–6FVB6öææV7F–öââFòæ÷B&WÆ6R—G2&÷f–FW"VçF–Â÷væW'6†——26fVÇ’&W6öÇfVBâ ¢¢7F'GW&WG'”W††W7FV@¢ò7F'GWW††W7FVD7F–öâóòæF—fU7F'GW&WG'”W††W7FVD7F–öâ†GFV×BÂ&÷f–FW$6ööÆF÷väB¢¢W††W7FV@¢ò$–ç7V7BF†RW'6—7FVBæF—fR6W76–öâgFW"—G2&÷VæFVB&W7VÖR'VFvWBv2W††W7FVBâ ¢¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÐ¢&&ö÷G7G&÷&WG'’ ¢ò&V6÷fW'”Wf–FVæ6Ræ6†V6·ö–çDW†—7G0¢ò&WG'’&÷f–FW"&ö÷G7G&öâF†—26ÖR'VâG¶æF—fU7F'GW&WG'•v—B‡&÷f–FW$6ööÆF÷väB—Ó²GW&&ÆRWf–FVæ6R&÷fW2F†—2'VâF–Bæò&÷f–FW"v÷&²öb—G2÷vâÂæB—B&W7VÖW2F†R&÷f–FW"6W76–öâ6'&–VBg&öÒ—G26WGFÆVB&VFV6W76÷"æ ¢¢&WG'’&÷f–FW"&ö÷G7G&öâF†—26ÖR'VâG¶æF—fU7F'GW&WG'•v—B‡&÷f–FW$6ööÆF÷väB—Ó²GW&&ÆRWf–FVæ6R&÷fW2æò&÷f–FW"6W76–öâ÷"&÷f–FW"WfVçBv27&VFVBæ ¢¢%&W7VÖRF†—26ÖR'Vâg&öÒ—G2W†7BW'6—7FVBæF—fR&÷f–FW"6†V6·ö–çBgFW"F†R&WG'’FVÆ’â"À¢Ò’À¢æW‡DGFV×DBÀ¢&V6÷fW'”†—7F÷'“¢7Æ€¢6VÆV7B6öÆW66R†§6öæ%övr†—FVÒ÷&FW"'’÷&F–æÂ’ÂuµÒs£¦§6öæ"¢g&öÒ§6öæ%ö'&•öVÆVÖVçG2€¢6öÆW66R‚G¶æF—fU'Väf–æÆ—¦F–öç2ç&V6÷fW'”†—7F÷'—ÒÂuµÒs£¦§6öæ"¢ÇÂ§6öæ%ö'V–ÆEö'&’‚G´¥4ôâç7G&–æv–g’‡°¢C¢æ÷rçFô•4õ7G&–ær‚’À¢F—7÷6—F–öã¢†6RÀ¢&V6öã¢6÷W&6Tf–ÇW&T6öFRÀ¢6öçG&öÆÆW$&ö÷D–C¢6öçG&öÆÆW"æ&ö÷D–BÀ¢6öçG&öÆÆW$vVæW&F–öã ¢–çWBç&W7F'E&V6÷fW'“òæ6öçG&öÆÆW$vVæW&F–öâóòçVÆÂÀ¢&÷f–FW$GFV×C¢GFV×BÀ¢7FFW'%F–Ã¢6æ—F—¦VE7FFW'%F–ÂÀ¢&÷f–FW%6W76–öäW7F&Æ—6†VC ¢&V6÷fW'”Wf–FVæ6Rç&÷f–FW%6W76–öäW7F&Æ—6†VBÀ¢6†V6·ö–çDW†—7G3¢&V6÷fW'”Wf–FVæ6Ræ6†V6·ö–çDW†—7G2À¢âââ‡7F'GWf–ÇW&U6–væGW&Rò²7F'GWf–ÇW&U6–væGW&RÒ¢·Ò’À¢Ò—Ó£¦§6öæ"¢’v—F‚÷&F–æÆ—G’2†—7F÷'’†—FVÒÂ÷&F–æÂ¢v†W&R÷&F–æÂâw&VFW7B€¢§6öæ%ö'&•öÆVæwF‚€¢6öÆW66R‚G¶æF—fU'Väf–æÆ—¦F–öç2ç&V6÷fW'”†—7F÷'—ÒÂuµÒs£¦§6öæ"¢ÇÂ§6öæ%ö'V–ÆEö'&’‚G´¥4ôâç7G&–æv–g’‡°¢C¢æ÷rçFô•4õ7G&–ær‚’À¢F—7÷6—F–öã¢†6RÀ¢&V6öã¢6÷W&6Tf–ÇW&T6öFRÀ¢6öçG&öÆÆW$&ö÷D–C¢6öçG&öÆÆW"æ&ö÷D–BÀ¢6öçG&öÆÆW$vVæW&F–öã ¢–çWBç&W7F'E&V6÷fW'“òæ6öçG&öÆÆW$vVæW&F–öâóòçVÆÂÀ¢&÷f–FW$GFV×C¢GFV×BÀ¢7FFW'%F–Ã¢6æ—F—¦VE7FFW'%F–ÂÀ¢&÷f–FW%6W76–öäW7F&Æ—6†VC ¢&V6÷fW'”Wf–FVæ6Rç&÷f–FW%6W76–öäW7F&Æ—6†VBÀ¢6†V6·ö–çDW†—7G3¢&V6÷fW'”Wf–FVæ6Ræ6†V6·ö–çDW†—7G2À¢âââ‡7F'GWf–ÇW&U6–væGW&Rò²7F'GWf–ÇW&U6–væGW&RÒ¢·Ò’À¢Ò—Ó£¦§6öæ"¢’Ò#À¢ ¢¢–À¢WFFVDC¢æ÷rÀ¢Ò¢çv†W&R€¢æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W€¢æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÀ¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢’À¢W€¢æF—fU'Väf–æÆ—¦F–öç2æ—77VT–BÀ¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢W†æF—fU'Väf–æÆ—¦F–öç2æGFV×BÂGFV×B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$vVæW&F–öâÂ6öçG&öÆÆW$vVæW&F–öâ’À¢—4çVÆÂ†æF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$&ö÷D–BÂ6öçG&öÆÆW"æ&ö÷D–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%–BÂ6öçG&öÆÆW"ç–B’À¢W€¢æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%&ö6W757F'FVDBÀ¢6öçG&öÆÆW"ç&ö6W757F'FVDBÀ¢’À¢æF—fTW†V7WF–öäÆV6T†VÆD6öæF—F–öâ‡²&VÖ÷FS¢–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"À¢6öçG&öÆÆW$vVæW&F–öâÒ’À¢’À¢¢ç&WGW&æ–ær‡²'Vä–C¢æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ&W7VÇD–C¢æF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–BÒ¢çF†Vâ‚‡&÷w2’Óâ&÷w5³ÒóòçVÆÂ“°¢–b‚WFFVB’°¢òò&W7VÇB66WFæ6R–çFVçF–öæÆÇ’&WfVçG2F†Rf–ÇW&RG&ç6—F–öâà¢òòF–væ÷6RF†B66RöæÇ’VæFW"F†R6ÖR7F–ÆÂÖ7W'&VçBWF†÷&—G“°¢òò7FÆR÷"W‡—&VB÷væW'2×W7B&WF–âF†R÷&F–æ'’fVæ6–ærW'&÷"à¢6öç7B¶66WFVEVæFW$7W'&VçDWF†÷&—G•ÒÒv—BG€¢ç6VÆV7B‡²'Vä–C¢æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÒ¢æg&öÒ†æF—fU'Väf–æÆ—¦F–öç2¢æ–ææW$¦ö–â†æF—fU'Vå&W7VÇG2ÂæB€¢W†æF—fU'Vå&W7VÇG2æ–BÂæF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–B’À¢W†æF—fU'Vå&W7VÇG2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Vå&W7VÇG2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†æF—fU'Vå&W7VÇG2æ—77VT–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢W†æF—fU'Vå&W7VÇG2ç66†VÖ7FGW2Â&66WFVB"’À¢’¢çv†W&R†æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ—77VT–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢W†æF—fU'Väf–æÆ—¦F–öç2æGFV×BÂGFV×B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$vVæW&F–öâÂ6öçG&öÆÆW$vVæW&F–öâ’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$&ö÷D–BÂ6öçG&öÆÆW"æ&ö÷D–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%–BÂ6öçG&öÆÆW"ç–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%&ö6W757F'FVDBÂ6öçG&öÆÆW"ç&ö6W757F'FVDB’À¢wB†æF—fU'Väf–æÆ—¦F–öç2æÆV6TW‡—&W4BÂ7Æ6Æö6µ÷F–ÖW7F×‚–’À¢—4æ÷DçVÆÂ†æF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–B’À¢’¢æf÷"‚'WFFR"Â²öc¢æF—fU'Väf–æÆ—¦F–öç2Âæõv—C¢G'VRÒ¢òòf–ÆVBF–væ÷7F–2&VB×W7B&WF–âF†RW†—7F–ær6öçG&öÂW'&÷"à¢æ6F6‚‚‚’ÓâµÒ“°¢–b†66WFVEVæFW$7W'&VçDWF†÷&—G’’F‡&÷ræWræF—fU÷7E&W7VÇDf–ÇW&TW'&÷"†W'&÷"“°¢F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öåöÆV6UöÆ÷7B"“°¢Ð¢6öç7B·'Vä&Vf÷&Uw&—FUÒÒv—BG€¢ç6VÆV7B‡²7FGW3¢†V'F&VE'Vç2ç7FGW2Â'VçF–ÖTÖöFS¢†V'F&VE'Vç2ç'VçF–ÖTÖöFRÀ¢æF—fU†6S¢†V'F&VE'Vç2ææF—fU†6RÂ&W7VÇD§6öã¢†V'F&VE'Vç2ç&W7VÇD§6öâÀ¢'VææW$–ç7Fæ6T–C¢†V'F&VE'Vç2ç'VææW$–ç7Fæ6T–BÂæF—fU6W76–öä–C¢†V'F&VE'Vç2ææF—fU6W76–öä–BÀ¢6÷7D66÷VçFVDC¢†V'F&VE'Vç2æ6÷7D66÷VçFVDBÒ¢æg&öÒ††V'F&VE'Vç2¢çv†W&R†W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’¢æf÷"‚'WFFR"“°¢–b‡&V6÷fW'”Wf–FVæ6RçVæ6Æ–ÖVD&ö÷G7G&bb&ö÷G7G&’°¢6öç7B7W'&VçDWf–FVæ6RÒv—BæF—fU&÷f–FW%&V6÷fW'”Wf–FVæ6R‡²F#¢G‚2Væ¶æ÷vâ2F"À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂW†V7WF–öåF&vWD¶–æC¢–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBóò&Æö6Â"À¢6÷W&6Tf–ÇW&T6öFRÂ&ö÷G7G&Ò“°¢–b‚'Vä&Vf÷&Uw&—FRÇÂ²&6æ6VÆÆVB"Â'7V66VVFVB%Òæ–æ6ÇVFW2‡'Vä&Vf÷&Uw&—FRç7FGW2¢ÇÂö&¦V7Bæ¶W—2‡&V6÷&B‡'Vä&Vf÷&Uw&—FRç&W7VÇD§6öãòææF—fT6æ6VÆÆF–öâ’’æÆVæwF‚â ¢ÇÂ'Vä&Vf÷&Uw&—FRç'VææW$–ç7Fæ6T–BÓÒ&ö÷G7G&æ–FVçF—G’ç'VææW$–ç7Fæ6T–@¢ÇÂ'Vä&Vf÷&Uw&—FRææF—fU6W76–öä–BÓÒ&ö÷G7G&æ–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–@¢ÇÂ7W'&VçDWf–FVæ6RçVæ6Æ–ÖVD&ö÷G7G&òæf–ævW'&–çBÓÒ&V6÷fW'”Wf–FVæ6RçVæ6Æ–ÖVD&ö÷G7G&æf–ævW'&–ç@¢ÇÂ7W'&VçDWf–FVæ6Rç&V6÷fW'”ÖöFRÓÒ&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFR’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%ö&ö÷G7G&öWf–FVæ6Uö6†ævVB"“°¢Ð¢Ð¢6öç7BVçW6VEFW&Ö–æÂÒ&V6÷fW'”Wf–FVæ6RçVæ6Æ–ÖVD&ö÷G7G&bb†6RÓÓÒ'FW&Ö–æÅöf–ÇW&R ¢bb'Vä&Vf÷&Uw&—FSòæ6÷7D66÷VçFVDC°¢–b‡VçW6VEFW&Ö–æÂ’v—Bæ÷F–g”FVÆ—fW'•v÷&²‡G‚ÂDTÄ•dU%•õTUTU2æ66÷VçF–ærÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B“°¢–b‚÷væW'6†—VçfW&–f–VB’v—Bæ÷F–g”W‡FW&æÄvVçE6WGFÆVÖVçB‡G‚Â–çWBæW†V7WF–öâæ&–æF–ær“°¢–b‚÷væW'6†—VçfW&–f–VB’v—Bæ÷F–g”–ç7G'V7F–öä6öÆÆV7F–öâ‡G‚Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒ“°¢–b‚÷væW'6†—VçfW&–f–VB’v—Bæ÷F–g”6æ6VÆÆVEv÷&·76U&W6W'fF–öâ‡G‚Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒ“°¢–b‚÷væW'6†—VçfW&–f–VB’v—Bæ÷F–g•Vç6fUv÷&·76TW‡÷'E&V6÷fW'’‡G‚Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÒ“°¢ÆWB·WFFVE'VåÒÒv—BG€¢çWFFR††V'F&VE'Vç2¢ç6WB‡°¢òòâWF†VçF–6F–öâF–ÖV÷WBFöW2æ÷B&÷fRF†R&WF–æVB'VææW"÷ ¢òò—G2&÷f–FW"7F÷VBâ&W6W'fR‡—6–6Â÷væW'6†—VçF–ÂfW&–f–VBà¢âââ‚÷væW'6†—VçfW&–f–V@¢ò°¢7FGW3¢&f–ÆVB"À¢W†V7WF–öå7FGW4FVÆ—fW'”–C¢&æFöÕUT”B‚’À¢f–æ—6†VDC¢æ÷rÀ¢Ð¢¢·Ò’À¢æF—fU†6S¢†6RÀ¢æF—fU†6UWFFVDC¢æ÷rÀ¢âââ‡VçW6VEFW&Ö–æÂò°¢W6vT§6öã¢7Æ6öÆW66R‚G¶†V'F&VE'Vç2çW6vT§6öçÒÂw·Òs£¦§6öæ"’ÇÂw²&66÷VçF–æu&÷f–FW%v÷&µ7F'FVB#¦fÇ6WÒs£¦§6öæ&À¢6÷7D66÷VçF–æuVæF–æs¢G'VRÀ¢Ò¢·Ò’À¢W'&÷#¢ÖW76vRÀ¢&W7VÇD§6öã¢7Æ†6öÆW66R‚G¶†V'F&VE'Vç2ç&W7VÇD§6öçÒÂw·Òs£¦§6öæ"’Òw&VÖ÷FU'VææW%&V6÷fW'’rÒwÇVv–åF6´W'&÷"r¢ÇÂG´¥4ôâç7G&–æv–g’‡°¢âââ‡&VÖ÷FU'VææW%&V6÷fW'’ò²&VÖ÷FU'VææW%&V6÷fW'’Ò¢·Ò’À¢âââ‡ÇVv–åF6´W'&÷"ò²ÇVv–åF6´W'&÷"Ò¢·Ò’À¢Ò—Ó£¦§6öæ ¢ÇÂG·&÷f–FW$f–ÇW&Rò7Æ§6öæ%ö'V–ÆEöö&¦V7B‚w&÷f–FW$f–ÇW&RrÂ6öÆW66R‚G¶†V'F&VE'Vç2ç&W7VÇD§6öçÒÓâw&÷f–FW$f–ÇW&RrÂG´¥4ôâç7G&–æv–g’‡&÷f–FW$f–ÇW&R—Ó£¦§6öæ"’–¢7Æw·Òs£¦§6öæ&Ð¢ÇÂG·7F'GW&÷f–FW$Æ–Ö—Bbb†6RÓÓÒ'FW&Ö–æÅöf–ÇW&R ¢òò&÷f–FW$f–ÇW&R¶VW2âV&Æ–W"GFV×Bw2f–ÇW&S²F†—2æÖW2F†RÆ–Ö—BF†BVæFVBF†R'Vâà¢ò7Æ§6öæ%ö'V–ÆEöö&¦V7B‚w&÷f–FW$Æ–Ö—E7F'GWrÂG´¥4ôâç7G&–æv–g’‡°¢f–ÇW&S¢÷WGWE&VF7F÷"ç&VF7B‡7F'GW&÷f–FW$Æ–Ö—Bæf–ÇW&R’À¢ö'6W'fVDC¢7F'GW&÷f–FW$Æ–Ö—Bæö'6W'fVDBçFô•4õ7G&–ær‚’À¢Ò—Ó£¦§6öæ"– ¢¢7Æw·Òs£¦§6öæ&ÖÀ¢W'&÷$6öFS¢÷væW'6†—VçfW&–f–V@¢òäD•dUôõtäU%4„•õTådU$”d”TEôU%$õ%ô4ôDP¢¢6÷W&6Tf–ÇW&T6öFRÀ¢WFFVDC¢æ÷rÀ¢Ò¢çv†W&R†W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’¢ç&WGW&æ–ær‚“°¢–b‡WFFVE'VâbbW††W7FVBbb÷væW'6†—VçfW&–f–VBbbWFFVBç&W7VÇD–B’°¢WFFVE'VâÒv—B&W6W'fTæF—fTf–ÆVEv÷&·76R‡G‚2Væ¶æ÷vâ2F"ÂWFFVE'Vâ’óòWFFVE'Vã°¢Ð¢–b€¢WFFVE'Vâb`¢'Vä&Vf÷&Uw&—FRb`¢—4æWuFW&Ö–æÅ'Väf–ÇW&R‡'Vä&Vf÷&Uw&—FRÂWFFVE'Vâ¢’°¢FW&Ö–æÅ'VåFõ&W÷'BÒWFFVE'Vã°¢Ð¢6öç7B7F–ÆÄ÷vç5F6²Ð¢f–ÇW&UF6³òæ76–væVTvVçD–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærævVçD–Bb`¢²&–å÷&öw&W72"Â&–å÷&Wf–Wr%Òæ–æ6ÇVFW2†f–ÇW&UF6²ç7FGW2’b`¢‚f–ÇW&UF6²æW†V7WF–öå'Vä–BÇÀ¢f–ÇW&UF6²æW†V7WF–öå'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’b`¢‚f–ÇW&UF6²æ6†V6¶÷WE'Vä–BÇÀ¢f–ÇW&UF6²æ6†V6¶÷WE'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6öç7B&W7VÖU&VgW6VE7V66W76÷"Ò÷væW'6†—VçfW&–f–VBbb7F–ÆÄ÷vç5F6²bb†6RÓÓÒ'FW&Ö–æÅöf–ÇW&R ¢bb‡6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%÷F6µöFÖ—76–öå÷&V¦V7FVB"ÇÂ&÷f–FW%&VgW6VE&W7VÖR¢òv—BÖFW&–Æ—¦TæF—fU&W7VÖU&VgW6VD6öçF–çVF–öâ‡²Gƒ¢G‚2Væ¶æ÷vâ2F"À¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂvVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÒÀ¢&÷f–FW%&VgW6VE&W7VÖRò'6W76–öå÷7FFUö–æ6ö×F–&ÆR"¢VæFVf–æVB¢¢çVÆÃ°¢ÆWBf–ÇW&T&Æö6µ7FGW5fW'6–öã¢çVÖ&W"ÂVæFVf–æVC°¢–b‡7F–ÆÄ÷vç5F6²bb&V6÷fW'•&ö¦V7F–öâæ—77VU7FGW2bb&W7VÖU&VgW6VE7V66W76÷"’°¢6öç7B&ö¦V7FVBÒv—B—77VU6W'f–6R‡G‚2Væ¶æ÷vâ2F"’çWFFR€¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢²7FGW3¢&V6÷fW'•&ö¦V7F–öâæ—77VU7FGW2ÒÀ¢G‚À¢“°¢–b‡&ö¦V7FVCòç7FGW2ÓÓÒ&&Æö6¶VB"’f–ÇW&T&Æö6µ7FGW5fW'6–öâÒ&ö¦V7FVBç7FGW5fW'6–öã°¢Ð¢–b€¢÷væW'6†—VçfW&–f–VBb`¢7F–ÆÄ÷vç5F6²b`¢†6RÓÓÒ'FW&Ö–æÅöf–ÇW&R ¢’°¢v—Bæ÷F–g”æF—fU7FGW5&V76W76ÖVçB‡G‚Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÒ“°¢v—BG€¢çWFFR†—77VW2¢ç6WB‡²W†V7WF–öå'Vä–C¢çVÆÂÂ6†V6¶÷WE'Vä–C¢çVÆÂÂWFFVDC¢æ÷rÒ¢çv†W&R†W†—77VW2æ–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’“°¢Ð¢–b‚7F–ÆÄ÷vç5F6²’&WGW&ã°¢–b‡&W7VÖU&VgW6VE7V66W76÷"’°¢v—BG‚çWFFR†æF—fU'Väf–æÆ—¦F–öç2’ç6WB‡°¢f–ÇW&TFWF–Ã¢7Æ6öÆW66R‚G¶æF—fU'Väf–æÆ—¦F–öç2æf–ÇW&TFWF–ÇÒÂw·Òs£¦§6öæ"’ÇÂG´¥4ôâç7G&–æv–g’‡°¢7V66W76÷%'Vä–C¢&W7VÖU&VgW6VE7V66W76÷"ç&WG'”–BÂæW‡D7F–öã¢æF—fU&W7VÖU&VgW6VDÖW76vR‡&W7VÖU&VgW6VE7V66W76÷"ç&V6öâ’Ò—Ó£¦§6öæ&À¢Ò’çv†W&R†æB†W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’’“°¢&WGW&ã°¢Ð¢òòF†R†öÆBw2&W6WBFVFÆ–æR&VÆöæw2FòF†R&÷f–FW"ÖÆ–Ö—B÷væW"à¢–b‡&÷f–FW$Æ–Ö—CòçÆâæWFöÖF–2’v—Bæ÷F–g”FVÆ—fW'•v÷&²‡G‚ÂDTÄ•dU%•õTUTU2ç&÷f–FW$Æ–Ö—E&W7VÖRÀ¢¥4ôâç7G&–æv–g’‡²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÒ’“°¢v—B—77VU&V6÷fW'”7F–öå6W'f–6R€¢G‚2Væ¶æ÷vâ2F"À¢’çW6W'E6÷W&6U66÷VB‡°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢6÷W&6T—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢¶–æC¢&7F—fU÷'Vå÷vF6†För"À¢÷væW%G—S¢&V6÷fW'•&ö¦V7F–öâç&V6÷fW'”7F–öä÷væW%G—RÀ¢÷væW$vVçD–C¢&V6÷fW'•&ö¦V7F–öâç&V6÷fW'”7F–öä÷væW$vVçD–BÀ¢&WGW&ä÷væW$vVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢6W6S¢&V6÷fW'•&ö¦V7F–öâç&V6÷fW'”7F–öä6W6RÀ¢f–ævW'&–çC¢7&VFT†6‚‚'6†#Sb"¢çWFFR†G¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÓ¢G¶f–ÇW&T6öFWÖ¢æF–vW7B‚&†W‚"’À¢Wf–FVæ6S¢°¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢âââ†f–ÇW&T&Æö6µ7FGW5fW'6–öâÓÒVæFVf–æVBò²æF—fTf–ÇW&T&Æö6³¢°¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢7FGW5fW'6–öã¢f–ÇW&T&Æö6µ7FGW5fW'6–öâÀ¢ÒÒ¢·Ò’À¢6ö÷&F–æF÷$GFV×C¢GFV×BÀ¢6÷W&6Tf–ÇW&T6öFRÀ¢âââ‡&VÖ÷FU'VææW%&V6÷fW'’ò²&VÖ÷FU'VææW%&V6÷fW'’Ò¢·Ò’À¢âââ‡ÇVv–åF6´W'&÷"ò²ÇVv–åF6´W'&÷"Ò¢·Ò’À¢&V6÷fW'”F—7÷6—F–öã¢f–ÇW&T6öFRÀ¢&V6÷fW'”ÖöFS¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÀ¢&÷f–FW%6W76–öäW7F&Æ—6†VC ¢&V6÷fW'”Wf–FVæ6Rç&÷f–FW%6W76–öäW7F&Æ—6†VBÀ¢âââ‡&÷f–FW$6ööÆF÷väBò²&÷f–FW$6ööÆF÷väC¢&÷f–FW$6ööÆF÷väBçFô•4õ7G&–ær‚’Ò¢·Ò’À¢âââ‡&÷f–FW$Æ–Ö—CòçÆâç&W6WDBò²&÷f–FW$Æ–Ö—E&W6WDC¢&÷f–FW$Æ–Ö—BçÆâç&W6WDBçFô•4õ7G&–ær‚’Ò¢·Ò’À¢âââ‡&÷f–FW$Æ–Ö—Bò²&÷f–FW$Æ–Ö—DWFöÖF–3¢&÷f–FW$Æ–Ö—BçÆâæWFöÖF–2À¢&÷f–FW$Æ–Ö—DW7F–ÖFVC¢&÷f–FW$Æ–Ö—BçÆâæW7F–ÖFVBÓÓÒG'VRÒ¢·Ò’À¢âââ‡&÷f–FW$Æ–Ö—Bbb7F'GW&÷f–FW$Æ–Ö—Bò²&÷f–FW$Æ–Ö—E7F'GW¢°¢f–ÇW&S¢÷WGWE&VF7F÷"ç&VF7B‡7F'GW&÷f–FW$Æ–Ö—Bæf–ÇW&R’À¢ö'6W'fVDC¢7F'GW&÷f–FW$Æ–Ö—Bæö'6W'fVDBçFô•4õ7G&–ær‚’À¢ÒÒ¢·Ò’À¢ÒÀ¢æW‡D7F–öã ¢&÷f–FW$Æ–Ö—@¢ò&÷f–FW$Æ–Ö—BææW‡D7F–öà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷W&Ö—76–öåöFV6Æ–æVB ¢ò%&÷f–FW"W&Ö—76–öâv2FV6Æ–æVBâ–ç7V7BF†RF6²æBv—fRW‡Æ–6—BF—&V7F–öâ&Vf÷&R7F'F–ærgW'F†W"&÷f–FW"v÷&²âWFöÖF–2&V6÷fW'’—27F÷VBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%ö&÷fÅ÷&WV—&VB ¢ò$&÷fÂ&WV—&VBâ&Wf–WrF†R÷W&F–öâæBWFFRF†RvVçBw2W&Ö—76–öâ6WGF–ær&Vf÷&R&WG'––ærâF†—2'VææW"†2æò–çFW&7F—fR&÷fÂ†æFÆW"â ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ4U54”ôåô4Äõ4T@¢òäD•dUõ$õd”DU%õ4U54”ôåô4Äõ4TEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ5D%EUõ$T¤T5DT@¢ò7F'GW&V¦V7FVD7F–öà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUô4ôåE$ôÄÄU%ô¤õU$äÅô$T„”äEõ%TääU ¢òäD•dUô4ôåE$ôÄÄU%ô¤õU$äÅô$T„”äEõ%TääU%ô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷6W76–öåö6ÆVçW÷V&çF–æVB ¢òæF—fT6ÆVçW&VgW6Ä7F–öâ†6ö×ÆWFVEGW&ä6ÆVçW¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%÷F6µöFÖ—76–öå÷&V¦V7FVB ¢ò%TääU%õD4µôDÔ•54”ôåõ$T¤T5DTEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ''VææW%ö–æw&W75ö66W75÷&V¦V7FVB ¢ò%F†R6ö×WFW"&÷f–FW"&V¦V7FVB66W72â&W7F÷&RF†RVçf—&öæÖVçBw27&VFVçF–Ç2÷"W&Ö—76–öç2&Vf÷&R&WG'––ærâWFöÖF–2&WG&–W2&R7F÷VBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ4äD$õ…ôD•4µôeTÄÀ¢òäD•dUõ4äD$õ…ôD•4µôeTÄÅô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ%Tåõ”ÄôEõDôõôÄ$tP¢òäD•dUõ%Tåõ”ÄôEõDôõôÄ$tUô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%÷FW&Ö–æÅöf–ÆVB ¢ò%fW&–g’F†BF†Rf–ÆVB&÷f–FW"7F÷VBæB&V6öæ6–ÆR—G27F–öâ÷WF6öÖW2âÆ–æ¶VB6öçF–çVF–öâ6â&ö6VVBöæÇ’gFW"F†W6R6†V6·27V66VVBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%öÖöFVÅ÷&V¦V7FVB"bb&V6÷fW'”Wf–FVæ6Rç&÷f–FW%6W76–öäW7F&Æ—6†V@¢òäD•dUõ5D%EUôÔôDTÅõ$T¤T5DTEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%öÖöFVÅ÷&V¦V7FVB ¢òäD•dUõEU$åôÔôDTÅõ$T¤T5DTEô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ5DDUô”ä4ôÕD”$ÄP¢òäD•dUõ$õd”DU%õ5DDUô”ä4ôÕD”$ÄUô5D”ôà¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒäD•dUõ$õd”DU%õ4”DUôTddT5EõTäD”äp¢òäD•dUõ$õd”DU%õ4”DUôTddT5EõTäD”äuô5D”ôà¢¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&Ö&–wV÷W5÷7FFR ¢ò$–ç7V7BF†R÷&–v–æÂ&÷f–FW"f–ÇW&RæBW‡Æ–6—FÇ’&W6öÇfRF†RÖ&–wV÷W26W76–öâ7FFS²Fòæ÷B÷Vâ&WÆ6VÖVçB&÷f–FW"6W76–öââ ¢¢–çFVw&—G”f–ÇW&P¢ò$–ç7V7BF†RW'6—7FVB'VææW"WfVçB6öÆÆ—6–öâæBW‡Æ–6—FÇ’&W—"÷"&WÆ6RF†R'Vã²WFöÖF–2&WG&–W2&RF—6&ÆVBâ ¢¢6÷W&6Tf–ÇW&T6öFRÓÓÒ&æF—fU÷&÷f–FW%÷W6vUöÆ–Ö—B ¢ò%&W7F÷&RÖöFVÂ&÷f–FW"W6vR66—G’ÂF†VâW‡Æ–6—FÇ’&WG'’F†RF6³²WFöÖF–2&WG&–W2&R7F÷VBâ ¢¢÷væW'6†—VçfW&–f–V@¢ò%&W6öÇfRF†R&WF–æVB'VææW"w2WF†VçF–6F–öâ÷"W†V7WF&ÆR6ö×F–&–Æ—G’&Vf÷&RâW‡Æ–6—B&V6÷fW'“²Fòæ÷B&Æ–æFÇ’&W7F'BÂ6æ6VÂÂ÷"&WÆ6R—G2&÷f–FW"6W76–öââ ¢¢7F'GW&WG'”W††W7FV@¢ò7F'GWW††W7FVD7F–öâóòæF—fU7F'GW&WG'”W††W7FVD7F–öâ†GFV×BÂ&÷f–FW$6ööÆF÷väB¢¢W††W7FV@¢ò$–ç7V7BF†R&÷f–FW"G&6RæBW‡Æ–6—FÇ’6†ö÷6R&WÆ6VÖVçB'Vâ÷"&÷f–FW"6öæf–wW&F–öã²WFöÖF–2&÷f–FW"v÷&²—27F÷VBâ ¢¢&V6÷fW'”Wf–FVæ6Rç&V6÷fW'”ÖöFRÓÓÒ&&ö÷G7G&÷&WG'’ ¢ò&WG'’&ö÷G7G&öâF†R6ÖR'VâG¶æF—fU7F'GW&WG'•v—B‡&÷f–FW$6ööÆF÷väB—Òv—F†÷WBÖçVf7GW&–ær&÷f–FW"6†V6·ö–çBæ ¢¢%&W7VÖRF†RW†7BW'6—7FVBæF—fR6W76–öâöâF†R6ÖR†V'F&VB'Vââ"À¢v¶UöÆ–7“¢æW‡DGFV×D@¢ò°¢¶–æC¢'&W7VÖUöæF—fU÷'Vâ"À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢æ÷D&Vf÷&S¢æW‡DGFV×DBçFô•4õ7G&–ær‚’À¢Ð¢¢çVÆÂÀ¢Ö„GFV×G3¢2À¢7WW'6VFTöä–FVçF—G”6†ævS ¢&V6÷fW'•&ö¦V7F–öâç7WW'6VFTöä–FVçF—G”6†ævRÀ¢Ò“°¢Ò’’æ6F6‚†7–æ2†f–ÇW&S¢Væ¶æ÷vâ’Óâ°¢òòVÖ—BgFW"&öÆÆ&6²6òF†RF–væ÷7F–26–æ²6ææ÷BFVFÆö6²öâF†P¢òò6ö÷&F–æF÷"G&ç67F–öââ&W÷'F–ærf–ÇW&R6ææ÷B6†ævRfVæ6–ærà¢–b†f–ÇW&R–ç7Fæ6VöbæF—fU÷7E&W7VÇDf–ÇW&TW'&÷"’°¢òòF†R&V¦V7FVBw&—FR&÷fVBF†—2W†7BÂVæW‡—&VB÷væW"†öÆG2à¢òò66WFVB&W7VÇBâ&÷f–FW"v÷&²—2÷fW"æB&VæWvÂ—27F÷–ærÂ6ð¢òò†æBF†RÆV6RFòf–æÆ—¦F–öâæ÷rÂ2F†R7V66W72F‚FöW2â¢òò&WF–æVBÆV6Rv÷VÆBÖ¶RF†Rf–æÆ—¦W"v—B÷WB—G2v†öÆREDÂà¢v—B7F÷VDÆV6U&VæWvÃ°¢v—B&÷VæFVDW†V7WF–öä6ÆVçW†7–æ2‚’Óâ°¢v—B–çWBæF"çG&ç67F–öâ†7–æ2G‚Óâ°¢v—Bæ÷F–g”æF—fTf–æÆ—¦F–öåv÷&²‡G‚Â–çWBæW†V7WF–öâæ&–æF–ær“°¢v—BG‚çWFFR†æF—fU'Väf–æÆ—¦F–öç2¢ç6WB‡²ÆV6T÷væW#¢çVÆÂÂÆV6TW‡—&W4C¢çVÆÂÂ&V6÷fW'•7FFS¢çVÆÂÂ&V6÷fW'•&WVW7D–C¢çVÆÂÂWFFVDC¢æWrFFR‚’Ò¢çv†W&R†æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ—77VT–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢W†æF—fU'Väf–æÆ—¦F–öç2æGFV×BÂGFV×B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$vVæW&F–öâÂ6öçG&öÆÆW$vVæW&F–öâ’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$&ö÷D–BÂ6öçG&öÆÆW"æ&ö÷D–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%–BÂ6öçG&öÆÆW"ç–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%&ö6W757F'FVDBÂ6öçG&öÆÆW"ç&ö6W757F'FVDB’À¢wB†æF—fU'Väf–æÆ—¦F–öç2æÆV6TW‡—&W4BÂ7Æ6Æö6µ÷F–ÖW7F×‚–’À¢—4æ÷DçVÆÂ†æF—fU'Väf–æÆ—¦F–öç2ç&W7VÇD–B’À¢’“°¢Ò“°¢Ò“°¢v—B&÷VæFVDW†V7WF–öä6ÆVçW†7–æ2‚’Óâ°¢v—B–çWBæöäWfVçCòâ‡²WfVçEG—S¢&æF—fRç÷7E÷&W7VÇEöf–ÇW&R"ÂÆWfVÃ¢'v&â"À¢ÖW76vS¢$æF—fRW†V7WF–öâf–ÆVBgFW"—G2&W7VÇBv266WFVBâ"À¢–ÆöC¢²ââæf–ÇW&RæF–væ÷7F–2ÒÒ“°¢Ò“°¢Ð¢F‡&÷rf–ÇW&S°¢Ò“°¢òò72F†R&rW'&÷"öæÇ’f÷"6Æ÷6VB6WGFÆVÖVçBÆ&VÇ3¢—G2FW‡B'—76W0¢òòF†R–FVçF—G’&VF7F÷"Æ–VBFòF†RW'6—7FVBÖW76vR&÷fRà¢–b‡FW&Ö–æÅ'VåFõ&W÷'B’°¢VÖ—EFW&Ö–æÅ'Väf–ÇW&R†–çWBæF"ÂFW&Ö–æÅ'VåFõ&W÷'BÂ²f–ÇW&U&W÷'C¢²æF—fT6Æ÷6Tf–ÇW&S¢W'&÷"ÒÒ“°¢Ð¢v—B&÷VæFVDW†V7WF–öä6ÆVçW†7–æ2‚’Óâ°¢v—B7F÷VDÆV6U&VæWvÃ°¢v—BGFV×Df–ÇW&U7FW‚‚’Óà¢–çWBæöäÆösòâ€¢'7FFW'""À¢·W&6Æ—×'VææW%ÒæF—fR6W76–öâW†V7WF–öâf–ÆVC¢G¶W†V7WF–öäf–ÇW&TÖW76vWÕÆæÀ¢’À¢“°¢–b‡'VææW%6W76–öå7F'GW66÷R’°¢v—BGFV×Df–ÇW&U7FW‚‚’Óà¢G&6RæVæB‡'VææW%6W76–öå7F'GW66÷RÂ°¢VæFVDD×3¢f–ÆVDD×2À¢÷WF6öÖS¢&f–ÆVB"À¢Ò’À¢“°¢Ð¢–b†vVçEGW&å66÷R’°¢v—BGFV×Df–ÇW&U7FW‚‚’Óà¢G&6RæVæB†vVçEGW&å66÷RÂ°¢VæFVDD×3¢f–ÆVDD×2À¢÷WF6öÖS¢&f–ÆVB"À¢Ò’À¢“°¢Ð¢–b€¢÷væW'6†—VçfW&–f–VBb`¢v&Õ6W76–öä–BÓÒçVÆÂb`¢Æ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò ¢’°¢v—BGFV×Df–ÇW&U7FW‚‚’Óà¢&VÆV6Uv&ÔæF—fU6W76–öâ€¢v&Õ6W76–öä–BÀ¢v&Õ6W76–öä÷væW%Fö¶VâÀ¢Æ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2À¢G'VRÀ¢’À¢“°¢Ð¢–b‡F6µ6WGFÆU66÷R¢v—BG&6RæVæB‡F6µ6WGFÆU66÷RÂ²÷WF6öÖS¢&f–ÆVB"Ò“°¢v—BGFV×Df–ÇW&U7FW‚‚’Óâ6öçG&öÅÆæRæfÇW6„WfVçEW'6—7FVæ6Tö'6W'fW'2‚’“°¢v—BG&6Ræf–æ—6‚‚&f–ÆVB"“°¢Ò“°¢F‡&÷rW'&÷#°¢Òf–æÆÇ’°¢òòWfVâ6V6öæF'’Æövv–ær÷&V6÷fW'’×w&—FRf–ÇW&R6ææ÷BWF†÷&—¦P¢òò†V'F&VBFò&VÆV6RF†R&WF–æVB&ö6W72÷"—G2F6²÷væW'6†—à¢–b†÷væW'6†—VçfW&–f–VB’F‡&÷ræWræF—fU'VææW$÷væW'6†—VçfW&–f–VDW'&÷"‚“°¢–b‡&÷Fö6öÄ–çFVw&—G”f–ÇW&RÓÒçVÆÂ’F‡&÷r&÷Fö6öÄ–çFVw&—G”f–ÇW&S°¢Ð¢Òf–æÆÇ’°¢òòF†R&÷f–FW"GW&â—2÷fW"Âv†WF†W"—B7V66VVFVB÷"F‡&Ws¢v†BföÆÆ÷w2—0¢òò&VÆV6RæB†æBÖ&6²Âv†–6‚föÆÆ÷r×Ww2FÖ—76–öâÖ’v—Bf÷ ¢òò†v&Õ6W76–öå&VÆV6Uv—F’âF†R÷WFW"W†V7WF–öâw2f–æÆÇ’6ÆV'2—Bà¢6WGFÆ–ætæF—fU6W76–öå66÷W2ç6WB†æF—fU6W76–öå66÷T¶W’†–çWBæW†V7WF–öâ’Â–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢&VÆV6Tv—D‡V%'Vãòâ‚“°¢–b†v—F‡V$66W72bb‚v&Õ6W76–öä–BÇÂv&ÔæF—fU6W76–öç2ævWB‡v&Õ6W76–öä–B“òæv—F‡V$66W72ÓÒv—F‡V$66W72’’°¢6öç7B&W6W'fTÆVæ6†W'2ÒæF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢v—BF–ÖT6öçG&öÆÆW"‚&v—F‡V%÷7F÷"Â‚’Óâv—F‡V$66W72ç7F÷‡²&W6W'fTÆVæ6†W'2Ò’“°¢Ð¢Ð¢ÆWB÷7DW†V7WF–öäf–ÆVBÒfÇ6S°¢ÆWB÷7DW†V7WF–öä6ÆVçWf–ÆVBÒfÇ6S°¢G'’°¢–b‡v&Õ6W76–öä–BÓÒçVÆÂbbÆ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò"’°¢6öç7B&WF–å6W76–öâÒæF—fU&WF–ç5v&Õ6W76–öâ‡²FW&Ö–æÃ¢æF—fRçFW&Ö–æÂÂ66WFVD÷WF6öÖRÂ6öçF–çVF–öä¶–æC¢æF—fRç&W7VÇBæ6öçF–çVF–öãòæ¶–æBÒ“°¢6öç7B–ç7G'V7F–öä6÷’Ò–çWBæ–ç7G'V7F–öåv÷&¶–æt6÷“°¢6öç7B÷væVE6W76–öâÒv&ÔæF—fU6W76–öç2ævWB‡v&Õ6W76–öä–B“°¢ÆWB6öÆÆV7D–ç7G'V7F–öç3¢&ööÆVã°¢G'’°¢6öÆÆV7D–ç7G'V7F–öç2Ò&ööÆVâ†–ç7G'V7F–öä6÷’bb÷væVE6W76–öãòæ÷væW%Fö¶VâÓÓÒv&Õ6W76–öä÷væW%Fö¶Vâb`¢†–ç7G'V7F–öä6÷’æ6†V6·ö–çEv&Òòv—BF–ÖT6öçG&öÆÆW"‚&–ç7G'V7F–öåö6†V6·ö–çB"Â‚’Óâ–ç7G'V7F–öä6÷’æ6†V6·ö–çEv&Ò‚’’¢v—BF–ÖT6öçG&öÆÆW"‚&–ç7G'V7F–öåö6†ævW2"Â‚’Óâ–ç7G'V7F–öä6÷’æ†46†ævW2‚’’’“°¢Ò6F6‚†W'&÷"’°¢v—B&VÆV6Uv&ÔæF—fU6W76–öâ‡v&Õ6W76–öä–BÂv&Õ6W76–öä÷væW%Fö¶VâÂÆ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2ÂG'VR¢æ6F6‚‚‚’ÓâVæFVf–æVB“°¢F‡&÷rW'&÷#°¢Ð¢6öç7B6öÆÆV7FVD'”÷væW"Ò÷væVE6W76–öãòæ–ç7G'V7F–öä6÷“òæ6öÆÆV7E7F÷VBÓÓÒ–ç7G'V7F–öä6÷“òæ6öÆÆV7E7F÷V@¢ÇÂ÷væVE6W76–öãòæ–ç7G'V7F–öåv÷&¶–æt6÷“òæ6öÆÆV7E7F÷VBÓÓÒ–ç7G'V7F–öä6÷“òæ6öÆÆV7E7F÷VC°¢–b†6öÆÆV7D–ç7G'V7F–öç2bb÷væVE6W76–öâ’°¢÷væVE6W76–öâæ6Æ÷6Töå&VÆV6U&V6öâÒ'&Vv—7FW&VB–ç7G'V7F–öâVF—G2&WV—&R7F÷VB×&÷f–FW"6öÆÆV7F–öâ#°¢Ð¢–b‡&WF–å6W76–öâbb÷væVE6W76–öãòæ÷væW%Fö¶VâÓÓÒv&Õ6W76–öä÷væW%Fö¶Vâbb÷væVE6W76–öâæ6Æ÷6Töå&VÆV6U&V6öà¢bbÇVv–åF6µ6W76–öä÷væW'2ævWB†÷væVE6W76–öâç6W76–öâ“òæG&—fW"ç&VÆV6U&W7VÖR’°¢6öç7B66÷RÒv&Õ6W76–öä–BÂVçG'’Ò÷væVE6W76–öâÂFö¶VâÒv&Õ6W76–öä÷væW%Fö¶Vã°¢VçG'’æf–æ—6…&VÆV6RÒ7–æ2‚’Óâ°¢6öç7B7W'&VçBÒ‚’Óâv&ÔæF—fU6W76–öç2ævWB‡66÷R’ÓÓÒVçG'’bbVçG'’æ÷væW%Fö¶VâÓÓÒFö¶Vã°¢–b‚7W'&VçB‚’’&WGW&ã°¢G'’°¢–b†æF—fU6W76–öå7F'GW2ævWB†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“òç7F÷&WVW7FVB’VçG'’æ6Æ÷6Töå&VÆV6U&V6öâÒ'v&ÒæF—fR6W76–öâ6æ6VÆÆVB#°¢–b†VçG'’æ6Æ÷6Töå&VÆV6U&V6öâ’°¢v—B6Æ÷6Uv&ÔæF—fU6W76–öâ†VçG'’ÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öâ“°¢f÷&vWEv&ÔæF—fU6W76–öâ‡66÷RÂVçG'’“°¢&WGW&ã°¢Ð¢6öç7BFVFÆ–æRÒFFRææ÷r‚’²ÖF‚æÖ–â†Æ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2À¢6öÆDFÖ—76–öåF–ÖV÷WD×2†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÀ¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"ò–çWBæW†V7WF–öâç&÷f–FW"ævVçB¢VæFVf–æVBÂfÇ6R’“°¢ÆWB&VÆV6VC¢GW&&ÆU&V6÷fW'”–FVçF—G’ÂfÇ6RÂVæFVf–æVC°¢f÷"ƒ³²’°¢ÆWBvFUF–ÖW#¢&WGW&åG—SÇG—Vöb6WEF–ÖV÷WCâÂVæFVf–æVC°¢G'’°¢6öç7BvFRÒæWr&öÖ—6SÆæWfW#â‚…÷&W6öÇfRÂ&V¦V7B’Óâ°¢6öç7B6†V6²Ò‚’Óâ°¢–b‚7W'&VçB‚’ÇÂFFRææ÷r‚’ãÒFVFÆ–æRÇÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öà¢ÇÂæF—fU6W76–öå7F'GW2ævWB†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“òç7F÷&WVW7FVB’°¢&V¦V7B†æWrW'&÷"‚&æF—fU÷6W76–öå÷&VÆV6U÷&V6öæ6–Æ–F–öå÷7F÷VB"’“°¢ÒVÇ6RvFUF–ÖW"Ò6WEF–ÖV÷WB†6†V6²ÂÖF‚æÖ–âƒ#RÂFVFÆ–æRÒFFRææ÷r‚’’“°¢Ó°¢6†V6²‚“°¢Ò“°¢òòö'6W'fRÆFR&WÆ–W2Â'WBöæÇ’F†—2&W6W'fF–öâÖ’V&Æ—6‚F†V—"&W7VÇBà¢&VÆV6VBÒv—B&öÖ—6Rç&6R…µ&öÖ—6Rç&W6öÇfR‚’çF†Vâ‚‚’Óâ°¢–b‚7W'&VçB‚’ÇÂFFRææ÷r‚’ãÒFVFÆ–æRÇÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öà¢ÇÂæF—fU6W76–öå7F'GW2ævWB†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“òç7F÷&WVW7FVB’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷&VÆV6U÷&V6öæ6–Æ–F–öå÷7F÷VB"“°¢Ð¢&WGW&âVçG'’ç6W76–öâç&VÆV6Sòâ‚“°¢Ò’ÂvFUÒ“°¢'&V³°¢Ð¢6F6‚°¢–b‚7W'&VçB‚’’&WGW&ã°¢–b„FFRææ÷r‚’ãÒFVFÆ–æRÇÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öà¢ÇÂæF—fU6W76–öå7F'GW2ævWB†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“òç7F÷&WVW7FVB’°¢VçG'’æ6Æ÷6Töå&VÆV6U&V6öâóóÒ'v&Ò'VææW"&VÆV6R&V6öæ6–Æ–F–öâW‡—&VB#°¢v—B6Æ÷6Uv&ÔæF—fU6W76–öâ†VçG'’ÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öâ“°¢f÷&vWEv&ÔæF—fU6W76–öâ‡66÷RÂVçG'’“°¢&WGW&ã°¢Ð¢v—BæWr&öÖ—6R‡&W6öÇfRÓâ6WEF–ÖV÷WB‡&W6öÇfRÂ#S’“°¢Ð¢f–æÆÇ’²6ÆV%F–ÖV÷WB†vFUF–ÖW"“²Ð¢Ð¢–b‚7W'&VçB‚’’&WGW&ã°¢–b†æF—fU6W76–öå7F'GW2ævWB†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“òç7F÷&WVW7FVB’VçG'’æ6Æ÷6Töå&VÆV6U&V6öâÒ'v&ÒæF—fR6W76–öâ6æ6VÆÆVB#°¢–b†VçG'’æ6Æ÷6Töå&VÆV6U&V6öâ’°¢v—B6Æ÷6Uv&ÔæF—fU6W76–öâ†VçG'’ÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öâ“°¢f÷&vWEv&ÔæF—fU6W76–öâ‡66÷RÂVçG'’“°¢&WGW&ã°¢Ð¢–b‡&VÆV6VBÓÒfÇ6Rbb&VÆV6VBÓÒVæFVf–æVB’°¢G'’°¢6öç7B÷W&F–öâÒVçf—&öæÖVçEF6´÷W&F–öå66†VÖç'6R‡²¶–æC¢'&VÆV6R"Â–FVçF—G“¢&VÆV6VBÒ“°¢6öç7BF&vWBÒ–çWBç'VææW$W†V7WF–öåF&vWC°¢–b†÷W&F–öâæ¶–æBÓÒ'&VÆV6R"ÇÂ÷W&F–öâæ–FVçF—G’ç'Vä–BÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–@¢ÇÂ÷W&F–öâæ–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–BÓÒæF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ¢ÇÂ÷W&F–öâæ–FVçF—G’ç'VææW$–ç7Fæ6T–BÓÒVffV7F—fU'VææW$–ç7Fæ6T–@¢ÇÂF&vWCòæ¶–æBÓÒ'&VÖ÷FR"ÇÂ÷W&F–öâæ–FVçF—G’æVçf—&öæÖVçDÆV6T–BÓÒ†GW&&ÆU'VææW$&–æF–æsòæVçf—&öæÖVçDÆV6T–BóòF&vWBæÆV6T–B¢ÇÂF&vWBçG&ç7÷'BÓÒ'6æF&÷‚"ÇÂVçG'’çÇVv–åF6´–@¢ÇÂVçG'’çÇVv–åF6´–BÓÒF&vWBç6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–B’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷&VÆV6VE÷6÷W&6UöÖ—6ÖF6‚"“°¢Ð¢Ò6F6‚°¢VçG'’æ6Æ÷6Töå&VÆV6U&V6öâÒ'&VÆV6VB'VææW"6÷W&6R6÷VÆBæ÷B&RfW&–f–VB#°¢v—B6Æ÷6Uv&ÔæF—fU6W76–öâ†VçG'’ÂVçG'’æ6Æ÷6Töå&VÆV6U&V6öâ“°¢f÷&vWEv&ÔæF—fU6W76–öâ‡66÷RÂVçG'’“°¢&WGW&ã°¢Ð¢VçG'’ç&VÆV6VBÒG'VS°¢Ð¢Ò6F6‚°¢òòF†R'W6–æW72GW&âÇ&VG’6WGFÆVBââVæ¶æ÷vâ&VÆV6R7F—2÷væVBæB7F—fRà¢ÆövvW"çv&â‡²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒÂ%&WF–æVB'VææW"&VÆV6R&VÖ–ç2Væ6öæf—&ÖVB"“°¢Òf–æÆÇ’°¢–b†7W'&VçB‚’’°¢FVÆWFRVçG'’æf–æ—6…&VÆV6S°¢VçG'’æ'W7’ÒfÇ6S°¢&Õv&ÔæF—fU6W76–öä–FÆUF–ÖW"‡66÷RÂVçG'’Âv&Ô–FÆT6Æ÷6TFVÆ’†Æ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2’“°¢Ð¢Ð¢Ó°¢ÒVÇ6Rv—BF–ÖT6öçG&öÆÆW"‚'v&Õ÷&VÆV6R"Â‚’Óâ&VÆV6Uv&ÔæF—fU6W76–öâ€¢v&Õ6W76–öä–BÂv&Õ6W76–öä÷væW%Fö¶VâÂÆ–fV7–6ÆUöÆ–7’æ–FÆUF–ÖV÷WD×2Â&WF–å6W76–öâÀ¢’“°¢–b†6öÆÆV7D–ç7G'V7F–öç2bb6öÆÆV7FVD'”÷væW"’v—BF–ÖT6öçG&öÆÆW"‚&–ç7G'V7F–öåö6öÆÆV7F–öâ"Â‚’Óâ–ç7G'V7F–öä6÷’æ6öÆÆV7E7F÷VB‚’“°¢Ð¢76W'D6öçG&öÆÆW$7F—fR‚“°¢–b€¢Æå7–æ6‡&öæ—¦F–öç2æÆVæwF‚ÓÓÒb`¢&W†V7WF–öäÖöFR"–â–çWBæW†V7WF–öâb`¢–çWBæW†V7WF–öâæW†V7WF–öäÖöFRÓÓÒ'Æâ ¢’°¢6öç7BÖ&¶F÷vâÒ6VÖçF–5&÷f–FW%ÆäÖ&¶F÷vâ€¢æF—fRç&W7VÇB2Væ¶æ÷vâ2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢“°¢–b†Ö&¶F÷vâ’°¢6öç7BF–vW7BÒ7&VFT†6‚‚'6†#Sb"’çWFFR†Ö&¶F÷vâ’æF–vW7B‚&†W‚"“°¢v—B&V6÷&EÆå7–æ6‡&öæ—¦F–öâ‡°¢6÷W&6TWfVçD–C¢6VÖçF–2×Æã¢G¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÓ¢G¶F–vW7GÖÀ¢âââ†æF—fRçGW&ä–Bò²GW&ä–C¢æF—fRçGW&ä–BÒ¢·Ò’À¢WfVçEG—S¢'ÆâçWFFVB"À¢–ÆöC¢°¢66†VÖ¢'W&6Æ—çÆâçWFFVBçc"À¢Æä–C¢6VÖçF–3¢G¶æF—fRçGW&ä–Bóò–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÀ¢&Wf—6–öã¢À¢6ö×ÆWFS¢G'VRÀ¢Ö&¶F÷vâÀ¢6÷W&6S¢'6VÖçF–5÷&W7VÇEö'F–f7B"À¢ÒÀ¢Ò“°¢Ð¢Ð¢Ò6F6‚†W'&÷"’°¢÷7DW†V7WF–öäf–ÆVBÒG'VS°¢÷7DW†V7WF–öä6ÆVçWf–ÆVBÒ†W'&÷"–ç7Fæ6VöbæF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"“°¢F‡&÷rW'&÷#°¢Òf–æÆÇ’°¢ÆWB&VæWvÅ7F÷f–ÆVBÒfÇ6S°¢G'’°¢G'’°¢v—BÆV6U&VæWvÂç7F÷‚“°¢Ò6F6‚†W'&÷"’°¢&VæWvÅ7F÷f–ÆVBÒG'VS°¢F‡&÷rW'&÷#°¢Ð¢–b†æF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’’°¢F‡&÷ræWræF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"‚“°¢Ð¢6öç7B&VÆV6Tæ÷rÒæWrFFR‚“°¢6öç7B&VÆV6VBÒv—BF–ÖT6öçG&öÆÆW"‚&6ö÷&F–æF÷%÷&VÆV6R"Â‚’Óâ–çWBæF"çG&ç67F–öâ†7–æ2G‚Óâ°¢òòÆV6RF†BÆ6VBVçF÷V6†VB††÷7B6ÆVW’—27F–ÆÂF†—2÷væW"w2Fò&VÆV6Rà¢v—BÆö6´æF—fTW†V7WF–öäÆV6Tf÷%&V7V—&R‡G‚Â²ââæ–çWBæW†V7WF–öâæ&–æF–ærÂÆV6T÷væW"Ò“°¢v—Bæ÷F–g”æF—fTf–æÆ—¦F–öåv÷&²‡G‚Â–çWBæW†V7WF–öâæ&–æF–ær“°¢&WGW&âG‚çWFFR†æF—fU'Väf–æÆ—¦F–öç2¢ç6WB‡°¢ÆV6T÷væW#¢çVÆÂÀ¢ÆV6TW‡—&W4C¢çVÆÂÀ¢&V6÷fW'•7FFS¢çVÆÂÀ¢&V6÷fW'•&WVW7D–C¢çVÆÂÀ¢WFFVDC¢&VÆV6Tæ÷rÀ¢Ò¢çv†W&R€¢æB€¢W†æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ—77VT–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æÆV6T÷væW"ÂÆV6T÷væW"’À¢W†æF—fU'Väf–æÆ—¦F–öç2æGFV×BÂGFV×B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW$&ö÷D–BÂ6öçG&öÆÆW"æ&ö÷D–B’À¢W†æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%–BÂ6öçG&öÆÆW"ç–B’À¢W€¢æF—fU'Väf–æÆ—¦F–öç2æ6öçG&öÆÆW%&ö6W757F'FVDBÀ¢6öçG&öÆÆW"ç&ö6W757F'FVDBÀ¢’À¢æF—fTW†V7WF–öäÆV6T†VÆD6öæF—F–öâ‡²&VÖ÷FS¢–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"À¢6öçG&öÆÆW$vVæW&F–öâÂ&VÆ–çV—6„66WFVC¢G'VRÒ’À¢’À¢¢ç&WGW&æ–ær‡²'Vä–C¢æF—fU'Väf–æÆ—¦F–öç2ç'Vä–BÒ¢çF†Vâ‚‡&÷w2’Óâ&÷w5³ÒóòçVÆÂ“°¢Ò’“°¢–b‚&VÆV6VB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öåöÆV6UöÆ÷7B"“°¢Ò6F6‚†W'&÷"’°¢–b†æF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’’°¢F‡&÷ræWræF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"‡²7FvS¢'÷7E÷&W7VÇEö6ÆVçW"À¢÷7DW†V7WF–öä6ÆVçWf–ÆVBÂ&VæWvÅ7F÷f–ÆVBÒ“°¢Ð¢–b‚÷7DW†V7WF–öäf–ÆVB’F‡&÷rW'&÷#°¢ÆövvW"çv&â‡²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÒÂ$æF—fRf–æÆ—¦F–öâ6Æ–Ò&VÆV6Rf–ÆVBgFW"âV&Æ–W"W'&÷""“°¢Ð¢Ð¢6öç7BFW&Ö–æÂÒÇ”æF—fT66WFVD÷WF6öÖR†66WFVD÷WF6öÖRÂæF—fRçFW&Ö–æÂ“°¢6öç7Bf–æÆ—¦F–öã¢æF—fTf–æÆ—¦F–öå&W7VÇBÒ°¢66†VÖ¢'W&6Æ—ææF—fRÖf–æÆ—¦F–öâçc"À¢'VçF–ÖTÖöFS¢&æF—fR"À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢&W7VÇC¢æF—fRç&W7VÇB2Væ¶æ÷vâ2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢FW&Ö–æÂÀ¢GW&ä–C¢æF—fRçGW&ä–BÀ¢6÷W&6T–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fRææ÷&ÖÆ—¦VE6W76–öä–BÀ¢&÷f–FW%6W76–öä–C¢æF—fRç&÷f–FW%6W76–öä–BÀ¢G&—fW$¶–æC¢æF—fRæG&—fW$¶–æBÀ¢G&—fW%fW'6–öã¢æF—fRæG&—fW%fW'6–öâÀ¢æF—fTWfVçD6÷VçC¢æF—fRææF—fTWfVçD6÷VçBÀ¢†–v†W7D6öçF–wV÷W56÷W&6U6W¢æF—fRæ†–v†W7D6öçF–wV÷W56÷W&6U6WÀ¢v÷&·76Tf–æÆ—¦U7FGW3¢'VæF–ær"À¢Ó°¢6öç7B&÷f–FW$f–ÇW&RÒ66WFVD÷WF6öÖRòçVÆÂ¢&÷f–FW$f–ÇW&Tö'6W'fF–öâæf÷%FW&Ö–æÂ†æF—fRçGW&ä–BÂæF—fRçFW&Ö–æÂ“°¢6öç7B&÷f–FW$W‡ÆæF–öâÒ66WFVD÷WF6öÖRòçVÆÂ¢&÷f–FW$f–ÇW&Tö'6W'fF–öâç&÷f–FW$f–ÇW&Tf÷%FW&Ö–æÂ†æF—fRçGW&ä–BÂæF—fRçFW&Ö–æÂ“°¢òò¶VWF†RvVæW&–2f–ÇW&R&V†f–÷"Â'WB&V6÷&Bv‡’F†RGW&âf–ÆVBà¢6öç7BVæ6Æ76–f–VEGW&äf–ÇW&RÒ&÷f–FW$f–ÇW&Tö'6W'fF–öâçVæ6Æ76–f–VEGW&äf–ÇW&R†æF—fRçGW&ä–BÂFW&Ö–æÂ“°¢6öç7BFFW%&W7VÇC¢FFW$W†V7WF–öå&W7VÇBÒ°¢W†—D6öFS¢FW&Ö–æÂç'VåFW&Ö–æÅ7FFRÓÓÒ'7V66VVFVB"ò¢À¢6–væÃ¢çVÆÂÀ¢F–ÖVD÷WC¢fÇ6RÀ¢W'&÷$ÖW76vS ¢FW&Ö–æÂç'VåFW&Ö–æÅ7FFRÓÓÒ'7V66VVFVB ¢òçVÆÀ¢¢&÷f–FW$f–ÇW&SòæW'&÷$ÖW76vRóòW‡Æ–äæF—fUGW&äf–ÇW&R‡Væ6Æ76–f–VEGW&äf–ÇW&R“òæW'&÷ ¢óòæF—fR6W76–öâG·FW&Ö–æÂç'VåFW&Ö–æÅ7FFWÖÀ¢âââ‡&÷f–FW$f–ÇW&Rò²W'&÷$6öFS¢&÷f–FW$f–ÇW&RæW'&÷$6öFRÒ¢·Ò’À¢&W7VÇD§6öã¢°¢æF—fU&W7VÇC¢æF—fRç&W7VÇB2Væ¶æ÷vâ2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢æF—fUFW&Ö–æÃ¢FW&Ö–æÂ2Væ¶æ÷vâ2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢âââ‚†–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"’ò²&÷f–FW$66÷VçF–æs¢²W6vS¢çVÆÂÂ6÷7C¢çVÆÂÂW‡FW&æÆÇ”&–ÆÆVC¢G'VRÒÂW‡FW&æÅ7F÷6öæf—&ÖVC¢fÇ6RÒ¢·Ò’À¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"ò²&÷f–FW$66÷VçF–æs¢²W6vS¢çVÆÂÂ6÷7C¢çVÆÂÂW‡FW&æÆÇ”&–ÆÆVC¢G'VRÒÒ¢·Ò’À¢âââ‡&÷f–FW$f–ÇW&Rò²æF—fU&÷f–FW$f–ÇW&S¢&÷f–FW$f–ÇW&RæF–væ÷7F–2Ò¢·Ò’À¢âââ‡Væ6Æ76–f–VEGW&äf–ÇW&Rò²æF—fUGW&äf–ÇW&S¢Væ6Æ76–f–VEGW&äf–ÇW&RÒ¢·Ò’À¢âââ‡&÷f–FW$W‡ÆæF–öâò²&÷f–FW$f–ÇW&S¢&÷f–FW$W‡ÆæF–öâÒ¢·Ò’À¢âââ†66WFVD÷WF6öÖRò²&÷f–FW$f–ÇW&TgFW$66WFVE&W7VÇC¢°¢&÷f–FW#¢66WFVD÷WF6öÖRç&÷f–FW$f–ÇW&Rç&÷f–FW"Â6FVv÷'“¢66WFVD÷WF6öÖRç&÷f–FW$f–ÇW&Ræ6FVv÷'’ÒÒ¢·Ò’À¢âââ†æF—fRævöÅ&öÆÆ÷fW%&WV—&VBò²vöÅ&öÆÆ÷fW%&WV—&VC¢G'VRÒ¢·Ò’À¢Æå7–æ6‡&öæ—¦F–öç2À¢ÒÀ¢7VÖÖ'“¢æF—fRç&W7VÇBç7VÖÖ'’À¢6W76–öä–C¢æF—fRææ÷&ÖÆ—¦VE6W76–öä–BÀ¢6W76–öäF—7Æ”–C¢æF—fRç&÷f–FW%6W76–öä–BóòæF—fRææ÷&ÖÆ—¦VE6W76–öä–BÀ¢ââç&W6öÇfTæF—fT&–ÆÆ–ær†–çWBæW†V7WF–öâç&÷f–FW"Â–çWBç'VææW$Vçf—&öæÖVçBÂ–çWBæ&–ÆÆ–æt–FVçF—G’’À¢ÖöFVÃ¢–çWBæW†V7WF–öâç&÷f–FW"æÖöFVÂÀ¢W6vS¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"òVæFVf–æVB¢æ÷&ÖÆ—¦TæF—fUW6vR†æF—fRçW6vRÂ²–çWD–æ6ÇVFW466†U&VG3¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚"Ò’À¢6÷7EW6C¢–çWBæW†V7WF–öâç66†VÖÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"bb–çWBæW†V7WF–öâç66†VÖÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"bbæ÷&ÖÆ—¦TæF—fUW6vR†æF—fRçW6vRÂ²–çWD–æ6ÇVFW466†U&VG3¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚"Ò¢òæF—fUW6vT6÷7EW6B†æF—fRçW6vRÂ–çWBæW†V7WF–öâç&÷f–FW"’óòçVÆÂ¢çVÆÂÀ¢6÷7EW6DW†7C¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÒ&7W'6÷%ö6Æ÷VB"bbG—VöbæF—fRçW6vSòæ66÷VçF–æt6÷7EW6DW†7BÓÓÒ'7G&–ær"òæF—fRçW6vRæ66÷VçF–æt6÷7EW6DW†7B¢VæFVf–æVBÀ¢6÷7E7FGW3¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÒ&7W'6÷%ö6Æ÷VB"bbæF—fT66÷VçF–æt6ö×ÆWFRbbæF—fRçW6vSòæ66÷VçF–æt6÷7D–æ6ö×ÆWFRÓÒG'VP¢ò–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&w5övVçF6÷&R"ò&W7F–ÖFVB"¢VæFVf–æV@¢¢'Vç&–6VB"À¢W6vT6ö×ÆWFS¢æF—fT66÷VçF–æt6ö×ÆWFRÀ¢W6vT&6—3¢'W%÷'Vâ"À¢âââ‡G—VöbæF—fRçW6vSòç&÷f–FW%&WVW7D–BÓÓÒ'7G&–ær"bbæF—fRçW6vRç&÷f–FW%&WVW7D–@¢ò²&÷f–FW%&WVW7D–C¢æF—fRçW6vRç&÷f–FW%&WVW7D–Bç6Æ–6RƒÂ#S’Ò¢·Ò’À¢æF—fTf–æÆ—¦F–öã¢f–æÆ—¦F–öâÀ¢Ó°¢–b‡F6µ6WGFÆU66÷R’°¢v—BG&6RæVæB‡F6µ6WGFÆU66÷RÂ°¢÷WF6öÖS ¢FW&Ö–æÂç'VåFW&Ö–æÅ7FFRÓÓÒ'7V66VVFVB"ò&ö²"¢&f–ÆVB"À¢Ò“°¢Ð¢v—B6öçG&öÅÆæRæfÇW6„WfVçEW'6—7FVæ6Tö'6W'fW'2‚’æ6F6‚‚‚’Óâ·Ò“°¢v—BG&6Ræf–æ—6‚€¢FW&Ö–æÂç'VåFW&Ö–æÅ7FFRÓÓÒ'7V66VVFVB"ò&ö²"¢&f–ÆVB"À¢“°¢&WGW&âFFW%&W7VÇC°§Ð ¢ò¢¢&–ÆÆ–ær–FVçF—G’föÆÆ÷w2F†R6VÆV7FVB'VçF–ÖRæB&W6öÇfVB7&VFVçF–Ç2à¢¢Væ¶æ÷vâWF†VçF–6F–öâ&VÖ–ç2Væ¶æ÷vã²&÷f–FW"æÖRFöW2æ÷B&÷fR&–ÆÆ–ærÖöFRâ¢ð¦W‡÷'BgVæ7F–öâ&W6öÇfTæF—fT&–ÆÆ–ær‡&÷f–FW#¢æF—fTW†V7WF–öä–çWE²'&÷f–FW"%ÒÂVçc¢æöFT¥2å&ö6W74VçbÒ·ÒÂ–FVçF—G“ó¢–6³ÄFFW$W†V7WF–öå&W7VÇBÂ'&÷f–FW""Â&&–ÆÆW""Â&&–ÆÆ–æuG—R#â“¢–6³ÄFFW$W†V7WF–öå&W7VÇBÂ'&÷f–FW""Â&&–ÆÆW""Â&&–ÆÆ–æuG—R#â°¢–b‡&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"’&WGW&â²&÷f–FW#¢&7W'6÷""Â&–ÆÆW#¢&7W'6÷""Â&–ÆÆ–æuG—S¢'Væ¶æ÷vâ"Ó°¢–b‡&÷f–FW"æ¶–æBÓÓÒ&w&öµö&÷B"’&WGW&â²&÷f–FW#¢&w&öµö&÷B"Â&–ÆÆW#¢'Væ¶æ÷vâ"Â&–ÆÆ–æuG—S¢'Væ¶æ÷vâ"Ó°¢–b†–FVçF—G’’&WGW&â–FVçF—G’ç&÷f–FW"ÓÓÒ&÷Væ’"bb–FVçF—G’æ&–ÆÆ–æuG—RÓÓÒ&ÖWFW&VEö’ ¢ò²ââæ–FVçF—G’Â&–ÆÆW#¢–æfW$÷Vä”6ö×F–&ÆT&–ÆÆW"†VçbÂ–FVçF—G’æ&–ÆÆW"óò'Væ¶æ÷vâ"’Ð¢¢–FVçF—G“°¢–b‡&÷f–FW"æ¶–æBÓÓÒ&6ÆVFUöÖævVB"’&WGW&â²&÷f–FW#¢&çF‡&÷–2"Â&–ÆÆW#¢&çF‡&÷–2"Â&–ÆÆ–æuG—S¢&ÖWFW&VEö’"Ó°¢–b‡&÷f–FW"æ¶–æBÓÓÒ&w5övVçF6÷&R"’&WGW&â²&÷f–FW#¢&w5övVçF6÷&R"Â&–ÆÆW#¢&w5övVçF6÷&R"Â&–ÆÆ–æuG—S¢&ÖWFW&VEö’"Ó°¢–b‡&÷f–FW"æ¶–æBÓÓÒ&7‚"bb²&7W'6÷""Â&6÷–Æ÷B%Òæ–æ6ÇVFW2‡&÷f–FW"ævVçB’’°¢6öç7B&–ÆÆW"ÒæF—fUW6vT&–ÆÆW"‡&÷f–FW"“°¢&WGW&â²&÷f–FW#¢&–ÆÆW"Â&–ÆÆW"Â&–ÆÆ–æuG—S¢'Væ¶æ÷vâ"Ó°¢Ð¢–b‡&÷f–FW"æ¶–æBÓÓÒ&7‚"bb&÷f–FW"ævVçBÓÓÒ&w&ö²"’°¢&WGW&â²&÷f–FW#¢'†’"Â&–ÆÆW#¢'†’"Â&–ÆÆ–æuG—S¢Vçbå„•ô•ô´U’ò&ÖWFW&VEö’"¢'Væ¶æ÷vâ"Ó°¢Ð¢–b‡&÷f–FW"æ¶–æBÓÓÒ&7‚"bb&÷f–FW"ævVçBÓÓÒ&6ÆVFR"’°¢–b†Vçbä4ÄTDUô4ôDUõU4Uô$TE$ô4²ÓÓÒ#"’&WGW&â²&÷f–FW#¢&çF‡&÷–2"Â&–ÆÆW#¢&w5ö&VG&ö6²"Â&–ÆÆ–æuG—S¢&ÖWFW&VEö’"Ó°¢&WGW&â²&÷f–FW#¢&çF‡&÷–2"Â&–ÆÆW#¢&çF‡&÷–2"Â&–ÆÆ–æuG—S¢VçbäåD…$õ”5ô•ô´U’ò&ÖWFW&VEö’"¢Vçbä4ÄTDUô4ôDUôôUD…õDô´Tâò'7V'67&—F–öåö–æ6ÇVFVB"¢'Væ¶æ÷vâ"Ó°¢Ð¢–b‡&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"ÇÂ‡&÷f–FW"æ¶–æBÓÓÒ&7‚"bb&÷f–FW"ævVçBÓÓÒ'’"’’°¢6öç7B'G2Ò‡&÷f–FW"æÖöFVÂóò""’ç7Æ—B‚"ò"“°¢6öç7B&–ÆÆW"Ò'G2æÆVæwF‚âò'G5³Ò¢&÷f–FW"æ¶–æBÓÓÒ&7‚"òæF—fUW6vT&–ÆÆW"‡&÷f–FW"’¢'Væ¶æ÷vâ#°¢6öç7BÖöFVÅ&÷f–FW"Ò&–ÆÆW"ÓÓÒ&÷Vç&÷WFW""bb'G2æÆVæwF‚â"ò'G5³Ò¢&–ÆÆW#°¢6öç7B&–ÆÆ–æuG—RÒ”¶W”&–ÆÆ–æuG—R†&–ÆÆW"ÂVçb“°¢6öç7BVffV7F—fT&–ÆÆW"Ò&–ÆÆW"ÓÓÒ&÷Væ’"bb&–ÆÆ–æuG—RÓÓÒ&ÖWFW&VEö’ ¢ò–æfW$÷Vä”6ö×F–&ÆT&–ÆÆW"†VçbÂ&÷Væ’"’óò'Væ¶æ÷vâ"¢&–ÆÆW#°¢&WGW&â²&÷f–FW#¢ÖöFVÅ&÷f–FW"Â&–ÆÆW#¢VffV7F—fT&–ÆÆW"Â&–ÆÆ–æuG—RÓ°¢Ð¢–b‡&÷f–FW"æ¶–æBÓÒ&6öFW‚"bb‡&÷f–FW"æ¶–æBÓÓÒ&7‚"bb&÷f–FW"ævVçBÓÓÒ&6öFW‚"’¢&WGW&â²&÷f–FW#¢'Væ¶æ÷vâ"Â&–ÆÆW#¢'Væ¶æ÷vâ"Â&–ÆÆ–æuG—S¢'Væ¶æ÷vâ"Ó°¢6öç7B&–ÆÆ–æuG—RÒ”¶W”&–ÆÆ–æuG—R‚&÷Væ’"ÂVçbÂ&6öFW‚"“°¢&WGW&â²&÷f–FW#¢&÷Væ’"Â&–ÆÆW#¢&–ÆÆ–æuG—RÓÓÒ&ÖWFW&VEö’"ò–æfW$÷Vä”6ö×F–&ÆT&–ÆÆW"†VçbÂ&÷Væ’"’¢'Væ¶æ÷vâ"Â&–ÆÆ–æuG—RÓ°§Ð  ¦gVæ7F–öâ&ö6W74Vçf—&öæÖVçB€¢Vçf—&öæÖVçC¢æöFT¥2å&ö6W74VçbÀ¢“¢&V6÷&CÇ7G&–ærÂ7G&–æsâ°¢&WGW&âö&¦V7Bæg&öÔVçG&–W2€¢ö&¦V7BæVçG&–W2†Vçf—&öæÖVçB’æf–ÇFW"€¢†VçG'’“¢VçG'’—2·7G&–ærÂ7G&–æuÒÓâG—VöbVçG'•³ÒÓÓÒ'7G&–ær"À¢’À¢“°§Ð ¢ò¢¢&W6W'fR6¶vRÖÖævW"6†–×2F†B&W6öÇfRFWVæFVæ6–W2&VÆF—fRFò&we³Òâ¢ð¦W‡÷'BgVæ7F–öâ'V–ÆE&VÖ÷FT6öFW„ÆVæ6†W$6öÖÖæB€¢6÷W&6UFƒ¢7G&–ærÀ¢F&vWEFƒ¢7G&–ærÀ¢“¢7G&–ær°¢–b‡6÷W&6UF‚ÓÓÒF&vWEF‚¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&V–ç7FÆÆVE÷6÷W&6Uö6öæfÆ–7B"“°¢6öç7BV÷FRÒ‡fÇVS¢7G&–ær’Óâ"r"²fÇVRç&WÆ6TÆÂ‚"r"Â"uÅÂrr"’²"r#°¢6öç7BÆVæ6†W"Ò2ö&–â÷6…ÆæW†V2G·V÷FR‡6÷W&6UF‚—Ò"D%Ææ°¢òò&WÆ6RFöÖ–6ÆÇ“¢w&—F–ærF‡&÷Vv‚âW†—7F–ær7–ÖÆ–æ²v÷VÆB6÷''WBF†P¢òò–ÖvRw26†&VB4Ä’ÂæBæ÷F†W"'VâÖ’&RW†V7WF–ærF†—2ÆVæ6†W"Ç&VG’à¢&WGW&â€¢VÖ6²ss²Ö¶F—"×G·V÷FR‡÷6—‚æF—&æÖR‡F&vWEF‚’—Òbb°¢²ÖBG·V÷FR‡F&vWEF‚—ÒÒbb°¢W&6Æ—ö6öFW…öÆVæ6†W%÷F×ÒB†Ö·FV×G·V÷FR‡F&vWEF‚²"çF×å……………‚"—Ò’bb°¢G&w&ÒÖb"GW&6Æ—ö6öFW…öÆVæ6†W%÷F×"rbb°¢&–çFbrW2rG·V÷FR†ÆVæ6†W"—Òâ"GW&6Æ—ö6öFW…öÆVæ6†W%÷F×"bb°¢6†ÖöBs"GW&6Æ—ö6öFW…öÆVæ6†W%÷F×"bb°¢×bÖb"GW&6Æ—ö6öFW…öÆVæ6†W%÷F×"G·V÷FR‡F&vWEF‚—Ö ¢“°§Ð ¦W‡÷'BgVæ7F–öâÖ•W6U&V–ç7FÆÆVE'VææW$'F–f7B€¢6öæf–wW&VE&VÖ÷FT&–æ'•Fƒ¢7G&–ærÂçVÆÂÂVæFVf–æVBÀ¢6öæf–wW&VD'F–f7Df–Æ&ÆRÒfÇ6RÀ¢“¢&ööÆVâ°¢&WGW&â6öæf–wW&VE&VÖ÷FT&–æ'•FƒòçG&–Ò‚’ÇÂ6öæf–wW&VD'F–f7Df–Æ&ÆS°§Ð ¦6öç7B%TääU$Eô%T”ÄEôÔUDDDõ44„TÔÐ¢'W&6Æ—×'VææW"÷'VææW&BÖ'V–ÆBÖÖWFFF÷c#°¦6öç7B%TääU$Eô$”ä%•ô4ôåE$5EõdU%4”ôâÒ#° ¦6öç7B$TÔõDUõ$õd”DU%õ4µõ44„TÔÒ'W&6Æ—×'VææW"÷&VÖ÷FR×&÷f–FW"×6²÷c#°¦6öç7B$TÔõDUõ$õd”DU%õ4µõ”å2Ò°¢æöFTÖ–æ–×VÓ¢##Bãã"À¢6öFWƒ¢TÄ”d”TEô5…õ$ôd”ÄU2æ6öFW‚ævVçE'VçF–ÖUfW'6–öâÀ¢÷Væ6öFS¢#ã‚ã3B"À¢7ƒ¢TÄ”d”TEô5…õdU%4”ôâÀ¢6ÆVFT7¢TÄ”d”TEô5…õ$ôd”ÄU2æ6ÆVFRævVçE6W'fW%fW'6–öâÀ¢6öFW„7¢TÄ”d”TEô5…õ$ôd”ÄU2æ6öFW‚ævVçE6W'fW%fW'6–öâÀ¢w&ö³¢TÄ”d”TEô5…õ$ôd”ÄU2æw&ö²ævVçE'VçF–ÖUfW'6–öâÀ§Ò26öç7C°¦6öç7B$TÔõDUõ$õd”DU%õ4µõ$ôd”ÄUôD”tU5E2Ò°¢w&ö³¢TÄ”d”TEô5…õ$ôd”ÄU2æw&ö²æ6öÖÖæDF–vW7BÀ¢6ÆVFS ¢TÄ”d”TEô5…õ$ôd”ÄU2æ6ÆVFRæ6öÖÖæDF–vW7BÀ¢6öFWƒ ¢TÄ”d”TEô5…õ$ôd”ÄU2æ6öFW‚æ6öÖÖæDF–vW7BÀ§Ò26öç7C°¦6öç7B$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2Ò°¢w&ö´ÆVæ6†W#¢&F—7B÷&÷f–FW'2öw&ö²öÆVæ6†W"æ6§2"À¢æöFT6öÖÖæC¢&æöFUöÖöGVÆW2öæöFRö&–âöæöFR"À¢&öGV7F–öäÆö6³¢'çÒÖÆö6²ç–ÖÂ"À¢÷Væ6öFT6öÖÖæC¢&æöFUöÖöGVÆW2òæ&–âö÷Væ6öFR"À¢÷Væ6öFTW†V7WF&ÆS¢&æöFUöÖöGVÆW2ö÷Væ6öFRÖ’ö&–âö÷Væ6öFRæW†R"À¢÷Væ6öFU&÷‡“¢&F—7Bö6Æ’ö÷Væ6öFRÖ×6W'fW"×&÷‡’æ6§2"À¢7…6–FV6#¢&F—7Bö6Æ’ö7‚×'VçF–ÖR×6–FV6"æ6§2"À§Ò26öç7C°¢òòçF–w&f—G’Ö’V"–âV—F†W"–çfVçF÷'“²—G2&VÆV6R7FFRÂ&VB@¢òòfW&–f–6F–öâF–ÖRÂFÖ—G2W†7FÇ’öæR†çF–w&f—G•&÷f–FW%6´VçG'•&VgW6Â’à¦6öç7B$TÔõDUõ$õd”DU%õ4µõ$õd”DU%2Ò²'’"Â&7W'6÷""Â&6÷–Æ÷B"Ââââ…TÄ”d”TEô5…õ$ôd”ÄU2æ¶–Ö’çVÆ–f–6F–öå7FGW2ÓÒ'VæF–ær"ò²&¶–Ö’%Ò26öç7B¢µÒ’Â&çF–w&f—G’%Ò26öç7C°¦6öç7B$TÔõDUõ$õd”DU%õ4µô4äD”DDU2Ò²'’"Â&7W'6÷""Â&6÷–Æ÷B"Ââââ…TÄ”d”TEô5…õ$ôd”ÄU2æ¶–Ö’çVÆ–f–6F–öå7FGW2ÓÓÒ'VæF–ær"ò²&¶–Ö’%Ò26öç7B¢µÒ’Â&çF–w&f—G’%Ò26öç7C° §G—R&VÖ÷FU&÷f–FW%6´Öæ–fW7BÒ°¢66†VÖ¢G—Vöb$TÔõDUõ$õd”DU%õ4µõ44„TÔ°¢F–vW7C¢7G&–æs°¢–ÆöC¢°¢6ö×F–&–Æ—G“ó¢²÷Væ6öFS¢çVÖ&W#²7ƒ¢çVÖ&W"Ó°¢–ç3¢G—Vöb$TÔõDUõ$õd”DU%õ4µõ”å3°¢F&vWC¢²ÆFf÷&Ó¢7G&–æs²&6†—FV7GW&S¢7G&–ærÓ°¢'VææW%6÷W&6U&Wf—6–öã¢7G&–æs°¢F—7DF–vW7C¢7G&–æs°¢'&–FvTF–vW7C¢7G&–æs°¢7…&öf–ÆTF–vW7G3¢G—Vöb$TÔõDUõ$õd”DU%õ4µõ$ôd”ÄUôD”tU5E3°¢&÷f–FW'3ó¢'F–ÃÅ&V6÷&CÇG—Vöb$TÔõDUõ$õd”DU%õ4µõ$õd”DU%5¶çVÖ&W%ÒÂ°¢fW'6–öã¢7G&–æs²&öf–ÆTF–vW7C¢7G&–æs²6Æ÷7W&TF–vW7C¢7G&–æs²VÆ–f–6F–öã¢'VÆ–f–VB"Â'VæF–ær#°¢Fƒ¢7G&–æs²6†#Sc¢7G&–æs°¢Óãã°¢6æF–FFU&÷f–FW'3ó¢'F–ÃÅ&V6÷&CÇG—Vöb$TÔõDUõ$õd”DU%õ4µô4äD”DDU5¶çVÖ&W%ÒÂ°¢fW'6–öã¢7G&–æs²&öf–ÆTF–vW7C¢7G&–æs²6Æ÷7W&TF–vW7C¢7G&–æs²VÆ–f–6F–öã¢'VÆ–f–VB"Â'VæF–ær#°¢Fƒ¢7G&–æs²6†#Sc¢7G&–æs°¢Óãã°¢'F–f7G3¢°¢w&ö´ÆVæ6†W#¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢æöFT6öÖÖæC¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢&öGV7F–öäÆö6³¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢÷Væ6öFT6öÖÖæC¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢÷Væ6öFTW†V7WF&ÆS¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢÷Væ6öFU&÷‡“¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢7…6–FV6#¢²Fƒ¢7G&–æs²6†#Sc¢7G&–ærÓ°¢Ó°¢Ó°§Ó° ¦gVæ7F–öâ6†#Sdf–ÆR‡Fƒ¢7G&–ær“¢7G&–ær°¢&WGW&â6†#Sc¢G¶7&VFT†6‚‚'6†#Sb"’çWFFR‡&VDf–ÆU7–æ2‡F‚’’æF–vW7B‚&†W‚"—Ö°§Ð ¦6öç7BVç7W÷'FVE&÷f–FW$F—7DVçG'’Ò‡&VÆF—fUFƒ¢7G&–ær’ÓâæWrW'&÷"€¢'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢Vç7W÷'FVBF—7BVçG'’G·&VÆF—fUF‡ÖÀ¢“° ¦W‡÷'BgVæ7F–öâ6†#SdF—&V7F÷'•G&VR‡&ö÷C¢7G&–ær“¢7G&–ær°¢6öç7B†6‚Ò7&VFT†6‚‚'6†#Sb"“°¢6öç7Bf—6—BÒ†F—&V7F÷'“¢7G&–ærÂ&Vf—‚Ò""’Óâ°¢6öç7BVçG&–W2Ò&VFF—%7–æ2†F—&V7F÷'’Â²v—F„f–ÆUG—W3¢G'VRÒ’ç6÷'B€¢†ÆVgBÂ&–v‡B’ÓâÆVgBææÖRæÆö6ÆT6ö×&R‡&–v‡BææÖR’À¢“°¢f÷"†6öç7BVçG'’öbVçG&–W2’°¢6öç7B&VÆF—fUF‚Ò&Vf—‚òG·&Vf—‡ÒòG¶VçG'’ææÖWÖ¢VçG'’ææÖS°¢6öç7B'6öÇWFUF‚Ò¦ö–â†F—&V7F÷'’ÂVçG'’ææÖR“°¢–b†VçG'’æ—4F—&V7F÷'’‚’’°¢†6‚çWFFR†F—&V7F÷'•ÃG·&VÆF—fUF‡ÕÆæ“°¢f—6—B†'6öÇWFUF‚Â&VÆF—fUF‚“°¢ÒVÇ6R–b†VçG'’æ—4f–ÆR‚’’°¢†6‚çWFFR†f–ÆUÃG·&VÆF—fUF‡ÕÃG·6†#Sdf–ÆR†'6öÇWFUF‚—ÕÆæ“°¢ÒVÇ6R–b†VçG'’æ—57–Ö&öÆ–4Æ–æ²‚’’°¢†6‚çWFFR€¢7–ÖÆ–æµÃG·&VÆF—fUF‡ÕÃG·&VFÆ–æµ7–æ2†'6öÇWFUF‚—ÕÆæÀ¢“°¢ÒVÇ6R°¢F‡&÷rVç7W÷'FVE&÷f–FW$F—7DVçG'’‡&VÆF—fUF‚“°¢Ð¢Ð¢Ó°¢f—6—B‡&ö÷B“°¢&WGW&â6†#Sc¢G¶†6‚æF–vW7B‚&†W‚"—Ö°§Ð ¦gVæ7F–öâ&÷f–FW%6µ&VÆF—fUF‚‡fÇVS¢Væ¶æ÷vâÂf–VÆC¢7G&–ær“¢7G&–ær°¢–b€¢G—VöbfÇVRÓÒ'7G&–ær"ÇÀ¢fÇVRæÆVæwF‚ÓÓÒÇÀ¢fÇVRç7F'G5v—F‚‚"ò"’ÇÀ¢fÇVRæ–æ6ÇVFW2‚%ÅÂ"’ÇÀ¢÷6—‚ææ÷&ÖÆ—¦R‡fÇVR’ÓÒfÇVRÇÀ¢fÇVRç7Æ—B‚"ò"’æ–æ6ÇVFW2‚"ââ"¢’°¢F‡&÷ræWrW'&÷"€¢'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢–çfÆ–BG¶f–VÆGÖÀ¢“°¢Ð¢&WGW&âfÇVS°§Ð ¦W‡÷'BgVæ7F–öâ&VE&VÖ÷FU&÷f–FW%6´Öæ–fW7B‡6µ&ö÷C¢7G&–ær“¢&VÖ÷FU&÷f–FW%6´Öæ–fW7B°¢&WGW&â&VE&VÖ÷FU&÷f–FW%6´–FVçF—G’‡6µ&ö÷BÂG'VR“°§Ð ¢ò¢ ¢¢&VE&VÖ÷FU&÷f–FW%6´Öæ–fW7Ff÷"'VâFƒ¢F†R6ÖR6†V6·2–âF†R6ÖP¢¢÷&FW"Â'WBF†R6öçG&öÆÆW"f–ÆW2&R†6†VB'’7G&VÖ–ærÂöfbF†RWfVçBÆö÷à¢¢ð¦W‡÷'B7–æ2gVæ7F–öâfW&–g•&VÖ÷FU&÷f–FW%6´Öæ–fW7B‡6µ&ö÷C¢7G&–ær“¢&öÖ—6SÅ&VÖ÷FU&÷f–FW%6´Öæ–fW7Câ°¢6öç7B6†V6·2Ò&÷f–FW%6´–FVçF—G”6†V6·2‡6µ&ö÷BÂG'VR“°¢ÆWB7FWÒ6†V6·2ææW‡B‚“°¢v†–ÆR‚7FWæFöæR’°¢6öç7B&WVW7BÒ7FWçfÇVS°¢6öç7BF–vW7BÒ&WVW7Bæ¶–æBÓÓÒ&f–ÆR ¢òv—B66†VDf–ÆU6†#Sb‡&WVW7BçF‚¢¢v—B66†VDF—&V7F÷'•G&VU6†#Sb‡&WVW7BçF‚ÂVç7W÷'FVE&÷f–FW$F—7DVçG'’“°¢7FWÒ6†V6·2ææW‡B†F–vW7B“°¢Ð¢&WGW&â7FWçfÇVS°§Ð ¦W‡÷'BgVæ7F–öâ&VD'VæFÆVE&VÖ÷FU&÷f–FW%6´Öæ–fW7B†Öæ–fW7EF‚Ò'VæFÆVE&VÖ÷FU&÷f–FW%6´Öæ–fW7EF‚‚’ÂF&vWC¢&Æ–çW‚×ƒcB"Â&Æ–çW‚Ö&ÓcB"Ò&Æ–çW‚×ƒcB"“¢&VÖ÷FU&÷f–FW%6´Öæ–fW7B°¢6öç7BÖæ–fW7BÒ&VE&VÖ÷FU&÷f–FW%6´–FVçF—G’†F—&æÖR†Öæ–fW7EF‚’ÂfÇ6R“°¢–b†G¶Öæ–fW7Bç–ÆöBçF&vWBçÆFf÷&×ÒÒG¶Öæ–fW7Bç–ÆöBçF&vWBæ&6†—FV7GW&WÖÓÒF&vWB’°¢F‡&÷ræWrW'&÷"†'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢'VæFÆVB–ÖvR6²×W7BF&vWBG·F&vWGÖ“°¢Ð¢&WGW&âÖæ–fW7C°§Ð §G—R&÷f–FW%6´†6…&WVW7BÒ²¶–æC¢&f–ÆR"Â'G&VR#²Fƒ¢7G&–ærÓ° ¦gVæ7F–öâ&VE&VÖ÷FU&÷f–FW%6´–FVçF—G’‡6µ&ö÷C¢7G&–ærÂfW&–g”6öçG&öÆÆW$f–ÆW3¢&ööÆVâ“¢&VÖ÷FU&÷f–FW%6´Öæ–fW7B°¢6öç7B6†V6·2Ò&÷f–FW%6´–FVçF—G”6†V6·2‡6µ&ö÷BÂfW&–g”6öçG&öÆÆW$f–ÆW2“°¢ÆWB7FWÒ6†V6·2ææW‡B‚“°¢v†–ÆR‚7FWæFöæR’°¢6öç7B&WVW7BÒ7FWçfÇVS°¢7FWÒ6†V6·2ææW‡B‡&WVW7Bæ¶–æBÓÓÒ&f–ÆR"ò6†#Sdf–ÆR‡&WVW7BçF‚’¢6†#SdF—&V7F÷'•G&VR‡&WVW7BçF‚’“°¢Ð¢&WGW&â7FWçfÇVS°§Ð ¢òòfÆ–FFW2&÷f–FW"6²Öæ–fW7BâV6‚6öçG&öÆÆW"Öf–ÆRF–vW7B—BæVVG2—0¢òò––VÆFVBFòF†R6ÆÆW"Â6òF†R7–æ2æB7G&VÖVB&VFW'26†&RöæR÷&FW"ö`¢òò6†V6·2æBöæR6WBöbW'&÷'2à¦gVæ7F–öâ¢&÷f–FW%6´–FVçF—G”6†V6·2€¢6µ&ö÷C¢7G&–ærÀ¢fW&–g”6öçG&öÆÆW$f–ÆW3¢&ööÆVâÀ¢“¢vVæW&F÷#Å&÷f–FW%6´†6…&WVW7BÂ&VÖ÷FU&÷f–FW%6´Öæ–fW7BÂ7G&–æsâ°¢ÆWBÖæ–fW7C¢&VÖ÷FU&÷f–FW%6´Öæ–fW7C°¢G'’°¢Öæ–fW7BÒ¥4ôâç'6R€¢&VDf–ÆU7–æ2‡&W6öÇfR‡6µ&ö÷BÂ'&÷f–FW"×6²æ§6öâ"’Â'WFc‚"’À¢’2&VÖ÷FU&÷f–FW%6´Öæ–fW7C°¢Ò6F6‚†W'&÷"’°¢òòF†RFW&Ö–æÂ'Vâ&W÷'B¶VW2F†R÷WFW"ÖW76vRÂæ÷BF†R6W6R6†–âà¢òò¶VW&÷VæFVB&V6öâF†W&S²&rf–ÆW7—7FVÒW'&÷'2–æ6ÇVFR&—fFRF‡2à¢6öç7B6öFRÒ†W'&÷"2æöFT¥2äW'&æôW†6WF–öâÂçVÆÂ“òæ6öFS°¢6öç7B&V6öâÒW'&÷"–ç7Fæ6Vöb7–çF„W'&÷"ò&–çfÆ–Eö§6öâ ¢¢6öFRÓÓÒ$TäôTåB"ò&Ö—76–ær ¢¢6öFRÓÓÒ$T44U2"ÇÂ6öFRÓÓÒ$UU$Ò"ò'W&Ö—76–öåöFVæ–VB ¢¢6öFRÓÓÒ$T•4D•""ÇÂ6öFRÓÓÒ$TäõDD•""ò&–çfÆ–E÷F…÷G—R ¢¢&–õöW'&÷"#°¢F‡&÷ræWrW'&÷"€¢'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢&÷f–FW"×6²æ§6öâ—2Vç&VF&ÆR‚G·&V6öçÒ–À¢²6W6S¢W'&÷"ÒÀ¢“°¢Ð¢6öç7B–ÆöBÒÖæ–fW7Còç–ÆöC°¢–b€¢Öæ–fW7Còç66†VÖÓÒ$TÔõDUõ$õd”DU%õ4µõ44„TÔÇÀ¢–ÆöBÇÀ¢‡–ÆöBæ6ö×F–&–Æ—G’ÓÒVæFVf–æVBbb6æöæ–6Ä§6öâ‡–ÆöBæ6ö×F–&–Æ—G’’ÓÒ6æöæ–6Ä§6öâ…$õd”DU%õ4µô4ôÕD”$”Ä•E’’’ÇÀ¢6æöæ–6Ä§6öâ‡–ÆöBç–ç2’ÓÒ6æöæ–6Ä§6öâ…$TÔõDUõ$õd”DU%õ4µõ”å2’ÇÀ¢6æöæ–6Ä§6öâ‡–ÆöBæ7…&öf–ÆTF–vW7G2’ÓÐ¢6æöæ–6Ä§6öâ…$TÔõDUõ$õd”DU%õ4µõ$ôd”ÄUôD”tU5E2’ÇÀ¢G—Vöb–ÆöBçF&vWCòçÆFf÷&ÒÓÒ'7G&–ær"ÇÀ¢G—Vöb–ÆöBçF&vWCòæ&6†—FV7GW&RÓÒ'7G&–ær"ÇÀ¢õå³Ó–Öe×³CÒƒó¢ÖF—'G’“òBòçFW7B‡–ÆöBç'VææW%6÷W&6U&Wf—6–öâ’ÇÀ¢õç6†#Sc¥³Ó–Öe×³cGÒBòçFW7B‡–ÆöBæF—7DF–vW7B¢’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢&÷f–FW"6²–ç2÷"6÷W&6R&Wf—6–öâFòæ÷BÖF6‚"À¢“°¢Ð¢6öç7BF–vW7BÒ6†#Sc¢G¶7&VFT†6‚‚'6†#Sb"¢çWFFR†6æöæ–6Ä§6öâ‡–ÆöB’¢æF–vW7B‚&†W‚"—Ö°¢–b†Öæ–fW7BæF–vW7BÓÒF–vW7B’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢&÷f–FW"6²Öæ–fW7BF–vW7BÖ—6ÖF6‚"À¢“°¢Ð¢6öç7B'F–f7DVçG&–W2Ò°¢²$w&ö²'V–ÇF–âÆVæ6†W""Â–ÆöBæ'F–f7G3òæw&ö´ÆVæ6†W"Â$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2æw&ö´ÆVæ6†W%ÒÀ¢°¢'&÷f–FW"æöFR"À¢–ÆöBæ'F–f7G3òææöFT6öÖÖæBÀ¢$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2ææöFT6öÖÖæBÀ¢ÒÀ¢°¢'&öGV7F–öâÆö6¶f–ÆR"À¢–ÆöBæ'F–f7G3òç&öGV7F–öäÆö6²À¢$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2ç&öGV7F–öäÆö6²À¢ÒÀ¢°¢$÷Vä6öFR6öÖÖæB"À¢–ÆöBæ'F–f7G3òæ÷Væ6öFT6öÖÖæBÀ¢$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2æ÷Væ6öFT6öÖÖæBÀ¢ÒÀ¢°¢$÷Vä6öFRW†V7WF&ÆR"À¢–ÆöBæ'F–f7G3òæ÷Væ6öFTW†V7WF&ÆRÀ¢$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2æ÷Væ6öFTW†V7WF&ÆRÀ¢ÒÀ¢°¢$÷Vä6öFR&÷‡’"À¢–ÆöBæ'F–f7G3òæ÷Væ6öFU&÷‡’À¢$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2æ÷Væ6öFU&÷‡’À¢ÒÀ¢°¢$5‚6–FV6""À¢–ÆöBæ'F–f7G3òæ7…6–FV6"À¢$TÔõDUõ$õd”DU%õ4µô%D”d5EõD…2æ7…6–FV6"À¢ÒÀ¢Ò26öç7C°¢f÷"†6öç7B¶Æ&VÂÂ'F–f7BÂW‡V7FVEF…Òöb'F–f7DVçG&–W2’°¢6öç7B'F–f7EF‚Ò&÷f–FW%6µ&VÆF—fUF‚€¢'F–f7CòçF‚À¢G¶Æ&VÇÒF†À¢“°¢–b†'F–f7EF‚ÓÒW‡V7FVEF‚’°¢F‡&÷ræWrW'&÷"€¢'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢G¶Æ&VÇÒF‚×W7B&RG¶W‡V7FVEF‡ÖÀ¢“°¢Ð¢–b€¢õç6†#Sc¥¶ÖcÓ•×³cGÒBòçFW7B†'F–f7Còç6†#Sbóò""’ÇÀ¢‡fW&–g”6öçG&öÆÆW$f–ÆW2bb‡––VÆB²¶–æC¢&f–ÆR"ÂFƒ¢&W6öÇfR‡6µ&ö÷BÂ'F–f7EF‚’Ò’ÓÒ'F–f7Bç6†#Sb¢’°¢F‡&÷ræWrW'&÷"€¢'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢G¶Æ&VÇÒF–vW7BÖ—6ÖF6†À¢“°¢Ð¢Ð¢–b‡fW&–g”6öçG&öÆÆW$f–ÆW2bb‡––VÆB²¶–æC¢'G&VR"ÂFƒ¢&W6öÇfR‡6µ&ö÷BÂ&F—7B"’Ò’ÓÒ–ÆöBæF—7DF–vW7B’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢&÷f–FW"F—7BG&VRF–vW7BÖ—6ÖF6‚"À¢“°¢Ð¢f÷"†6öç7B¶–çfVçF÷'’Â6æF–FFW5Òöbµ²'&÷f–FW'2"Â–ÆöBç&÷f–FW'5ÒÂ²&6æF–FFU&÷f–FW'2"Â–ÆöBæ6æF–FFU&÷f–FW'5ÕÒ26öç7B’°¢–b†6æF–FFW2ÓÓÒVæFVf–æVB’6öçF–çVS°¢6öç7BÆÆ÷vVE&÷f–FW'3¢&VFöæÇ’7G&–æuµÒÒ–çfVçF÷'’ÓÓÒ'&÷f–FW'2"ò$TÔõDUõ$õd”DU%õ4µõ$õd”DU%2¢$TÔõDUõ$õd”DU%õ4µô4äD”DDU3°¢–b‚6æF–FFW2ÇÂG—Vöb6æF–FFW2ÓÒ&ö&¦V7B"ÇÂ'&’æ—4'&’†6æF–FFW2’ÇÂö&¦V7Bæ¶W—2†6æF–FFW2’æÆVæwF‚âÆÆ÷vVE&÷f–FW'2æÆVæwF‚’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢–çfÆ–B6æF–FFR–çfVçF÷'’"“°¢Ð¢f÷"†6öç7B·&÷f–FW"Â6æF–FFUÒöbö&¦V7BæVçG&–W2†6æF–FFW2’’°¢6öç7B&VgW6ÂÒ&VÖ÷FU&÷f–FW%6´VçG'•&VgW6Â‡²&÷f–FW"Â–çfVçF÷'’ÂÆÆ÷vVE&÷f–FW'2ÂF&vWC¢–ÆöBçF&vWBÂVçG'“¢6æF–FFRÀ¢Æ—7FVC¢²&÷f–FW'3¢&ööÆVâ‚‡–ÆöBç&÷f–FW'22&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÂVæFVf–æVB“òå·&÷f–FW%Ò’À¢6æF–FFU&÷f–FW'3¢&ööÆVâ‚‡–ÆöBæ6æF–FFU&÷f–FW'22&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÂVæFVf–æVB“òå·&÷f–FW%Ò’ÒÀ¢&VÆV6S¢°¢&öf–ÆW3¢TÄ”d”TEô5…õ$ôd”ÄU2Â7W'6÷$6Æ÷7W&W3¢5U%4õ%ôD•5E$”%UD”ôåõ”å2Â¶–Ö”Æ–çW…ƒcD6Æ÷7W&S¢´”Ô•ôD•5E$”%UD”ôåô4Äõ5U$Uõ4„#Se²&Æ–çW‚×ƒcB%ÒÀ¢çF–w&f—G•&VÆV6UVæF–æs¢çF–w&f—G•&VÆV6UVæF–ær‚’ÂçF–w&f—G•F6†VD6Æ÷7W&W3¢åD”u$d•E•õD4„TEô4Äõ5U$Uõ4„#SbÀ¢ÒÒ“°¢–b‡&VgW6Â’F‡&÷ræWrW'&÷"†'VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢G·&VgW6ÇÖ“°¢6öç7B6æF–FFUF‚Ò&÷f–FW%6µ&VÆF—fUF‚†6æF–FFRçF‚Â&6æF–FFR76WG2"“°¢–b‡fW&–g”6öçG&öÆÆW$f–ÆW2bb‡––VÆB²¶–æC¢'G&VR"ÂFƒ¢&W6öÇfR‡6µ&ö÷BÂ6æF–FFUF‚’Ò’ÓÒ6æF–FFRç6†#Sb’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢6æF–FFR76WBG&VRF–vW7BÖ—6ÖF6‚"“°¢Ð¢Ð¢Ð¢6öç7B'&–FvTF–vW7BÒ6†#Sc¢G¶7&VFT†6‚‚'6†#Sb"¢çWFFR‡–ÆöBæ'F–f7G2æ÷Væ6öFU&÷‡’ç6†#Sb¢çWFFR‚%Æâ"¢çWFFR‡–ÆöBæ'F–f7G2æ7…6–FV6"ç6†#Sb¢çWFFR‚%Æâ"¢çWFFR‡–ÆöBæF—7DF–vW7B¢æF–vW7B‚&†W‚"—Ö°¢–b‡–ÆöBæ'&–FvTF–vW7BÓÒ'&–FvTF–vW7B’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢&÷f–FW"'&–FvRF–vW7BÖ—6ÖF6‚"À¢“°¢Ð¢&WGW&â7G'V7GW&VD6ÆöæR†Öæ–fW7B“°§Ð ¦W‡÷'BgVæ7F–öâ76W'E&VÖ÷FU'VææW$'V–ÆDÖWFFF€¢fÇVS¢Væ¶æ÷vâÀ¢&WV—&VDÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFRÀ¢&WV—&VDW‡FW&æÅ&÷f–FW#ó¢&÷Væ•öF÷EöÖ7"Â&w&öµö&÷EöÖ7"Â&×W6UöW‡FW&æÅ÷c"À¢“¢fö–B°¢–b‚fÇVRÇÂG—VöbfÇVRÓÒ&ö&¦V7B"ÇÂ'&’æ—4'&’‡fÇVR’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7EöÖWFFFö–çfÆ–B"“°¢Ð¢6öç7BÖWFFFÒfÇVR2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢–b€¢ÖWFFFç66†VÖÓÒ%TääU$Eô%T”ÄEôÔUDDDõ44„TÔÇÀ¢ÖWFFFæ&–æ'”æÖRÓÒ'W&6Æ—×'VææW&B"ÇÀ¢ÖWFFFç6¶vTæÖRÓÒ$W&6Æ—’÷W&6Æ—×'VææW""ÇÀ¢ÖWFFFæ&–æ'”6öçG&7EfW'6–öâÓÒ%TääU$Eô$”ä%•ô4ôåE$5EõdU%4”ôà¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7Eö6öçG&7Eö–æ6ö×F–&ÆR"“°¢Ð¢òòöÆFW"6æF&÷‚–ÖvW26†&R&–æ'’6öçG&7Bc"Â'WB&V¦V7BF†R¦W&ð¢òòÆ–fWF–ÖRæ÷rW6VB'’F†R6öçG&öÆÆW"æB6ææ÷B&VæWr6öææV7F–öâÆV6W2à¢òò&V¦V7BF†VÒ&Vf÷&RÆVæ6‚6ò&W&F–öâ7FvW2F†R'VæFÆVB'VææW"–ç7FVBà¢–b‡&WV—&VDW‡FW&æÅ&÷f–FW"bb‚'&’æ—4'&’†ÖWFFFæW‡FW&æÅ&÷f–FW$6&–Æ—F–W2¢ÇÂÖWFFFæW‡FW&æÅ&÷f–FW$6&–Æ—F–W2æ–æ6ÇVFW2‡&WV—&VDW‡FW&æÅ&÷f–FW"’’’°¢F‡&÷ræWrW'&÷"‡&WV—&VDW‡FW&æÅ&÷f–FW"ÓÓÒ&×W6UöW‡FW&æÅ÷c"ò''VææW%÷&VÖ÷FUö×W6Uö6&–Æ—G•öÖ—76–æs¢–ç7FÆÂF†R7W'&VçBW&6Æ—'VææW"'F–f7B"¢''VææW%÷&VÖ÷FUöF÷Eö6&–Æ—G•öÖ—76–æs¢–ç7FÆÂF†R7W'&VçBW&6Æ—'VææW"'F–f7B"“°¢Ð¢6öç7B6W76–öä6&–Æ—F–W2Ò'&’æ—4'&’†ÖWFFFæGW&&ÆU6W76–öä6&–Æ—F–W2¢òÖWFFFæGW&&ÆU6W76–öä6&–Æ—F–W0¢¢µÓ°¢f÷"†6öç7B6&–Æ—G’öb²'VæÆ–Ö—FVE÷'VçF–ÖR"Â&6öææV7F–öåöÆV6U÷&VæWvÂ%Ò’°¢–b‚6W76–öä6&–Æ—F–W2æ–æ6ÇVFW2†6&–Æ—G’’’°¢F‡&÷ræWrW'&÷"†'VææW%÷&VÖ÷FU÷6W76–öåö6&–Æ—G•öÖ—76–æs¢G¶6&–Æ—G—Ö“°¢Ð¢Ð¢6öç7BÖöFW2Ò'&’æ—4'&’†ÖWFFFç'G&ç7÷'DÖöFW2¢òÖWFFFç'G&ç7÷'DÖöFW0¢¢µÓ°¢–b‚ÖöFW2æ–æ6ÇVFW2‡&WV—&VDÖöFR’’°¢F‡&÷ræWrW'&÷"€¢'VææW%÷&VÖ÷FU÷G&ç7÷'Eö6&–Æ—G•öÖ—76–æs¢G·&WV—&VDÖöFWÖÀ¢“°¢Ð§Ð ¦6öç7B$TÔõDUõ%TääU%õ5DtUõD”ÔTõUEôÕ2Ò3ó°¦6öç7B$TÔõDUõ%TääU%õ5E$TÕôd”ÄUôÔ”åô%•DU2Ò#B¢#C°¦6öç7B$TÔõDUõ54…õÄDdõ$Õõ$ô$UõD”ÔTõUEôÕ2Òcó° ¦W‡÷'B7–æ2gVæ7F–öâ7FvU&VÖ÷FU'VææW$f–ÆR†–çWC¢°¢F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óã°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢6÷W&6UFƒ¢7G&–æs°¢F&vWEFƒ¢7G&–æs°¢ÖöFS¢çVÖ&W#°¢6–væÃó¢&÷'E6–væÃ°§Ò“¢&öÖ—6SÇfö–Câ°¢6öç7B'VææW"Ò–çWBç'VææW#°¢–b‡'VææW"ç7–æ4–â’°¢v—B'VææW"ç7–æ4–â…°¢°¢÷W&F–öä–C¢'VææW"×7FvRÒG·&æFöÕUT”B‚—ÖÀ¢f–ÆW3¢°¢°¢6÷W&6UFƒ¢–çWBç6÷W&6UF‚À¢F&vWEFƒ¢–çWBçF&vWEF‚À¢¶–æC¢&f–ÆR"À¢ÖöFS¢–çWBæÖöFRÀ¢ÒÀ¢ÒÀ¢ÒÀ¢Ò“°¢&WGW&ã°¢Ð¢–b€¢–çWBçF&vWBçG&ç7÷'BÓÓÒ'76‚"b`¢–çWBçF&vWBç7V2b`¢†v—B7FB†–çWBç6÷W&6UF‚’’ç6—¦RãÒ$TÔõDUõ%TääU%õ5E$TÕôd”ÄUôÔ”åô%•DU0¢’°¢G'’°¢v—B7G&VÔf–ÆUFõ76‚‡°¢7V3¢–çWBçF&vWBç7V2À¢6÷W&6UFƒ¢–çWBç6÷W&6UF‚À¢F&vWEFƒ¢–çWBçF&vWEF‚À¢ÖöFS¢–çWBæÖöFRÀ¢F–ÖV÷WD×3¢$TÔõDUõ%TääU%õ5DtUõD”ÔTõUEôÕ2À¢6–væÃ¢–çWBç6–væÂÀ¢Ò“°¢Ò6F6‚†W'&÷"’°¢–b†–çWBç6–væÃòæ&÷'FVB’F‡&÷rW'&÷#°¢F‡&÷r&VÖ÷FU7Fv–ætf–ÇW&R‚''VææW%÷&VÖ÷FU÷7Fv–æuöf–ÆVB"Â°¢7FFW'#¢W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"æÖW76vR¢7G&–ær†W'&÷"’À¢Ò“°¢Ð¢&WGW&ã°¢Ð¢6öç7B'—FW2Òv—B&VDf–ÆR†–çWBç6÷W&6UF‚“°¢6öç7BF—&V7F÷'’Ò÷6—‚æF—&æÖR†–çWBçF&vWEF‚“°¢6öç7BW66VDF—&V7F÷'’ÒF—&V7F÷'’ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7BW66VEF&vWBÒ–çWBçF&vWEF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B67&—BÐ¢VÖ6²ss²Ö¶F—"×rG¶W66VDF—&V7F÷'—Òrbb°¢W&6Æ—÷7FvUöf–ÆSÒB†Ö·FV×rG¶W66VDF—&V7F÷'—ÒòçW&6Æ—×'VææW"Öf–ÆRå……………‚r’bb°¢G&w&ÒÖb"GW&6Æ—÷7FvUöf–ÆR"rU„•B…U”åBDU$Òbb°¢&6ScBÖBâ"GW&6Æ—÷7FvUöf–ÆR"bb°¢6†ÖöBG¶–çWBæÖöFRçFõ7G&–ærƒ‚—Ò"GW&6Æ—÷7FvUöf–ÆR"bb°¢²ÖBrG¶W66VEF&vWGÒrÒbb×bÖb"GW&6Æ—÷7FvUöf–ÆR"rG¶W66VEF&vWGÒv°¢6öç7B&W7VÇBÒv—B'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"Â67&—EÒÀ¢7FF–ã¢'—FW2çFõ7G&–ær‚&&6ScB"’À¢F–ÖV÷WD×3¢$TÔõDUõ%TääU%õ5DtUõD”ÔTõUEôÕ2À¢'—756W76–öã¢G'VRÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷r&VÖ÷FU7Fv–ætf–ÇW&R‚''VææW%÷&VÖ÷FU÷7Fv–æuöf–ÆVB"Â&W7VÇB“°¢Ð§Ð ¦gVæ7F–öâ&6†—fTW†6ÇVFT&w2†VçG&–W3¢&VFöæÇ’7G&–æuµÒ“¢7G&–æuµÒ°¢f÷"†6öç7BVçG'’öbVçG&–W2’°¢6öç7B6VvÖVçG2ÒVçG'’ç7Æ—B‚"ò"“°¢–b€¢VçG'’æÆVæwF‚ÓÓÒÇÀ¢VçG'’ç7F'G5v—F‚‚"ò"’ÇÀ¢6VvÖVçG2ç6öÖR€¢‡6VvÖVçB’Óà¢6VvÖVçBÓÓÒ""ÇÀ¢6VvÖVçBÓÓÒ"â"ÇÀ¢6VvÖVçBÓÓÒ"ââ"ÇÀ¢õå´Õ¦×£Ó’åòÕÒ²BòçFW7B‡6VvÖVçB’À¢¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEöW†6ÇW6–öåö–çfÆ–B"“°¢Ð¢Ð¢&WGW&âVçG&–W2æÖ‚†VçG'’’ÓâÒÖW†6ÇVFSÒâòG¶VçG'—Ö“°§Ð ¢òòF†R&÷f–FW"7–æ2Ö÷WB&V6övæ—¦W2F†R6ÖRF"F–væ÷7F–72f÷"gVÆÂF—6²à¦6öç7B4äD$õ…ôD•4µôeTÄÅõEDU$âÐ¢ôæò76RÆVgBöâFWf–6WÄF—6²V÷FW†6VVFVGÄf–ÆUÇ3÷6—¦RÆ–Ö—BW†6VVFVGÅw&÷FRöæÇ’ÆB²öbÆB²'—FW2ö“° ¦7–æ2gVæ7F–öâ&VÖ÷fU&VÖ÷FT6†V6·ö–çE6æ6†÷B€¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW"À¢6æ6†÷EFƒ¢7G&–ærÀ¢“¢&öÖ—6SÇfö–Câ°¢6öç7BW66VE6æ6†÷BÒ6æ6†÷EF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢v—B'VææW ¢æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"Â&Ò×&bÒÒrG¶W66VE6æ6†÷GÒvÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢3óÀ¢Ò¢æ6F6‚‚‚’ÓâVæFVf–æVB“°§Ð ¦6öç7B4„T4µô”åEõ5”ä5ôÕ5õU%ôÔ”"Ò%ó° ¦7–æ2gVæ7F–öâ'Vå'VææW$F—&V7F÷'•7–æ2€¢7–æ4fã¢æöäçVÆÆ&ÆSÄ6öÖÖæDÖævVE'VçF–ÖU'VææW%²'7–æ4–â%ÓâÀ¢÷W&F–öç3¢6æF&÷…7–æ4÷W&F–öåµÒÀ¢÷F–öç3¢6æF&÷…7–æ4÷F–öç2ÂVæFVf–æVBÀ¢“¢&öÖ—6SÇfö–Câ°¢òò&W6W'fR6–ævÆRÖ&wVÖVçB–çfö6F–öâv†Vâæò÷fW'&–FR—2æVVFVB6òW†—7F–æp¢òò'VææW"FW7B7GV'2ÖF6†–ærFô†fT&VVä6ÆÆVEv—F‚…¶÷W&F–öåÒ–¶VW76–ærà¢v—B†÷F–öç2ò7–æ4fâ†÷W&F–öç2Â÷F–öç2’¢7–æ4fâ†÷W&F–öç2’“°§Ð ¦6öç7B4„T4µô”åEô$4„•dUô%•DU5õ$Td•‚Ò%õõU$4Ä•ô$4„•dUô%•DU5õóÒ#° ¦gVæ7F–öâ'6U÷6—F—fT'—FT6÷VçB‡7FF÷WC¢7G&–ær“¢çVÖ&W"ÂçVÆÂ°¢6öç7BÖ&¶W$ÖF6†W2Ò²ââç7FF÷WBæÖF6„ÆÂ‚õõõU$4Ä•ô$4„•dUô%•DU5õóÒ…ÆB²’ör•Ó°¢6öç7B&rÒÖ&¶W$ÖF6†W2æB‚Ó“òå³Òóò‚õåÆB²BòçFW7B‡7FF÷WBçG&–Ò‚’’ò7FF÷WBçG&–Ò‚’¢çVÆÂ“°¢–b‚&r’&WGW&âçVÆÃ°¢6öç7B'—FW2ÒçVÖ&W"‡&r“°¢&WGW&âçVÖ&W"æ—56fT–çFVvW"†'—FW2’bb'—FW2âò'—FW2¢çVÆÃ°§Ð ¦W‡÷'B7–æ2gVæ7F–öâÆö6ÄF—&V7F÷'”'—FU6—¦R€¢&ö÷C¢7G&–ærÀ¢g4÷3¢²&VFF—#¢G—Vöb&VFF—#²Ç7FC¢G—VöbÇ7FBÒÒ²&VFF—"ÂÇ7FBÒÀ¢“¢&öÖ—6SÆçVÖ&W"ÂçVÆÃâ°¢G'’°¢ÆWBF÷FÄ'—FW2Ò°¢6öç7BVæF–ærÒ·&ö÷EÓ°¢v†–ÆR‡VæF–æræÆVæwF‚â’°¢6öç7BF—&V7F÷'’ÒVæF–ærç÷‚’°¢f÷"†6öç7BVçG'’öbv—Bg4÷2ç&VFF—"†F—&V7F÷'’Â²v—F„f–ÆUG—W3¢G'VRÒ’’°¢–b†VçG'’æ—57–Ö&öÆ–4Æ–æ²‚’’6öçF–çVS°¢6öç7BF‚Ò¦ö–â†F—&V7F÷'’ÂVçG'’ææÖR“°¢–b†VçG'’æ—4F—&V7F÷'’‚’’°¢VæF–ærçW6‚‡F‚“°¢6öçF–çVS°¢Ð¢6öç7BÖWFFFÒv—Bg4÷2æÇ7FB‡F‚“°¢–b†ÖWFFFæ—4F—&V7F÷'’‚’’°¢VæF–ærçW6‚‡F‚“°¢ÒVÇ6R–b†ÖWFFFæ—4f–ÆR‚’’°¢F÷FÄ'—FW2³ÒÖWFFFç6—¦S°¢–b€¢6æF&÷…7–æ5F–ÖV÷WD×4f÷$'—FW2‡F÷FÄ'—FW2Â4„T4µô”åEõ5”ä5ôÕ5õU%ôÔ”"’ãÐ¢Ô…õ4äD$õ…õ5”ä5õD”ÔTõUEôÕ0¢’°¢&WGW&âF÷FÄ'—FW3°¢Ð¢Ð¢Ð¢Ð¢&WGW&âF÷FÄ'—FW2âòF÷FÄ'—FW2¢çVÆÃ°¢Ò6F6‚°¢&WGW&âçVÆÃ°¢Ð§Ð ¦7–æ2gVæ7F–öâ&VÖ÷FU'VææW$F—&V7F÷'”'—FU6—¦R€¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW"À¢6÷W&6UFƒ¢7G&–ærÀ¢“¢&öÖ—6SÆçVÖ&W"ÂçVÆÃâ°¢6öç7BW66VE6÷W&6RÒ6÷W&6UF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&W7VÇBÒv—B'VææW ¢æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"ÂGR×6²ÒÒrG¶W66VE6÷W&6WÒvÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò¢æ6F6‚‚‚’ÓâçVÆÂ“°¢–b‚&W7VÇBÇÂ&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’&WGW&âçVÆÃ°¢6öç7BÖF6‚Òõâ…ÆB²•Ç2òæW†V2‡&W7VÇBç7FF÷WBçG&–Ò‚’“°¢–b‚ÖF6‚’&WGW&âçVÆÃ°¢6öç7B'—FW2ÒçVÖ&W"†ÖF6…³Ò’¢#C°¢&WGW&âçVÖ&W"æ—56fT–çFVvW"†'—FW2’bb'—FW2âò'—FW2¢çVÆÃ°§Ð ¦W‡÷'B7–æ2gVæ7F–öâ7FvU&VÖ÷FU'VææW$F—&V7F÷'’†–çWC¢°¢F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óã°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢6÷W&6UFƒ¢7G&–æs°¢F&vWEFƒ¢7G&–æs°¢ÖöFS¢çVÖ&W#°¢W†6ÇVFTVçG&–W3ó¢&VFöæÇ’7G&–æuµÓ°¢6–væÃó¢&÷'E6–væÃ°§Ò“¢&öÖ—6SÇfö–Câ°¢6öç7BW†6ÇVFT&w2Ò&6†—fTW†6ÇVFT&w2†–çWBæW†6ÇVFTVçG&–W2óòµÒ“°¢–b†–çWBç'VææW"ç7–æ4–â’°¢ÆWB7Fv–æu&ö÷C¢7G&–ærÂçVÆÂÒçVÆÃ°¢ÆWB6÷W&6UF‚Ò–çWBç6÷W&6UFƒ°¢G'’°¢–b†W†6ÇVFT&w2æÆVæwF‚â’°¢7Fv–æu&ö÷BÒÖ¶GFV×7–æ2†¦ö–â‡F×F—"‚’Â'W&6Æ—×'VææW"×&W7F÷&RÒ"’“°¢6öç7B&6†—fRÒv—BW†V4f–ÆT'VffW&VB€¢'F""À¢²ââæW†6ÇVFT&w2Â"ÒÖæò×†GG'2"Â"Ö7¦b"Â"Ò"Â"Ô2"Â–çWBç6÷W&6UF‚Â"â%ÒÀ¢°¢Ö„'VffW#¢cB¢#B¢#BÀ¢Vçc¢²ââç&ö6W72æVçbÂ4õ”d”ÄUôD•4$ÄS¢#"ÒÀ¢ÒÀ¢“°¢v—BW†V4f–ÆT'VffW&VB‚'F""Â²"×‡¦b"Â"Ò"Â"Ô2"Â7Fv–æu&ö÷EÒÂ°¢–çWC¢&6†—fRÀ¢Ö„'VffW#¢cB¢#B¢#BÀ¢Ò“°¢6÷W&6UF‚Ò7Fv–æu&ö÷C°¢Ð¢6öç7B7–æ4÷F–öç2Ò&W6öÇfU6æF&÷…7–æ4÷F–öç2€¢v—BÆö6ÄF—&V7F÷'”'—FU6—¦R‡6÷W&6UF‚’À¢4„T4µô”åEõ5”ä5ôÕ5õU%ôÔ”"À¢“°¢v—B'Vå'VææW$F—&V7F÷'•7–æ2€¢–çWBç'VææW"ç7–æ4–âÀ¢°¢°¢÷W&F–öä–C¢'VææW"×7FvRÖF—"ÒG·&æFöÕUT”B‚—ÖÀ¢f–ÆW3¢°¢°¢6÷W&6UF‚À¢F&vWEFƒ¢–çWBçF&vWEF‚À¢¶–æC¢&F—&V7F÷'’"À¢ÖöFS¢–çWBæÖöFRÀ¢ÒÀ¢ÒÀ¢ÒÀ¢ÒÀ¢7–æ4÷F–öç2À¢“°¢Òf–æÆÇ’°¢–b‡7Fv–æu&ö÷B’&Õ7–æ2‡7Fv–æu&ö÷BÂ²&V7W'6—fS¢G'VRÂf÷&6S¢G'VRÒ“°¢Ð¢&WGW&ã°¢Ð¢–b†–çWBçF&vWBçG&ç7÷'BÓÓÒ'76‚"bb–çWBçF&vWBç7V2bb†–çWBæÖöFRbó##"’ÓÒ’°¢G'’°¢v—B7G&VÔF—&V7F÷'•Fõ76‚‡°¢7V3¢–çWBçF&vWBç7V2À¢6÷W&6TF—#¢–çWBç6÷W&6UF‚À¢F&vWDF—#¢–çWBçF&vWEF‚À¢ÖöFS¢–çWBæÖöFRÀ¢W†6ÇVFT&w2À¢F–ÖV÷WD×3¢$TÔõDUõ%TääU%õ5DtUõD”ÔTõUEôÕ2À¢6–væÃ¢–çWBç6–væÂÀ¢Ò“°¢Ò6F6‚†W'&÷"’°¢–b†–çWBç6–væÃòæ&÷'FVB’F‡&÷rW'&÷#°¢F‡&÷r&VÖ÷FU7Fv–ætf–ÇW&R‚''VææW%÷&VÖ÷FUöF—&V7F÷'•÷7Fv–æuöf–ÆVB"Â°¢7FFW'#¢W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"æÖW76vR¢7G&–ær†W'&÷"’À¢Ò“°¢Ð¢&WGW&ã°¢Ð¢6öç7B&6†—fRÒv—BW†V4f–ÆT'VffW&VB€¢'F""À¢²ââæW†6ÇVFT&w2Â"ÒÖæò×†GG'2"Â"Ö7¦b"Â"Ò"Â"Ô2"Â–çWBç6÷W&6UF‚Â"â%ÒÀ¢°¢Ö„'VffW#¢cB¢#B¢#BÀ¢Vçc¢²ââç&ö6W72æVçbÂ4õ”d”ÄUôD•4$ÄS¢#"ÒÀ¢ÒÀ¢“°¢6öç7BW66VEF&vWBÒ–çWBçF&vWEF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B6ö×&T–Ö×WF&ÆRÒ6öç7Bg3×&WV—&R‚&æöFS¦g2"’Ç×&WV—&R‚&æöFS§F‚"“¶gVæ7F–öâ6ÖR†Æ"—¶6öç7BƒÖg2æÇ7FE7–æ2†’Ç“Ög2æÇ7FE7–æ2†"“¶–b‚‡‚æÖöFRcS’ÓÒ‡’æÖöFRcS’—&WGW&âfÇ6S¶–b‡‚æ—4F—&V7F÷'’‚’—&WGW&â’æ—4F—&V7F÷'’‚’bfg2ç&VFF—%7–æ2†’æWfW'’†ãÓç6ÖR‡æ¦ö–â†Æâ’Çæ¦ö–â†"Æâ’’“·&WGW&â‚æ—4f–ÆR‚’bg’æ—4f–ÆR‚’bfg2ç&VDf–ÆU7–æ2†’æWVÇ2†g2ç&VDf–ÆU7–æ2†"’“·×G'—·&ö6W72æW†—B‡6ÖR‡&ö6W72æ&we³ÒÇ&ö6W72æ&we³%Ò“ó£—Ö6F6‡·&ö6W72æW†—Bƒ—Ö°¢6öç7B–Ö×WF&ÆU7FvRÒ†–çWBæÖöFRbó##"’ÓÓÒ ¢ò7Fv–æsÒB†Ö·FV×ÖB’bbÖ¶F—""G7Fv–ærö6ö×&R"ÇÂW†—B²°¢G&vf–æB"G7Fv–ær"×G—RBÖW†V26†ÖöBR·r·Ò³²&Ò×&bÒÒ"G7Fv–ær"rU„•C²°¢&6ScBÖBâ"G7Fv–ærö&6†—fR"bb°¢F""D"×‡¦b"G7Fv–ærö&6†—fR"Ô2"G7Fv–ærö6ö×&R"bb°¢6†ÖöBG¶–çWBæÖöFRçFõ7G&–ærƒ‚—Ò"G7Fv–ærö6ö×&R"ÇÂW†—B²°¢–bæöFRÖRrG¶6ö×&T–Ö×WF&ÆWÒr"G7Fv–ærö6ö×&R"rG¶W66VEF&vWGÒs²F†VâW†—B²f“²°¢F""D"×‡¦b"G7Fv–ærö&6†—fR"Ô2rG¶W66VEF&vWGÒv ¢¢&6ScBÖBÂF""D"×‡¦bÒÔ2rG¶W66VEF&vWGÒv°¢6öç7B67&—BÐ¢66R"B‡F"Ò×fW'6–öâ#âöFWböçVÆÂ’"–â¢$tåRF""¢’6WBÒÒÒÖFVÆ’ÖF—&V7F÷'’×&W7F÷&R³²¢’6WBÒÒ³²W63²°¢VÖ6²ss²FW7BÔÂrG¶W66VEF&vWGÒrbbÖ¶F—"×rG¶W66VEF&vWGÒrbb°¢²G¶–Ö×WF&ÆU7FvWÓ²Òbb6†ÖöBG¶–çWBæÖöFRçFõ7G&–ærƒ‚—ÒrG¶W66VEF&vWGÒv°¢6öç7B&W7VÇBÒv—B–çWBç'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"Â67&—EÒÀ¢7FF–ã¢&6†—fRçFõ7G&–ær‚&&6ScB"’À¢F–ÖV÷WD×3¢$TÔõDUõ%TääU%õ5DtUõD”ÔTõUEôÕ2À¢'—756W76–öã¢G'VRÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷r&VÖ÷FU7Fv–ætf–ÇW&R‚''VææW%÷&VÖ÷FUöF—&V7F÷'•÷7Fv–æuöf–ÆVB"Â&W7VÇB“°¢Ð§Ð ¢ò¢¢F†RW†7B&VÖ÷FRÖ6†–æR6²6—G2öâÂv†VâF†RF&vWBæÖW2öæRâ¢ð¦W‡÷'BgVæ7F–öâ&VÖ÷FU&÷f–FW%6µ6VÂ‡F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óâ“¢²F&vWD¶W“¢7G&–ærÒÂçVÆÂ°¢6öç7B6æF&÷„ÆV6RÒ'6æF&÷„ÆV6T7V—6—F–öâ"–âF&vWBòF&vWBç6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–B¢VæFVf–æVC°¢6öç7BÆV6RÒ6æF&÷„ÆV6RóòF&vWBæÆV6T–C°¢–b‚ÆV6RÇÂF&vWBæVçf—&öæÖVçD–B’&WGW&âçVÆÃ°¢&WGW&â²F&vWD¶W“¢G·F&vWBçG&ç7÷'GÓ¢G·F&vWBæVçf—&öæÖVçD–GÓ¢G¶ÆV6WÖÓ°§Ð ¢ò¢¢F†Ræ÷&ÖÂ&VÖ÷FR6²–ç7FÆÆW"Âv—F†÷WB'Vâ÷6W76–öâôD"WF†÷&—G’â&÷F€¢¢æF—fRW†V7WF–öâæBVçf—&öæÖVçBFW7BW6RF†R6ÖRFÖ—GFVBÖæ–fW7Bæ@¢¢6ö×ÆWFR&6†—fRöF—&V7F÷'’fW&–f–6F–öâ&Vf÷&R&÷f–FW"—2–çfö¶VBâ¢ð¦W‡÷'B7–æ2gVæ7F–öâ&W&U&VÖ÷FU&÷f–FW%6´öåF&vWB†–çWC¢°¢F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óã°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢6öæf–wW&VE&÷f–FW%6µ&ö÷C¢7G&–ærÂçVÆÃ°¢Öæ–fW7C¢&VÖ÷FU&÷f–FW%6´Öæ–fW7C°¢&÷f–FW#ó¢6µ&÷f–FW#°¢6–væÃó¢&÷'E6–væÃ°¢G&6Só¢æF—fU'VåG&6S°¢öäÆösó¢‡7G&VÓ¢'7FF÷WB"Â'7FFW'""Â6‡Væ³¢7G&–ær’Óâfö–BÂ&öÖ—6SÇfö–Cã°¢66WE&÷fVææ6TF–ffW&Væ6W3ó¢&ööÆVã°§Ò“¢&öÖ—6SÇ²&ö÷C¢7G&–æs²Öæ–fW7C¢&VÖ÷FU&÷f–FW%6´Öæ–fW7C²6÷W&6S¢'7FvVB"Â'&V–ç7FÆÆVB"Â'WÆöFVB"Óâ°¢6öç7B&VÖ÷FUF&vWBÒ–çWBçF&vWBÂ&VÖ÷FT6öÖÖæE'VææW"Ò–çWBç'VææW#°¢6öç7B6öæf–wW&VE&÷f–FW%6µ&ö÷BÒ–çWBæ6öæf–wW&VE&÷f–FW%6µ&ö÷C°¢6öç7BW‡V7FVE&÷f–FW%6´Öæ–fW7BÒ–çWBæÖæ–fW7C°¢6öç7B7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÒ÷6—‚æ¦ö–â‡&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ"çW&6Æ—×'VçF–ÖR"Â'W&6Æ—×'VææW""Â'&÷f–FW"×6²"“°¢ÆWB7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷C¢7G&–ærÂçVÆÂÒçVÆÃ°¢ÆWB&V–ç7FÆÆVE&÷f–FW%6µ&ö÷G3¢7G&–æuµÒÒµÓ°¢ÆWB6VÆV7FVE&÷f–FW%6´Öæ–fW7BÒW‡V7FVE&÷f–FW%6´Öæ–fW7C°¢6öç7B6VÂÒ&VÖ÷FU&÷f–FW%6µ6VÂ‡&VÖ÷FUF&vWB“°¢6öç7BfW&–g•&VÖ÷FU&÷f–FW%6²Ò‡6µ&ö÷C¢7G&–ærÂ66WE&÷fVææ6RÒfÇ6R’Óà¢fW&–g•&VÖ÷FU&÷f–FW%6´–FVçF—G’‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ6µ&ö÷BÀ¢Öæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÂâââ†–çWBç&÷f–FW"ò²&÷f–FW#¢–çWBç&÷f–FW"Ò¢·Ò’À¢66WE&÷fVææ6S¢66WE&÷fVææ6Rbb–çWBæ66WE&÷fVææ6TF–ffW&Væ6W2ÓÓÒG'VRÀ¢âââ‡6VÂò²6VÂÒ¢·Ò’Ò“°¢6öç7BF—66÷fW%&V–ç7FÆÆVE&÷f–FW%6²Ò7–æ2‚’Óâ°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"’&WGW&âµÓ°¢6öç7BW‡V7FVDF–vW7D†W‚Ò&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚ ¢òæ÷&ÖÆ—¦U6†#Sd†W‚†W‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7B¢¢çVÆÃ°¢6öç7B&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢W‡V7FVDF–vW7D†W€¢ò°¢"Ö2"À¢54…õ$õd”DU%õ4µô44„UôD•44õdU%õ45$•BÀ¢'W&6Æ—×76‚×&÷f–FW"×6²ÖF—66÷fW""À¢W‡V7FVDF–vW7D†W‚À¢Ð¢¢°¢"Ö2"À¢vf÷"6æF–FFR–âö÷B÷W&6Æ—×'VææW"÷&÷f–FW"×6²"D„ôÔRòæÆö6Â÷6†&R÷W&6Æ—×'VææW"÷&÷f–FW"×6²#²Fò–b²Öb"F6æF–FFR÷&÷f–FW"×6²æ§6öâ"Ó²F†Vâ&–çFbÂrW5ÅÆåÂr"F6æF–FFR#²f“²FöæRrÀ¢ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’&WGW&âµÓ°¢&WGW&â&W7VÇBç7FF÷WBç7Æ—B‚õÇ#õÆâò’æÖ‡'6U&VÖ÷FTW†V7WF&ÆT6æF–FFR¢æf–ÇFW"‚†6æF–FFR“¢6æF–FFR—27G&–ærÓâ6æF–FFRÓÒçVÆÂ“°¢Ó°¢ÆWB&V¦V7FVE76„66†VE6²ÒfÇ6S°¢6öç7B6µ6÷W&6RÒv—B&W&UfW&–f–VE&VÖ÷FU&÷f–FW%6²‡°¢G&6S¢–çWBçG&6RÀ¢fW&–g•7FvVC¢‚’ÓâÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'&÷f–FW%÷6²çfW&–g’"À¢7–æ2‚’Óâ²6VÆV7FVE&÷f–FW%6´Öæ–fW7BÒv—BfW&–g•&VÖ÷FU&÷f–FW%6²‡7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÂG'VR“²ÒÀ¢’À¢W6U&V–ç7FÆÆVC¢7–æ2†öå&V¦V7FVB’ÓâW6UfW&–f–VE&V–ç7FÆÆVE&VÖ÷FU&÷f–FW%6²‡°¢öå&V¦V7FVBÀ¢6æF–FFW3¢&V–ç7FÆÆVE&÷f–FW%6µ&ö÷G2Òv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'&÷f–FW%÷6²æF—66÷fW""ÂF—66÷fW%&V–ç7FÆÆVE&÷f–FW%6²’À¢fW&–g”æDÆ–æ³¢7–æ2‡&V–ç7FÆÆVE&÷f–FW%6²’Óâ°¢6öç7B—576„66†VBÒ&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚"bb—576„66†VE&÷f–FW%6µF‚‡&V–ç7FÆÆVE&÷f–FW%6²ÂW‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7B“°¢G'’°¢6öç7B&V–ç7FÆÆVDÖæ–fW7BÒv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'&÷f–FW%÷6²çfW&–g•÷&V–ç7FÆÆVB"À¢‚’ÓâfW&–g•&VÖ÷FU&÷f–FW%6²‡&V–ç7FÆÆVE&÷f–FW%6²ÂG'VR’À¢“°¢–b†—576„66†VB’°¢6öç7B–ç7FÆÆVBÒv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'&÷f–FW%÷6²æÆ–æµ÷&V–ç7FÆÆVB"Â‚’Óà¢–ç7FÆÄ66†VE76…&÷f–FW%6²‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢66†VE6´F—#¢&V–ç7FÆÆVE&÷f–FW%6²À¢F&vWEFƒ¢7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢Ò’À¢“°¢–b‚–ç7FÆÆVB’°¢F‡&÷r&÷f–FW%6´–æ6ö×F–&ÆR‚&Æ–æµöf–ÆVB"Â&66†VB54‚&÷f–FW"6²6÷VÆBæ÷B&R–ç7FÆÆVB"“°¢Ð¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷C°¢6VÆV7FVE&÷f–FW%6´Öæ–fW7BÒ&V–ç7FÆÆVDÖæ–fW7C°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%Ò&WW6–ær66†VB&÷f–FW"6²g&öÒF†R54‚†÷7EÆâ"À¢“°¢&WGW&ã°¢Ð¢6öç7BW66VE6÷W&6RÒ&V–ç7FÆÆVE&÷f–FW%6²ç&WÆ6TÆÂ€¢"r"À¢"uÅÂrr"À¢“°¢6öç7BW66VEF&vWBÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷Bç&WÆ6TÆÂ€¢"r"À¢"uÅÂrr"À¢“°¢6öç7BW66VE&VçBÒ÷6—€¢æF—&æÖR‡7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷B¢ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7BÆ–æ¶VBÒv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'&÷f–FW%÷6²æÆ–æµ÷&V–ç7FÆÆVB"Â‚’Óâ&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢VÖ6²ss²Ö¶F—"×rG¶W66VE&VçGÒrbb&Ò×&brG¶W66VEF&vWGÒrbbÆâ×2rG¶W66VE6÷W&6WÒrrG¶W66VEF&vWGÒvÀ¢ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò’“°¢–b†Æ–æ¶VBæW†—D6öFRÓÒÇÂÆ–æ¶VBçF–ÖVD÷WB’°¢F‡&÷r&÷f–FW%6´–æ6ö×F–&ÆR‚&Æ–æµöf–ÆVB"Â'&V–ç7FÆÆVB&÷f–FW"6²6÷VÆBæ÷B&RÆ–æ¶VB"“°¢Ð¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷C°¢6VÆV7FVE&÷f–FW%6´Öæ–fW7BÒ&V–ç7FÆÆVDÖæ–fW7C°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%ÒW6–ærÖæ–fW7BÖÖF6†VB&V–ç7FÆÆVB&÷f–FW"6µÆâ"À¢“°¢Ò6F6‚†W'&÷"’°¢–b†—576„66†VB’&V¦V7FVE76„66†VE6²ÒG'VS°¢F‡&÷rW'&÷#°¢Ð¢ÒÀ¢Ò’À¢7FvTæEfW&–g“¢7–æ2‚’Óâ°¢–b‚6öæf–wW&VE&÷f–FW%6µ&ö÷B’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢–ç7FÆÂF†RÖF6†–ærW&6Æ—6¶vRæBF—Föæ–ÖvS²F†R–ÖvR&÷f–FW"6²F–Bæ÷BÖF6‚F†R'VæFÆVB&VÆV6R–FVçF—G’"“°¢Ð¢–b‚&VÖ÷FT6öÖÖæE'VææW"ç7–æ4–âbb‡&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚"bb&VÖ÷FUF&vWBç7V2’’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢F†—2&VÖ÷FRG&ç7÷'B6ææ÷B7FvR&÷f–FW"6³²&V–ç7FÆÂF†RW†7BÖæ–fW7BÖÖF6†VB6²"À¢“°¢Ð¢v—BWÆöEfW&–f–VE&÷f–FW%6²‡°¢&ö÷C¢6öæf–wW&VE&÷f–FW%6µ&ö÷BÀ¢6÷W&6TF–vW7C¢&VE&VÖ÷FU&÷f–FW%6´–FVçF—G’†6öæf–wW&VE&÷f–FW%6µ&ö÷BÂfÇ6R’æF–vW7BÀ¢W‡V7FVDF–vW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7BÀ¢Öæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÀ¢âââ†–çWBç&÷f–FW"ò²&÷f–FW#¢–çWBç&÷f–FW"Ò¢·Ò’À¢6–væÃ¢–çWBç6–væÂÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢F&vWEFƒ¢7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢&WW6U&ö÷G3¢&V–ç7FÆÆVE&÷f–FW%6µ&ö÷G2À¢G&6S¢–çWBçG&6RÀ¢fW&–g”F—&V7F÷'“¢7–æ2‡6÷W&6U&ö÷B’Óâ²v—BfW&–g•&VÖ÷FU&÷f–FW%6´Öæ–fW7B‡6÷W&6U&ö÷B“²ÒÀ¢7FvTF—&V7F÷'“¢‡6÷W&6U&ö÷B’Óâ7FvU&VÖ÷FU'VææW$F—&V7F÷'’‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢6÷W&6UFƒ¢6÷W&6U&ö÷BÀ¢F&vWEFƒ¢7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢ÖöFS¢ósÀ¢6–væÃ¢–çWBç6–væÂÀ¢Ò’À¢fW&–g•7FvVD6÷&S¢7–æ2‚’Óâ°¢6öç7BW66VEF&vWBÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷Bç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7Bw&—F&ÆRÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"ÂFW7BÔÂrG¶W66VEF&vWGÒrbbFW7BÖBrG¶W66VEF&vWGÒvÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢–b‡w&—F&ÆRæW†—D6öFRÓÒÇÂw&—F&ÆRçF–ÖVD÷WB’&WGW&âfÇ6S°¢G'’°¢v—BfW&–g•&VÖ÷FU&÷f–FW%6´–FVçF—G’‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢6µ&ö÷C¢7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢Öæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÀ¢&÷f–FW#¢²¶–æC¢&÷Væ6öFR"ÒÀ¢âââ‡6VÂò²6VÂÒ¢·Ò’À¢Ò“°¢&WGW&âG'VS°¢Ò6F6‚°¢&WGW&âfÇ6S°¢Ð¢ÒÀ¢fW&–g•WÆöFVC¢7–æ2‚’Óâ²v—BfW&–g•&VÖ÷FU&÷f–FW%6²‡7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷B“²ÒÀ¢Ò“°¢–b‡&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚"’°¢v—B÷VÆFT66†VE76…&÷f–FW%6²‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢6÷W&6U6´F—#¢7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢F–vW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7BÀ¢&WÆ6TW†—7F–æs¢&V¦V7FVE76„66†VE6²À¢Ò“°¢Ð¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷C°¢6VÆV7FVE&÷f–FW%6´Öæ–fW7BÒW‡V7FVE&÷f–FW%6´Öæ–fW7C°¢ÒÀ¢Ò“°¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷C°¢–b‡6µ6÷W&6RÓÓÒ'7FvVB"’°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%Ò&WW6–ærÖæ–fW7BÖÖF6†VB&÷f–FW"6²g&öÒF†Rv÷&·76UÆâ"À¢“°¢Ð¢&WGW&â²&ö÷C¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÂÖæ–fW7C¢6VÆV7FVE&÷f–FW%6´Öæ–fW7BÂ6÷W&6S¢6µ6÷W&6RÓ°§Ð ¢ò¢¢&VB6VÆV7F–öâ–FVçF—G’öæÇ“²fW&–g’6öçG&öÆÆW"6öçFVçG2öæÇ’–bWÆöB—2æVVFVBâ¢ð¦W‡÷'BgVæ7F–öâ&W6öÇfU&VÖ÷FU&÷f–FW%6µ6÷W&6R†6öæf–wW&VEFƒó¢7G&–ærÂçVÆÂ“¢°¢6öæf–wW&VE&ö÷C¢7G&–æs²Öæ–fW7C¢&VÖ÷FU&÷f–FW%6´Öæ–fW7C°§Ò°¢6öç7B6öæf–wW&VE&ö÷BÒ6öæf–wW&VEFƒòçG&–Ò‚’ÇÂçVÆÃ°¢–b‚6öæf–wW&VE&ö÷BÇÂW†—7G57–æ2†6öæf–wW&VE&ö÷B’ÇÂÇ7FE7–æ2†6öæf–wW&VE&ö÷B’æ—4F—&V7F÷'’‚’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢6öæf–wW&RU$4Ä•õ%TääU%õ$TÔõDUõ$õd”DU%õ4µõD‚v—F‚F†R'V–ÆBÖ÷væVB&÷f–FW"6²"“°¢Ð¢&WGW&â²6öæf–wW&VE&ö÷BÂÖæ–fW7C¢&VE&VÖ÷FU&÷f–FW%6´–FVçF—G’†6öæf–wW&VE&ö÷BÂfÇ6R’Ó°§Ð ¦7–æ2gVæ7F–öâ&VÖ÷FU'VææW%F„W†—7G2†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢Fƒ¢7G&–æs°¢¶–æC¢&f–ÆR"Â&F—&V7F÷'’#°§Ò“¢&öÖ—6SÆ&ööÆVãâ°¢6öç7BW66VEF‚Ò–çWBçF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&W7VÇBÒv—B–çWBç'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"ÂFW7BÒG¶–çWBæ¶–æBÓÓÒ&f–ÆR"ò&b"¢&B'ÒrG¶W66VEF‡ÒvÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢&WGW&â&W7VÇBæW†—D6öFRÓÓÒbb&W7VÇBçF–ÖVD÷WC°§Ð ¦7–æ2gVæ7F–öâ76W'E6fU&VÖ÷FT6†V6·ö–çD&6†—fR†&6†—fS¢'VffW"“¢&öÖ—6SÇfö–Câ°¢–b†&6†—fRæÆVæwF‚âÔ…õ$TÔõDUô4„T4µô”åEô$4„•dUô%•DU2’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEö&6†—fU÷FöõöÆ&vR"“°¢Ð¢ÆWBæÖW3¢7G&–æuµÓ°¢ÆWBfW&&÷6TVçG&–W3¢7G&–æuµÓ°¢G'’°¢æÖW2Ò†v—BW†V4f–ÆT'VffW&VB‚'F""Â²"×G¦b"Â"Ò%ÒÂ°¢–çWC¢&6†—fRÀ¢Ö„'VffW#¢‚¢#B¢#BÀ¢F–ÖV÷WC¢3óÀ¢Ò’¢çFõ7G&–ær‚'WFc‚"¢ç7Æ—B‚%Æâ"¢æf–ÇFW"‚†Æ–æR’ÓâÆ–æRæÆVæwF‚â“°¢fW&&÷6TVçG&–W2Ò†v—BW†V4f–ÆT'VffW&VB‚'F""Â²"×Gg¦b"Â"Ò%ÒÂ°¢–çWC¢&6†—fRÀ¢Ö„'VffW#¢‚¢#B¢#BÀ¢F–ÖV÷WC¢3óÀ¢Ò’¢çFõ7G&–ær‚'WFc‚"¢ç7Æ—B‚%Æâ"¢æf–ÇFW"‚†Æ–æR’ÓâÆ–æRæÆVæwF‚â“°¢Ò6F6‚°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEö&6†—fUö–çfÆ–B"“°¢Ð¢–b€¢æÖW2æÆVæwF‚ÓÓÒÇÀ¢æÖW2æÆVæwF‚âÔ…õ$TÔõDUô4„T4µô”åEôTåE$”U2ÇÀ¢fW&&÷6TVçG&–W2æÆVæwF‚ÓÒæÖW2æÆVæwF€¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEö&6†—fUö–çfÆ–B"“°¢Ð¢f÷"†6öç7BæÖRöbæÖW2’°¢6öç7Bæ÷&ÖÆ—¦VBÒæÖRç&WÆ6R‚õåÂåÂòòÂ""“°¢–b€¢æÖRæ–æ6ÇVFW2‚%Ã"’ÇÀ¢æÖRç7F'G5v—F‚‚"ò"’ÇÀ¢æ÷&ÖÆ—¦VBç7Æ—B‚"ò"’ç6öÖR‚‡'B’Óâ'BÓÓÒ"ââ"¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEö&6†—fU÷Vç6fU÷F‚"“°¢Ð¢Ð¢f÷"†6öç7BVçG'’öbfW&&÷6TVçG&–W2’°¢6öç7BG—RÒVçG'’çG&–Õ7F'B‚•³Ó°¢–b‡G—RÓÒ"Ò"bbG—RÓÒ&B"’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEö&6†—fU÷Vç6fUöVçG'’"“°¢Ð¢Ð¢G'’°¢v—BW†V4f–ÆT'VffW&VB‚'F""Â²"×„÷¦b"Â"Ò%ÒÂ°¢–çWC¢&6†—fRÀ¢Ö„'VffW#¢Ô…õ$TÔõDUô4„T4µô”åEôU…äDTEô%•DU2À¢F–ÖV÷WC¢cóÀ¢Ò“°¢Ò6F6‚°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEö&6†—fUöW‡æFVE÷FöõöÆ&vR"“°¢Ð§Ð ¦gVæ7F–öâ76W'E6fTW‡G&7FVD6†V6·ö–çB‡&ö÷C¢7G&–ær“¢fö–B°¢6öç7BVæF–ærÒ·&ö÷EÓ°¢ÆWBVçG&–W2Ò°¢ÆWBF÷FÄ'—FW2Ò°¢v†–ÆR‡VæF–æræÆVæwF‚â’°¢6öç7BF—&V7F÷'’ÒVæF–ærç÷‚’°¢f÷"†6öç7BVçG'’öb&VFF—%7–æ2†F—&V7F÷'’Â²v—F„f–ÆUG—W3¢G'VRÒ’’°¢VçG&–W2³Ò°¢–b†VçG&–W2âÔ…õ$TÔõDUô4„T4µô”åEôTåE$”U2’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çE÷FöõöÖç•öVçG&–W2"“°¢Ð¢6öç7BF‚Ò¦ö–â†F—&V7F÷'’ÂVçG'’ææÖR“°¢6öç7BÖWFFFÒÇ7FE7–æ2‡F‚“°¢–b€¢ÖWFFFæ—57–Ö&öÆ–4Æ–æ²‚’ÇÀ¢‚ÖWFFFæ—4F—&V7F÷'’‚’bbÖWFFFæ—4f–ÆR‚’¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çE÷Vç6fUöVçG'’"“°¢Ð¢–b†ÖWFFFæ—4F—&V7F÷'’‚’’°¢VæF–ærçW6‚‡F‚“°¢ÒVÇ6R°¢F÷FÄ'—FW2³ÒÖWFFFç6—¦S°¢–b‡F÷FÄ'—FW2âÔ…õ$TÔõDUô4„T4µô”åEôU…äDTEô%•DU2’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEöW‡æFVE÷FöõöÆ&vR"“°¢Ð¢Ð¢Ð¢Ð§Ð ¦6öç7B$TÔõDUô4„T4µô”åEô4EU$UôEDTÕE2Ò3°¦6öç7B$TÔõDUô4„T4µô”åEô4EU$Uõ$UE%•ôÕ2Òó°¦6öç7BE$å4”TåEõ$TÔõDUõ$TEôÔU54tRÒõÆ"ƒó¤T4ôäå$U4UGÄU•WÄUD”ÔTDõUGÄT4ôäå$TeU4TGÇ6ö6¶WB†ærWÆfWF6‚f–ÆVGÆæò&W7öç6R&WGW&æVB•Æ"ó°¢ò¢¢&÷f–FW%÷7FFU÷Vç&VF&ÆV&VgW6Ç2v†÷6RVæFW&Ç––ær&VBv2G&÷V@¢¢6öææV7F–öââF†R&VgW6Â¶VW2—G2ÖW76vRf÷"WfW'’÷F†W"6ÆÆW#²öæÇ’F†P¢¢6†V6·ö–çB&VB&WG'’Æöö·2F‡&÷Vv‚—Bâ¢ð¦6öç7B&÷f–FW%7FFU&VEG&ç7÷'Df–ÇW&W2ÒæWrvV´ÖÄW'&÷"ÂVæ¶æ÷vãâ‚“° ¢ò¢¢G&÷VB÷"&VgW6VB6æF&÷‚6öææV7F–öâv†–ÆR&VF–ær6WGFÆVB7FFRâ¢¢Ö—6ÖF6‚ÂÖ—76–ærF—&V7F÷'’÷"âVç6fR&6†—fR—2æWfW"G&ç6–VçBâ¢ð¦W‡÷'BgVæ7F–öâ—5G&ç6–VçE&VÖ÷FT6†V6·ö–çE&VDf–ÇW&R†W'&÷#¢Væ¶æ÷vâ“¢&ööÆVâ°¢–b†W'&÷"–ç7Fæ6VöbW'&÷"bb&÷f–FW%7FFU&VEG&ç7÷'Df–ÇW&W2æ†2†W'&÷"’’°¢&WGW&â—5G&ç6–VçE&VÖ÷FT6†V6·ö–çE&VDf–ÇW&R‡&÷f–FW%7FFU&VEG&ç7÷'Df–ÇW&W2ævWB†W'&÷"’“°¢Ð¢6öç7B&V6öâÒ6Æ76–g•&VÖ÷FT6öææV7F–öäW'&÷"†W'&÷"“°¢–b‡&V6öâÓÒçVÆÂ’&WGW&â&V6öâÓÒ'FÇ5öf–ÇW&R#°¢&WGW&âW'&÷"–ç7Fæ6VöbW'&÷"bbW'&÷"æÖW76vRç7F'G5v—F‚‚''VææW%ò"¢bbE$å4”TåEõ$TÔõDUõ$TEôÔU54tRçFW7B†W'&÷"æÖW76vR“°§Ð ¢ò¢¢F†R&VgW6Â–ç7V7E&VÖ÷FT†&æW757FFVF‡&÷w2v†VâF†R&÷f–FW"7FFP¢¢6ææ÷B&R&VBÂ&VÖVÖ&W&–ærF†R&VBf–ÇW&R&V†–æB—Bâ¢ð¦W‡÷'BgVæ7F–öâ&VÖ÷FU&÷f–FW%7FFUVç&VF&ÆR‡&VDf–ÇW&S¢Væ¶æ÷vâ“¢W'&÷"°¢6öç7B&VgW6ÂÒæWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&÷f–FW%÷7FFU÷Vç&VF&ÆR"“°¢&÷f–FW%7FFU&VEG&ç7÷'Df–ÇW&W2ç6WB‡&VgW6ÂÂ&VDf–ÇW&R“°¢&WGW&â&VgW6Ã°§Ð ¢ò¢ ¢¢&WVG2&VBöb6WGFÆVB7FFR÷WBöbF†R6æF&÷‚gFW"G&÷V@¢¢6öææV7F–öâÂBÖ÷7B´Æ–æ²$TÔõDUô4„T4µô”åEô4EU$UôEDTÕE7ÒF–ÖW2–âÆÂà¢¢ç’÷F†W"f–ÇW&RÂæBF†RÆ7BG&ç6–VçBöæRÂ—2F‡&÷vâVæ6†ævVBà¢¢ð¦W‡÷'B7–æ2gVæ7F–öâ&WG'•G&ç6–VçE&VÖ÷FT6†V6·ö–çE&VCÅCâ€¢&VC¢‚’Óâ&öÖ—6SÅCâÀ¢öå&WG'“¢†GFV×C¢çVÖ&W"ÂGFV×G3¢çVÖ&W"’Óâ&öÖ—6SÇfö–CâÂfö–BÀ¢&WG'”FVÆ”×2Ò$TÔõDUô4„T4µô”åEô4EU$Uõ$UE%•ôÕ2À¢“¢&öÖ—6SÅCâ°¢f÷"†ÆWBGFV×BÒ²²GFV×B²²’°¢G'’°¢&WGW&âv—B&VB‚“°¢Ò6F6‚†W'&÷"’°¢–b†GFV×BãÒ$TÔõDUô4„T4µô”åEô4EU$UôEDTÕE2ÇÂ—5G&ç6–VçE&VÖ÷FT6†V6·ö–çE&VDf–ÇW&R†W'&÷"’’F‡&÷rW'&÷#°¢v—Böå&WG'’†GFV×BÂ$TÔõDUô4„T4µô”åEô4EU$UôEDTÕE2“°¢v—BæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfTFVÆ’’Óâ6WEF–ÖV÷WB‡&W6öÇfTFVÆ’Â&WG'”FVÆ”×2¢GFV×B’“°¢Ð¢Ð§Ð ¢ò¢ ¢¢6÷’&VÖ÷FR'VææW"F—&V7F÷'’–çFòGW&&ÆRÆö6Â7FFRà¢ ¢¢6öÖR&÷f–FW"†öÖW26öçF–â&ö6W72ÖÆö6Â67&F6‚G&VW2†f÷"W†×ÆR6öFW‚w0¢¢F×ö&sW†V7WF&ÆRÆ–6W2’âF†÷6RÆ–6W26âö–çB÷WG6–FRF†RF—&V7F÷'¢¢æB&RæV—F†W"÷'F&ÆRæ÷"&WV—&VBFò&W7VÖR&÷f–FW"6W76–öââv†Vâ¢¢&÷f–FW"7WÆ–W2æF—fR7–æ4÷WB–×ÆVÖVçFF–öâÂ7&VFR6–&Æ–ær6æ6†÷@¢¢f—'7B6òF†RÆ—fR'VçF–ÖR&VÖ–ç2VçF÷V6†VBæBF†R&÷f–FW"w2&6†—fR6fWG¢¢6†V6·27F–ÆÂÇ’FòWfW'’W'6—7FVBVçG'’à¢ ¢¢F†R6æ6†÷BæVVG2g&VR6æF&÷‚F—6²âv†VâF†RF—6²—2gVÆÂÂF†R&÷f–FW ¢¢Æ–W2F†RW†6ÇW6–öç2—G6VÆc¢—G2G&ç6fW"6â7G&VÒF†RF—&V7F÷'’v—F†÷W@¢¢w&—F–ærâ&6†—fR–çFòF†R6æF&÷‚â&÷f–FW"W†6ÇW6–öç2&Ræ÷Bæ6†÷&VBFð¢¢F†RF—&V7F÷'’&ö÷BÂ6òF†—2fÆÆ&6²Ç6òÆVfW2÷WBæW7FVBVçG'’F†B†0¢¢âW†6ÇVFVBæÖR†f÷"W†×ÆRæW7FVBF×’â—BæWfW"6÷–W2Ö÷&RF†âF†P¢¢6æ6†÷Bv÷VÆBÂæB6†V6·ö–çBv—F†÷WBF†÷6RVçG&–W2—2Ö÷&RW6VgVÂF†à¢¢æò6†V6·ö–çBà¢¢ð¦W‡÷'B7–æ2gVæ7F–öâ7–æ5&VÖ÷FU'VææW$F—&V7F÷'”÷WB†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢6÷W&6UFƒ¢7G&–æs°¢F&vWEFƒ¢7G&–æs°¢ÖöFS¢çVÖ&W#°¢W†6ÇVFTVçG&–W3ó¢&VFöæÇ’7G&–æuµÓ°§Ò“¢&öÖ—6SÇfö–Câ°¢–b€¢†v—B&VÖ÷FU'VææW%F„W†—7G2‡°¢'VææW#¢–çWBç'VææW"À¢Fƒ¢–çWBç6÷W&6UF‚À¢¶–æC¢&F—&V7F÷'’"À¢Ò’¢¢&WGW&ã°¢Ö¶F—%7–æ2‡&W6öÇfR†–çWBçF&vWEF‚Â"ââ"’Â²&V7W'6—fS¢G'VRÂÖöFS¢ósÒ“°¢6öç7BW†6ÇVFVBÒ–çWBæW†6ÇVFTVçG&–W2óòµÓ°¢6öç7BW†6ÇVFT&w2Ò&6†—fTW†6ÇVFT&w2†W†6ÇVFVB¢æÖ‚†&wVÖVçB’ÓârG¶&wVÖVçGÒv¢æ¦ö–â‚""“°¢–b†–çWBç'VææW"ç7–æ4÷WB’°¢ÆWB7–æ56÷W&6UF‚Ò–çWBç6÷W&6UFƒ°¢ÆWB6æ6†÷EFƒ¢7G&–ærÂçVÆÂÒçVÆÃ°¢ÆWB&÷f–FW$W†6ÇVFS¢7G&–æuµÒÂçVÆÂÒçVÆÃ°¢ÆWB7–æ4'—FW3¢çVÖ&W"ÂçVÆÂÒçVÆÃ°¢ÆWB6æ6†÷E7FF÷WDæöäV×G’ÒfÇ6S°¢–b†W†6ÇVFVBæÆVæwF‚â’°¢6öç7B6†V6·ö–çD–BÒ&æFöÕUT”B‚“°¢6æ6†÷EF‚Ò÷6—‚æ¦ö–â€¢÷6—‚æF—&æÖR†–çWBç6÷W&6UF‚’À¢çW&6Æ—Ö6†V6·ö–çBÒG¶6†V6·ö–çD–GÖÀ¢“°¢6öç7B&6†—fUF‚ÒG·6æ6†÷EF‡ÒçF&°¢6öç7BW66VE6÷W&6RÒ–çWBç6÷W&6UF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7BW66VE6æ6†÷BÒ6æ6†÷EF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7BW66VD&6†—fRÒ&6†—fUF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B6æ6†÷E&W7VÇBÒv—B–çWBç'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢6WBÖS²VÖ6²ss²Ö¶F—"×rG¶W66VE6æ6†÷GÒs²°¢G&'&ÒÖbrG¶W66VD&6†—fWÒr"U„•C²°¢F"G¶W†6ÇVFT&w7ÒÖ6brG¶W66VD&6†—fWÒrÔ2rG¶W66VE6÷W&6WÒrã²°¢&–çFbuÅÆâG´4„T4µô”åEô$4„•dUô%•DU5õ$Td•‡ÒW5ÅÆâr"B‡v2Ö2ÂrG¶W66VD&6†—fWÒrÂG"ÖBu³§76S¥Òr’#²°¢F"×†brG¶W66VD&6†—fWÒrÔ2rG¶W66VE6æ6†÷GÒvÀ¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢$TÔõDUõ%TääU%õ5DtUõD”ÔTõUEôÕ2À¢Ò“°¢–b‡6æ6†÷E&W7VÇBæW†—D6öFRÓÒÇÂ6æ6†÷E&W7VÇBçF–ÖVD÷WB’°¢òò'F–Â6÷’v÷VÆB†öÆB6æF&÷‚F—6²F†BF†RæW‡B6fRæVVG2à¢v—B&VÖ÷fU&VÖ÷FT6†V6·ö–çE6æ6†÷B†–çWBç'VææW"Â6æ6†÷EF‚“°¢6æ6†÷EF‚ÒçVÆÃ°¢–b€¢6æ6†÷E&W7VÇBçF–ÖVD÷WBÇÀ¢4äD$õ…ôD•4µôeTÄÅõEDU$âçFW7B€¢G·6æ6†÷E&W7VÇBç7FFW''ÕÆâG·6æ6†÷E&W7VÇBç7FF÷WGÖÀ¢¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çE÷6æ6†÷Eöf–ÆVB"“°¢Ð¢&÷f–FW$W†6ÇVFRÒ²ââæW†6ÇVFVEÓ°¢ÒVÇ6R°¢7–æ56÷W&6UF‚Ò6æ6†÷EFƒ°¢7–æ4'—FW2Ò'6U÷6—F—fT'—FT6÷VçB‡6æ6†÷E&W7VÇBç7FF÷WB“°¢6æ6†÷E7FF÷WDæöäV×G’Ò6æ6†÷E&W7VÇBç7FF÷WBçG&–Ò‚’æÆVæwF‚â°¢Ð¢Ð¢G'’°¢òò6æ6†÷BF"67&—G2VÖ—BFVÆ–Ö—FVB&6†—fR6—¦RÖ&¶W"öâ7FF÷WC°¢òòfÆÂ&6²FòGR×6²v†Vâæò6æ6†÷B&âÂF—6²ÖgVÆÂfVÆÂ&6²Fò&÷f–FW ¢òòW†6ÇW6–öç2Â÷"æöâÖV×G’&÷f–FW"÷WGWBöÖ—GFVBF†RÖ&¶W"à¢–b‡7–æ4'—FW2ÓÓÒçVÆÂbb†W†6ÇVFVBæÆVæwF‚ÓÓÒÇÂ&÷f–FW$W†6ÇVFRÓÒçVÆÂÇÂ6æ6†÷E7FF÷WDæöäV×G’’’°¢7–æ4'—FW2Òv—B&VÖ÷FU'VææW$F—&V7F÷'”'—FU6—¦R†–çWBç'VææW"Â7–æ56÷W&6UF‚“°¢Ð¢6öç7B7–æ4÷F–öç2Ò&W6öÇfU6æF&÷…7–æ4÷F–öç2‡7–æ4'—FW2Â4„T4µô”åEõ5”ä5ôÕ5õU%ôÔ”"“°¢v—B'Vå'VææW$F—&V7F÷'•7–æ2€¢–çWBç'VææW"ç7–æ4÷WBÀ¢°¢°¢÷W&F–öä–C¢'VææW"Ö6†V6·ö–çBÖF—"ÒG·&æFöÕUT”B‚—ÖÀ¢f–ÆW3¢°¢°¢6÷W&6UFƒ¢7–æ56÷W&6UF‚À¢F&vWEFƒ¢–çWBçF&vWEF‚À¢¶–æC¢&F—&V7F÷'’"À¢ÖöFS¢–çWBæÖöFRÀ¢âââ‡&÷f–FW$W†6ÇVFRò²W†6ÇVFS¢&÷f–FW$W†6ÇVFRÒ¢·Ò’À¢ÒÀ¢ÒÀ¢ÒÀ¢ÒÀ¢7–æ4÷F–öç2À¢“°¢Òf–æÆÇ’°¢–b‡6æ6†÷EF‚’°¢v—B&VÖ÷fU&VÖ÷FT6†V6·ö–çE6æ6†÷B†–çWBç'VææW"Â6æ6†÷EF‚“°¢Ð¢Ð¢&WGW&ã°¢Ð¢6öç7BW66VE6÷W&6RÒ–çWBç6÷W&6UF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&W7VÇBÒv—B–çWBç'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"ÂF"G¶W†6ÇVFT&w7ÒÖ7¦bÒÔ2rG¶W66VE6÷W&6WÒrâÂ&6ScFÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢#óÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6†V6·ö–çEöf–ÆVB"“°¢Ð¢6öç7B&6†—fRÒ'VffW"æg&öÒ‡&W7VÇBç7FF÷WBç&WÆ6R‚õÇ2²örÂ""’Â&&6ScB"“°¢v—B76W'E6fU&VÖ÷FT6†V6·ö–çD&6†—fR†&6†—fR“°¢6öç7B&VçBÒ&W6öÇfR†–çWBçF&vWEF‚Â"ââ"“°¢6öç7B7Fv–æu&ö÷BÒÖ¶GFV×7–æ2†¦ö–â‡&VçBÂ"çW&6Æ—Ö6†V6·ö–çBÒ"’“°¢6öç7B7FvVEF&vWBÒ¦ö–â‡7Fv–æu&ö÷BÂ'–ÆöB"“°¢6öç7B&Wf–÷W5F&vWBÒ¦ö–â€¢&VçBÀ¢çW&6Æ—Ö6†V6·ö–çB×&Wf–÷W2ÒG·&æFöÕUT”B‚—ÖÀ¢“°¢ÆWB&Wf–÷W4Ö÷fVBÒfÇ6S°¢ÆWB&WÆ6VÖVçD–ç7FÆÆVBÒfÇ6S°¢G'’°¢Ö¶F—%7–æ2‡7FvVEF&vWBÂ²&V7W'6—fS¢G'VRÂÖöFS¢–çWBæÖöFRÒ“°¢òòW‡G&7F–öâ'Vç2öfbF†RWfVçBÆö÷–çFòF†—26ÆÂw2&—fFR7Fv–æp¢òòF—&V7F÷'’âF†R7v&VÆ÷r7F—27–æ6‡&öæ÷W2Â6òæò÷F†W"'Vâ6âö'6W'fP¢òò÷"–çFW&ÆVfRv—F‚†ÆbÖ–ç7FÆÆVB6†V6·ö–çBà¢v—BW†V4f–ÆT'VffW&VB€¢'F""À¢°¢"ÒÖæò×6ÖRÖ÷væW""À¢"ÒÖæò×6ÖR×W&Ö—76–öç2"À¢"×‡¦b"À¢"Ò"À¢"Ô2"À¢7FvVEF&vWBÀ¢ÒÀ¢²–çWC¢&6†—fRÂÖ„'VffW#¢‚¢#B¢#BÂF–ÖV÷WC¢cóÒÀ¢“°¢76W'E6fTW‡G&7FVD6†V6·ö–çB‡7FvVEF&vWB“°¢6†ÖöE7–æ2‡7FvVEF&vWBÂ–çWBæÖöFR“°¢–b†W†—7G57–æ2†–çWBçF&vWEF‚’’°¢&VæÖU7–æ2†–çWBçF&vWEF‚Â&Wf–÷W5F&vWB“°¢&Wf–÷W4Ö÷fVBÒG'VS°¢Ð¢&VæÖU7–æ2‡7FvVEF&vWBÂ–çWBçF&vWEF‚“°¢&WÆ6VÖVçD–ç7FÆÆVBÒG'VS°¢–b‡&Wf–÷W4Ö÷fVB’°¢&Õ7–æ2‡&Wf–÷W5F&vWBÂ²&V7W'6—fS¢G'VRÂf÷&6S¢G'VRÒ“°¢&Wf–÷W4Ö÷fVBÒfÇ6S°¢Ð¢Ò6F6‚†W'&÷"’°¢–b€¢&Wf–÷W4Ö÷fVBb`¢&WÆ6VÖVçD–ç7FÆÆVBb`¢W†—7G57–æ2†–çWBçF&vWEF‚¢’°¢G'’°¢&VæÖU7–æ2‡&Wf–÷W5F&vWBÂ–çWBçF&vWEF‚“°¢&Wf–÷W4Ö÷fVBÒfÇ6S°¢Ò6F6‚°¢òòÆVfRF†RÆ7BGW&&ÆR6†V6·ö–çBB&Wf–÷W5F&vWBâFVÆWF–ær—B–à¢òòf–æÆÇ’v÷VÆBGW&âf–ÆVB&WÆ6VÖVçB–çFò—'&WfW'6–&ÆRFFÆ÷72à¢Ð¢Ð¢F‡&÷rW'&÷#°¢Òf–æÆÇ’°¢–b‡&Wf–÷W4Ö÷fVBbb&WÆ6VÖVçD–ç7FÆÆVB’°¢&Õ7–æ2‡&Wf–÷W5F&vWBÂ²&V7W'6—fS¢G'VRÂf÷&6S¢G'VRÒ“°¢Ð¢&Õ7–æ2‡7Fv–æu&ö÷BÂ²&V7W'6—fS¢G'VRÂf÷&6S¢G'VRÒ“°¢Ð§Ð ¦W‡÷'B7–æ2gVæ7F–öâ&VE&VÖ÷FU'VææW%7FFR†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢7FFTF—&V7F÷'“¢7G&–æs°¢&V6÷fW'”FVFÆ–æSó¢çVÖ&W#°¢7FÆÃó¢&VÖ÷FU'VææW%ÇVv–å7FÆÃ°§Ò“¢&öÖ—6SÅ&V6÷&CÇ7G&–ærÂVæ¶æ÷vããâ°¢6öç7B7FFUF‚Ò÷6—‚æ¦ö–â†–çWBç7FFTF—&V7F÷'’Â''VææW"×7FFRæ§6öâ"“°¢6öç7BW66VEF‚Ò7FFUF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&WVW7BÒ°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"ÂFW7BÖbrG¶W66VEF‡Òrbb&6ScBÂrG¶W66VEF‡ÒvÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ó°¢6öç7B&W7VÇBÒ–çWBç&V6÷fW'”FVFÆ–æRÓÓÒVæFVf–æV@¢òv—B–çWBç'VææW"æW†V7WFR‡&WVW7B¢¢v—B&VE&VÖ÷FU'VææW%&V6÷fW'•&ö&R‡°¢'VææW#¢–çWBç'VææW"Â&WVW7BÂ7FvS¢''VææW%÷7FFR"À¢FVFÆ–æS¢–çWBç&V6÷fW'”FVFÆ–æRÂ&VDöæÇ“¢G'VRÂ7FÆÃ¢–çWBç7FÆÂÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢6öç7BW'&÷"ÒæWrW'&÷"€¢'VææW%÷&VÖ÷FU÷7FFU÷Væf–Æ&ÆS¢W†—CÒG·&W7VÇBæW†—D6öFWÒF–ÖVD÷WCÒG·&W7VÇBçF–ÖVD÷WGÒG·&W7VÇBç7FFW'"çG&–Ò‚’òG·&VF7E6Vç6—F—fUFW‡B‡&W7VÇBç7FFW'"’çG&–Ò‚’ç6Æ–6R‚ÓS"—Ö¢"'ÖÀ¢“°¢F‡&÷r–çWBç&V6÷fW'”FVFÆ–æRÓÓÒVæFVf–æVBòW'&÷"¢GF6…&VÖ÷FU'VææW%&V6÷fW'”F–væ÷7F–2†W'&÷"À¢²7FvS¢''VææW%÷7FFR"Â&V6öã¢&W7VÇBçF–ÖVD÷WBò'&ö&U÷F–ÖV÷WB"¢'7FFU÷&VEöf–ÆVB"Ò“°¢Ð¢G'’°¢&WGW&â&V6÷&B„¥4ôâç'6R„'VffW"æg&öÒ‡&W7VÇBç7FF÷WBç&WÆ6R‚õÇ2²örÂ""’Â&&6ScB"’çFõ7G&–ær‚'WFc‚"’’“°¢Ò6F6‚†W'&÷"’°¢F‡&÷r–çWBç&V6÷fW'”FVFÆ–æRÓÓÒVæFVf–æVBòW'&÷"¢GF6…&VÖ÷FU'VææW%&V6÷fW'”F–væ÷7F–2†W'&÷"À¢²7FvS¢''VææW%÷7FFR"Â&V6öã¢'7FFUö–çfÆ–B"Ò“°¢Ð§Ð ¦W‡÷'BgVæ7F–öâ&VÖ÷FU'VææW%7FFTæWfW$6öææV7FVB‡7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâ“¢&ööÆVâ°¢6öç7BV×G’Ò‡fÇVS¢Væ¶æ÷vâ’ÓâfÇVRÓÒçVÆÂbbG—VöbfÇVRÓÓÒ&ö&¦V7B"bb'&’æ—4'&’‡fÇVR¢bbö&¦V7Bæ¶W—2‡fÇVR’æÆVæwF‚ÓÓÒ°¢&WGW&â7FFRæÆ7D6öææV7F–öå&÷Fö6öÅfW'6–öâÓÓÒçVÆÂbb7FFRæÆ7D6öçG&öÆÆW$6öÖÖæE6WÓÓÒ ¢bb7FFRç&V6öææV7D6÷VçBÓÓÒbb'&’æ—4'&’‡7FFRæ÷WF&÷‚’bb7FFRæ÷WF&÷‚æÆVæwF‚ÓÓÒ ¢bb7FFRçVæF–æuFW&Ö–æÄFVÆ—fW'’ÓÓÒçVÆÂbbV×G’‡7FFRç&ö6W76VD6öÖÖæG2“°§Ð ¦7–æ2gVæ7F–öâ&VE&VÖ÷FU'VææW%&÷f–FW%7FFR†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢7FFTF—&V7F÷'“¢7G&–æs°¢W†V7WF–öã¢æF—fTW†V7WF–öä–çWC°§Ò“¢&öÖ—6SÅ&V6÷&CÇ7G&–ærÂVæ¶æ÷vããâ°¢6öç7B7FFUF‚Ò÷6—‚æ¦ö–â€¢–çWBç7FFTF—&V7F÷'’À¢'VææW%&÷f–FW%7FFTf–ÆVæÖR†–çWBæW†V7WF–öâ’À¢“°¢6öç7BW66VEF‚Ò7FFUF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&W7VÇBÒv—B–çWBç'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"ÂFW7BÖbrG¶W66VEF‡Òrbb&6ScBÂrG¶W66VEF‡ÒvÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&÷f–FW%÷7FFU÷Væf–Æ&ÆR"“°¢Ð¢&WGW&â&V6÷&B€¢¥4ôâç'6R€¢'VffW"æg&öÒ‡&W7VÇBç7FF÷WBç&WÆ6R‚õÇ2²örÂ""’Â&&6ScB"’çFõ7G&–ær‚'WFc‚"’À¢’À¢“°§Ð ¦6öç7B$TÔõDUõ%TääU%õ$ô4U55ô”DTåD•E•õt•EôÕ2Ò#ó°¦6öç7B$TÔõDUõ%TääU%õ54…õ$ô4U55ô”DTåD•E•õt•EôÕ2Òcó°¦6öç7B$TÔõDUõ%TääU%õ$ô4U55ô”DTåD•E•õ$TEõD”ÔTõUEôÕ2Ò%ó°¦6öç7B$TÔõDUõ%TääU%õ54…õ$ô4U55ô”DTåD•E•õ$TEõD”ÔTõUEôÕ2ÒUó°¦6öç7B$TÔõDUõ%TääU%õ$ô4U55õôÄÅôÕ2Òó° ¢òòÆ–çW‚&ö÷B–FVçF—G’ÇW27F'BF–6·2–FVçF–f–W2&ö6W72vVæW&F–öâ7&÷70¢òò”B&WW6RâW†V2&W6W'fW2&÷F‚F†RÆVæ6‚6†VÆÂw2”BæB—G27F'BF–6·2à¦6öç7B$TÔõDUõ%TääU%õ$ô4U55ôd”ätU%$”åEõ45$•BÐ¢'&ö6W75öf–ævW'&–çCÒB†æöFRÖRv6öç7Bg3×&WV—&R…Â&æöFS¦g5Â"“¶6öç7B7FEFƒÕÂ"÷&ö2õÂ"·&ö6W72æ&we³ÒµÂ"÷7FEÂ#¶–b†g2æW†—7G57–æ2‡7FEF‚’—·G'—¶6öç7B7FCÖg2ç&VDf–ÆU7–æ2‡7FEF‚ÅÂ'WFc…Â"“¶6öç7BVæC×7FBæÆ7D–æFW„öb…Â"’Â"“¶6öç7BF–6·3×7FBç6Æ–6R†VæB³"’çG&–Ò‚’ç7Æ—B‚õÅÇ2²ò•³•Ó¶6öç7B&ö÷CÖg2ç&VDf–ÆU7–æ2…Â"÷&ö2÷7—2ö¶W&æVÂ÷&æFöÒö&ö÷Eö–EÂ"ÅÂ'WFc…Â"’çG&–Ò‚“¶–b†VæCÃÇÂõåÅÆB²BòçFW7B‡F–6·7ÇÅÂ%Â"—ÇÂõå²ÖÖdÔcÓ•Ò²BòçFW7B†&ö÷B’—&ö6W72æW†—BƒB“·&ö6W72ç7FF÷WBçw&—FR…Â&Æ–çWƒ¥Â"¶&ö÷BµÂ#¥Â"·F–6·2—Ö6F6‡·&ö6W72æW†—BƒB—×ÖVÇ6R–b‡&ö6W72çÆFf÷&ÓÓÓÕÂ&F'v–åÂ"—·G'—¶6öç7B7×&WV—&R…Â&æöFS¦6†–ÆE÷&ö6W75Â"“¶6öç7B&ö÷CÖ7æW†V4f–ÆU7–æ2…Â"÷W7"÷6&–â÷7—67FÅÂ"ÅµÂ"ÖåÂ"ÅÂ&¶W&âæ&ö÷G6W76–öçWV–EÂ%ÒÇ¶Væ6öF–æs¥Â'WFc…Â'Ò’çG&–Ò‚’çFôÆ÷vW$66R‚“¶6öç7BÇ7F'CÖ7æW†V4f–ÆU7–æ2…Â"ö&–â÷5Â"ÅµÂ"ÖõÂ"ÅÂ&Ç7F'CÕÂ"ÅÂ"×Â"Ç&ö6W72æ&we³ÕÒÇ¶Væ6öF–æs¥Â'WFc…Â"ÆVçc§²ââç&ö6W72æVçbÄÄ5ôÄÃ¥Â$5Â"ÅE£¥Â%UD5Â'×Ò’çG&–Ò‚“¶6öç7B7F'FVCÔFFRç'6R†Ç7F'BµÂ"UD5Â"“¶–b‚õå²ÖÖcÓ•Ò²BòçFW7B†&ö÷B—ÇÂçVÖ&W"æ—56fT–çFVvW"‡7F'FVB—ÇÇ7F'FVCÃÓ—&ö6W72æW†—BƒB“·&ö6W72ç7FF÷WBçw&—FR…Â&F'v–ã¥Â"¶&ö÷BµÂ#¥Â"·7F'FVB—Ö6F6‡·&ö6W72æW†—BƒB—×ÖVÇ6W·&ö6W72æW†—BƒB—ÒrÂ"G–EÂ"’#° ¦6öç7B$TÔõDUõ%TääU%ô”DTåD•E•ô4„T4µõ45$•BÐ¢w6WBÖWS²–FVçF—G•÷FƒÒC²W‡V7FVEöæöæ6SÒC#²W‡V7FVE÷'VææW%ö–CÒC3²W‡V7FVE÷–CÒCC²FW7BÖb"F–FVçF—G•÷F‚"bbFW7BÔÂ"F–FVçF—G•÷F‚"ÇÂW†—B3²²”e3Ò&VB×"æöæ6S²”e3Ò&VB×"–C²”e3Ò&VB×"7F'FVEöC²”e3Ò&VB×"'VææW%ö–C²ÒÂ"F–FVçF—G•÷F‚#²FW7B"Fæöæ6R"Ò"FW‡V7FVEöæöæ6R"bbFW7B"G'VææW%ö–B"Ò"FW‡V7FVE÷'VææW%ö–B"bbFW7B"G–B"Ò"FW‡V7FVE÷–B"bbFW7BÖâ"G7F'FVEöB"ÇÂW†—BC²¶–ÆÂÓ"G–B"#âöFWböçVÆÂÇÂW†—B3²–bFW7B×""÷&ö2òG–Bö6ÖFÆ–æR#²F†Vâ6öÖÖæEöÆ–æSÒB‡G"%ÅÃ"%ÅÆâ"Â"÷&ö2òG–Bö6ÖFÆ–æR"“²&–çFb"W5ÅÆâ""F6öÖÖæEöÆ–æR"Âw&WÔg‚ÒÒ"Ò×'VææW"Ö–B"ÇÂW†—BC²&–çFb"W5ÅÆâ""F6öÖÖæEöÆ–æR"Âw&WÔg‚ÒÒ"FW‡V7FVE÷'VææW%ö–B"ÇÂW†—BC²f’s° ¢ò¢ ¢¢Ö÷fRF†R&VÖ÷FR'VææW"7FFR‚C’–çFò—G2Wö6‚&6†—fRF—&V7F÷'’‚C"’0¢¢C2ÂF†Vâ&–çBF†R&6†—fVB6æ6†÷Bâ&WG'’7V66VVG2v†VâF†R7FFR—0¢¢Ç&VG’&6†—fVBÂæBv†Vâ'—FRÖ–FVçF–6ÂÆ—fR6÷’6—G2&W6–FRF†P¢¢&6†—fR‡F†R6ÖR'VÆW22F†R6öçG&öÆÆW"æBF†R6ö×WFW"ÆVæ6†W"’âç¢¢÷F†W"Æ—fR6÷’Â÷"†÷7Bv—F†÷WB6×Âf–Ç26Æ÷6VBà¢¢ð¦W‡÷'B6öç7B$TÔõDUõ%TääU%ôUD„õ$•E•ô$4„•dUõ45$•BÐ¢w6WBÖWS²–bFW7BÔÂ"C""ÇÂ²FW7BÖR"C""bbFW7BÖB"C"#²Ó²F†VâW†—B²f“²r°¢v–bFW7BÖb"C"bbFW7BÔÂ"C"bbFW7BÖR"C2"bbFW7BÔÂ"C2#²F†VâVÖ6²ss²–ç7FÆÂÖBÖÒs"C"#²×bÒÒ"C""C2#²r°¢vVÆ–bFW7BÖR"C"bbFW7BÔÂ"C"bbFW7BÖb"C2"bbFW7BÔÂ"C2#²F†Vâ£²r°¢vVÆ–bFW7BÖb"C"bbFW7BÔÂ"C"bbFW7BÖb"C2"bbFW7BÔÂ"C2"bb6öÖÖæB×b6×âöFWböçVÆÂ#âcbb6××2"C""C2#²F†Vâ&ÒÖbÒÒ"C#²r°¢vVÇ6RW†—B²f“²&6ScBÂ"C2"s° ¢ò¢ ¢¢FWF6†VB&VÖ÷FR'VææW&B†2æò6öçG&öÆÆW"×6–FR7FFW'"â—G27FFW'"vöW2Fð¢¢F†—2f–ÆR–â—G2&—fFRF–væ÷7F–72F—&V7F÷'’–ç7FVBöböFWböçVÆÂÂ6òF†P¢¢&V6öâ'VææW"W†—FVB7F—2–âF†R6æF&÷‚f÷"&V6÷fW'’Fò&VBâF†Rf–ÆP¢¢æWfW"ÆVfW2F†R6æF&÷‚öâ—G2÷vã²&V6÷fW'’&VG26†÷'B&VF7FVBF–Âà¢¢ð¦W‡÷'B6öç7B$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ôd”ÄRÒ''VææW&Bç&ö6W72×7FFW'"æÆör#°¢ò¢¢&÷fRF†—26—¦RF†Rf–ÆR—2&÷FFVBöæ6RBÆVæ6‚Â6òV6‚'VææW&B7F'G2v—F‚g&W6‚f–ÆRâ¢ð¦W‡÷'B6öç7B$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ôÔ…ô%•DU2ÒóC…óSsc°¢ò¢¢F†RF—6²&6·7F÷f÷"öæR'VææW&Bw2Æ–fWF–ÖS¢&÷fRF†—26—¦RF†RG&–ÖÖW"¶VW2F†RÆ7BÖ”"â¢ð¦W‡÷'B6öç7B$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%õE$”Õô%•DU2Ò…ó3ƒ…ócƒ°¦6öç7B$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ô´TUô%•DU2ÒóC…óSsc° ¢ò¢ ¢¢F†RF—6²&6·7F÷f÷"'Vææ–ær'VææW&Bw27FFW'"f–ÆR‚C–BÂC"f–ÆR’â—@¢¢'Vç2FWF6†VBg&öÒ'VææW&B†F÷V&ÆRf÷&²’v—F‚—G2÷vâ&wbæBVæG2v—F€¢¢'VææW&Bâ&Ww&—F–ærF†R¶WBF–Â6âG&÷Æ–æR'VææW&BVæG2&WGvVVâF†P¢¢6÷’æBF†R&Ww&—FRÂ6ò—B7G2öæÇ’7B‚Ö”"Âv†–6‚÷&F–æ'’7FFW' ¢¢föÇVÖRæWfW"&V6†W2â'VææW&Bw2÷vâW†—B&V6öâ—2æ÷BöâF†—27G&VÓ¢—@¢¢w&—FW2F†BFò'VææW&Bç7FFW'"æÆöv—G6VÆbÂv†–6‚æòG&–ÖÖW"F÷V6†W2à¢¢ð¦6öç7B$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%õE$”Õõ45$•BÐ¢–CÒC²ÆösÒC#²v†–ÆR¶–ÆÂÓ"G–B"#âöFWböçVÆÃ²Fò6ÆVWS²6—¦SÒB‡v2Ö2#âöFWböçVÆÂÂ"FÆör"ÂG"ÖB""“²°¢–bFW7B%ÂG·6—¦S¢ÓÒ"ÖwBGµ$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%õE$”Õô%•DU7ÒbbFW7BÖb"FÆör"bbFW7BÔÂ"FÆör#²F†Vâ°¢F–ÂÖ2Gµ$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ô´TUô%•DU7ÒÒÒ"FÆör"â"FÆörçG&–Ò"bb6BÒÒ"FÆörçG&–Ò"â"FÆör#²&ÒÖbÒÒ"FÆörçG&–Ò#²f“²FöæV° ¢ò¢ ¢¢Gvò'VææW&B&ö6W76W2×W7BæWfW"6†&RöæRGW&&ÆR7FFRF—&V7F÷'’â'VææW ¢¢g&öÒâ–çFW''WFVBGFV×B†f÷"W†×ÆRÂÆVæ6†VB'’F†R&Wf–÷W26W'fW ¢¢§W7B&Vf÷&RâWw&FR’6â7F–ÆÂ†öÆBF†B7FFRæBF†R–æw&W72÷'BÂæ@¢¢V6‚ÆVæ6‚÷fW'w&—FW2F†R–FVçF—G’Ö&¶W"F†Bö–çFVBB—BÂ6òæòÆFW ¢¢&VGF6†ÖVçB6âF÷B—BæBWfW'’æWr'VææW"f–Ç2Fò&–æBF†R÷'Bà¢ ¢¢ÆVæ6‚F†W&Vf÷&R7F÷2W&6Æ—×'VææW&FF†B—27F–ÆÂ6W'f–ærF†—0¢¢W†7BÒ×7FFRÖF—&âÆVæ6‚öæÇ’†Vç2gFW"F†R6W'fW"6†÷6Ræ÷BFð¢¢F÷B'VææW#¢6ÖR×'Vâ&VGF6†ÖVçB&÷fW2F†RÖ&¶W"w2'VææW"vöæP¢¢f—'7BÂ÷"&WÆ6W2'VææW"F†BÆVgBF†R&Wf–÷W2GFV×Bw2&V6÷fW'’&V@¢¢Væç7vW&VBâç’÷F†W"G&ç6–VçB&VGF6†ÖVçBf–ÇW&RæWfW"&V6†W2ÆVæ6‚à¢ ¢¢F†R7F÷'Vç2–âæöFR‚CF†R'VææW&B&–æ'’ÂC"F†R7FFRF—&V7F÷'’ÂF†Và¢¢6æF–FFR”G2“ ¢¢Ò—B&RÖ6†V6·2V6‚6æF–FFS¢&we³Ò—2W&6Æ—×'VææW&FÂ—B—2æ÷B¢¢&VÖÆ–æVvV6öÖÖæBÂæBÒ×7FFRÖF—&—2föÆÆ÷vVB'’F†—2F—&V7F÷'’à¢¢Ò—B&V6÷&G2&ö6W76W2'’”BæB7F'BF–ÖS¢F†R'VææW"Â—G2FW66VæFçG2À¢¢æBÖVÖ&W'2öb&ö6W72w&÷W÷"6W76–öâF†B&V6÷&FVB&ö6W72ÆVG0¢¢v†–ÆRF†BÆVFW"—2Æ—fR‡&÷f–FW"FööÇ27F'BF†V—"÷vâ6W76–öç2’â—@¢¢6–væÇ2”BöæÇ’v†–ÆR—G27F'BF–ÖR7F–ÆÂÖF6†W2Â6ò&WW6VB”B—0¢¢æWfW"6–væÆÆVBÂæB—BæWfW"6–væÇ2v†öÆR&ö6W72w&÷Wà¢¢Ò—B6VæG2DU$ÒæBv—G2WFòR2ÂF†Vâ´”ÄÂv—F‚"2v—Bâ7W'f—f÷ ¢¢f–Ç2F†RÆVæ6‚v—F‚'VææW%÷7FÆU÷7FFUö†öÆFW%öÆ—fVà¢¢Ò—B'Vç2Æ&–æ'“â&VÖÆ–æVvVf÷"F†R7F÷VB'VææW"Âv†–6‚7F÷2F†P¢¢FööÇ2—G2¦÷W&æÂ&V6÷&FVBF†B†fRÆVgBF†R&ö6W72G&VRâç’&VgW6À¢¢f–Ç2F†RÆVæ6‚v—F‚'VææW%÷7FÆUöÆ–æVvU÷Vç&÷fVæÂv—F‚Gvð¢¢W†6WF–öç2F†B6öçF–çVRv—F‚v&æ–ær–âF†RÆörâ'VææW"F†B¶WBæð¢¢¦÷W&æÂ†2æ÷F†–ærÖ÷&RFò&Vöæ6R—G2f—6–&ÆRÆ–æVvR—2vöæRâæ@¢¢VæGG&–'WFVEö÷'†æ‡&W÷'FVBöæÇ’gFW"WfW'’&V6÷&FVB&ö6W72—2vöæR¢¢—266WFVBöæÇ’v†VâWfW'’÷'†â—BæÖW2—2&÷fVâFò†fRæ÷F†W ¢¢÷væW#¢F†—2ÆVæ6‚w2÷vâFWF6†VB6†VÆÂÂW&6Æ—×'VææW&F6W'f–ær¢¢F–ffW&VçB7FFRF—&V7F÷'’Â÷"F†B'VææW"w27FFW'"G&–ÖÖW"âç’÷F†W ¢¢÷'†â6÷VÆB&RâöÆBFööÂÂ6òF†RÆVæ6‚f–Ç26Æ÷6VBà¢ ¢¢f–ÇW&RW†—G2&Vf÷&RF†R–FVçF—G’Ö&¶W"—2w&—GFVâÂ6òF†RW†—7F–æp¢¢Ö&¶W"—2¶WBÂæBF†R&V6öâvöW2FòF†R&ö6W727FFW'"Æörv†VâF†BF€¢¢—2Æ–âf–ÆRâæ÷&ÖÂÆVæ6‚f–æG2æò'VææW&Böâ—G27FFRF—&V7F÷'“ ¢¢—G26÷7B—2öæRw&W÷fW"÷&ö2ÇW2&VF–ær&we³ÒöbF†RfWr&ö6W76W0¢¢F†BæÖRF†RF—&V7F÷'’‡F†—2ÆVæ6‚w2÷vâ7V'6†VÆÂ’ÂæBæöFRFöW2æ÷@¢¢7F'Bà¢ ¢¢F†R67&—B—2VÖ&VFFVB–âF÷V&ÆR×V÷FVB6†VÆÂv÷&BÂ6ò—B×W7Bæ÷B6öçF–à¢¢F÷V&ÆRV÷FRÂFöÆÆ"6–vâÂ&6·V÷FRÂ÷"&6·6Æ6‚à¢¢ð¦W‡÷'B6öç7B$TÔõDUõ%TääU%õ5DÄUôÄ”äTtUõ5Dõõ45$•BÒ°¢&6öç7Bg3×&WV—&R‚vg2r’Æ7×&WV—&R‚v6†–ÆE÷&ö6W72r“²"À¢&6öç7B&–æ'“×&ö6W72æ&we³ÒÇ7FFTF—#×&ö6W72æ&we³%ÒÆ6æF–FFW3×&ö6W72æ&wbç6Æ–6Rƒ2’æÖ„çVÖ&W"“²"À¢&6öç7B6VÆcÕ·&ö6W72ç–BÇ&ö6W72ç–EÓ²"À¢&6öç7B7FC×Óç·G'—¶6öç7B3Ög2ç&VDf–ÆU7–æ2‚r÷&ö2òr·²r÷7FBrÂwWFc‚r’Ç#×2ç6Æ–6R‡2æÆ7D–æFW„öb‚r’r’³"’ç7Æ—B‚rr“²"À¢'&WGW&ç·7FFS§%³ÒÇ–C¤çVÖ&W"‡%³Ò’Çw'¤çVÖ&W"‡%³%Ò’Ç6–C¤çVÖ&W"‡%³5Ò’Ç7F'C§%³•××Ö6F6‡·&WGW&âçVÆÇ×Ó²"À¢&6öç7BF&ÆSÒ‚“Óç¶6öç7BCÖæWrÖ‚“¶f÷"†6öç7BBöbg2ç&VFF—%7–æ2‚r÷&ö2r’—¶–b…7G&–ær„çVÖ&W"†B’’ÓÖB–6öçF–çVS¶6öç7B3×7FB†B“¶–b‡2—Bç6WB„çVÖ&W"†B’Ç2—×&WGW&âGÓ²"À¢&6öç7B&w3×Óç·G'—·&WGW&âg2ç&VDf–ÆU7–æ2‚r÷&ö2òr·²rö6ÖFÆ–æRrÂwWFc‚r’ç7Æ—B…7G&–æræg&öÔ6†$6öFRƒ’—Ö6F6‡·&WGW&âçVÆÇ×Ó²"À¢&6öç7B6W'f–æs×Óç¶6öç7BÖ&w2‡“·&WGW&âÓÖçVÆÂbf³Òç7Æ—B‚ròr’ç÷‚“ÓÓÒwW&6Æ—×'VææW&Brbf³ÒÓÒw&VÖÆ–æVvRrbfæ–æ6ÇVFW2‚rÒ×7FFRÖF—"r“ö¦çVÆÇÓ²"À¢&6öç7B†öÆG3×Óç¶6öç7B×6W'f–ær‡“·&WGW&âÓÖçVÆÂbfç6öÖR‚‡bÆ’“ÓçcÓÓÒrÒ×7FFRÖF—"rbf¶’³ÓÓÓ×7FFTF—"—Ó²"À¢&6öç7B÷F†W%'VææW#×Óç¶6öç7B×6W'f–ær‡“·&WGW&âÓÖçVÆÂbb&ö÷G2æ–æ6ÇVFW2‡’bb†öÆG2‡—Ó²"À¢&6öç7BÖVÖ&W'3ÖæWrÖ‚’Ç&ö÷G3ÕµÓ²"À¢&6öç7BÆ—fSÒ‡BÇ“Óç¶6öç7B3×BævWB‡“·&WGW&â2Ó×VæFVf–æVBbfÖVÖ&W'2ævWB‡“ÓÓ×2ç7F'Bbg2ç7FFRÓÒu¢rbb6VÆbæ–æ6ÇVFW2‡—Ó²"À¢&6öç7BW‡æC×CÓç¶f÷"†ÆWBw&Ws×G'VS¶w&Ws²—¶w&WsÖfÇ6S¶f÷"†6öç7E·Ç5ÖöbB—¶–b†ÖVÖ&W'2æ†2‡—ÇÇ6VÆbæ–æ6ÇVFW2‡’–6öçF–çVS²"À¢&–b†Æ—fR‡BÇ2ç–B—ÇÂ‡2çw'Ó×bfÆ—fR‡BÇ2çw'’bgBævWB‡2çw'’çw'ÓÓ×2çw'—ÇÂ‡2ç6–BÓ×bfÆ—fR‡BÇ2ç6–B’bgBævWB‡2ç6–B’ç6–CÓÓ×2ç6–B’—¶ÖVÖ&W'2ç6WB‡Ç2ç7F'B“¶w&Ws×G'VW×××Ó²"À¢&6öç7BÆVgC×CÓå²ââæÖVÖ&W'2æ¶W—2‚•Òæf–ÇFW"‡ÓæÆ—fR‡BÇ’“²"À¢&6öç7BC×F&ÆR‚“¶f÷"†6öç7Böb6æF–FFW2—¶6öç7B3×CævWB‡“¶–b‡2bg2ç7FFRÓÒu¢rbb6VÆbæ–æ6ÇVFW2‡’bf†öÆG2‡’—·&ö÷G2çW6‚‡“¶ÖVÖ&W'2ç6WB‡Ç2ç7F'B—×Ò"À¢&–b‡&ö÷G2æÆVæwFƒÓÓÓ—&ö6W72æW†—Bƒ“²"À¢&6öç7BW6SÖæWr–çC3$'&’†æWr6†&VD'&”'VffW"ƒB’“²"À¢&6öç7B7F÷Ò‡6–rÆ×2“Óç¶6öç7B6VçCÖæWr6WB‚’ÆVæCÔFFRææ÷r‚’¶×3¶f÷"ƒ³²—¶6öç7BC×F&ÆR‚“¶W‡æB‡B“¶6öç7B&W7CÖÆVgB‡B“¶–b‡&W7BæÆVæwFƒÓÓÓ—&WGW&âG'VS¶–b„FFRææ÷r‚“ãÖVæB—&WGW&âfÇ6S²"À¢&f÷"†6öç7Böb&W7B—¶6öç7B³×²s¢r¶ÖVÖ&W'2ævWB‡“¶–b‚6VçBæ†2†²’—·6VçBæFB†²“·G'—·&ö6W72æ¶–ÆÂ‡Ç6–r—Ö6F6‡·××ÔFöÖ–72çv—B‡W6RÃÃÃ—×Ó²"À¢&–b‚7F÷‚u4”uDU$ÒrÃS’bb7F÷‚u4”t´”ÄÂrÃ#’—¶6öç6öÆRæW'&÷"‚w'VææW%÷7FÆU÷7FFUö†öÆFW%öÆ—fS¢'VææW"r·&ö÷G2æ¦ö–â‚rÂr’²r7F–ÆÂ†öÆG2F†—27FFRföÆFW#²Æ—fS¢r¶ÆVgB‡F&ÆR‚’’æ¦ö–â‚rÂr’“·&ö6W72æW†—Bƒ—Ò"À¢&f÷"†6öç7Böb&ö÷G2—¶ÆWB÷WCÒrs·G'—¶÷WCÖ7æW†V4f–ÆU7–æ2†&–æ'’Å²w&VÖÆ–æVvRrÂrÒ×7FFRÖF—"rÇ7FFTF—"ÂrÒ×'VææW"×–BrÅ7G&–ær‡’ÂrÒÖw&6RÖ×2rÂsrÂrÒÖFVFÆ–æRÖ×2rÂsSuÒÂ"À¢'¶Væ6öF–æs¢wWFc‚rÇF–ÖV÷WC£sÆ¶–ÆÅ6–væÃ¢u4”t´”ÄÂrÇ7FF–ó¥²v–væ÷&RrÂw—RrÂv–væ÷&Ru×Ò—Ö6F6‚†R—¶÷WCÕ7G&–ær†Rç7FF÷WGÇÂrr—Ò"À¢&ÆWB#ÖçVÆÃ·G'—·#Ô¥4ôâç'6R†÷WBçG&–Ò‚’ç7Æ—B…7G&–æræg&öÔ6†$6öFRƒ’’ç÷‚’—Ö6F6‡·Ò"À¢&–b‡"bg"çfW&–f–VCÓÓ×G'VR–6öçF–çVS²"À¢&–b‡"bg"ç&V6öãÓÓÒv¦÷W&æÅ÷Væf–Æ&ÆRr—¶6öç6öÆRæW'&÷"‚w'VææW%÷7FÆUöÆ–æVvU÷'F–Ã¢'VææW"r·²s¢¦÷W&æÅ÷Væf–Æ&ÆRr“¶6öçF–çVWÒ"À¢&6öç7B÷væVC×ƒÓç¶6öç7BÔçVÖ&W"‡‚“¶–b‡6VÆbæ–æ6ÇVFW2‡’—&WGW&âG'VS¶6öç7BÖ&w2‡“¶–b†ÓÓÖçVÆÂ—&WGW&âG'VS²"À¢'&WGW&â÷F†W%'VææW"‡—ÇÂ†³5ÓÓÓÒwW&6Æ—×'VææW"×7FFW'"×G&–Òrbf÷F†W%'VææW"„çVÖ&W"†³EÒ’’—Ó²"À¢&–b‡"bg"ç&V6öãÓÓÒwVæGG&–'WFVEö÷'†ârbd'&’æ—4'&’‡"ç&VÖ–æ–ær’bg"ç&VÖ–æ–æræWfW'’†÷væVB’—¶6öç6öÆRæW'&÷"‚w'VææW%÷7FÆUöÆ–æVvU÷'F–Ã¢'VææW"r·²s¢VæGG&–'WFVEö÷'†â÷væVBVÇ6Wv†W&Rr·"ç&VÖ–æ–æræ¦ö–â‚rÂr’“¶6öçF–çVWÒ"À¢&6öç6öÆRæW'&÷"‚w'VææW%÷7FÆUöÆ–æVvU÷Vç&÷fVã¢'VææW"r·²s¢r²‡#÷"ç&V6öã¢væò&V&W÷'Br’“·&ö6W72æW†—Bƒ—Ò"À¢'&ö6W72æW†—Bƒ’"À¥Òæ¦ö–â‚""“° ¦6öç7B$TÔõDUõ%TääU%õ5DÄUõ5DDUôdTä4Uõ45$•BÐ¢w7FFUöF—#Ò"#²&Wf–÷W5ö&sÒ"#²f÷"&r–â"D#²Fò–bFW7B"G&Wf–÷W5ö&r"Ò"Ò×7FFRÖF—"#²F†Vâ7FFUöF—#ÒF&s²f“²&Wf–÷W5ö&sÒF&s²FöæS²r°¢v–bFW7BÖâ"G7FFUöF—""bbFW7B×"÷&ö2÷6VÆbö6ÖFÆ–æS²F†Vâ7FÆU÷–G3Ò"#²r°¢vf÷"7FÆUö6ÖFÆ–æR–âB†w&WÖÂ×2×¢Ôb×‚ÒÒ"G7FFUöF—""÷&ö2õ³Ó•Ò¢ö6ÖFÆ–æR#âöFWböçVÆÂÇÂG'VR“²Fòr°¢w7FÆU÷–CÒG·7FÆUö6ÖFÆ–æR2÷&ö2÷Ó²7FÆU÷–CÒG·7FÆU÷–BRö6ÖFÆ–æWÓ²r°¢v66R"G7FÆU÷–B"–â"'Â¥²Ó•Ò§Â"BB"’6öçF–çVR³²W63²r°¢òòF†—26†VÆÂw2÷vâ7V'6†VÆÇ2æBF†Rw&WæÖRF†RF—&V7F÷'’Föó²öæÇ’'VææW&BvöW2öâFòæöFRà¢w7FÆUö&–æ'“ÒB‚²G"%ÅÃ"%ÅÆâ"Â"G7FÆUö6ÖFÆ–æR"Â†VBÖâ²Ò#âöFWböçVÆÂ’ÇÂ6öçF–çVS²r°¢wFW7B"G·7FÆUö&–æ'’22¢÷Ò"Ò'W&6Æ—×'VææW&B"ÇÂ6öçF–çVS²7FÆU÷–G3Ò"G7FÆU÷–G2G7FÆU÷–B#²FöæS²r°¢òòF†R6ÖRF‚'VÆW22F†R7FFW'"Æör&VÆ÷s¢æWfW"w&—FRF‡&÷Vv‚7–ÖÆ–æ²÷"–çFòæöâÖf–ÆRà¢–bFW7BÖâ"G7FÆU÷–G2#²F†VâfVæ6UöÆösÒ"FF–væ÷7F–75öF—&V7F÷'’òGµ$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ôd”ÄWÒ#²°¢v–bFW7BÔÂ"FfVæ6UöÆör"ÇÂ²FW7BÖR"FfVæ6UöÆör"bbFW7BÖb"FfVæ6UöÆör#²Ó²F†VâfVæ6UöÆösÒöFWböçVÆÃ²f“²r°¢æöFRÖR"Gµ$TÔõDUõ%TääU%õ5DÄUôÄ”äTtUõ5Dõõ45$•GÒ""C""G7FFUöF—""G7FÆU÷–G2#ãâ"FfVæ6UöÆör"ÇÂW†—BsS²f“²f“²° ¦W‡÷'B6öç7B$TÔõDUõ%TääU%ô4„”ÄEôÄTä4…õ45$•BÐ¢w6WBÖWS²–FVçF—G•÷FƒÒC²–FVçF—G•öæöæ6SÒC#²'VææW%ö–ç7Fæ6Uö–CÒC3²F–væ÷7F–75öF—&V7F÷'“ÒCC²6†–gBC²VÖ6²ss²r°¢wFW7BÔÂ"FF–væ÷7F–75öF—&V7F÷'’#²–bFW7BÖR"FF–væ÷7F–75öF—&V7F÷'’#²F†VâFW7BÖB"FF–væ÷7F–75öF—&V7F÷'’#²VÇ6RÖ¶F—"×ÒÒ"FF–væ÷7F–75öF—&V7F÷'’#²f“²6†ÖöBs"FF–væ÷7F–75öF—&V7F÷'’#²r°¢$TÔõDUõ%TääU%õ5DÄUõ5DDUôdTä4Uõ45$•B°¢w7F'FVEöCÒB†FFR×R²"U’ÒVÒÒVEBTƒ¢TÓ¢U2âS4å¢"“²66R"G7F'FVEöB"–â¤â¢’7F'FVEöCÒB†FFR×R²"U’ÒVÒÒVEBTƒ¢TÓ¢U5¢"’³²W63²–CÒBC²&ö6W75öf–ævW'&–çCÒ"#²–br°¢$TÔõDUõ%TääU%õ$ô4U55ôd”ätU%$”åEõ45$•B°¢s²F†Vâ£²VÇ6R&ö6W75öf–ævW'&–çCÒ"#²f“²r°¢òò&÷VæFVB7FFW'"Wf–FVæ6S¢&÷FFRâ÷fW'6—¦VBf–ÆRöæ6RÂF†VâG&–Ò—B–âÆ6Rv†–ÆR'VææW&B'Vç2à¢òò7–ÖÆ–æ²÷"æöâÖf–ÆRBF†RF‚¶VW2F†RöÆBöFWböçVÆÂ&V†f–÷"à¢7FFW'%öÆösÒ"FF–væ÷7F–75öF—&V7F÷'’òGµ$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ôd”ÄWÒ#²°¢v–bFW7BÔÂ"G7FFW'%öÆör"ÇÂ²FW7BÖR"G7FFW'%öÆör"bbFW7BÖb"G7FFW'%öÆör#²Ó²F†Vâ7FFW'%öÆösÒöFWböçVÆÃ²VÇ6Rr°¢w7FFW'%÷6—¦SÓ²–bFW7BÖb"G7FFW'%öÆör#²F†Vâ7FFW'%÷6—¦SÒB‡v2Ö2Â"G7FFW'%öÆör"ÂG"ÖB""“²f“²r°¢–bFW7B%ÂG·7FFW'%÷6—¦S¢ÓÒ"ÖwBGµ$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%ôÔ…ô%•DU7Ó²F†Vâ×bÖbÒÒ"G7FFW'%öÆör""G7FFW'%öÆörã#²f“²°¢‚‚W†V26‚Ö2rGµ$TÔõDUõ%TääU%õ$ô4U55õ5DDU%%õE$”Õõ45$•GÒrW&6Æ—×'VææW"×7FFW'"×G&–Ò"G–B""G7FFW'%öÆör"ÂöFWböçVÆÂâöFWböçVÆÂ#âc’b“²f“²°¢v–FVçF—G•÷F×Ò"G¶–FVçF—G•÷F‡ÒçF×âBB#²&–çFb"W5ÅÆâW5ÅÆâW5ÅÆâW5ÅÆâW5ÅÆâ""F–FVçF—G•öæöæ6R""BB""G7F'FVEöB""G'VææW%ö–ç7Fæ6Uö–B""G&ö6W75öf–ævW'&–çB"â"F–FVçF—G•÷F×#²6†ÖöBc"F–FVçF—G•÷F×#²×bÖbÒÒ"F–FVçF—G•÷F×""F–FVçF—G•÷F‚#²W†V2"D"#ãâ"G7FFW'%öÆör"s° ¦6öç7B$TÔõDUõ%TääU%ôd”ÄTEô”DTåD•E•ô4ÄTåUõ45$•BÐ¢w6WBÖWS²–FVçF—G•÷FƒÒC²W‡V7FVEöæöæ6SÒC#²W‡V7FVE÷'VææW%ö–CÒC3²Ö&¶W%÷v—CÓ²v†–ÆR²FW7BÖb"F–FVçF—G•÷F‚"ÇÂFW7BÔÂ"F–FVçF—G•÷F‚#²ÒbbFW7B"FÖ&¶W%÷v—B"ÖÇBS²FòÖ&¶W%÷v—CÒB‚†Ö&¶W%÷v—B²’“²6ÆVWã²FöæS²FW7BÖb"F–FVçF—G•÷F‚"bbFW7BÔÂ"F–FVçF—G•÷F‚"ÇÂW†—B3²²”e3Ò&VB×"æöæ6S²”e3Ò&VB×"–C²”e3Ò&VB×"7F'FVEöC²”e3Ò&VB×"'VææW%ö–C²ÒÂ"F–FVçF—G•÷F‚#²FW7B"Fæöæ6R"Ò"FW‡V7FVEöæöæ6R"bbFW7B"G'VææW%ö–B"Ò"FW‡V7FVE÷'VææW%ö–B"bbFW7BÖâ"G7F'FVEöB"ÇÂW†—BC²66R"G–B"–â"'Â¥²Ó•Ò¢’W†—BB³²W63²FW7B"G–B"ÖwBÇÂW†—BC²–b¶–ÆÂÓ"G–B"#âöFWböçVÆÃ²F†Vâ–bFW7B×""÷&ö2òG–Bö6ÖFÆ–æR#²F†Vâ6öÖÖæEöÆ–æSÒB‡G"%ÅÃ"%ÅÆâ"Â"÷&ö2òG–Bö6ÖFÆ–æR"“²&–çFb"W5ÅÆâ""F6öÖÖæEöÆ–æR"Âw&WÔg‚ÒÒ"Ò×'VææW"Ö–B"ÇÂW†—BC²&–çFb"W5ÅÆâ""F6öÖÖæEöÆ–æR"Âw&WÔg‚ÒÒ"FW‡V7FVE÷'VææW%ö–B"ÇÂW†—BC²f“²6–væÅ÷F&vWCÒG–C²–b6öÖÖæB×b2âöFWböçVÆÂ#âc²F†Vâ6W76–öåö–CÒB‡2Öò6–CÒ×"G–B"#âöFWböçVÆÂÂG"ÖB""’ÇÂG'VS²–bFW7B"G6W76–öåö–B"Ò"G–B#²F†Vâ6–væÅ÷F&vWCÒ"ÒG–B#²f“²f“²¶–ÆÂÕDU$ÒÒÒ"G6–væÅ÷F&vWB"#âöFWböçVÆÂÇÂ¶–ÆÂÕDU$Ò"G–B"#âöFWböçVÆÂÇÂG'VS²FW&Õ÷v—CÓ²v†–ÆR¶–ÆÂÓ"G–B"#âöFWböçVÆÂbbFW7B"GFW&Õ÷v—B"ÖÇBS²FòFW&Õ÷v—CÒB‚‡FW&Õ÷v—B²’“²6ÆVWã²FöæS²–b¶–ÆÂÓ"G–B"#âöFWböçVÆÃ²F†Vâ¶–ÆÂÔ´”ÄÂÒÒ"G6–væÅ÷F&vWB"#âöFWböçVÆÂÇÂ¶–ÆÂÔ´”ÄÂ"G–B"#âöFWböçVÆÂÇÂG'VS²¶–ÆÅ÷v—CÓ²v†–ÆR¶–ÆÂÓ"G–B"#âöFWböçVÆÂbbFW7B"F¶–ÆÅ÷v—B"ÖÇBS²Fò¶–ÆÅ÷v—CÒB‚†¶–ÆÅ÷v—B²’“²6ÆVWã²FöæS²f“²¶–ÆÂÓ"G–B"#âöFWböçVÆÂbbW†—BS²f“²FW7BÖb"F–FVçF—G•÷F‚"bbFW7BÔÂ"F–FVçF—G•÷F‚"ÇÂW†—BC²²”e3Ò&VB×"f–æÅöæöæ6S²”e3Ò&VB×"f–æÅ÷–C²”e3Ò&VB×"f–æÅ÷7F'FVEöC²”e3Ò&VB×"f–æÅ÷'VææW%ö–C²ÒÂ"F–FVçF—G•÷F‚#²FW7B"Ff–æÅöæöæ6R"Ò"Fæöæ6R"bbFW7B"Ff–æÅ÷–B"Ò"G–B"bbFW7B"Ff–æÅ÷7F'FVEöB"Ò"G7F'FVEöB"bbFW7B"Ff–æÅ÷'VææW%ö–B"Ò"G'VææW%ö–B"ÇÂW†—BC²&ÒÖbÒÒ"F–FVçF—G•÷F‚"s° ¦W‡÷'BgVæ7F–öâ'6U&VÖ÷FU'VææW%&ö6W74–FVçF—G’€¢fÇVS¢7G&–ærÀ¢W‡V7FVC¢²æöæ6S¢7G&–æs²'VææW$–ç7Fæ6T–C¢7G&–ærÒÀ¢“¢²–C¢çVÖ&W#²7F'FVDC¢7G&–æs²&ö6W757F'Df–ævW'&–çCó¢7G&–ærÒÂçVÆÂ°¢6öç7B¶æöæ6RÂ&u–BÂ7F'FVDBÂ'VææW$–ç7Fæ6T–BÂ&ö6W757F'Df–ævW'&–çBÂââç&VÖ–æFW%ÒÒfÇVP¢çG&–Ò‚¢ç7Æ—B‚%Æâ"“°¢6öç7B–BÒçVÖ&W"‡&u–B“°¢–b€¢&VÖ–æFW"æÆVæwF‚âÇÀ¢æöæ6RÓÒW‡V7FVBææöæ6RÇÀ¢'VææW$–ç7Fæ6T–BÓÒW‡V7FVBç'VææW$–ç7Fæ6T–BÇÀ¢çVÖ&W"æ—56fT–çFVvW"‡–B’ÇÀ¢–BÃÒÇÀ¢7F'FVDBÇÀ¢çVÖ&W"æ—4æâ†æWrFFR‡7F'FVDB’ævWEF–ÖR‚’’ÇÀ¢‡&ö6W757F'Df–ævW'&–çBÓÒVæFVf–æVBbbõâƒó¦Æ–çW‡ÆF'v–â“¥³Ó–ÖbÕÒ³¥³Ó•Ò²BòçFW7B‡&ö6W757F'Df–ævW'&–çB’¢’°¢&WGW&âçVÆÃ°¢Ð¢&WGW&â²–BÂ7F'FVDBÂâââ‡&ö6W757F'Df–ævW'&–çBò²&ö6W757F'Df–ævW'&–çBÒ¢·Ò’Ó°§Ð ¦6öç7B$TÔõDUõ%TääU%ô”DTåD•E•ôd”TÄE2Ò°¢''Vä–B"À¢&æ÷&ÖÆ—¦VE6W76–öä–B"À¢''VææW$–ç7Fæ6T–B"À¢&Vçf—&öæÖVçDÆV6T–B"À¢'GW&ä–B"À¢&—FVÔ–B"À¥Ò26öç7C° ¦gVæ7F–öâ&VÖ÷FU'VææW%7FFTF—&V7F÷'’‡&VÖ÷FT7vC¢7G&–ærÂæ÷&ÖÆ—¦VE6W76–öä–C¢7G&–ær’°¢&WGW&â÷6—‚æ¦ö–â‡&VÖ÷FT7vBÂ"çW&6Æ—×'VçF–ÖR"Â'W&6Æ—×'VææW""Â'6W76–öç2"À¢7&VFT†6‚‚'6†#Sb"’çWFFR†æ÷&ÖÆ—¦VE6W76–öä–B’æF–vW7B‚&†W‚"’Â''VææW""“°§Ð ¢ò¢¢fW&–g’&VÖ÷FR÷væW'6†—&Vf÷&RW‡÷6–ærF†RG&ç7÷'Bw2WF†VçF–6FVBF÷F–öâF‚â¢ð¦W‡÷'B7–æ2gVæ7F–öâfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçB†–çWC¢°¢6Æ–Ó¢–6³ÄW‡G&7CÀ¢æF—fU&W7F'E&V6÷fW'”6Æ–ÒÀ¢²¶–æC¢'&VGF6…÷&VÖ÷FU÷'VææW""Ð¢âÂ''Vä–B"Â'&VÖ÷FR#ã°¢F&vWC¢FFW$W†V7WF–öåF&vWBÂçVÆÂÂVæFVf–æVC°¢–FVçF—G“¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢'Vä–C¢7G&–æs°¢æ÷&ÖÆ—¦VE6W76–öä–C¢7G&–æs°¢&WV—&T–FÆSó¢&ööÆVã°¢&V6÷fW'”FVFÆ–æSó¢çVÖ&W#°¢7FÆÃó¢&VÖ÷FU'VææW%ÇVv–å7FÆÃ°§Ò’°¢6öç7B²6Æ–ÒÂF&vWBÂ–FVçF—G’ÒÒ–çWC°¢–b†6Æ–Òç&VÖ÷FRæ¶–æBÓÓÒ'ÇVv–å÷F6²"’F‡&÷r&VÖ÷FU&V6÷fW'”ÆV6TÖ—6ÖF6‚‚''VææW%÷fW&–f–6F–öâ"Â'ÇVv–å÷F6²"“°¢–b‡F&vWCòæ¶–æBÓÒ'&VÖ÷FR"ÇÂF&vWBçG&ç7÷'BÓÒ'6æF&÷‚"ÇÂF&vWBç'VææW"’°¢F‡&÷r&VÖ÷FU&V6÷fW'”ÆV6TÖ—6ÖF6‚‚''VææW%÷fW&–f–6F–öâ"Â'F&vWB"“°¢Ð¢6öç7BÖ—6ÖF6‚Ò6Æ–Òç'Vä–BÓÒ–çWBç'Vä–Bò''Våö–B"26öç7@¢¢–FVçF—G’ç'Vä–BÓÒ–çWBç'Vä–Bò&–FVçF—G•÷'Våö–B"26öç7@¢¢–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–BÓÒ–çWBææ÷&ÖÆ—¦VE6W76–öä–Bò&–FVçF—G•÷6W76–öåö–B"26öç7@¢¢6Æ–Òç&VÖ÷FRç&÷f–FW$ÆV6T–BÓÒF&vWBç6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–Bò'&÷f–FW%öÆV6Uö–B"26öç7@¢¢F&vWBç6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&WÆ6VÖVçB"ò'&WÆ6VÖVçE÷6æF&÷‚"26öç7@¢¢6Æ–Òç&VÖ÷FRç&VÖ÷FT7vBÓÒF&vWBç&VÖ÷FT7vBò'&VÖ÷FUö7vB"26öç7B¢çVÆÃ°¢–b†Ö—6ÖF6‚’F‡&÷r&VÖ÷FU&V6÷fW'”ÆV6TÖ—6ÖF6‚‚''VææW%÷fW&–f–6F–öâ"ÂÖ—6ÖF6‚“°¢6öç7B'VææW"ÒF&vWBç'VææW#°¢6öç7B&ö&TFVFÆ–æRÒÖF‚æÖ–â†–çWBç&V6÷fW'”FVFÆ–æRóòçVÖ&W"åõ4•D•dUô”äd”ä•E’À¢FFRææ÷r‚’²$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ2“°¢6öç7B7FÆÂÒ–çWBç7FÆÂóò&VÖ÷FU'VææW%ÇVv–å7FÆÂ†–çWBç&V6÷fW'”FVFÆ–æR“°¢6öç7B7FFTF—&V7F÷'’Ò&VÖ÷FU'VææW%7FFTF—&V7F÷'’‡F&vWBç&VÖ÷FT7vBÂ–çWBææ÷&ÖÆ—¦VE6W76–öä–B“°¢6öç7B'VææW%7FFRÒv—B&VE&VÖ÷FU'VææW%7FFR‡²'VææW"Â7FFTF—&V7F÷'’Â&V6÷fW'”FVFÆ–æS¢&ö&TFVFÆ–æRÂ7FÆÂÒ“°¢–b‚&VÖ÷FU'VææW%7FFTÖF6†W4–FVçF—G’‡'VææW%7FFRÂ–FVçF—G’’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&V6÷fW'•ö–FVçF—G•öÖ—6ÖF6‚"“°¢Ð¢6öç7B–FVçF—G•F‚Ò÷6—‚æ¦ö–â‡7FFTF—&V7F÷'’Â''VææW"×&ö6W72æ–FVçF—G’"“°¢6öç7BÖ&¶W"Òv—B&VE&VÖ÷FU'VææW%&V6÷fW'•&ö&R‡°¢'VææW"Â7FvS¢&–FVçF—G•öÖ&¶W""ÂFVFÆ–æS¢&ö&TFVFÆ–æRÂ&VDöæÇ“¢G'VRÂ7FÆÂÀ¢&WVW7C¢°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢$TÔõDUõ$T4õdU%•ôÔ$´U%õ$TEõ45$•BÀ¢'W&6Æ—×'VææW"×&V6÷fW'’Ö–FVçF—G’"À¢–FVçF—G•F‚À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢ÒÀ¢Ò“°¢6öç7Bæöæ6RÒÖ&¶W"ç7FF÷WBç7Æ—B‚%Æâ"•³Òóò"#°¢6öç7B'VææW$–ç7Fæ6T–BÒ–FVçF—G’ç'VææW$–ç7Fæ6T–B27G&–æs°¢6öç7B&ö6W74–FVçF—G’Ð¢Ö&¶W"æW†—D6öFRÓÓÒbbÖ&¶W"çF–ÖVD÷WBbbõå¶×¤Õ£Ó•òÕÒ²BòçFW7B†æöæ6R¢ò'6U&VÖ÷FU'VææW%&ö6W74–FVçF—G’†Ö&¶W"ç7FF÷WBÂ°¢æöæ6RÀ¢'VææW$–ç7Fæ6T–BÀ¢Ò¢¢çVÆÃ°¢–b†Ö&¶W"æW†—D6öFRÓÒÇÂÖ&¶W"çF–ÖVD÷WB’°¢F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡²7FvS¢&–FVçF—G•öÖ&¶W""À¢&V6öã¢&VÖ÷FU&V6÷fW'•&ö&U&V6öâ‚&–FVçF—G•öÖ&¶W""ÂÖ&¶W"æW†—D6öFRÂÖ&¶W"çF–ÖVD÷WB’Ò“°¢Ð¢–b‚&ö6W74–FVçF—G’’F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡²7FvS¢&–FVçF—G•öÖ&¶W""Â&V6öã¢&Ö&¶W%ö–çfÆ–B"Ò“°¢–b‚&ö6W74–FVçF—G’ç&ö6W757F'Df–ævW'&–çB’F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡²7FvS¢&–FVçF—G•öÖ&¶W""Â&V6öã¢&f–ævW'&–çEöÖ—76–ær"Ò“°¢6öç7BW‡V7FVE7F'Df–ævW'&–çBÒ&ö6W74–FVçF—G’ç&ö6W757F'Df–ævW'&–çC°¢6öç7B6†V6²Ò7–æ2‡6–væÃó¢æöFT¥2å6–væÇ2ÂFVFÆ–æRÒFFRææ÷r‚’²$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ2À¢fW&–f–6F–öå7FÆÃó¢&VÖ÷FU'VææW%ÇVv–å7FÆÂ’Óâ°¢6öç7B&W7VÇBÒv—B&VE&VÖ÷FU'VææW%&V6÷fW'•&ö&R‡°¢'VææW"Â7FvS¢'&ö6W75÷fW&–f–6F–öâ"ÂFVFÆ–æRÂ&VDöæÇ“¢6–væÂÂ7FÆÃ¢fW&–f–6F–öå7FÆÂÀ¢&WVW7C¢°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢$TÔõDUõ$T4õdU%•õ$ô4U55ô4„T4µõ45$•B°¢‡6–væÂòs²¶–ÆÂÒ"Cb""G–B"r¢""’À¢'W&6Æ—×'VææW"×&V6÷fW'’Ö6†V6²"À¢–FVçF—G•F‚À¢æöæ6RÀ¢'VææW$–ç7Fæ6T–BÀ¢7G&–ær‡&ö6W74–FVçF—G’ç–B’À¢W‡V7FVE7F'Df–ævW'&–çBÀ¢âââ‡6–væÂò·6–væÂç6Æ–6Rƒ2•Ò¢µÒ’À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢ÒÀ¢Ò“°¢6öç7BÆ—fRÒ&W7VÇBæW†—D6öFRÓÓÒbb&W7VÇBçF–ÖVD÷WC°¢6öç7B&V6öâÒ&VÖ÷FU&V6÷fW'•&ö&U&V6öâ‚'&ö6W75÷fW&–f–6F–öâ"Â&W7VÇBæW†—D6öFRÂ&W7VÇBçF–ÖVD÷WB“°¢–b‚Æ—fRbb&V6öâÓÒ'&ö6W75öæ÷E÷'Vææ–ær"’°¢F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡²7FvS¢'&ö6W75÷fW&–f–6F–öâ"Â&V6öâÒ“°¢Ð¢&WGW&â²Æ—fRÂ&V6öâÓ°¢Ó°¢6öç7BfW&–f–VBÒv—B6†V6²‡VæFVf–æVBÂ&ö&TFVFÆ–æRÂ7FÆÂ“°¢–b‚fW&–f–VBæÆ—fR’°¢F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡²7FvS¢'&ö6W75÷fW&–f–6F–öâ"Â&V6öã¢fW&–f–VBç&V6öâÀ¢âââ‡fW&–f–VBç&V6öâÓÓÒ'&ö6W75öæ÷E÷'Vææ–ær"ò°¢ââæFW67&–&TW†—FVE&VÖ÷FU'VææW"‡'VææW%7FFR’À¢òòv‡’F†R'VææW"W†—FVBÂg&öÒ—G2÷vâGW&&ÆR7FFRæB6æF&÷‚ÖÆö6Âf–ÆW2Â6òF†R'VâÆöræÖW2—Bà¢ââæFW67&–&TW†—FVE&VÖ÷FU'VææW%&V6öâ‡'VææW%7FFRÂ&VF7E6Vç6—F—fUFW‡B’À¢òò6W76–öâ'VææW"Æöw2&W6–FR—G27FFS²W‡FW&æÂ„F÷BÂ×W6RÂw&öµö&÷B’'VææW'2Æör–âF†R6†&VB'VçF–ÖR&ö÷Bà¢ââæv—B&VE&VÖ÷FU'VææW$W†—DWf–FVæ6R‡'VææW"Â·÷6—‚æ¦ö–â‡÷6—‚æF—&æÖR‡7FFTF—&V7F÷'’’Â&F–væ÷7F–72"’À¢÷6—‚æ¦ö–â‡F&vWBç&VÖ÷FT7vBÂ"çW&6Æ—×'VçF–ÖR"Â'W&6Æ—×'VææW""Â&F–væ÷7F–72"•ÒÀ¢ÖF‚æÖ–â†–çWBç&V6÷fW'”FVFÆ–æRóòçVÖ&W"åõ4•D•dUô”äd”ä•E’ÂFFRææ÷r‚’²ó’’À¢Ò¢·Ò’Ò“°¢Ð¢–b€¢–çWBç&WV—&T–FÆRb`¢‡'VææW%7FFRæÆ–fV7–6ÆRÓÒ'&VG’"ÇÀ¢'&’æ—4'&’‡'VææW%7FFRæ÷WF&÷‚’ÇÀ¢'VææW%7FFRæ÷WF&÷‚æÆVæwF‚ÓÒÇÀ¢'VææW%7FFRçVæF–æuFW&Ö–æÄFVÆ—fW'’ÓÒçVÆÂÇÀ¢'VææW%7FFRçVæF–æu&÷f–FW$6ÆVçWÒçVÆÂÇÀ¢'VææW%7FFRçv&ÕG&ç6—F–öâÒçVÆÂ¢’°¢F‡&÷ræWrW'&÷"‚''VææW%÷7FFUö–FVçF—G•öÖ—6ÖF6ƒ¢&VÖ÷FU÷v&Õ÷6W76–öåöæ÷Eö–FÆR"“°¢Ð¢òòF†W6R6†V6·2WF†÷&—¦RâGFV×BFò&V6öææV7BÂæ÷BF†RF6²—G6VÆbâF†P¢òòG&ç7÷'B7F–ÆÂ&WV—&W2WF†VçF–6F–öâv–ç7BF†RW†7BGW&&ÆR%¶W’à¢&WGW&â°¢ââç&ö6W74–FVçF—G’À¢&ö6W74w&÷W–C¢çVÆÂÀ¢—4Æ—fS¢7–æ2‚’Óâ†v—B6†V6²‚’’æÆ—fRÀ¢6–væÃ¢7–æ2‡6–væÃ¢æöFT¥2å6–væÇ2’Óâ†v—B6†V6²‡6–væÂ’’æÆ—fRÀ¢Ó°§Ð ¢ò¢¢&W7BVff÷'C¢Ö—76–ærÂ6Æ÷r÷"Vç&VF&ÆRf–ÆRÆVfW2F†R&V6÷fW'’÷WF6öÖRVæ6†ævVBâ¢ð¦7–æ2gVæ7F–öâ&VE&VÖ÷FU'VææW$W†—DWf–FVæ6R‡'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW"ÂF–væ÷7F–74F—&V7F÷&–W3¢7G&–æuµÒÂFVFÆ–æS¢çVÖ&W"“ ¢&öÖ—6SÇ²'VææW$W†—DWf–FVæ6Só¢7G&–ærÓâ°¢G'’°¢6öç7B&W7VÇBÒv—B&VE&VÖ÷FU'VææW%&V6÷fW'•&ö&R‡°¢'VææW"Â7FvS¢'&ö6W75÷fW&–f–6F–öâ"ÂFVFÆ–æRÂ&VDöæÇ“¢G'VRÀ¢&WVW7C¢²6öÖÖæC¢'6‚"Â&w3¢²"Ö2"Â$TÔõDUõ%TääU%ôU„•EôUd”DTä4Uõ45$•BÂ'W&6Æ—×'VææW"ÖW†—BÖWf–FVæ6R"ÂââæF–væ÷7F–74F—&V7F÷&–W5ÒÀ¢'—756W76–öã¢G'VRÒÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’&WGW&â·Ó°¢6öç7BWf–FVæ6RÒ&÷VæE&VÖ÷FU'VææW$W†—DWf–FVæ6R‡&W7VÇBç7FF÷WBÂ&VF7E6Vç6—F—fUFW‡B“°¢&WGW&âWf–FVæ6Rò²'VææW$W†—DWf–FVæ6S¢Wf–FVæ6RÒ¢·Ó°¢Ò6F6‚°¢&WGW&â·Ó°¢Ð§Ð ¦W‡÷'B–çFW&f6RVæç7vW&VE'VææW%&öw&W75&ö&R°¢6öçG&öÆÆW$6¶VE6÷W&6U6W¢çVÖ&W"ÂçVÆÃ°¢öå&WÆ6S¢‚’Óâfö–C°¢v–æF÷t×3ó¢çVÖ&W#°¢öÆÄ×3ó¢çVÖ&W#°§Ð ¦6öç7BTäå5tU$TEõ%TääU%õ$ôu$U55õt”äDõuôÕ2Òó°¦6öç7BTäå5tU$TEõ%TääU%õ$ôu$U55õôÄÅôÕ2Ò%ó° ¦7–æ2gVæ7F–öâö'6W'fUVæç7vW&VE'VææW%&öw&W72†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢7FFTF—&V7F÷'“¢7G&–æs°¢–FVçF—G“¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢&ö&S¢Væç7vW&VE'VææW%&öw&W75&ö&S°¢—4Æ—fS¢‚’Óâ&öÖ—6SÆ&ööÆVãã°¢&V6÷fW'”FVFÆ–æS¢çVÖ&W#°¢7FÆÃ¢&VÖ÷FU'VææW%ÇVv–å7FÆÃ°§Ò“¢&öÖ—6SÂ'&öw&W76–ær"Â'vVFvVB"Â&W†—FVB#â°¢6öç7B&VBÒ7–æ2‚’Óâ°¢6öç7B7FFRÒv—B&VE&VÖ÷FU'VææW%7FFR‡²'VææW#¢–çWBç'VææW"Â7FFTF—&V7F÷'“¢–çWBç7FFTF—&V7F÷'’À¢&V6÷fW'”FVFÆ–æS¢–çWBç&V6÷fW'”FVFÆ–æRÂ7FÆÃ¢–çWBç7FÆÂÒ’æ6F6‚‚‚’ÓâçVÆÂ“°¢–b‡7FFRbb$TÔõDUõ%TääU%ô”DTåD•E•ôd”TÄE2ç6öÖR†f–VÆBÓâ7FFU¶f–VÆEÒÓÒ–çWBæ–FVçF—G•¶f–VÆEÒ’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&V6÷fW'•ö–FVçF—G•öÖ—6ÖF6‚"“°¢Ð¢&WGW&â7FFS°¢Ó°¢6öç7B&öw&W74Ö&¶W"Ò‡7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÂçVÆÂ’Óâ7FFRò¥4ôâç7G&–æv–g’…·7FFRævVæW&F–öâóòçVÆÂÀ¢7FFRç&V6öææV7D6÷VçBóòçVÆÂÂ7FFRææW‡E6÷W&6U6WóòçVÆÂÂ7FFRæ6¶VE6÷W&6U6WóòçVÆÂÀ¢7FFRæÆ7D6öçG&öÆÆW$6öÖÖæE6WóòçVÆÂÂ7FFRæÆ–fV7–6ÆRóòçVÆÅÒ’¢çVÆÃ°¢6öç7B6WGFÆRÒ7–æ2‚’Óâv—B–çWBæ—4Æ—fR‚’ò'&öw&W76–ær"26öç7B¢&W†—FVB"26öç7C°¢6öç7BVÖ—GFVE7D6²Ò‡7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâ’Óâ°¢6öç7BVÖ—GFVE6÷W&6U6WÒçVÖ&W"‡7FFRææW‡E6÷W&6U6W’Ò°¢&WGW&â–çWBç&ö&Ræ6öçG&öÆÆW$6¶VE6÷W&6U6WÓÒçVÆÂbbçVÖ&W"æ—56fT–çFVvW"†VÖ—GFVE6÷W&6U6W¢bbVÖ—GFVE6÷W&6U6Wâ–çWBç&ö&Ræ6öçG&öÆÆW$6¶VE6÷W&6U6W°¢Ó°¢ÆWB&6VÆ–æS¢7G&–ærÂçVÆÂÒçVÆÃ°¢6öç7B&öw&W76VBÒ‡7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÂçVÆÂ’Óâ°¢–b‚7FFR’&WGW&âfÇ6S°¢–b†VÖ—GFVE7D6²‡7FFR’’&WGW&âG'VS°¢6öç7BÖ&¶W"Ò&öw&W74Ö&¶W"‡7FFR“°¢–b†&6VÆ–æRÓÓÒçVÆÂ’°¢&6VÆ–æRÒÖ&¶W#°¢&WGW&âfÇ6S°¢Ð¢&WGW&âÖ&¶W"ÓÒ&6VÆ–æS°¢Ó°¢–b‡&öw&W76VB†v—B&VB‚’’’&WGW&â6WGFÆR‚“°¢6öç7BVæBÒÖF‚æÖ–â„FFRææ÷r‚’²†–çWBç&ö&Rçv–æF÷t×2óòTäå5tU$TEõ%TääU%õ$ôu$U55õt”äDõuôÕ2’Â–çWBç&V6÷fW'”FVFÆ–æR“°¢v†–ÆR„FFRææ÷r‚’ÂVæB’°¢v—BæWr&öÖ—6R†FöæRÓâ6WEF–ÖV÷WB†FöæRÂÖF‚æÖ–â†–çWBç&ö&RçöÆÄ×2óòTäå5tU$TEõ%TääU%õ$ôu$U55õôÄÅôÕ2ÂVæBÒFFRææ÷r‚’’’“°¢–b‡&öw&W76VB†v—B&VB‚’’’&WGW&â6WGFÆR‚“°¢Ð¢–b†&6VÆ–æRÓÓÒçVÆÂ’&WGW&â6WGFÆR‚“°¢&WGW&âv—B–çWBæ—4Æ—fR‚’ò'vVFvVB"¢&W†—FVB#°§Ð ¦W‡÷'B7–æ2gVæ7F–öâfW&–g•&VÖ÷FU'VææW$÷%6WGFÆVDW†—B€¢–çWC¢&ÖWFW'3ÇG—VöbfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçCå³Òb²&÷f–FW$GFV×C¢çVÖ&W#°¢6Æ–Ó¢²W†—FVD&Vf÷&U6W76–öä÷Vãó¢G'VS²&WÆ6UVæç7vW&VE'VææW#ó¢G'VRÓ°¢Væç7vW&VE'VææW%&öw&W73ó¢Væç7vW&VE'VææW%&öw&W75&ö&S²FÖ—GFVDGFV×DÆ–Ö—Có¢çVÖ&W#°¢6öçG&öÅÆæU&ö÷Có¢7G&–ærÒÀ¢“¢&öÖ—6SÄv—FVCÅ&WGW&åG—SÇG—VöbfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçCãâÂVæFVf–æVCâ°¢6öç7B&V6÷fW'”FVFÆ–æRÒÖF‚æÖ–â†–çWBç&V6÷fW'”FVFÆ–æRóòçVÖ&W"åõ4•D•dUô”äd”ä•E’À¢FFRææ÷r‚’²$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ2“°¢6öç7B7FÆÂÒ–çWBç7FÆÂóò&VÖ÷FU'VææW%ÇVv–å7FÆÂ†–çWBç&V6÷fW'”FVFÆ–æR“°¢6öç7BF&vWBÒ–çWBçF&vWC°¢6öç7B&WÆ6UVæç7vW&VBÒ–çWBæ6Æ–Òç&WÆ6UVæç7vW&VE'VææW"ÓÓÒG'VP¢bb–çWBç&÷f–FW$GFV×BÃÒäD•dUõ$õd”DU%õ$T4õdU%•ôEDTÕEôÄ”Ô•B²¢bbF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"bbF&vWBçG&ç7÷'BÓÓÒ'6æF&÷‚"bb&ööÆVâ‡F&vWBç'VææW"“°¢ÆWBfW&–f–VC¢v—FVCÅ&WGW&åG—SÇG—VöbfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçCãã°¢G'’°¢fW&–f–VBÒv—BfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçB‡²ââæ–çWBÂ&V6÷fW'”FVFÆ–æRÂ7FÆÂÒ“°¢Ò6F6‚†W'&÷"’°¢6öç7BF–væ÷7F–2Ò&VE&VÖ÷FU'VææW%&V6÷fW'”W'&÷"†W'&÷"“°¢6öç7Bg&W6„&ö÷G7G&ÒF–væ÷7F–2ÓÒçVÆÂbbW†—FVE'VææW%&WVW7FVDg&W6„&ö÷G7G&†F–væ÷7F–2“°¢6öç7BW†—FVD&Vf÷&U6W76–öä÷VâÒ–çWBæ6Æ–ÒæW†—FVD&Vf÷&U6W76–öä÷VâÓÓÒG'VS°¢6öç7BGFV×DÆ–Ö—BÒÖF‚æÖ‚†–çWBæFÖ—GFVDGFV×DÆ–Ö—BóòÂg&W6„&ö÷G7G&bb–çWBæ6Æ–Òç&WÆ6UVæç7vW&VE'VææW"ÓÓÒG'VP¢òäD•dUõ$õd”DU%õ$T4õdU%•ôEDTÕEôÄ”Ô•B²¢äD•dUõ$õd”DU%õ$T4õdU%•ôEDTÕEôÄ”Ô•B“°¢–b†–çWBç&÷f–FW$GFV×BâGFV×DÆ–Ö—B’F‡&÷rW'&÷#°¢–b†F–væ÷7F–2ÓÒçVÆÀ¢bb‚†F–væ÷7F–2ç7FvRÓÓÒ''VææW%÷7FFR"bbF–væ÷7F–2ç&V6öâÓÓÒ'7FFU÷&VEöf–ÆVB"¢ÇÂ†F–væ÷7F–2ç7FvRÓÓÒ&–FVçF—G•öÖ&¶W""bbF–væ÷7F–2ç&V6öâÓÓÒ&Ö&¶W%öÖ—76–ær"’’’°¢6öç7B&VgW6Ç2ÒVæ6öææV7FVDWF†÷&—G•&VÆVæ6…&VgW6Ç2‡°¢F&vWBÂ6Æ–Ó¢–çWBæ6Æ–ÒÂ6öçG&öÅÆæU&ö÷C¢–çWBæ6öçG&öÅÆæU&ö÷BÀ¢W‡V7FVC¢Væ6öææV7FVDWF†÷&—G”–FVçF—G’†–çWBæ–FVçF—G’Â–çWBç'Vä–BÂ–çWBææ÷&ÖÆ—¦VE6W76–öä–B’À¢Ò“°¢–b‡&VgW6Ç2æÆVæwF‚ÓÓÒ’&WGW&âVæFVf–æVC°¢GF6…&VÖ÷FU'VææW%&V6÷fW'”F–væ÷7F–2†W'&÷"Â²ââæF–væ÷7F–2Âg&W6…&VÆVæ6…&VgW6VD'“¢&VgW6Ç2Ò“°¢Ð¢6öç7BæõGW&ä6öÖÖæBÒ–çWBæ6öçG&öÅÆæU&ö÷BÓÒVæFVf–æV@¢bb'VææW&E7FFU&÷fW4æõ&VÖ÷FUGW&ä6öÖÖæB†–çWBæ6öçG&öÅÆæU&ö÷B“°¢6öç7BöÆ–7“¢6WGFÆVE&VÖ÷FU'VææW$W†—EöÆ–7’Òg&W6„&ö÷G7G& ¢ò&g&W6…ö&ö÷G7G& ¢¢W†—FVD&Vf÷&U6W76–öä÷Và¢ò&g&W6…÷7F'B ¢¢æõGW&ä6öÖÖæ@¢ò'6WGFÆVE÷&U÷GW&â ¢¢'7W7VæFVB#°¢v—BWF†÷&—¦U6WGFÆVE&VÖ÷FU'VææW$W†—B‡°¢W'&÷"À¢F&vWBÀ¢–FVçF—G“¢–çWBæ–FVçF—G’À¢æ÷&ÖÆ—¦VE6W76–öä–C¢–çWBææ÷&ÖÆ—¦VE6W76–öä–BÀ¢öÆ–7’À¢&V6÷fW'”FVFÆ–æRÀ¢7FÆÂÀ¢Ò“°¢&WGW&âVæFVf–æVC°¢Ð¢–b‚&WÆ6UVæç7vW&VB’&WGW&âfW&–f–VC°¢–b‚–çWBçVæç7vW&VE'VææW%&öw&W72’&WGW&âVæFVf–æVC°¢6öç7B&öw&W72Òv—Bö'6W'fUVæç7vW&VE'VææW%&öw&W72‡²'VææW#¢F&vWBç'VææW"À¢7FFTF—&V7F÷'“¢&VÖ÷FU'VææW%7FFTF—&V7F÷'’‡F&vWBç&VÖ÷FT7vBÂ–çWBææ÷&ÖÆ—¦VE6W76–öä–B’Â–FVçF—G“¢–çWBæ–FVçF—G’À¢&ö&S¢–çWBçVæç7vW&VE'VææW%&öw&W72Â—4Æ—fS¢‚’ÓâfW&–f–VBæ—4Æ—fR‚’Â7FÆÂÀ¢&V6÷fW'”FVFÆ–æS¢ÖF‚æÖ–â†–çWBç&V6÷fW'”FVFÆ–æRóòçVÖ&W"åõ4•D•dUô”äd”ä•E’ÂFFRææ÷r‚’²$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ2’Ò“°¢–b‡&öw&W72ÓÓÒ'&öw&W76–ær"’&WGW&âfW&–f–VC°¢–b‡&öw&W72ÓÓÒ&W†—FVB"’°¢6öç7B²&WÆ6UVæç7vW&VE'VææW#¢÷&WÆ6RÂââæ6Æ–ÒÒÒ–çWBæ6Æ–Ó°¢&WGW&âfW&–g•&VÖ÷FU'VææW$÷%6WGFÆVDW†—B‡²ââæ–çWBÂ6Æ–ÒÂVæç7vW&VE'VææW%&öw&W73¢VæFVf–æVBÀ¢FÖ—GFVDGFV×DÆ–Ö—C¢äD•dUõ$õd”DU%õ$T4õdU%•ôEDTÕEôÄ”Ô•B²Ò“°¢Ð¢–çWBçVæç7vW&VE'VææW%&öw&W72æöå&WÆ6R‚“°¢&WGW&âVæFVf–æVC°§Ð ¦W‡÷'BgVæ7F–öâVæ6öææV7FVDWF†÷&—G•&VÆVæ6…&VgW6Ç2†–çWC¢°¢F&vWC¢FFW$W†V7WF–öåF&vWBÂçVÆÂÂVæFVf–æVC°¢6Æ–Ó¢&ÖWFW'3ÇG—VöbfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçCå³Õ²&6Æ–Ò%Ó°¢6öçG&öÅÆæU&ö÷C¢7G&–ærÂVæFVf–æVC°¢W‡V7FVC¢Væ6öææV7FVDWF†÷&—G”–FVçF—G“°§Ò“¢Væ6öææV7FVDWF†÷&—G•&VÆVæ6…&VgW6ÅµÒ°¢6öç7B²F&vWBÒÒ–çWC°¢6öç7B&VÖ÷FRÒ–çWBæ6Æ–Òç&VÖ÷FS°¢6öç7B&VgW6Ç3¢Væ6öææV7FVDWF†÷&—G•&VÆVæ6…&VgW6ÅµÒÒµÓ°¢–b‡&VÖ÷FRæ¶–æBÓÓÒ'ÇVv–å÷F6²"’&VgW6Ç2çW6‚‚'ÇVv–å÷F6²"“°¢–b‡F&vWCòæ¶–æBÓÒ'&VÖ÷FR"ÇÂF&vWBçG&ç7÷'BÓÒ'6æF&÷‚"ÇÂF&vWBç'VææW"’°¢&VgW6Ç2çW6‚‚'F&vWEöæ÷E÷&VÖ÷FU÷6æF&÷‚"“°¢ÒVÇ6R°¢–b‡F&vWBç6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&WÆ6VÖVçB"’&VgW6Ç2çW6‚‚'&WÆ6VÖVçEöÆV6R"“°¢–b‡&VÖ÷FRæ¶–æBÓÒ'ÇVv–å÷F6²"’°¢–b‡&VÖ÷FRç&÷f–FW$ÆV6T–BÓÒF&vWBç6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–B’&VgW6Ç2çW6‚‚'&÷f–FW%öÆV6UöÖ—6ÖF6‚"“°¢–b‡&VÖ÷FRç&VÖ÷FT7vBÓÒF&vWBç&VÖ÷FT7vB’&VgW6Ç2çW6‚‚'&VÖ÷FUö7vEöÖ—6ÖF6‚"“°¢Ð¢Ð¢–b†–çWBæ6öçG&öÅÆæU&ö÷BÓÓÒVæFVf–æVB’&WGW&â²ââç&VgW6Ç2Â&6öçG&öÅ÷ÆæU÷&ö÷EöÖ—76–ær%Ó°¢ÆWB7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢G'’°¢7FFRÒ&VE'VææW&D6öçG&öÅÆæU7FFR†–çWBæ6öçG&öÅÆæU&ö÷B“°¢Ò6F6‚°¢&WGW&â²ââç&VgW6Ç2Â&6öçG&öÅ÷ÆæU÷Vç&VF&ÆR%Ó°¢Ð¢&WGW&â²ââç&VgW6Ç2ÂââçVæ6öææV7FVDWF†÷&—G•&VgW6Ç2‡7FFRÂ–çWBæW‡V7FVB•Ó°§Ð ¦gVæ7F–öâ&VÖ÷FU'VææW%7FFTÖF6†W4–FVçF—G’€¢7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢–FVçF—G“¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢“¢&ööÆVâ°¢&WGW&â$TÔõDUõ%TääU%ô”DTåD•E•ôd”TÄE2ç6öÖR€¢f–VÆBÓâG—Vöb–FVçF—G•¶f–VÆEÒÓÒ'7G&–ær"ÇÂ–FVçF—G•¶f–VÆEÒÇÂ7FFU¶f–VÆEÒÓÒ–FVçF—G•¶f–VÆEÒÀ¢“°§Ð ¦7–æ2gVæ7F–öâWF†÷&—¦U6WGFÆVE&VÖ÷FU'VææW$W†—B†–çWC¢°¢W'&÷#¢Væ¶æ÷vã°¢F&vWC¢FFW$W†V7WF–öåF&vWBÂçVÆÂÂVæFVf–æVC°¢–FVçF—G“¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢æ÷&ÖÆ—¦VE6W76–öä–C¢7G&–æs°¢öÆ–7“¢6WGFÆVE&VÖ÷FU'VææW$W†—EöÆ–7“°¢&V6÷fW'”FVFÆ–æS¢çVÖ&W#°¢7FÆÃ¢&VÖ÷FU'VææW%ÇVv–å7FÆÃ°§Ò“¢&öÖ—6SÇfö–Câ°¢6öç7BF–væ÷7F–2Ò&VE&VÖ÷FU'VææW%&V6÷fW'”W'&÷"†–çWBæW'&÷"“°¢–b€¢F–væ÷7F–0¢ÇÂF–væ÷7F–4ÖF6†W56WGFÆVE'VææW$W†—B†F–væ÷7F–2Â–çWBçöÆ–7’¢ÇÂ–çWBçF&vWCòæ¶–æBÓÒ'&VÖ÷FR ¢ÇÂ–çWBçF&vWBçG&ç7÷'BÓÒ'6æF&÷‚ ¢ÇÂ–çWBçF&vWBç'VææW ¢’°¢F‡&÷r–çWBæW'&÷#°¢Ð¢6öç7B7FFRÒv—B&VE&VÖ÷FU'VææW%7FFR‡°¢'VææW#¢–çWBçF&vWBç'VææW"À¢7FFTF—&V7F÷'“¢&VÖ÷FU'VææW%7FFTF—&V7F÷'’†–çWBçF&vWBç&VÖ÷FT7vBÂ–çWBææ÷&ÖÆ—¦VE6W76–öä–B’À¢&V6÷fW'”FVFÆ–æS¢–çWBç&V6÷fW'”FVFÆ–æRÀ¢7FÆÃ¢–çWBç7FÆÂÀ¢Ò“°¢–b€¢&VÖ÷FU'VææW%7FFTÖF6†W4–FVçF—G’‡7FFRÂ–çWBæ–FVçF—G’¢ÇÂ'VææW%7FFTÖF6†W56WGFÆVDW†—EöÆ–7’‡7FFRÂ–çWBçöÆ–7’¢’°¢F‡&÷r–çWBæW'&÷#°¢Ð§Ð ¢ò¢ ¢¢F÷G2fW&–f–VB–FÆRv&Ò'VææW"v†VâÆ—fRÂ÷"WF†÷&—¦W2g&W6€¢¢&VÆVæ6‚v†VâF†Rv&Ò'VææW"W†—FVB6ÆVæÇ’v—F‚6WGFÆVB7FFRgFW ¢¢&VÖ÷FUv&Õ&V6÷fW'–Ç&VG’&÷fVBF†R&–÷"'Vâ6öÖÖ—GFVBæB—G0¢¢6öçG&öÂ×ÆæR¦÷W&æÂ6WGFÆVBà¢¢ð¦7–æ2gVæ7F–öâfW&–g•&VÖ÷FUv&Õ'VææW$÷%6WGFÆVDW†—B†–çWC¢°¢&VÖ÷FUv&Õ&V6÷fW'“¢æöäçVÆÆ&ÆSÅ&ÖWFW'3ÇG—Vöb7&VFU'VææW&D&6¶VæCå³Õ²'&VÖ÷FUv&Õ&V6÷fW'’%Óã°¢F&vWC¢FFW$W†V7WF–öåF&vWBÂçVÆÂÂVæFVf–æVC°¢æ÷&ÖÆ—¦VE6W76–öä–C¢7G&–æs°¢&V6÷fW'”FVFÆ–æSó¢çVÖ&W#°¢7FÆÃó¢&VÖ÷FU'VææW%ÇVv–å7FÆÃ°§Ò“¢&öÖ—6SÇ°¢F÷FVE&ö6W73¢v—FVCÅ&WGW&åG—SÇG—VöbfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçCãâÂVæFVf–æVC°¢6WGFÆVEv&Õ&VÆVæ6ƒ¢&ööÆVã°§Óâ°¢6öç7B&V6÷fW'”FVFÆ–æRÒÖF‚æÖ–â€¢–çWBç&V6÷fW'”FVFÆ–æRóòçVÖ&W"åõ4•D•dUô”äd”ä•E’À¢FFRææ÷r‚’²$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ2À¢“°¢6öç7B7FÆÂÒ–çWBç7FÆÂóò&VÖ÷FU'VææW%ÇVv–å7FÆÂ†–çWBç&V6÷fW'”FVFÆ–æR“°¢v—B–çWBç&VÖ÷FUv&Õ&V6÷fW'’ç&WfÆ–FFR‚“°¢G'’°¢6öç7BF÷FVE&ö6W72Òv—BfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçB‡°¢6Æ–Ó¢°¢'Vä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–BÀ¢&VÖ÷FS¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’ç&VÖ÷FRÀ¢ÒÀ¢F&vWC¢–çWBçF&vWBÀ¢–FVçF—G“¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’À¢'Vä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢–çWBææ÷&ÖÆ—¦VE6W76–öä–BÀ¢&WV—&T–FÆS¢G'VRÀ¢&V6÷fW'”FVFÆ–æRÀ¢7FÆÂÀ¢Ò“°¢&WGW&â²F÷FVE&ö6W72Â6WGFÆVEv&Õ&VÆVæ6ƒ¢fÇ6RÓ°¢Ò6F6‚†W'&÷"’°¢v—BWF†÷&—¦U6WGFÆVE&VÖ÷FU'VææW$W†—B‡°¢W'&÷"À¢F&vWC¢–çWBçF&vWBÀ¢–FVçF—G“¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’À¢æ÷&ÖÆ—¦VE6W76–öä–C¢–çWBææ÷&ÖÆ—¦VE6W76–öä–BÀ¢öÆ–7“¢'v&Õ÷6WGFÆVB"À¢&V6÷fW'”FVFÆ–æRÀ¢7FÆÂÀ¢Ò“°¢&WGW&â²F÷FVE&ö6W73¢VæFVf–æVBÂ6WGFÆVEv&Õ&VÆVæ6ƒ¢G'VRÓ°¢Ð§Ð ¢ò¢¢7&6‚&Vf÷&R6÷W&6R&ö÷G7G&ÆVfW27W7VæFVB'VææW#²7&6‚GW&–æp¢¢—G2G&–âÆVfW2F†R6ÖRÆ—fR6÷W&6RâæV—F†W"W&Ö—G2&WÆ6VÖVçBVçF–À¢¢F†R‡—6–6Â&ö6W72æBÆÂ6—‚W'6—7FVB–FVçF—G’f–VÆG2&R&÷fVââ¢ð¦7–æ2gVæ7F–öâfW&–g•7FvVE&VÖ÷FU'VææW"†–çWC¢°¢&V6÷fW'“¢æF—fU7FvVDGF6†ÖVçE&V6÷fW'“°¢W†V7WF–öã¢æF—fTW†V7WF–öä–çWC°¢F&vWC¢FFW$W†V7WF–öåF&vWBÂçVÆÂÂVæFVf–æVC°¢6Æ–Ó¢W‡G&7CÄæF—fU&W7F'E&V6÷fW'”6Æ–ÒÂ²¶–æC¢'&VGF6…÷&VÖ÷FU÷'VææW""Óã°§Ò’°¢6öç7B²F&vWBÒÒ–çWC°¢–b‡F&vWCòæ¶–æBÓÒ'&VÖ÷FR"ÇÂF&vWBçG&ç7÷'BÓÒ'6æF&÷‚"ÇÂF&vWBç'VææW"ÇÂF&vWBç'VææW%F6²’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷7FvVEöGF6†ÖVçE÷&öf–ÆU÷Vç7W÷'FVB"“°¢Ð¢6öç7B6÷W&6T–FVçF—G’Ò–çWBç&V6÷fW'’ç6÷W&6T–FVçF—G“°¢6öç7B7FFTF—&V7F÷'’Ò&VÖ÷FU'VææW%7FFTF—&V7F÷'’‡F&vWBç&VÖ÷FT7vBÂ6÷W&6T–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–B“°¢6öç7B&VBÒ‚’Óâ&VE&VÖ÷FU'VææW%7FFR‡²'VææW#¢F&vWBç'VææW"Â7FFTF—&V7F÷'’Ò“°¢6öç7B7FFRÒv—B&VB‚“°¢6öç7B6öçG&öÂÒ&V6÷&B„¥4ôâç'6R‡&VD&÷VæFVDæF—fTf–ÆR‡&W6öÇfR‡66÷VE'VææW&E7FFU&ö÷B†–çWBæW†V7WF–öâ’À¢&6öçG&öÂ×ÆæR"Â&6öçG&öÂ×ÆæR×7FFRæ§6öâ"’ÂäD•dUô4ôåE$ôÅõÄäUõ5DDUôÔ…ô%•DU2À¢''VææW%öGW&&ÆUö–FVçF—G•÷FöõöÆ&vR"’çFõ7G&–ær‚'WFc‚"’’“°¢6öç7Bv&ÒÒ–ç7V7Ev&Õ'VåG&ç6—F–öâ‡²6öçG&öÅÆæU7FFS¢6öçG&öÂÂ'VææW%7FFS¢7FFRÀ¢W‡V7FVDæWt–FVçF—G“¢–çWBç&V6÷fW'’çF&vWD–FVçF—G’ÂW‡V7FVE'VææW%fW'6–öã¢–çWBç&V6÷fW'’ç'VææW%fW'6–öâÀ¢W‡V7FVE'VææW$F–vW7C¢–çWBç&V6÷fW'’ç'VææW$F–vW7BÒ“°¢–b‚v&Òbb†6öçG&öÂçv&ÕG&ç6—F–öâÓÒVæFVf–æVBÇÂ7FFRçv&ÕG&ç6—F–öâÓÒVæFVf–æVB’’°¢F‡&÷ræF—fU7FvVDGF6†ÖVçE&VgW6Â‡²6†V6³¢'&VÖ÷FU÷'VææW%÷7FFR"Â&VgW6VD'“¢²'v&Õ÷G&ç6—F–öå÷Vç&÷fVâ%ÒÒ“°¢Ð¢6öç7B–FVçF—G’Òv&Óòç'VææW$–FVçF—G’óò–çWBç&V6÷fW'’ç&÷Fö6öÄ–FVçF—G“°¢6öç7B6ÖT–FVçF—G’Ò‡fÇVS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâ’Óà¢ö&¦V7BæVçG&–W2†–FVçF—G’’æWfW'’‚…¶¶W’ÂW‡V7FVEÒ’ÓâfÇVU¶¶W•ÒÓÓÒW‡V7FVB“°¢–b‚6ÖT–FVçF—G’‡7FFR’’F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&V6÷fW'•ö–FVçF—G•öÖ—6ÖF6‚"“°¢6öç7B6Æ–ÒÒ²ââæ–çWBæ6Æ–ÒÂ'Vä–C¢–FVçF—G’ç'Vä–BÓ°¢6öç7BfW&–g’Ò‚’ÓâfW&–g•&VÖ÷FU'VææW%&VGF6†ÖVçB‡²6Æ–ÒÂF&vWBÂ–FVçF—G“¢²ââæ–FVçF—G’ÒÀ¢'Vä–C¢–FVçF—G’ç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–BÒ“°¢–b‡7FFRæÆ–fV7–6ÆRÓÒ'7W7VæFVB"bb–çWBæ6Æ–ÒæW†—FVD&Vf÷&U6W76–öä÷VâÓÓÒG'VRbb'VææW%7FFTÆÆ÷w4g&W6…7F'B‡7FFR’’°¢G'’²&WGW&âv—BfW&–g’‚“²Ð¢6F6‚†W'&÷"’°¢6öç7BF–væ÷7F–2Ò&VE&VÖ÷FU'VææW%&V6÷fW'”W'&÷"†W'&÷"“°¢–b†F–væ÷7F–3òç7FvRÓÒ'&ö6W75÷fW&–f–6F–öâ"ÇÂF–væ÷7F–2ç&V6öâÓÒ'&ö6W75öæ÷E÷'Vææ–ær"’F‡&÷rW'&÷#°¢&WGW&âVæFVf–æVC°¢Ð¢Ð¢6öç7B&VG”6ÆVçWÒ7FFRæÆ–fV7–6ÆRÓÓÒ'&VG’"bb7FFRçVæF–æu&÷f–FW$6ÆVçWÒçVÆÃ°¢–b‡7FFRæÆ–fV7–6ÆRÓÒ'7W7VæFVB"bb&VG”6ÆVçW’&WGW&âfW&–g’‚“°¢6öç7B6WGFÆVBÒ‡fÇVS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâ’Óà¢6ÖT–FVçF—G’‡fÇVR’bb–ç7V7E&V6öæ6–Æ&ÆU7W7VæE&V6V—E7FFR‡°¢'VææW%7FFS¢fÇVRÀ¢6öçG&öÅÆæU7FFS¢6öçG&öÂÀ¢W‡V7FVD–FVçF—G“¢–FVçF—G’À¢ÆÆ÷uVæF–æu&÷f–FW$6ÆVçW¢G'VRÀ¢ÆÆ÷u&VG”6ÆVçWv–æF÷s¢G'VRÀ¢ÆÆ÷uG&–Æ–æu&V6÷fW'•&ö&W3¢G'VRÀ¢Ò’æö³°¢–b‚6WGFÆVB‡7FFR’’F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷7FvVEöGF6†ÖVçE÷6÷W&6U÷Vç6WGFÆVB"“°¢G'’°¢6öç7B&WF—&–ærÒv—BfW&–g’‚“°¢6öç7BFVFÆ–æRÒFFRææ÷r‚’²$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ3°¢v†–ÆR†v—B&WF—&–æræ—4Æ—fR‚’’°¢–b„FFRææ÷r‚’ãÒFVFÆ–æR’F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷7FvVEöGF6†ÖVçE÷6÷W&6U÷&WF—&–ær"“°¢v—BæWr&öÖ—6SÇfö–Câ‡&W6öÇfUv—BÓâ6WEF–ÖV÷WB‡&W6öÇfUv—BÂ’“°¢Ð¢Ò6F6‚†W'&÷"’°¢6öç7BF–væ÷7F–2Ò&VE&VÖ÷FU'VææW%&V6÷fW'”W'&÷"†W'&÷"“°¢–b†F–væ÷7F–3òç7FvRÓÒ'&ö6W75÷fW&–f–6F–öâ"ÇÂF–væ÷7F–2ç&V6öâÓÒ'&ö6W75öæ÷E÷'Vææ–ær"’F‡&÷rW'&÷#°¢Ð¢òòâ'6VçB÷Vç6fRÖ&¶W"÷"6†ævVB&ö6W72vVæW&F–öâæWfW"&÷fW2W†—Bà¢òòF†R6¶vR&V6†V6·2F†—26ÖR7W7VæFVB6÷W&6R&Vf÷&RÆVæ6†–ær—Bà¢–b‚6WGFÆVB†v—B&VB‚’’’F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷7FvVEöGF6†ÖVçE÷6÷W&6U÷Vç6WGFÆVB"“°¢&WGW&âVæFVf–æVC°§Ð ¦7–æ2gVæ7F–öâv—Df÷%&VÖ÷FU'VææW%&ö6W74–FVçF—G’†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢–FVçF—G•Fƒ¢7G&–æs°¢æöæ6S¢7G&–æs°¢'VææW$–ç7Fæ6T–C¢7G&–æs°¢&WV—&U&ö6W757F'Df–ævW'&–çCó¢&ööÆVã°¢v—D'VFvWD×3ó¢çVÖ&W#°¢&VEF–ÖV÷WD×3ó¢çVÖ&W#°§Ò“¢&öÖ—6SÇ²–C¢çVÖ&W#²7F'FVDC¢7G&–æs²&ö6W757F'Df–ævW'&–çCó¢7G&–ærÓâ°¢ÆWBFVFÆ–æRÒFFRææ÷r‚’²†–çWBçv—D'VFvWD×2óò$TÔõDUõ%TääU%õ$ô4U55ô”DTåD•E•õt•EôÕ2“°¢6öç7B&VEF–ÖV÷WD×2Ò–çWBç&VEF–ÖV÷WD×2óò$TÔõDUõ%TääU%õ$ô4U55ô”DTåD•E•õ$TEõD”ÔTõUEôÕ3°¢6öç7B7FÆÄFVFÆ–æRÒFFRææ÷r‚’²$TÔõDUõ%TääU%õÅTt”åõ5DÄÅô%TDtUEôÕ3°¢v†–ÆR„FFRææ÷r‚’ÂFVFÆ–æR’°¢6öç7B&W7VÇBÒv—B–çWBç'VææW ¢æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢wFW7BÖb"C"bbFW7BÔÂ"C"bb6BÒÒ"C"rÀ¢'W&6Æ—×'VææW"×&ö6W72Ö–FVçF—G’"À¢–çWBæ–FVçF—G•F‚À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢&VEF–ÖV÷WD×2À¢Ò¢æ6F6‚‚†W'&÷#¢Væ¶æ÷vâ’Óâ°¢–b†—5ÇVv–å'5F–ÖV÷WB†W'&÷"’’FVFÆ–æRÒÖF‚æÖ‚†FVFÆ–æRÂ7FÆÄFVFÆ–æR“°¢&WGW&âçVÆÃ°¢Ò“°¢6öç7B–FVçF—G’Ð¢&W7VÇBbb&W7VÇBæW†—D6öFRÓÓÒbb&W7VÇBçF–ÖVD÷W@¢ò'6U&VÖ÷FU'VææW%&ö6W74–FVçF—G’‡&W7VÇBç7FF÷WBÂ–çWB¢¢çVÆÃ°¢–b†–FVçF—G’bb‚–çWBç&WV—&U&ö6W757F'Df–ævW'&–çBÇÂ–FVçF—G’ç&ö6W757F'Df–ævW'&–çB’’&WGW&â–FVçF—G“°¢v—BæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfR’Óâ6WEF–ÖV÷WB‡&W6öÇfRÂ’“°¢Ð¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&ö6W75ö–FVçF—G•÷Væf–Æ&ÆR"“°§Ð ¦7–æ2gVæ7F–öâ6ÆVçW&VÖ÷FU'VææW$gFW$–FVçF—G”f–ÇW&R†–çWC¢°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢–FVçF—G•Fƒ¢7G&–æs°¢æöæ6S¢7G&–æs°¢'VææW$–ç7Fæ6T–C¢7G&–æs°§Ò“¢&öÖ—6SÆ&ööÆVãâ°¢6öç7B&W7VÇBÒv—B–çWBç'VææW ¢æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢$TÔõDUõ%TääU%ôd”ÄTEô”DTåD•E•ô4ÄTåUõ45$•BÀ¢'W&6Æ—×'VææW"Ö–FVçF—G’Öf–ÇW&RÖ6ÆVçW"À¢–çWBæ–FVçF—G•F‚À¢–çWBææöæ6RÀ¢–çWBç'VææW$–ç7Fæ6T–BÀ¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢#óÀ¢Ò¢æ6F6‚‚‚’ÓâçVÆÂ“°¢&WGW&â&W7VÇCòæW†—D6öFRÓÓÒbb&W7VÇBçF–ÖVD÷WBÓÓÒfÇ6S°§Ð ¦6öç7B–æ¦V7FVE'VææW$&–æD6öæfÆ–7G2ÒæWr6WCÇ7G&–æsâ‚“° ¦7–æ2gVæ7F–öâ–æ¦V7E'VææW$&–æD6öæfÆ–7Df÷%FW7B‡'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW"Â'VææW$–ç7Fæ6T–C¢7G&–ærÀ¢&w3¢&VFöæÇ’7G&–æuµÒÂöäÆösó¢‡7G&VÓ¢'7FF÷WB"Â'7FFW'""Â6‡Væ³¢7G&–ær’Óâ&öÖ—6SÇfö–Câ“¢&öÖ—6SÇfö–Câ°¢–b‡&ö6W72æVçbääôDUôTåbÓÒ'FW7B"ÇÂ&ö6W72æVçbåU$4Ä•õDU5Eõ%TääU%ô$”äEôdTÅBÓÒ&f—'7EöÆVæ6‚ ¢ÇÂ–æ¦V7FVE'VææW$&–æD6öæfÆ–7G2æ†2‡'VææW$–ç7Fæ6T–B’’&WGW&ã°¢6öç7B÷F–öâÒ†æÖS¢7G&–ær’Óâ&w2æ–æ6ÇVFW2†æÖR’ò&w5¶&w2æ–æFW„öb†æÖR’²ÒóòçVÆÂ¢çVÆÃ°¢6öç7B÷'BÒ÷F–öâ‚"ÒÖÆ—7FVâ×÷'B"“°¢6öç7BFG&W72Ò÷F–öâ‚"ÒÖÆ—7FVâÖFG&W72"’óò##rããã#°¢–b‚÷'BÇÂõåÆB²BòçFW7B‡÷'B’’&WGW&ã°¢–æ¦V7FVE'VææW$&–æD6öæfÆ–7G2æFB‡'VææW$–ç7Fæ6T–B“°¢6öç7B&W7VÇBÒv—B'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"À¢w&VG“ÒB†Ö·FV×“²&ÒÖb"G&VG’#²æö‡WæöFRÖR&6öç7B2Ò&WV—&R…ÂvæWEÂr’æ7&VFU6W'fW"‚’æÆ—7FVâ„çVÖ&W"‡&ö6W72æ&we³Ò’Â&ö6W72æ&we³%ÒÂ‚’Óâ²&WV—&R…Âvg5Âr’çw&—FTf–ÆU7–æ2‡&ö6W72æ&we³5ÒÂÂuÂr“²6WEF–ÖV÷WB‚‚’Óâ2æ6Æ÷6R‚’ÂS“²Ò’""C""C"""G&VG’"ÂöFWböçVÆÂâöFWböçVÆÂ#âcb“Ó²v†–ÆR²ÖR"G&VG’"Òbb²F’ÖÇBSÓ²Fò6ÆVWã²“ÒB‚†’²’“²FöæS²FW7BÖR"G&VG’"bb&ÒÖb"G&VG’"rÀ¢'W&6Æ—×'VææW"×FW7BÖ&–æBÖfVÇB"Â÷'BÂFG&W75ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò’æ6F6‚‚‚’ÓâçVÆÂ“°¢6öç7B&ÖVBÒ&W7VÇCòæW†—D6öFRÓÓÒbb&W7VÇBçF–ÖVD÷WC°¢v—BöäÆösòâ‚'7FFW'""Â·W&6Æ—×'VææW%ÒFW7B&–æBfVÇBG¶&ÖVBò&&ÖVB"¢&f–ÆVB'Òöâ÷'BG·÷'GÕÆæ’æ6F6‚‚‚’ÓâVæFVf–æVB“°§Ð ¦W‡÷'BgVæ7F–öâ7&VFU&VÖ÷FU'VææW%&ö6W74ÆVæ6†W"†–çWC¢°¢F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óã°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢&VÖ÷FT&–æ'“¢7G&–æs°¢&ö6W74–FVçF—G•Fƒ¢7G&–æs°¢7FFTF—&V7F÷'“¢7G&–æs°¢F–væ÷7F–74F—&V7F÷'“¢7G&–æs°¢'VææW$–ç7Fæ6T–C¢7G&–æs°¢ò¢¢ÖævVB6æF&÷†W2öæÇ“²æWfW"öâW6W"w2÷vâ†÷7Bâ÷WG6–FRWfW'’6fVBF—&V7F÷'’â¢ð¢F—6µ&W6W'fUFƒó¢7G&–æs°¢Vç7W&T'F–f7Có¢‡7V3¢'VææW%&ö6W74ÆVæ6…7V2’Óâ&öÖ—6SÇfö–Cã°¢&WV—&U&ö6W757F'Df–ævW'&–çCó¢&ööÆVã°¢öå7vãó¢†ÖWF¢°¢–C¢çVÖ&W#°¢&ö6W74w&÷W–C¢çVÖ&W"ÂçVÆÃ°¢7F'FVDC¢7G&–æs°¢Ò’Óâ&öÖ—6SÇfö–Cã°¢öäÆösó¢‡7G&VÓ¢'7FF÷WB"Â'7FFW'""Â6‡Væ³¢7G&–ær’Óâ&öÖ—6SÇfö–Cã°¢G&6Só¢æF—fU'VåG&6S°¢öå'VææW%&ö6W757væVCó¢‚’Óâfö–C°§Ò“¢‡7V3¢'VææW%&ö6W74ÆVæ6…7V2’Óâ'VææW%&ö6W74†æFÆR°¢6öç7B'VææW"Ò–çWBç'VææW#°¢6öç7B&W6W'fRÒ–çWBæF—6µ&W6W'fUF‚ò7&VFU&VÖ÷FU'VææW$F—6µ&W6W'fR‡'VææW"Â–çWBæF—6µ&W6W'fUF‚’¢çVÆÃ°¢ÆWBÆVæ6†W2Ò°¢&WGW&â‡7V2’Óâ°¢òòWfW'’ÆFW"ÆVæ6‚&WÆ6W2'VææW"F†Bv2Æ÷7BÂ÷76–&Ç’FògVÆÂF—6²à¢6öç7B&VÆVæ6‚ÒÆVæ6†W2²²â°¢ÆWBW†—D6öæf—&ÖVBÒfÇ6S°¢òò6WB–ÖÖVF–FVÇ’&Vf÷&RF†RÆVæ6‚%2âVçF–ÂF†Vâæò6æF&÷‚6öÖÖæ@¢òò6÷VÆB†fR7F'FVB'VææW&BÂ6ò7Fv–ærf–ÇW&R&÷fW2æò&ö6W72à¢ÆWBÆVæ6„F—7F6†VBÒfÇ6S°¢ÆWBVæF–æu6–væÃ¢æöFT¥2å6–væÇ2ÂçVÆÂÒçVÆÃ°¢ÆWBÆVæ6†VD–FVçF—G“¢°¢æöæ6S¢7G&–æs°¢–C¢çVÖ&W#°¢7F'FVDC¢7G&–æs°¢ÒÂçVÆÂÒçVÆÃ°¢6öç7B6†–ÆC¢'VææW%&ö6W74†æFÆU²&6†–ÆB%ÒÒ°¢–C¢VæFVf–æVBÀ¢W†—D6öFS¢çVÆÂÀ¢6–væÄ6öFS¢çVÆÂÀ¢¶–ÆÃ¢‡&WVW7FVE6–væÂ’Óâ°¢6öç7B&WVW7FVBÒ&WVW7FVE6–væÂÓÓÒ%4”t´”ÄÂ"ÇÂ&WVW7FVE6–væÂÓÓÒ¢ò%4”t´”ÄÂ ¢¢&WVW7FVE6–væÂÓÓÒ%4”t”åB"ÇÂ&WVW7FVE6–væÂÓÓÒ ¢ò%4”t”åB ¢¢%4”uDU$Ò#°¢òò¶VW7F÷F‡&÷Vv‚7Fv–æræBÆVæ6‚%26ö×ÆWF–öââ66WFæ6R—0¢òòæ÷BW†—BWf–FVæ6RÂæBÆFW"DU$Ò×W7Bæ÷BVæFòâV&Æ–W"´”ÄÂà¢VæF–æu6–væÂÒVæF–æu6–væÂÓÓÒ%4”t´”ÄÂ"òVæF–æu6–væÂ¢&WVW7FVC°¢6öç7B–FVçF—G’ÒÆVæ6†VD–FVçF—G“°¢–b‚–FVçF—G’’&WGW&âG'VS°¢6öç7B6–væÂÐ¢VæF–æu6–væÂÓÓÒ%4”t´”ÄÂ ¢ò$´”ÄÂ ¢¢VæF–æu6–væÂÓÓÒ%4”t”åB ¢ò$”åB ¢¢%DU$Ò#°¢òòF†RGW&&ÆRÖ&¶W"Âæöæ6RÂW†7B–BÂæB'VææW"Ö–B6öÖÖæBÆ–æR&P¢òò&WfÆ–FFVB–âF†R6æF&÷‚–ÖÖVF–FVÇ’&Vf÷&R6–væÆÆ–ærâ&V7–6ÆV@¢òò–B÷"&WÆ6VBÖ&¶W"F†W&Vf÷&Rf–Ç26Æ÷6VB–ç7FVBöb¶–ÆÆ–ærà¢òòVç&VÆFVB&ö6W72à¢fö–B'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢Gµ$TÔõDUõ%TääU%ô”DTåD•E•ô4„T4µõ45$•GÓ²¶–ÆÂÒG·6–væÇÒ"FW‡V7FVE÷–B&À¢'W&6Æ—×'VææW"×6–væÂ"À¢–çWBç&ö6W74–FVçF—G•F‚À¢–FVçF—G’ææöæ6RÀ¢–çWBç'VææW$–ç7Fæ6T–BÀ¢7G&–ær†–FVçF—G’ç–B’À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò’æ6F6‚†7–æ2‚’Óâ°¢òò¶–ÆÂ‚’föÆÆ÷w2æöFRw27–æ6‡&öæ÷W26†–ÆB×&ö6W726öçG&7BâFVÆWFV@¢òò6æF&÷‚÷"f–ÆVB6–væÂ%2×W7Bæ÷B&V¦V7B÷WG6–FRF†B&÷VæF'¢òòæB7&6‚F†R6öçG&öÆÆW"âF†—2—2æ÷BFW&Ö–æF–öâ&V6V—C¢F†P¢òòÖöæ—F÷"æB6ÆVçWfW&–f–6F–öâ7F–ÆÂFV6–FRv†WF†W"v÷&²7F÷VBà¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%&VÖ÷FR'VææW"6–væÂf–ÆVC²&ö6W72FW&Ö–æF–öâ—2æ÷B6öæf—&ÖVBåÆâ"À¢“°¢Ò’æ6F6‚‚‚’ÓâVæFVf–æVB“°¢&WGW&âG'VS°¢ÒÀ¢Ó°¢6öç7B6æ6VÆÆVD&Vf÷&TF—7F6‚Ò‚’Óâ°¢W†—D6öæf—&ÖVBÒG'VS°¢6†–ÆBç6–væÄ6öFRÒVæF–æu6–væÃ°¢&WGW&â°¢6öFS¢çVÆÂÀ¢6–væÃ¢VæF–æu6–væÂÀ¢7FF÷WC¢""À¢7FFW'#¢''VææW%÷&ö6W75öÆVæ6…ö6æ6VÆÆVB"À¢Ó°¢Ó°¢6öç7B6ö×ÆWF–öâÒ†7–æ2‚’Óâ°¢–b‡&VÆVæ6‚’v—B&W6W'fSòç&VÆV6R‚“°¢–b†–çWBæVç7W&T'F–f7B’°¢6öç7B7FvRÒ‚’Óâ–çWBçG&6P¢ò–çWBçG&6RæÖV7W&R‚''VææW"ç'VçF–ÖRç7FvR"Â‚’Óâ–çWBæVç7W&T'F–f7B‡7V2’À¢²&VçDæÖS¢''VææW"ç6W76–öâç7F'GW"Ò¢¢–çWBæVç7W&T'F–f7B‡7V2“°¢ÆWB&W7FvVBÒfÇ6S°¢f÷"ƒ³²’°¢G'’°¢v—B7FvR‚“°¢'&V³°¢Ò6F6‚†W'&÷"’°¢–b‚—56æF&÷„F—6´gVÆÄW'&÷"†W'&÷"’’F‡&÷rW'&÷#°¢6öç7B&VÆV6VBÒ&W6W'fRbb&W7FvVBòv—B&W6W'fRç&VÆV6R‚’¢&æ÷Eö†VÆB#°¢–b‡&VÆV6VBÓÓÒ'&VÆV6VB"’°¢&W7FvVBÒG'VS°¢6öçF–çVS°¢Ð¢òòF†R&W6W'fRÖ’7F–ÆÂ&R†VÆBÂ6ò&V6÷fW'’Ö’G'’v–âà¢–b‡&VÆV6VBÓÓÒ&f–ÆVB"’F‡&÷rW'&÷#°¢òòæ÷F†–ærW&6Æ—÷vç2—2ÆVgBFòg&VRÂæBæò'VææW"—0¢òò'Vææ–ærFòg&VR76RÂ6ò&WG'––ær6ææ÷B7V66VVBà¢F‡&÷r6æF&÷„F—6´gVÆÄf–ÇW&R†W'&÷"“°¢Ð¢Ð¢Ð¢–b‡VæF–æu6–væÂ’&WGW&â6æ6VÆÆVD&Vf÷&TF—7F6‚‚“°¢6öç7B&ö÷G7G&F–6¶WBÒ7V2ç&Vg&W6„&ö÷G7G&F–6¶WBòv—B7V2ç&Vg&W6„&ö÷G7G&F–6¶WB‚’¢çVÆÃ°¢–b‡VæF–æu6–væÂ’&WGW&â6æ6VÆÆVD&Vf÷&TF—7F6‚‚“°¢6öç7BÆVæ6„Vçf—&öæÖVçBÒ&ö÷G7G&F–6¶W@¢ò²ââç7V2æVçf—&öæÖVçBÂU$4Ä•õ%TääU%ô$ôõE5E$õD”4´UC¢&ö÷G7G&F–6¶WBÐ¢¢7V2æVçf—&öæÖVçC°¢6öç7BÆVæ6…7F'FVDD×2ÒFFRææ÷r‚“°¢òòF†R&÷f–FW"w2öå7vâ6ÆÆ&6²—2÷F–öæÂæB6öÖR6æF&÷‚6öÖÖæ@¢òò'VææW'26ææ÷B&W÷'B&VÖ÷FR–BVçF–ÂgFW"F†R6öÖÖæB†2&VwVà¢òò7G&VÖ–ærâ6–væÂ26ööâ27Fv–ær—26ö×ÆWFRæBF†RÆVæ6‚%2—0¢òòF—7F6†VC²F†—2—2ÆFRVæ÷Vv‚Fòfö–B&Wf–Wr&WG&–W2GW&–ær7Fv–æp¢òòæBV&Ç’Væ÷Vv‚Fòfö–B6ÆÆ&6²ÖFWVæFVçBFVFÆö6²à¢v—B–çWBçG&6Sòç&V6÷&B‡°¢æÖS¢''VææW"ç&ö6W72æF—7F6‚"À¢&VçDæÖS¢''VææW"ç6W76–öâç7F'GW"À¢7F'FVDD×3¢ÆVæ6…7F'FVDD×2À¢VæFVDD×3¢FFRææ÷r‚’À¢GG&–'WFW3¢²F&vWC¢'&VÖ÷FR"ÒÀ¢Ò“°¢òòG&6RV&Æ–6F–öâ6â––VÆBgFW"7Fv–æs²&V6†V6²BF—7F6‚à¢–b‡VæF–æu6–væÂ’&WGW&â6æ6VÆÆVD&Vf÷&TF—7F6‚‚“°¢–çWBæöå'VææW%&ö6W757væVCòâ‚“°¢–b‡VæF–æu6–væÂ’&WGW&â6æ6VÆÆVD&Vf÷&TF—7F6‚‚“°¢6öç7B–FVçF—G”æöæ6RÒ&æFöÕUT”B‚“°¢6öç7B&VÖ÷FT&w2Ò²ââç7V2æ&w5Ó°¢6öç7BF–væ÷7F–74&wVÖVçD–æFW‚Ò&VÖ÷FT&w2æ–æFW„öb€¢"ÒÖF–væ÷7F–72ÖF—&V7F÷'’"À¢“°¢–b†F–væ÷7F–74&wVÖVçD–æFW‚ãÒ’°¢&VÖ÷FT&w5¶F–væ÷7F–74&wVÖVçD–æFW‚²ÒÒ–çWBæF–væ÷7F–74F—&V7F÷'“°¢ÒVÇ6R°¢&VÖ÷FT&w2çW6‚‚"ÒÖF–væ÷7F–72ÖF—&V7F÷'’"Â–çWBæF–væ÷7F–74F—&V7F÷'’“°¢Ð¢òòFòæ÷B¶VW'VææW&B2F†Rf÷&Vw&÷VæB6öÖÖæBöb&÷f–FW"%2â6öÖP¢òò6æF&÷‚6öÖÖæB÷6W76–öâG&ç7÷'G2–×÷6R&÷f–FW"×6–FRÆ–fWF–ÖRöà¢òòF†B%2WfVâv†VâW&6Æ—&WVW7G2ÆöævW"F–ÖV÷WBâFWF6‚'VææW&@¢òò–çFò—G2÷vâ6W76–öâ–ç7FVC²—G2÷vâ&÷VæFVBF–væ÷7F–72F—&V7F÷'’æ@¢òòGW&&ÆR%7FFR&VÖ–âF†RWF†÷&—F–W2ÂæBF†R6öçG&öÆÆW"Ööæ—F÷'0¢òòF†RW†7BW'6—7FVB&ö6W72–FVçF—G’&VÆ÷rà¢v—B–æ¦V7E'VææW$&–æD6öæfÆ–7Df÷%FW7B‡'VææW"Â–çWBç'VææW$–ç7Fæ6T–BÂ&VÖ÷FT&w2Â–çWBæöäÆör“°¢ÆVæ6„F—7F6†VBÒG'VS°¢6öç7BÆVæ6…&W7VÇBÒv—B'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢w6WBÖWS²æöFRÖR'&ö6W72æ¶–ÆÂ‡&ö6W72ç–BÂ’#²–FVçF—G•÷FƒÒC²–FVçF—G•öæöæ6SÒC#²'VææW%ö–ç7Fæ6Uö–CÒC3²6†–ÆE÷67&—CÒCC²6†–gBC²VÖ6²ss²–FVçF—G•öF—#ÒB†F—&æÖRÒÒ"F–FVçF—G•÷F‚"“²Ö¶F—"×ÒÒ"F–FVçF—G•öF—"#²–b6öÖÖæB×b6WG6–BâöFWböçVÆÂ#âc²F†Vâæö‡W6WG6–B6‚Ö2"F6†–ÆE÷67&—B"W&6Æ—×'VææW"Ö6†–ÆB"F–FVçF—G•÷F‚""F–FVçF—G•öæöæ6R""G'VææW%ö–ç7Fæ6Uö–B""D"ÂöFWböçVÆÂâöFWböçVÆÂ#âcbVÇ6Ræö‡W6‚Ö2"F6†–ÆE÷67&—B"W&6Æ—×'VææW"Ö6†–ÆB"F–FVçF—G•÷F‚""F–FVçF—G•öæöæ6R""G'VææW%ö–ç7Fæ6Uö–B""D"ÂöFWböçVÆÂâöFWböçVÆÂ#âcbf’rÀ¢'W&6Æ—×'VææW"ÖÆVæ6‚"À¢–çWBç&ö6W74–FVçF—G•F‚À¢–FVçF—G”æöæ6RÀ¢–çWBç'VææW$–ç7Fæ6T–BÀ¢$TÔõDUõ%TääU%ô4„”ÄEôÄTä4…õ45$•BÀ¢–çWBæF–væ÷7F–74F—&V7F÷'’À¢–çWBç&VÖ÷FT&–æ'’À¢ââç&VÖ÷FT&w2À¢ÒÀ¢7vC¢–çWBçF&vWBç&VÖ÷FT7vBÀ¢Vçc¢&ö6W74Vçf—&öæÖVçB†ÆVæ6„Vçf—&öæÖVçB’À¢F–ÖV÷WD×3¢#óÀ¢'—756W76–öã¢G'VRÀ¢öäÆös¢–çWBæöäÆörÀ¢Ò’æ6F6‚‚†W'&÷#¢Væ¶æ÷vâ’Óâ°¢–b†—5ÇVv–å'5F–ÖV÷WB†W'&÷"’’&WGW&âçVÆÃ°¢F‡&÷rW'&÷#°¢Ò“°¢–b†ÆVæ6…&W7VÇBbb†ÆVæ6…&W7VÇBæW†—D6öFRÓÒÇÂÆVæ6…&W7VÇBçF–ÖVD÷WB’’°¢F‡&÷ræWrW'&÷"€¢ÆVæ6…&W7VÇBçF–ÖVD÷W@¢ò''VææW%÷&VÖ÷FU÷&ö6W75öÆVæ6…÷F–ÖVEö÷WB ¢¢''VææW%÷&VÖ÷FU÷&ö6W75öÆVæ6…öf–ÆVB"À¢“°¢Ð¢ÆWB–FVçF—G“¢v—FVCÅ&WGW&åG—SÇG—Vöbv—Df÷%&VÖ÷FU'VææW%&ö6W74–FVçF—G“ãã°¢G'’°¢–FVçF—G’Òv—Bv—Df÷%&VÖ÷FU'VææW%&ö6W74–FVçF—G’‡°¢'VææW"À¢–FVçF—G•Fƒ¢–çWBç&ö6W74–FVçF—G•F‚À¢æöæ6S¢–FVçF—G”æöæ6RÀ¢'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÀ¢&WV—&U&ö6W757F'Df–ævW'&–çC¢–çWBç&WV—&U&ö6W757F'Df–ævW'&–çBÀ¢v—D'VFvWD×3¢–çWBçF&vWBçG&ç7÷'BÓÓÒ'76‚ ¢ò$TÔõDUõ%TääU%õ54…õ$ô4U55ô”DTåD•E•õt•EôÕ0¢¢$TÔõDUõ%TääU%õ$ô4U55ô”DTåD•E•õt•EôÕ2À¢&VEF–ÖV÷WD×3¢–çWBçF&vWBçG&ç7÷'BÓÓÒ'76‚ ¢ò$TÔõDUõ%TääU%õ54…õ$ô4U55ô”DTåD•E•õ$TEõD”ÔTõUEôÕ0¢¢$TÔõDUõ%TääU%õ$ô4U55ô”DTåD•E•õ$TEõD”ÔTõUEôÕ2À¢Ò“°¢Ò6F6‚°¢6öç7B6ÆVçW7F'FVDD×2ÒFFRææ÷r‚“°¢6öç7B6ÆVæVBÒv—B6ÆVçW&VÖ÷FU'VææW$gFW$–FVçF—G”f–ÇW&R‡°¢'VææW"À¢–FVçF—G•Fƒ¢–çWBç&ö6W74–FVçF—G•F‚À¢æöæ6S¢–FVçF—G”æöæ6RÀ¢'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÀ¢Ò“°¢v—B–çWBçG&6Sòç&V6÷&B‡°¢æÖS¢''VææW"ç&ö6W72æ–FVçF—G•öf–ÇW&Uö6ÆVçW"À¢&VçDæÖS¢''VææW"ç6W76–öâç7F'GW"À¢7F'FVDD×3¢6ÆVçW7F'FVDD×2À¢VæFVDD×3¢FFRææ÷r‚’À¢GG&–'WFW3¢²6ÆVæVBÒÀ¢Ò“°¢–b‚6ÆVæVB’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&ö6W75ö–FVçF—G•÷Væf–Æ&ÆUö6ÆVçWöf–ÆVB"À¢“°¢Ð¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&ö6W75ö–FVçF—G•÷Væf–Æ&ÆR"“°¢Ð¢ÆVæ6†VD–FVçF—G’Ò²æöæ6S¢–FVçF—G”æöæ6RÂââæ–FVçF—G’Ó°¢6†–ÆBç–BÒ–FVçF—G’ç–C°¢–b‡VæF–æu6–væÂ’6†–ÆBæ¶–ÆÂ‡VæF–æu6–væÂ“°¢v—B–çWBæöå7vãòâ‡°¢–C¢–FVçF—G’ç–BÀ¢&ö6W74w&÷W–C¢çVÆÂÀ¢7F'FVDC¢–FVçF—G’ç7F'FVDBÀ¢Ò“°¢v—B–çWBçG&6Sòç&V6÷&B‡°¢æÖS¢''VææW"ç&ö6W72æÆVæ6‚"À¢&VçDæÖS¢''VææW"ç6W76–öâç7F'GW"À¢7F'FVDD×3¢ÆVæ6…7F'FVDD×2À¢VæFVDD×3¢FFRææ÷r‚’À¢GG&–'WFW3¢²–FVçF—G•6÷W&6S¢'&VÖ÷FUöÖ&¶W""ÂFWF6†VC¢G'VRÒÀ¢Ò“°¢òòöfbF†R7F'GWF‚â&VÆVæ6‚ÆVfW2F†R&W6W'fR&VÆV6VBÂ6òöæP¢òò'Vâ6ææ÷BF¶R76R&6²g&öÒâvVçBF†BÇ&VG’f–ÆÆVBF†RF—6²à¢–b‚&VÆVæ6‚’&W6W'fSòæ†öÆB‚“° ¢ÆWB7WW'f—6–öåVæ¶æ÷vå6–æ6S¢çVÖ&W"ÂçVÆÂÒçVÆÃ°¢v†–ÆR‡G'VR’°¢ÆWBö'6W'fVC¢v—FVCÅ&WGW&åG—SÇG—Vöb&VE&VÖ÷FU'VææW%&V6÷fW'•&ö&Sãã°¢G'’°¢ö'6W'fVBÒv—B&VE&VÖ÷FU'VææW%&V6÷fW'•&ö&R‡°¢'VææW"À¢7FvS¢'&ö6W75÷fW&–f–6F–öâ"À¢FVFÆ–æS¢FFRææ÷r‚’²€¢–çWBçF&vWBçG&ç7÷'BÓÓÒ'76‚ ¢ò$TÔõDUõ%TääU%õ54…õ$ô4U55ô”DTåD•E•õt•EôÕ0¢¢$TÔõDUõ%TääU%õ$T4õdU%•õ$ô$Uô%TDtUEôÕ0¢’À¢âââ†–çWBçF&vWBçG&ç7÷'BÓÓÒ'76‚ ¢ò²GFV×EF–ÖV÷WD×3¢$TÔõDUõ%TääU%õ54…õ$ô4U55ô”DTåD•E•õ$TEõD”ÔTõUEôÕ2Ð¢¢·Ò’À¢&VDöæÇ“¢G'VRÀ¢&WVW7C¢°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢$TÔõDUõ$T4õdU%•õ$ô4U55ô4„T4µõ45$•BÀ¢'W&6Æ—×'VææW"ÖÖöæ—F÷""À¢–çWBç&ö6W74–FVçF—G•F‚À¢–FVçF—G”æöæ6RÀ¢–çWBç'VææW$–ç7Fæ6T–BÀ¢7G&–ær†–FVçF—G’ç–B’À¢âââ†–FVçF—G’ç&ö6W757F'Df–ævW'&–çBò¶–FVçF—G’ç&ö6W757F'Df–ævW'&–çEÒ¢µÒ’À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢ÒÀ¢Ò“°¢Ò6F6‚†W'&÷"’°¢7WW'f—6–öåVæ¶æ÷vå6–æ6RóóÒFFRææ÷r‚“°¢–b€¢7V2æ—5'VææW$6öææV7FVCòâ‚’ÓÒG'VRÇÀ¢FFRææ÷r‚’Ò7WW'f—6–öåVæ¶æ÷vå6–æ6RãÒ$TÔõDUõ%TääU%õ$T4ôääT5Eôu$4UôÕ0¢’F‡&÷rW'&÷#°¢v—BæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfR’Óà¢6WEF–ÖV÷WB‡&W6öÇfRÂ$TÔõDUõ%TääU%õ$ô4U55õôÄÅôÕ2’À¢“°¢6öçF–çVS°¢Ð¢7WW'f—6–öåVæ¶æ÷vå6–æ6RÒçVÆÃ°¢–b†ö'6W'fVBæW†—D6öFRÓÓÒbbö'6W'fVBçF–ÖVD÷WB’°¢v—BæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfR’Óà¢6WEF–ÖV÷WB‡&W6öÇfRÂ$TÔõDUõ%TääU%õ$ô4U55õôÄÅôÕ2’À¢“°¢6öçF–çVS°¢Ð¢–b†ö'6W'fVBæW†—D6öFRÓÒCR’°¢F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡°¢7FvS¢'&ö6W75÷fW&–f–6F–öâ"À¢&V6öã¢&VÖ÷FU&V6÷fW'•&ö&U&V6öâ‚'&ö6W75÷fW&–f–6F–öâ"Âö'6W'fVBæW†—D6öFRÂö'6W'fVBçF–ÖVD÷WB’À¢Ò“°¢Ð¢W†—D6öæf—&ÖVBÒG'VS°¢6†–ÆBæW†—D6öFRÒçVÆÃ°¢6öç7BF–væ÷7F–2Òv—B'VææW ¢æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢$TÔõDUõ%TääU%ôU„•EôUd”DTä4Uõ45$•BÀ¢'W&6Æ—×'VææW"ÖF–væ÷7F–72"À¢–çWBæF–væ÷7F–74F—&V7F÷'’À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò¢æ6F6‚‚‚’ÓâçVÆÂ“°¢6öç7BF–væ÷7F–5F–ÂÐ¢F–væ÷7F–2bbF–væ÷7F–2æW†—D6öFRÓÓÒbbF–væ÷7F–2çF–ÖVD÷W@¢ò&VF7E6Vç6—F—fUFW‡B†F–væ÷7F–2ç7FF÷WB’ç6Æ–6R‚Óeó3ƒB’çG&–Ò‚¢¢"#°¢6öç7BGW&&ÆU7FFRÒv—B&VE&VÖ÷FU'VææW%7FFR‡°¢'VææW"À¢7FFTF—&V7F÷'“¢–çWBç7FFTF—&V7F÷'’À¢Ò’æ6F6‚‚‚’ÓâçVÆÂ“°¢6öç7BÆ–fV7–6ÆRÐ¢G—VöbGW&&ÆU7FFSòæÆ–fV7–6ÆRÓÓÒ'7G&–ær ¢òGW&&ÆU7FFRæÆ–fV7–6ÆP¢¢'Væf–Æ&ÆR#°¢6öç7B&V6÷fW&&ÆTf–ÇW&RÐ¢G—VöbGW&&ÆU7FFSòç&V6÷fW&&ÆTf–ÇW&RÓÓÒ'7G&–ær ¢òGW&&ÆU7FFRç&V6÷fW&&ÆTf–ÇW&P¢¢G—VöbGW&&ÆU7FFSòç&V6÷fW&&ÆUöf–ÇW&RÓÓÒ'7G&–ær ¢òGW&&ÆU7FFRç&V6÷fW&&ÆUöf–ÇW&P¢¢çVÆÃ°¢6öç7B7FFTF–væ÷7F–72Ò'&’æ—4'&’†GW&&ÆU7FFSòæF–væ÷7F–72¢òGW&&ÆU7FFRæF–væ÷7F–70¢æf–ÇFW"‚‡fÇVR“¢fÇVR—27G&–ærÓâG—VöbfÇVRÓÓÒ'7G&–ær"¢ç6Æ–6R‚ÓB¢æÖ‚‡fÇVR’Óâ&VF7E6Vç6—F—fUFW‡B‡fÇVR’ç6Æ–6R‚Óó’¢¢µÓ°¢6öç7B7FFU7VÖÖ'’Ò'VææW%÷&VÖ÷FU÷&ö6W75öW†—FVBÆ–fV7–6ÆSÒG¶Æ–fV7–6ÆWÒG·&V6÷fW&&ÆTf–ÇW&Rò&V6÷fW&&ÆTf–ÇW&SÒG·&VF7E6Vç6—F—fUFW‡B‡&V6÷fW&&ÆTf–ÇW&R’ç6Æ–6R‚Óó—Ö¢"'ÒG·7FFTF–væ÷7F–72æÆVæwF‚âòF–væ÷7F–73ÒG´¥4ôâç7G&–æv–g’‡7FFTF–væ÷7F–72—Ö¢"'Ö°¢&WGW&â°¢6öFS¢çVÆÂÀ¢6–væÃ¢çVÆÂÀ¢7FF÷WC¢""À¢òòF†RGW&&ÆR7FFRæÖW2w&6VgVÂW†—C²F†Rf–ÆW2æÖRæ–2÷"v†B'VææW&Bw&÷FRFò7FFW'"à¢7FFW'#¢F–væ÷7F–5F–ÂòG·7FFU7VÖÖ'—ÕÆâG¶F–væ÷7F–5F–ÇÖ¢7FFU7VÖÖ'’À¢Ó°¢Ð¢Ò’‚’æ6F6‚‚†W'&÷#¢Væ¶æ÷vâ’Óâ°¢òòf–ÇW&R&Vf÷&RF—7F6‚†f÷"W†×ÆRgVÆÂ6æF&÷‚F—6²&V¦V7F–æp¢òòF†R7FvVBWÆöB’†2æò&ö6W72Fò7WW'f—6Râ&W÷'BF†RW†—B0¢òò6öæf—&ÖVB6ò&V6öææV7B&V6÷fW'’6â&WG'’v—F†–â—G2w&6Rv–æF÷p¢òò–ç7FVBöbf–Æ–ær6Æ÷6VBöââVçfW&–f–&ÆR&WÆ6VÖVçBà¢–b‚ÆVæ6„F—7F6†VB’W†—D6öæf—&ÖVBÒG'VS°¢F‡&÷rW'&÷#°¢Ò“°¢&WGW&â°¢6†–ÆBÀ¢6ö×ÆWF–öâÀ¢vWB7F'FVDB‚’²&WGW&âÆVæ6†VD–FVçF—G“òç7F'FVDC²ÒÀ¢—4W†—D6öæf—&ÖVC¢‚’ÓâW†—D6öæf—&ÖVBÀ¢Ó°¢Ó°§Ð ¦W‡÷'B²&W6öÇfU&VÖ÷FU'VææW%G&ç7÷'DÖöFRÒg&öÒ"âöæF—fR×'VææW"ÖW†V7WF–öâÖG&—fW"æ§2#° ¦W‡÷'BgVæ7F–öâ&VÖ÷FT6†V6·ö–çD–æ6ö×ÆWFTf–ÇW&R€¢6WGFÆVÖVçC¢'6WGFÆVB"Â'Vç6WGFÆVB"À¢–æ6ö×ÆWFU&V6öã¢'Væf–Æ&ÆR"Â&æ÷E÷7W7VæFVB"Â'&÷f–FW%÷Væ÷VæVB"ÂçVÆÂÀ¢“¢W'&÷"ÂçVÆÂ°¢òòG&ç7÷'BF†BæWfW"6ö×ÆWFVB&÷f–FW"&ö÷G7G&†2æò&÷f–FW"7FFP¢òòFò&W6W'fS²—G2÷&–v–æÂÆVæ6‚f–ÇW&R&VÖ–ç2WF†÷&—FF—fRâöæ6P¢òò'VææW&B†2&÷fVB7W7Vç6–öâÂ†÷vWfW"ÂâVç&VF&ÆR÷"–æ6ö×ÆWFP¢òò6†V6·ö–çB×W7Bf–ÂF†R&WV—&VB6Æ÷6R6ò÷WFW"6æF&÷‚&VÆV6R—0¢òòv—F††VÆBâ&ö6W726öçF–æÖVçB7F–ÆÂ†Vç2–âF†RG&ç7÷'Bf–æÆÇ’à¢–b‡6WGFÆVÖVçBÓÓÒ'Vç6WGFÆVB"’&WGW&âçVÆÃ°¢&WGW&âæWrW'&÷"€¢'VææW%÷&VÖ÷FUö6†V6·ö–çEö–æ6ö×ÆWFS¢W†7B7W7VæFVB†&æW727FFRVæf–Æ&ÆR‚G¶–æ6ö×ÆWFU&V6öâóò'Væ¶æ÷vâ'Ò–À¢“°§Ð ¢ò¢¢&öGV7F–öâ'VææW&B&6¶VæB6VÒÂW‡÷'FVB6ò&÷f–FW"v—&–ær6â&R&Vw&W76–öâFW7FVBâ¢ð¦W‡÷'B7–æ2gVæ7F–öâ7&VFU'VææW&D&6¶VæB†–çWC¢°¢W†V7WF–öä6öçFW‡Có¢æF—fTW†V7WF–öä6öçFW‡C°¢&W7öç6–&–Æ—F–W4Væ&ÆVCó¢&ööÆVã°¢FööÅ&Vg&W6„öå&W7VÖSó¢&ööÆVã°¢F#¢F#°¢&÷f–FW%6´FÖ—76–öå6÷W&6Só¢æF—fU&÷f–FW%6´FÖ—76–öå6÷W&6S°¢6öçG&öÆÆW%W'6—7FVæ6Só¢²&ö÷D–C¢7G&–æs²'VææW$'F–f7Có¢²fW'6–öã¢7G&–æs²F–vW7C¢7G&–ærÒÓ°¢öä66÷VçF–ætWfVçCó¢†WfVçC¢'WfVçB’Óâ&öÖ—6SÇfö–Cã°¢W†V7WF–öã¢æF—fTW†V7WF–öä–çWC°¢&W&VDW†V7WF–öäFÖ—76–öãó¢æF—fU&W&VDW†V7WF–öäFÖ—76–öã°¢'VææW$–ç7Fæ6T–C¢7G&–æs°¢6†DGF6†ÖVçE&VE66÷Só¢æF—fT6†DGF6†ÖVçE&VE66÷S°¢&W7F'E&V6÷fW'“ó¢æF—fU&W7F'E&V6÷fW'”6Æ–Ó°¢&V6÷fW'•W'÷6Só¢&W†V7WF–öâ"Â'7F÷ö6ÆVçW#°¢GW&&ÆTVçf—&öæÖVçDÆV6T–Có¢7G&–æs°¢&VÖ÷FUv&Õ&V6÷fW'“ó¢öÖ—CÅ&VÖ÷FUv&Õ6W76–öå&V6÷fW'’Â'&WfÆ–FFR#âb²&WfÆ–FFS¢‚’Óâ&öÖ—6SÇfö–CâÓ°¢&WF–æVEÇVv–åF6´÷væW#ó¢&WGW&åG—SÇG—Vöb7&VFUÇVv–å'VææW%F6´÷væW#ã°¢&VÆVæ6…&VÆV6VCó¢²6÷W&6S¢GW&&ÆU&V6÷fW'”–FVçF—G“²'VææW#¢²fW'6–öã¢7G&–æs²F–vW7C¢7G&–ærÒÓ°¢öåÇVv–åF6´÷væW#ó¢†÷væW#¢&WGW&åG—SÇG—Vöb7&VFUÇVv–å'VææW%F6´÷væW#â’Óâfö–C°¢&Vv–å&WF–æVE'VäGF6†ÖVçCó¢‚’Óâfö–C°¢ÇVv–åF6´FW67&—F–öãó¢ÇVv–åF6´FW67&—F–öã°¢öå7vãó¢†ÖWF¢°¢–C¢çVÖ&W#°¢&ö6W74w&÷W–C¢çVÖ&W"ÂçVÆÃ°¢7F'FVDC¢7G&–æs°¢Ò’Óâ&öÖ—6SÇfö–Cã°¢F÷Ev÷&·76U&ö÷Có¢7G&–æs°¢ö'6W'f&–Æ—G“ó¢&÷f–FW$ö'6W'f&–Æ—G”ÆVæ6ƒ°¢'VææW$Vçf—&öæÖVçCó¢æöFT¥2å&ö6W74Vçc°¢&W&U'VææW$Vçf—&öæÖVçCó¢‚’Óâ&öÖ—6SÄæöFT¥2å&ö6W74VçbÂVæFVf–æVCã°¢ò¢¢&—fFRw&çBÖFW&–Æ—¦F–öã²æWfW"W6W"Ö6öæf–wW&VB†÷7BF‚â¢ð¢ÖævVD”7&VFVçF–Ä†öÖSó¢7G&–æs°¢ÖævVD”7&VFVçF–Ä–FVçF—G“ó¢7G&–æs°¢ÖævVD”66÷VçD–FVçF—G“ó¢7G&–æs°¢ò¢¢F†RvöövÆR66÷VçBöbâçF–w&f—G’7V'67&—F–öâw&çB…'VææW"6ö×&W2öæÇ’—G2F–vW7B’â¢ð¢ÖævVD”66÷VçDVÖ–Ãó¢7G&–æs°¢ÖævVD”7&VFVçF–Åw&—FV&6³ó¢ÖævVD”7&VFVçF–Åw&—FV&6´&–æF–æs°¢öåF6´F—7F6†VCó¢‚’Óâ&öÖ—6SÇfö–CâÂfö–C°¢'VææW$W†V7WF–öåF&vWCó¢FFW$W†V7WF–öåF&vWBÂçVÆÃ°¢ò¢¢&W6öÇfVBW"×'VâWF†÷&—¦F–öã²æ÷Bâ–æFWVæFVçB–ç7Fæ6R6WGF–ærâ¢ð¢'VææW$–æw&W74WF†÷&—¦VCó¢&ööÆVã°¢'VææW%V&Æ–5W&Ãó¢7G&–ærÂçVÆÃ°¢'VææW$6'VæFÆUFƒó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FT&–æ'•Fƒó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FT6öFW…Fƒó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FT6öFW„çÕ7V3ó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FU&÷f–FW%6µFƒó¢7G&–ærÂçVÆÃ°¢&U&W6öÇfVEv¶T6öÖÖVçG3ó¢²fÇVS¢v—FVCÅ&WGW&åG—SÇG—Vöb&W6öÇfT7W'&VçEv¶T6öÖÖVçG4&–æF–æsãâÓ°¢F–ÖT6öçG&öÆÆW#ó¢&WGW&åG—SÇG—Vöb7&VFU'Vå&W&F–öåF–Ö–æsã°¢G&6Só¢æF—fU'VåG&6S°¢FööÅG&6Só¢æF—fUFööÅG&6S°¢öäÆösó¢‡7G&VÓ¢'7FF÷WB"Â'7FFW'""Â6‡Væ³¢7G&–ær’Óâ&öÖ—6SÇfö–Cã°¢öäF–væ÷7F–4ÆV6Só¢†ÆV6S¢æF—fTF–væ÷7F–4ÆV6R’Óâfö–C°¢7F÷F6´f÷%&V76–væÖVçCó¢‡F&vWC¢²6ö×ç”–C¢7G&–æs²—77VT–C¢7G&–æs²vVçD–C¢7G&–æs²'Vä–C¢7G&–ærÂçVÆÂÒ’Óâ&öÖ—6SÇfö–Cã°¢7–æ4—77VTW‡FW&æÄö&¦V7G3ó¢†—77VT–C¢7G&–ær’Óâ&öÖ—6SÇfö–Cã°¢VçVWVUv¶WWó¢€¢vVçD–C¢7G&–ærÀ¢÷F–öç3¢°¢6÷W&6S¢&76–væÖVçB"Â&WFöÖF–öâ#°¢G&–vvW$FWF–Ã¢'7—7FVÒ#°¢&V6öã¢&—77VUö76–væVB"Â&—77VUö6öÖÖVçFVB#°¢–ÆöC¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢–FV×÷FVæ7”¶W“¢7G&–æs°¢&WVW7FVD'”7F÷%G—S¢&vVçB#°¢&WVW7FVD'”7F÷$–C¢7G&–æs°¢6öçFW‡E6æ6†÷C¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢ÒÀ¢’Óâ&öÖ—6SÇVæ¶æ÷vãã°§Ò“¢&öÖ—6SÄÖævVE'VææW&D&6¶VæCâ°¢–b†–çWBç&V6÷fW'•W'÷6RÓÓÒ'7F÷ö6ÆVçW"’°¢6öç7B·'VåÒÒv—B–çWBæF"ç6VÆV7B‚’æg&öÒ††V'F&VE'Vç2’çv†W&R†æB€¢W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’ÂW††V'F&VE'Vç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W††V'F&VE'Vç2ævVçD–BÂ–çWBæW†V7WF–öâæ&–æF–ærævVçD–B’ÂW††V'F&VE'Vç2ææF—fT—77VT–BÂ–çWBæW†V7WF–öâæ&–æF–æræ—77VT–B’À¢’’æÆ–Ö—Bƒ“°¢–b†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ÇÂ–çWBç&W7F'E&V6÷fW'’ç'Vä–BÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–@¢ÇÂ'VâÇÂv—B&VD6Æ–ÖVDæF—fU7F÷&V6÷fW'’†–çWBæF"Â'VâÂ–çWBç&W7F'E&V6÷fW'’æÆV6T÷væW"’’°¢F‡&÷ræWræF—fT6æ6VÆÆF–öåVæF–æu&V6÷fW'”W'&÷"‚“°¢Ð¢Ð¢6öç7B6W76–öå66÷T–BÒæF—fU6W76–öå66÷T¶W’†–çWBæW†V7WF–öâ“°¢6öç7B66÷T÷væW"ÒW†V7WF–æu'VææW&E6W76–öå66÷W2ævWB‡6W76–öå66÷T–B“°¢–b‡66÷T÷væW"bb66÷T÷væW"ÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷7WW'f—6÷%ö'W7’"“°¢Ð¢–b†–æ—F–Æ—¦–æu6W76–öåFööÄWF†÷&—F–W2æ†2‡6W76–öå66÷T–B’’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷7WW'f—6÷%ö'W7’"“°¢Ð¢–æ—F–Æ—¦–æu6W76–öåFööÄWF†÷&—F–W2æFB‡6W76–öå66÷T–B“°¢G'’°¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢ÆWB&WF–æVEG&ç6—F–öã¢fW&–f–VEv&ÕG&ç6—F–öä&–æF–ærÂVæFVf–æVC°¢òòW†V7WFUW&6Æ—æF—fU6W76–öâ†öÆG2F†RgVÆÂ6W76–öâ×66÷R6Æ–Òæ@¢òòfW&–f–W2öÖ–w&FW2F†RGW&&ÆR&ö÷B&Vf÷&R—B7V—&W2F†R6ö÷&F–æF÷ ¢òòÆV6Râfö–B&V6Æ76–g––ærF†R6ÖR&ö÷BgFW"F†BF‚†2Ö&¶VB—G0¢òò&WF–æVBv&Ò÷væW"'W7’f÷"F†—2'VââF—&V7B&6¶VæB6öç7G'V7F–öâ7F–ÆÀ¢òòW&f÷&×2F†R6ö×ÆWFRf–ÂÖ6Æ÷6VBfW&–f–6F–öâ†W&Rà¢–b€¢W†V7WF–æu'VææW&E6W76–öå66÷W2ævWB‡6W76–öå66÷T–B’ÓÐ¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÇÀ¢†5&WF–æVEv&ÕG&ç6—F–öäWf–FVæ6R‡66÷VE'VææW&E7FFU&ö÷B†–çWBæW†V7WF–öâ’¢’°¢&WF–æVEG&ç6—F–öâÒ†v—BÖ–w&FU'VææW&E7FFU&ö÷Df÷$W†V7WF–öâ‡°¢F#¢–çWBæF"À¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢&W&VDW†V7WF–öäFÖ—76–öã¢–çWBç&W&VDW†V7WF–öäFÖ—76–öâÀ¢ÆÆ÷ufW&–f–VD&6·W¢–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÓÒ'&VÖ÷FR"À¢&WF–æVEv&Ô÷væW%'Vä–C¢VæFVf–æVBÀ¢ÆÆ÷tÆö6Å&V6÷fW'“¢–çWBç'VææW$W†V7WF–öåF&vWCòæ¶–æBÓÒ'&VÖ÷FR"À¢öäÆös¢–çWBæöäÆörÀ¢&W7F'E&V6÷fW'“¢–çWBç&W7F'E&V6÷fW'’À¢'VææW$W†V7WF–öåF&vWC¢–çWBç'VææW$W†V7WF–öåF&vWBÀ¢Ò’’æ&–æF–æs°¢Ð¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢6öç7B&6¶VæBÒv—B7&VFU'VææW&D&6¶VæEv—F†–å6W76–öä6Æ–Ò€¢–çWBÀ¢6W76–öå66÷T–BÀ¢&WF–æVEG&ç6—F–öâÀ¢“°¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢&WGW&â&6¶VæC°¢Ò6F6‚†W'&÷"’°¢6öç7BWF†÷&—G’Ò6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b†–çWBæW†V7WF–öä6öçFW‡Còç6–væÂæ&÷'FVBbbWF†÷&—G“òç'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’°¢WF†÷&—G’ç&Wfö¶R‚“°¢6W76–öåFööÄWF†÷&—G”Wö6‡2æFVÆWFR‡6W76–öå66÷T–B“°¢Ð¢F‡&÷rW'&÷#°¢Òf–æÆÇ’°¢–æ—F–Æ—¦–æu6W76–öåFööÄWF†÷&—F–W2æFVÆWFR‡6W76–öå66÷T–B“°¢&VÆV6U&WF–æVDæF—fU6W76–öä6ÆVçW†–çWBæF"Â°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂvVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢ÒÂ²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÒ“°¢Ð§Ð ¢ò¢¢F÷BW6W2F†R6ÖRÖævVB&ö6W72ÆVæ6†W"æBWF†VçF–6FVB%G&ç7÷'G2à¢¢—G2W†V7WF–öâ6öçG&7B7F–ÆÂW‡÷6W2æòv÷&·76RÂ6†VÆÂÂ÷"&÷f–FW"6V7&WG2â¢ð¦7–æ2gVæ7F–öâ&W&U&VÖ÷FTW‡FW&æÅ'VææW"‡²–çWBÂF&vWBÂ'VææW"Â&ö÷BÂ–FVçF—G’Ó¢°¢–çWC¢&ÖWFW'3ÇG—Vöb7&VFU'VææW&D&6¶VæCå³Ó°¢F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óã°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢&ö÷C¢7G&–æs°¢–FVçF—G“¢æöäçVÆÆ&ÆSÄæöäçVÆÆ&ÆSÅ&ÖWFW'3ÇG—Vöb7&VFTæF—fU6W76–öä&6¶VæCå³Óå²&F÷E'VææW$÷F–öç2%Óå²&–FVçF—G’%Ó°§Ò’°¢6öç7B×W6RÒ–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&×W6R#°¢6öç7B6†V6·ö–çDf–ÆRÒ×W6Rò&×W6R×&÷f–FW"×7FFRæ§6öâ"¢&F÷B×&÷f–FW"×7FFRæ§6öâ#°¢6öç7B6†V6·ö–çE66†VÖÒ×W6Rò'W&6Æ—ç'VææW"æ×W6R×&÷f–FW"×7FFRçc"¢'W&6Æ—ç'VææW"æF÷B×&÷f–FW"×7FFRçc#°¢6öç7B'VææW$&–æ'’Ò–çWBç'VææW%&VÖ÷FT&–æ'•FƒòçG&–Ò‚’ÇÂ&W6öÇfUW&6Æ—'VææW$&–æ'’‚“°¢6öç7B&VÖ÷FU&ö÷BÒ÷6—‚æ¦ö–â‡F&vWBç&VÖ÷FT7vBÂ"çW&6Æ—×'VçF–ÖR"Â'W&6Æ—×'VææW""“°¢6öç7B&VÖ÷FT&–æ'’Ò÷6—‚æ¦ö–â‡&VÖ÷FU&ö÷BÂ&&–â"Â'W&6Æ—×'VææW&B"“°¢6öç7B'VææW%7FFTF—&V7F÷'’Ò÷6—‚æ¦ö–â‡&VÖ÷FU&ö÷BÂ'6W76–öç2"À¢7&VFT†6‚‚'6†#Sb"’çWFFR†–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–B’æF–vW7B‚&†W‚"’Â''VææW""“°¢6öç7B&WV—&VDÖöFRÒ&W6öÇfU&VÖ÷FU'VææW%G&ç7÷'DÖöFR‡²F&vWBÂ'VææW$–æw&W74WF†÷&—¦VC¢–çWBç'VææW$–æw&W74WF†÷&—¦VBÓÓÒG'VRÂ'VææW%V&Æ–5W&Ã¢–çWBç'VææW%V&Æ–5W&ÂÒ“°¢6öç7B'F–f7BÒ–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7Bóò&VE'VææW&D'F–f7D&–æF–ær‡'VææW$&–æ'’“°¢6öç7B&W&RÒ7–æ2‚’Óâ°¢–b†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""bb–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7B’&WGW&ã°¢–b†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""’°¢–b‚–çWBç'VææW%&VÖ÷FT&–æ'•FƒòçG&–Ò‚’’°¢6öç7BÆFf÷&ÒÒv—B'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"Â'VæÖR×3²VæÖRÖÒ%ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢F&vWBçG&ç7÷'BÓÓÒ'76‚"ò$TÔõDUõ54…õÄDdõ$Õõ$ô$UõD”ÔTõUEôÕ2¢À¢Ò“°¢6öç7B¶÷2Â&6…ÒÒÆFf÷&Òç7FF÷WBçG&–Ò‚’ç7Æ—B‚õÇ#õÆâò“°¢–b‡ÆFf÷&ÒæW†—D6öFRÓÒÇÂÆFf÷&ÒçF–ÖVD÷WBÇÂ÷2ÓÒ‡&ö6W72çÆFf÷&ÒÓÓÒ&F'v–â"ò$F'v–â"¢$Æ–çW‚"¢ÇÂ·&ö6W72æ&6‚ÓÓÒ'ƒcB"ò'ƒƒeócB"¢&&6ƒcB"Â&ö6W72æ&6…Òæ–æ6ÇVFW2†&6‚’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7E÷ÆFf÷&ÕöÖ—6ÖF6ƒ¢6öæf–wW&RU$4Ä•õ%TääU%õ$TÔõDUô$”ä%•õD‚f÷"F†R6æF&÷‚ÆFf÷&Ò"“°¢Ð¢Ð¢v—B7FvU&VÖ÷FU'VææW$f–ÆR‡²F&vWBÂ'VææW"Â6÷W&6UFƒ¢'VææW$&–æ'’ÂF&vWEFƒ¢&VÖ÷FT&–æ'’ÂÖöFS¢ósÒ“°¢Ð¢6öç7BÖWFFFÒv—B'VææW"æW†V7WFR‡²6öÖÖæC¢&VÖ÷FT&–æ'’Â&w3¢²"ÒÖ'V–ÆBÖÖWFFF%ÒÂ'—756W76–öã¢G'VRÂF–ÖV÷WD×3¢3Ò“°¢–b†ÖWFFFæW†—D6öFRÓÒÇÂÖWFFFçF–ÖVD÷WB’F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7E÷fW&–f–6F–öåöf–ÆVB"“°¢76W'E&VÖ÷FU'VææW$'V–ÆDÖWFFF„¥4ôâç'6R†ÖWFFFç7FF÷WB’Â&WV—&VDÖöFRÂ×W6Rò&×W6UöW‡FW&æÅ÷c"¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&w&öµö&÷B"ò&w&öµö&÷EöÖ7"¢&÷Væ•öF÷EöÖ7"“°¢6öç7B6†V6·7VÒÒv—B'VææW"æW†V7WFR‡²6öÖÖæC¢'6‚"Â&w3¢²"Ö2"À¢v–b6öÖÖæB×b6†#Sg7VÒâöFWböçVÆÂ#âc²F†Vâ6†#Sg7VÒ"C#²VÇ6R6†7VÒÖ#Sb"C#²f’rÂ'W&6Æ—ÖF÷BÖ'F–f7B"Â&VÖ÷FT&–æ'•ÒÀ¢'—756W76–öã¢G'VRÂF–ÖV÷WD×3¢Ò“°¢–b†6†V6·7VÒæW†—D6öFRÓÒÇÂ6†V6·7VÒçF–ÖVD÷WBÇÂ6†#Sc¢G¶6†V6·7VÒç7FF÷WBçG&–Ò‚’ç7Æ—B‚õÇ2²ò•³×ÖÓÒ'F–f7BæF–vW7B’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7E÷fW&–f–6F–öåöf–ÆVB"“°¢Ð¢Ó°¢6öç7B&VE&÷f–FW%7FFRÒ7–æ2‚’Óâ°¢6öç7B&W7VÇBÒv—B'VææW"æW†V7WFR‡²6öÖÖæC¢'6‚"Â&w3¢²"Ö2"À¢w6WBÖWS²–bFW7BÖR"C"bbFW7BÔÂ"C#²F†VâW†—B3²f“²FW7BÖb"C"bbFW7BÔÂ"C#²FW7B"B‡v2Ö2Â"C"’"ÖÆR33SSCC3#²&6ScBÂ"C"rÀ¢'W&6Æ—ÖF÷BÖ6†V6·ö–çB"Â÷6—‚æ¦ö–â‡'VææW%7FFTF—&V7F÷'’Â6†V6·ö–çDf–ÆR•ÒÂ'—756W76–öã¢G'VRÂF–ÖV÷WD×3¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÓÒ2bb&W7VÇBçF–ÖVD÷WB’&WGW&âçVÆÃ°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’F‡&÷ræWrW'&÷"‚&F÷E÷&÷f–FW%ö6†V6·ö–çE÷Væf–Æ&ÆR"“°¢6öç7B7FFRÒ&V6÷&B„¥4ôâç'6R„'VffW"æg&öÒ‡&W7VÇBç7FF÷WBç&WÆ6R‚õÇ2²örÂ""’Â&&6ScB"’çFõ7G&–ær‚'WFc‚"’’“°¢–b‡7FFRç66†VÖÓÒ6†V6·ö–çE66†VÖÇÂ7FFRç'Vä–BÓÒ–FVçF—G’ç'Vä–@¢ÇÂ7FFRç6W76–öä–BÓÒ–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–BÇÂ7FFRçGW&ä–BÓÒ–FVçF—G’çGW&ä–B’F‡&÷ræWrW'&÷"‚&F÷E÷'VææW%ö6†V6·ö–çEöWF†÷&—G•öÖ—6ÖF6‚"“°¢òò&WF–â–ç7V7F&ÆR&V6÷fW'’Wf–FVæ6RöâF†R6öçG&öÆÆW"v—F†÷WB6†æv–æp¢òòv†–6‚W†V7WF–öâF&vWB—2WF†÷&—FF—fRf÷"&WÆ’à¢Ö¶F—%7–æ2†¦ö–â‡&ö÷BÂ''VææW""’Â²&V7W'6—fS¢G'VRÂÖöFS¢ósÒ“°¢6öç7B6fVBÒ¦ö–â‡&ö÷BÂ''VææW""Â6†V6·ö–çDf–ÆR“°¢6öç7BFV×÷&'’ÒG·6fVGÒâG·&æFöÕUT”B‚—ÒçF×°¢w&—FTf–ÆU7–æ2‡FV×÷&'’Â¥4ôâç7G&–æv–g’‡7FFR’Â²ÖöFS¢ócÒ“°¢&VæÖU7–æ2‡FV×÷&'’Â6fVB“°¢&WGW&â7FFS°¢Ó°¢ÆWB7væVC¢‚’Óâfö–BÒ‚’Óâ·Ó°¢6öç7B&ö6W757F'FVBÒæWr&öÖ—6SÇfö–Câ‡&W6öÇfRÓâ²7væVBÒ&W6öÇfS²Ò“°¢òòG&ç7÷'B†æG6†¶RÆöæRFöW2æ÷B&÷fR&V6÷fW&&ÆR&ö6W72÷væW"à¢òòFòæ÷BGF6‚F†RF÷B'&ö¶W"VçF–ÂF†RW†7B6æF&÷‚Ö&¶W"—2fÆ–FFVBà¢ÆWB–FVçF—G•&VG“¢‚’Óâfö–BÒ‚’Óâ·Ó°¢ÆWB–FVçF—G”f–ÆVC¢†W'&÷#¢Væ¶æ÷vâ’Óâfö–BÒ‚’Óâ·Ó°¢6öç7B&ö6W74–FVçF—G•&VG’ÒæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfRÂ&V¦V7B’Óâ²–FVçF—G•&VG’Ò&W6öÇfS²–FVçF—G”f–ÆVBÒ&V¦V7C²Ò“°¢fö–B&ö6W74–FVçF—G•&VG’æ6F6‚‚‚’Óâ·Ò“°¢6öç7BF÷DW†—7F–æu'VææW"Ò–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢òv—BfW&–g•&VÖ÷FU'VææW$÷%6WGFÆVDW†—B‡²6Æ–Ó¢–çWBç&W7F'E&V6÷fW'’ÂF&vWBÂ–FVçF—G“¢²ââæ–FVçF—G’ÒÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢&÷f–FW$GFV×C¢–çWBç&W7F'E&V6÷fW'’ç&÷f–FW$GFV×BÒ’¢VæFVf–æVC°¢–b†F÷DW†—7F–æu'VææW"’²7væVB‚“²–FVçF—G•&VG’‚“²Ð¢6öç7BÆVæ6‚Ò7&VFU&VÖ÷FU'VææW%&ö6W74ÆVæ6†W"‡²F&vWBÂ'VææW"Â&VÖ÷FT&–æ'’À¢&ö6W74–FVçF—G•Fƒ¢÷6—‚æ¦ö–â‡'VææW%7FFTF—&V7F÷'’Â''VææW"×&ö6W72æ–FVçF—G’"’Â7FFTF—&V7F÷'“¢'VææW%7FFTF—&V7F÷'’À¢F–væ÷7F–74F—&V7F÷'“¢÷6—‚æ¦ö–â‡&VÖ÷FU&ö÷BÂ&F–væ÷7F–72"’Â'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÀ¢F—6µ&W6W'fUFƒ¢&VÖ÷FU'VææW$F—6µ&W6W'fUF‚‡F&vWB’À¢&WV—&U&ö6W757F'Df–ævW'&–çC¢G'VRÀ¢öå7vã¢7–æ2ÖWFÓâ²v—B–çWBæöå7vãòâ†ÖWF“²–FVçF—G•&VG’‚“²ÒÀ¢öäÆös¢–çWBæöäÆörÂG&6S¢–çWBçG&6RÂöå'VææW%&ö6W757væVC¢‚’Óâ7væVB‚’Ò“°¢6öç7B'VææW%&ö6W74ÆVæ6†W#¢G—VöbÆVæ6‚Ò7V2Óâ°¢6öç7B†æFÆRÒÆVæ6‚‡7V2“°¢fö–B†æFÆRæ6ö×ÆWF–öâçF†Vâ‚‚’Óâ–FVçF—G”f–ÆVB†æWrW'&÷"‚''VææW%÷&VÖ÷FU÷&ö6W75ö–FVçF—G•÷Væf–Æ&ÆR"’’Â–FVçF—G”f–ÆVB“°¢&WGW&â†æFÆS°¢Ó°¢6öç7BW†V7WF–öäG&—fW"Ò7&VFTæF—fU'VææW$W†V7WF–öäG&—fW"‡°¢F&vWBÂ&–æF–æs¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢6öçG&öÆÆW%W'6—7FVæ6S¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6RòæF—fU'VææW$6†V6·ö–çEW'6—7FVæ6R€¢–çWBæF"Â–çWBæ6öçG&öÆÆW%W'6—7FVæ6Ræ&ö÷D–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂFWF6„æF—fU6W76–öç4f÷%&W7F'B’¢VæFVf–æVBÀ¢'VææW$–æw&W74WF†÷&—¦VC¢–çWBç'VææW$–æw&W74WF†÷&—¦VBÀ¢'VææW%V&Æ–5W&Ã¢–çWBç'VææW%V&Æ–5W&ÂÀ¢'VææW$6'VæFÆUFƒ¢–çWBç'VææW$6'VæFÆUF‚À¢&W&U&VÖ÷FS¢&W&RÀ¢&ö6W757F'FVBÂ&ö6W74–FVçF—G•&VG’À¢Ö6'VæFÆS¢7–æ26÷W&6UF‚Óâ°¢6öç7BF&vWEF‚Ò÷6—‚æ¦ö–â‡&VÖ÷FU&ö÷BÂ&&–â"Â''VææW"Ö6Ö'VæFÆRçVÒ"“°¢v—B7FvU&VÖ÷FU'VææW$f–ÆR‡²F&vWBÂ'VææW"Â6÷W&6UF‚ÂF&vWEF‚ÂÖöFS¢ócÒ“°¢&WGW&âF&vWEFƒ°¢ÒÀ¢&ö6W73¢°¢'VææW%7FFTF—&V7F÷'’À¢&VE'VææW%7FFS¢‚’Óâ&VE&VÖ÷FU'VææW%7FFR‡²'VææW"Â7FFTF—&V7F÷'“¢'VææW%7FFTF—&V7F÷'’Ò’À¢'VææW%&ö6W74ÆVæ6†W"À¢F÷DW†—7F–æu'VææW"À¢ÒÀ¢öäÆös¢–çWBæöäÆörÀ¢G&6S¢–çWBçG&6RÀ¢Ò“°¢&WGW&â²'VææW$&–æ'’Â&VE&÷f–FW%7FFRÂââæW†V7WF–öäG&—fW"Ó°§Ð §G—RÖævVE'VææW&D&6¶VæBÒæF—fU6W76–öä&6¶VæBb°¢&–æDÖævVE6W76–öâ‡6W76–öã¢æF—fU6W76–öâÂ÷F–öç3ó¢²&VÆV6U&W7VÖTöæÇ“¢G'VRÒ“¢æF—fU6W76–öã°¢&–æDF–væ÷7F–56W76–öãò‡6W76–öã¢æF—fU6W76–öâ“¢fö–C°¢6W76–öä6†V6·ö–çEW'6—7FVCò‡6æ6†÷C¢W'6—7FVDæF—fU6W76–öâ“¢fö–C°¢&÷f–FW$FÖ—76–öåW'6—7FVCò‡6–væÃó¢&÷'E6–væÂ“¢&öÖ—6SÇfö–Cã°¢&÷f–FW$FÖ—76–öå&WV—&VCò‚“¢&ööÆVã°¢&÷f–FW%GW&äæWfW$—77VVCò‚“¢&ööÆVã°§Ó° ¦7–æ2gVæ7F–öâ7&VFU'VææW&D&6¶VæEv—F†–å6W76–öä6Æ–Ò€¢–çWC¢&ÖWFW'3ÇG—Vöb7&VFU'VææW&D&6¶VæCå³ÒÀ¢6W76–öå66÷T–C¢7G&–ærÀ¢&WF–æVEG&ç6—F–öãó¢fW&–f–VEv&ÕG&ç6—F–öä&–æF–ærÀ¢“¢&öÖ—6SÄÖævVE'VææW&D&6¶VæCâ°¢6öç7BF–ÖT6öçG&öÆÆW"Ò–çWBçF–ÖT6öçG&öÆÆW"óò7&VFU'Vå&W&F–öåF–Ö–ær†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ&æF—fRæ6öçG&öÆÆW""“°¢ÆWB&V6÷fW'•VæF–ærÒ&WF–æVEG&ç6—F–öâÓÒVæFVf–æVC°¢6öç7BF&vWBÒ–çWBç'VææW$W†V7WF–öåF&vWBóò²¶–æC¢&Æö6Â"26öç7BÓ°¢6öç7B&VÖ÷FUF&vWBÒF&vWBæ¶–æBÓÓÒ'&VÖ÷FR"òF&vWB¢çVÆÃ°¢6öç7B6Æ÷VD'F–f7E&ö÷BÒ–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"ò¦ö–â‡'VææW&E7FFU&ö÷B†–çWBæW†V7WF–öâ’Â&7W'6÷"Ö6Æ÷VB"Â&'F–f7G2"’¢VæFVf–æVC°¢–b†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"bb&VÖ÷FUF&vWB’F‡&÷ræWrW'&÷"‚&7W'6÷%ö6Æ÷VEöÆö6Åö6öçG&öÆÆW%÷&WV—&VB"“°¢6öç7B&uÇVv–åF6²Ò&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"ò&VÖ÷FUF&vWBç'VææW%F6²¢VæFVf–æVC°¢6öç7BÇVv–åF6²Ò&uÇVv–åF6²bb–çWBæW†V7WF–öä6öçFW‡Bò†÷W&F–öã¢Væ¶æ÷vâÂ÷F–öç3ó¢²W‡V7FVEF6´–Có¢7G&–ærÒ’Óâ°¢6öç7B7F'GW÷W&F–öâÒ²&FW67&–&R"Â'&W&R"Â&6†V6µ÷&ö¦V7EöWF‚"Â&6öææV7F–öâ%Òæ–æ6ÇVFW2…7G&–ær‡&V6÷&B†÷W&F–öâ’æ¶–æB’“°¢–b‡7F'GW÷W&F–öâ’–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢&WGW&â&uÇVv–åF6²†÷W&F–öâÂ²ââæ÷F–öç2À¢âââ†–çWBæW†V7WF–öä6öçFW‡Còæ7F—fRbb7F'GW÷W&F–öâò²W†V7WF–öä6öçFW‡C¢–çWBæW†V7WF–öä6öçFW‡BÒ¢·Ò’Ò“°¢Ò¢&uÇVv–åF6³°¢ÆWB'VææW$6öçG&öÅÆæS¢GW&&ÆU'6öçG&öÅÆæRÂVæFVf–æVC°¢–b‡ÇVv–åF6²bb–çWBç'VææW$–æw&W74WF†÷&—¦VBÓÒG'VR’F‡&÷ræWrW'&÷"‚''VææW%ö–æw&W75÷Væf–Æ&ÆR"“°¢–b‡ÇVv–åF6²bb†–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"’’°¢F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"F6·2&WV—&Rv÷&·76R6W76–öâ"“°¢Ð¢6öç7B&VÖ÷FT6öÖÖæE'VææW"Ò&VÖ÷FUF&vW@¢ò&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚ ¢ò7&VFTæF—fU76„6öÖÖæE'VææW"‡°¢7V3¢&VÖ÷FUF&vWBç7V2À¢FVfVÇD7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢Ò¢¢&VÖ÷FUF&vWBç'VææW ¢¢çVÆÃ°¢–b‡&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW"bbÇVv–åF6²’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷G&ç7÷'Eö–æVÆ–v–&ÆS¢&VÖ÷FR&ö6W72'VææW"—2Væf–Æ&ÆR"À¢“°¢Ð¢6öç7B–ææVE6¶–ÆÇ2ÒæWr6WB‚''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öâò–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡Bç6¶–ÆÇ2æÖ‚‡6¶–ÆÂ’Óâ6¶–ÆÂæ¶W’’¢µÒ“°¢6öç7B6öææV7F÷$76–væÖVçG2Ò–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÒ&×W6R"ò6öææV7F÷%FööÄFVf–æ—F–öç4f÷%6¶–ÆÇ2‡–ææVE6¶–ÆÇ2’¢µÓ°¢òòæF—fR†&æW76W26VæBG–æÖ–2FööÂ6ÆÇ2÷fW"WF†VçF–6FVB%â¶VW ¢òòF†R76–væVBvFWv’öâF†R6öçG&öÂÆæR–ç7FVBöb6¶–ærF†R6æF&÷‚Fð¢òò&V6‚F†R†÷7Bw2…EE÷&–v–â‡v†–6‚Ö’&R&—fFR÷"Æö÷&6²ÖöæÇ’’à¢6öç7B76–væVDÖ7W&ÂÒ–çWBç'VææW$Vçf—&öæÖVçCòåU$4Ä•ôäD•dUôÔ5õU$Ã°¢6öç7B76–væVDÖ7Fö¶VâÒ–çWBç'VææW$Vçf—&öæÖVçCòåU$4Ä•ôäD•dUôÔ5õDô´Tã°¢6öç7B76–væVDÖ7æÖRÒ–çWBç'VææW$Vçf—&öæÖVçCòåU$4Ä•ôäD•dUôÔ5ôäÔS°¢6öç7B†476–væVDÖ7Ò&ööÆVâ†76–væVDÖ7æÖRÇÂ76–væVDÖ7W&ÂÇÂ76–væVDÖ7Fö¶Vâ“°¢–b††476–væVDÖ7bb‚76–væVDÖ7æÖSòçG&–Ò‚’ÇÂ76–væVDÖ7W&ÃòçG&–Ò‚’ÇÂ76–væVDÖ7Fö¶VãòçG&–Ò‚’’’°¢F‡&÷ræWrW'&÷"‚&76–væVBæF—fRÔ5ÆVæ6‚&–æF–ær—2–æ6ö×ÆWFR"“°¢Ð¢6öç7B76–væVDvFWv•V&Æ–4–BÒ76–væVDÖ7W&À¢òæWrU$Â†76–væVDÖ7W&Â’çF†æÖRæÖF6‚‚õåÂöÖ7ÂövFWv—5Âò…¶×¤Õ£Ó•òÕÒ²’Bò“òå³Ð¢¢VæFVf–æVC°¢–b††476–væVDÖ7bb76–væVDvFWv•V&Æ–4–B’°¢F‡&÷ræWrW'&÷"‚&76–væVBæF—fRÔ5vFWv’F‚—2–çfÆ–B"“°¢Ð¢6öç7Bf—'7E'G”öæÇ’Ò–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&w&öµö&÷B#°¢6öç7B×W6U'VçF–ÖRÒ–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&×W6R#°¢ÆWBGW&&ÆU7FFS¢&WGW&åG—SÇG—Vöb&VDGW&&ÆU7FFSâÂVæFVf–æVC°¢ÆWBÇVv–åF6´÷væW#¢&WGW&åG—SÇG—Vöb&W&UÇVv–åF6´÷væW#âÂVæFVf–æVC°¢6öç7BV&Ç•ÇVv–åF6´÷væW"ÒÇVv–åF6²bb&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"bb–çWBæ&Vv–å&WF–æVE'VäGF6†ÖVç@¢bb–çWBç&WF–æVEÇVv–åF6´÷væW"bb–çWBç&VÖ÷FUv&Õ&V6÷fW'’bb–çWBç&W7F'E&V6÷fW'’bb–çWBç&W&U'VææW$Vçf—&öæÖVç@¢òÇVv–åF6´÷væW"Ò&W&UÇVv–åF6´÷væW"‚’çF†Vâ‡&W&VBÓâ²–çWBæ&Vv–å&WF–æVE'VäGF6†ÖVçB‚“²&WGW&â&W&VC²Ò¢¢VæFVf–æVC°¢6öç7B°¢À¢&W&VEv¶T6öÖÖVçG2À¢&W&VE&Wf–Wu'VâÀ¢&W&VDVçf—&öæÖVçBÀ¢&W&VD76–væVDÖ7À¢&W&VEÇVv–åF6´÷væW"À¢&W&VDF÷DGF6†ÖVçD7F÷"À¢&W&VD×W6TWF†÷&—¦–æuW6W$–BÀ¢ÒÒv—B&öÖ—6RæÆÅ6WGFÆVB…°¢''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öà¢ò&V‡–G&FU–ææVD–ç7G'V7F–öä76WB†–çWBæF"Â–çWBæW†V7WF–öâæ&–æF–ærÂ–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡B’æ6F6‚‚‚’ÓâVæFVf–æVB¢¢&öÖ—6Rç&W6öÇfR‡VæFVf–æVB’À¢–çWBç&U&W6öÇfVEv¶T6öÖÖVçG0¢ò&öÖ—6Rç&W6öÇfR†–çWBç&U&W6öÇfVEv¶T6öÖÖVçG2çfÇVR¢¢F–ÖT6öçG&öÆÆW"‚'v¶Uö&–æF–ær"Â‚’Óâ&W6öÇfT7W'&VçEv¶T6öÖÖVçG4&–æF–ær€¢–çWBæF"À¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢’’À¢–çWBæF"ç6VÆV7B‡²6öçFW‡E6æ6†÷C¢†V'F&VE'Vç2æ6öçFW‡E6æ6†÷BÒ¢æg&öÒ††V'F&VE'Vç2’çv†W&R†æB€¢W††V'F&VE'Vç2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢W††V'F&VE'Vç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢’’æÆ–Ö—Bƒ’çF†Vâ‚‡&÷w2’Óâ&÷w5³Ò’À¢&öÖ—6Rç&W6öÇfR‚’çF†Vâ‚‚’Óâ–çWBç&W&U'VææW$Vçf—&öæÖVçCòâ‚’óò–çWBç'VææW$Vçf—&öæÖVçB’À¢&öÖ—6Rç&W6öÇfR‚’çF†Vâ‚‚’Óâf—'7E'G”öæÇ’bb×W6U'VçF–ÖRbb76–væVDÖ7W&Âbb76–væVDÖ7Fö¶Và¢òF–ÖT6öçG&öÆÆW"‚&76–væVEöÖ7"Â‚’Óâv—F…FööÄF—66÷fW'•66÷R€¢–çWBæF"À¢°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢vVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢ÒÀ¢‚’Óâ7&VFT76–væVDÖ7FööÇ2‡°¢vFWv“¢vWD76–væVDÖ7vFWv’†–çWBæF"’À¢vFWv•V&Æ–4–C¢76–væVDvFWv•V&Æ–4–BÀ¢&V&W%Fö¶Vã¢76–væVDÖ7Fö¶VâÀ¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢v÷&´ÖöFS¢–çWBæW†V7WF–öâçF6²çv÷&´ÖöFRÀ¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"ò²FVÆ—fW'“¢&öåöFVÖæB"26öç7BÒ¢·Ò’À¢Ò’À¢’¢¢VæFVf–æVB’À¢V&Ç•ÇVv–åF6´÷væW"À¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb ¢ò–çWBæF"ç6VÆV7B‡²6öæf–s¢vVçG2æFFW$6öæf–rÒ’æg&öÒ†vVçG2’çv†W&R†æB€¢W†vVçG2æ–BÂ–çWBæW†V7WF–öâæ&–æF–ærævVçD–B’ÂW†vVçG2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢’’æÆ–Ö—Bƒ’çF†Vâ‡&÷w2Óâ&÷w5³Ò¢¢&öÖ—6Rç&W6öÇfR‡VæFVf–æVB’À¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&×W6R ¢ò×W6U'VææW$'&ö¶W"†–çWBæF"’æWF†÷&—¦–æuW6W$–Df÷$&–æF–ær†–çWBæW†V7WF–öâç&÷f–FW"æ&–æF–ær¢¢&öÖ—6Rç&W6öÇfR‡VæFVf–æVB’À¢Ò“°¢6öç7B&VÆV6UVçW6VD76–væVDÖ7Ò‚’Óâ°¢–b‡&W&VD76–væVDÖ7ç7FGW2ÓÓÒ&gVÆf–ÆÆVB"’&W&VD76–væVDÖ7çfÇVSòæ6Æ÷6Sòâ‚“°¢Ó°¢–b‡&W&VEv¶T6öÖÖVçG2ç7FGW2ÓÓÒ'&V¦V7FVB"’²&VÆV6UVçW6VD76–væVDÖ7‚“²F‡&÷r&W&VEv¶T6öÖÖVçG2ç&V6öã²Ð¢–b‡&W&VE&Wf–Wu'Vâç7FGW2ÓÓÒ'&V¦V7FVB"’²&VÆV6UVçW6VD76–væVDÖ7‚“²F‡&÷r&W&VE&Wf–Wu'Vâç&V6öã²Ð¢6öç7B7W'&VçEv¶T6öÖÖVçG2Ò&W&VEv¶T6öÖÖVçG2çfÇVS°¢6öç7B&Wf–Wu'VâÒ&W&VE&Wf–Wu'VâçfÇVS°¢6öç7BæF—fU&Wf–WrÒ&VDæF—fU&Wf–Wt76–væÖVçD6öçFW‡B‡&Wf–Wu'Vãòæ6öçFW‡E6æ6†÷B“°¢–b†æF—fU&Wf–Wr’°¢&VÆV6UVçW6VD76–væVDÖ7‚“°¢–b‚v—BvWDæF—fU&Wf–Wt76–væÖVçB†–çWBæF"Â°¢ââæ–çWBæW†V7WF–öâæ&–æF–ærÂ6öçFW‡E6æ6†÷C¢æF—fU&Wf–WrÀ¢Ò’’F‡&÷ræWrW'&÷"‚&æF—fU÷&Wf–Wuö76–væÖVçEöæõöÆöævW%öf–Æ&ÆR"“°¢Ð¢–b‡&W&VDVçf—&öæÖVçBç7FGW2ÓÓÒ'&V¦V7FVB"’²&VÆV6UVçW6VD76–væVDÖ7‚“²F‡&÷r&W&VDVçf—&öæÖVçBç&V6öã²Ð¢–b‚æF—fU&Wf–Wrbb&W&VD76–væVDÖ7ç7FGW2ÓÓÒ'&V¦V7FVB"’F‡&÷r&W&VD76–væVDÖ7ç&V6öã°¢–b‡&W&VEÇVv–åF6´÷væW"ç7FGW2ÓÓÒ'&V¦V7FVB"’²&VÆV6UVçW6VD76–væVDÖ7‚“²F‡&÷r&W&VEÇVv–åF6´÷væW"ç&V6öã²Ð¢–b‡&W&VDF÷DGF6†ÖVçD7F÷"ç7FGW2ÓÓÒ'&V¦V7FVB"’²&VÆV6UVçW6VD76–væVDÖ7‚“²F‡&÷r&W&VDF÷DGF6†ÖVçD7F÷"ç&V6öã²Ð¢–b‡&W&VD×W6TWF†÷&—¦–æuW6W$–Bç7FGW2ÓÓÒ'&V¦V7FVB"’²&VÆV6UVçW6VD76–væVDÖ7‚“²F‡&÷r&W&VD×W6TWF†÷&—¦–æuW6W$–Bç&V6öã²Ð¢6öç7B'VææW$Vçf—&öæÖVçBÒ&W&VDVçf—&öæÖVçBçfÇVS°¢6öç7B76–væVDÖ7FööÇ2ÒæF—fU&Wf–WròVæFVf–æVB¢‡&W&VD76–væVDÖ7ç7FGW2ÓÓÒ&gVÆf–ÆÆVB"ò&W&VD76–væVDÖ7çfÇVR¢VæFVf–æVB“°¢6öç7BF÷DGF6†ÖVçD7F÷"Ò&W&VDF÷DGF6†ÖVçD7F÷"çfÇVS°¢6öç7B×W6TWF†÷&—¦–æuW6W$–BÒ&W&VD×W6TWF†÷&—¦–æuW6W$–BçfÇVS°¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢6öç7BWF†÷&—G’ÒæWrW&6Æ—'VææW%FööÄWF†÷&—G’†–çWBæF"Â°¢•W&Ã¢&W6öÇfTÆö6Å'VçF–ÖT•W&Â‚’À¢'VäGF6…&W6W'fVD'—FW3¢æF—fU'VäGF6…&W6W'fVD'—FW2†–çWBæW†V7WF–öâ’À¢&W7öç6–&–Æ—F–W4Væ&ÆVC¢–çWBç&W7öç6–&–Æ—F–W4Væ&ÆVBÓÓÒG'VRÀ¢âââ†æF—fU&Wf–Wrò²æF—fU&Wf–WrÒ¢·Ò’À¢6öææV7F÷$76–væÖVçG2À¢76–væVDÖ7FööÇ2À¢76–væVEFööÅ&W7VÇE&W6VçFF–öã¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"bb–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ&6ÆVFR ¢ò&6ÆVFR"¢VæFVf–æVBÀ¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢—77VT–C¢–çWBæW†V7WF–öâæ&–æF–æræ—77VT–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢vVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢–ææVDÖ7F–vW7C ¢''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öà¢ò–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡BæÖ7æF–vW7@¢¢VæFVf–æVBÀ¢v÷&´ÖöFS¢–çWBæW†V7WF–öâçF6²çv÷&´ÖöFRÀ¢'VçF–ÖT6öçFW‡C¢''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öâò–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡B¢VæFVf–æVBÀ¢v÷&·76T'&–FvS¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"bb–çWBæF÷Ev÷&·76U&ö÷BÀ¢F6´GF6†ÖVçE&VC¢F÷DGF6†ÖVçD7F÷#òæ6öæf–ræF÷DGF6†ÖVçD66W72ÓÓÒG'VRÀ¢F÷E'VçF–ÖS¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"À¢f—'7E'G”öæÇ’À¢×W6U'VçF–ÖRÀ¢W‡FW&æÄWF†÷&—¦–æuW6W$–C¢×W6TWF†÷&—¦–æuW6W$–BÀ¢76W'D'&–FvTWF†÷&—G“¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"ò†FF&6RÒ–çWBæF"’Óâ76W'DW‡FW&æÄæF—fU'VäWF†÷&—G’†–çWBæF"Â–çWBæW†V7WF–öâÂFF&6R’¢VæFVf–æVBÀ¢v÷&·76U&ö÷C¢6Æ÷VD'F–f7E&ö÷Bóò–çWBæF÷Ev÷&·76U&ö÷Bóò&VÖ÷FUF&vWCòç&VÖ÷FT7vBóò–çWBæW†V7WF–öâçv÷&·76Ræ7vBóòVæFVf–æVBÀ¢W†V7WF–öåF&vWD¶–æC¢F&vWBæ¶–æBÀ¢–ç7FÆÅ&VÖ÷FT'F–f7C¢ÇVv–åF6²bb&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW ¢ò7&VFT'F–f7D–ç7FÆÆW"‡&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ&VÖ÷FT6öÖÖæE'VææW"’¢VæFVf–æVBÀ¢–ÖvTvVæW&F–öã¢æF—fU&Wf–WrÇÂÇVv–åF6²òVæFVf–æV@¢¢–ÖvTvVæW&F–öä&–æF–ætf÷%'Vâ‡²&÷f–FW$¶–æC¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÂ6öçFW‡E6æ6†÷C¢&Wf–Wu'Vãòæ6öçFW‡E6æ6†÷BÒ’À¢&VE&VÖ÷FUv÷&·76Tf–ÆS¢ÇVv–åF6²bb&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW ¢ò†f–ÆR’Óâ&VEfW&–f–VE&VÖ÷FUv÷&·76Tf–ÆR‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Âv÷&·76U&ö÷C¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂââæf–ÆRÒ¢¢VæFVf–æVBÀ¢&VE&VÖ÷FT”f–ÆS¢ÇVv–åF6²bb&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW ¢ò†f–ÆUF‚ÂÖ„'—FW2’Óâ&VE&VÖ÷FUv÷&·76T”f–ÆR‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Âv÷&·76U&ö÷C¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂf–ÆUF‚ÂÖ„'—FW2Ò¢¢VæFVf–æVBÀ¢7G&VÕ&VÖ÷FT”f–ÆS¢ÇVv–åF6²bb&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW ¢ò†f–ÆUF‚ÂÖ„'—FW2Âöä'—FW5w&—GFVâ’Óà¢7G&VÕ&VÖ÷FUv÷&·76Tf–ÆUFõFV×‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢v÷&·76U&ö÷C¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢f–ÆUF‚À¢Ö„'—FW2À¢öä'—FW5w&—GFVâÀ¢Ò¢¢VæFVf–æVBÀ¢7W'&VçEv¶T6öÖÖVçG3¢7W'&VçEv¶T6öÖÖVçG2óòVæFVf–æVBÀ¢6†DGF6†ÖVçE&VE66÷S¢–çWBæ6†DGF6†ÖVçE&VE66÷RÀ¢7F÷F6´f÷%&V76–væÖVçC¢–çWBç7F÷F6´f÷%&V76–væÖVçBÀ¢7–æ4—77VTW‡FW&æÄö&¦V7G3¢–çWBç7–æ4—77VTW‡FW&æÄö&¦V7G2À¢VçVWVUv¶WW¢–çWBæVçVWVUv¶WWÀ¢Ò“°¢6öç7BWF†÷&—G”Wö6‚ÒæWr6W76–öäWF†÷&—G”Wö6‚€¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢WF†÷&—G’À¢–çWBçFööÅG&6RÀ¢–çWBæöä66÷VçF–ætWfVçBÀ¢6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B’À¢“°¢ÆWBG–æÖ–5FööÇ3¢v—FVCÀ¢&WGW&åG—SÅ6W76–öäWF†÷&—G”Wö6…²&FVf–æ—F–öç2%Óà¢ã°¢G'’°¢G–æÖ–5FööÇ2Òv—BF–ÖT6öçG&öÆÆW"‚'FööÅöWF†÷&—G’"Â‚’ÓâWF†÷&—G”Wö6‚æFVf–æ—F–öç2‚’“°¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢Ò6F6‚†W'&÷"’°¢WF†÷&—G”Wö6‚ç&Wfö¶R‚“°¢F‡&÷rW'&÷#°¢Ð¢6öç7B²&ö÷BÂGW&&ÆT–FVçF—G’ÂGW&&ÆT&–æF–ærÒÒGW&&ÆU7FFRóóÒ&VDGW&&ÆU7FFR‚“°¢6öç7B7FvVE&V6÷fW'’Ò–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢òv—BfW&–g•7FvVDGF6†ÖVçE&W7F'B†–çWB’¢çVÆÃ°¢6öç7B&WF–æVE7—7FVÔ–ç7G'V7F–öç2Ò–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢bb''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öà¢bb–çWBæW†V7WF–öâç66†VÖÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb ¢bb–çWBæW†V7WF–öâç66†VÖÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚ ¢ò–ç7V7E&WF–æVE'Vä–ç7G'V7F–öç2„¥4ôâç'6R‡&VD&÷VæFVDæF—fTf–ÆR€¢&W6öÇfR‡&ö÷BÂ&6öçG&öÂ×ÆæR"Â&6öçG&öÂ×ÆæR×7FFRæ§6öâ"’ÂäD•dUô4ôåE$ôÅõÄäUõ5DDUôÔ…ô%•DU2À¢&æF—fU÷'VææW%÷&V6÷fW'•ö–ç7G'V7F–öç5÷Væf–Æ&ÆR"’çFõ7G&–ær‚'WFc‚"’’Â°¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢'VçF–ÖT6öçFW‡DF–vW7C¢–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡Bævw&VvFTF–vW7BÀ¢âââ†–çWBçFööÅ&Vg&W6„öå&W7VÖRÓÓÒG'VP¢ò²'VçF–ÖT6öçFW‡DÖ7¢–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡BæÖ7Ð¢¢·Ò’À¢Ò¢¢VæFVf–æVC°¢–b‡&WF–æVE7—7FVÔ–ç7G'V7F–öç2ÓÓÒçVÆÂ’F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷&V6÷fW'•ö–ç7G'V7F–öç5÷Væf–Æ&ÆR"“°¢ÆWB7FvVE&V6÷fW'•VæF–ærÒ7FvVE&V6÷fW'’ÓÒçVÆÃ°¢6öç7B&V6÷fW'•W6vT–FVçF—G’Ò7FvVE&V6÷fW'“òç6÷W&6T–FVçF—G’óò–çWBç&VÖ÷FUv&Õ&V6÷fW'“òæ–FVçF—G’óòGW&&ÆT–FVçF—G“°¢6öç7B&V6÷fW'•W6vRÒ–çWBæöä66÷VçF–ætWfVçBbb&V6÷fW'•W6vT–FVçF—G¢ò7&VFTæF—fU&V6÷fW'•W6vTFVÆ—fW'’‡°¢F#¢–çWBæF"ÂW†V7WF–öã¢–çWBæW†V7WF–öâÂ6÷W&6T–FVçF—G“¢²ââç&V6÷fW'•W6vT–FVçF—G’ÒÀ¢ÖF6†W4W†V7WF–öã¢&Wf–÷W2Óâ–çWBç&VÖ÷FUv&Õ&V6÷fW'¢òÖF6†W5&VÖ÷FUv&ÔW†V7WF–öâ‡&Wf–÷W2Â–çWBæW†V7WF–öâÂ–çWBçFööÅ&Vg&W6„öå&W7VÖR¢¢æF—fU6W76–öå66÷T¶W’‡&Wf–÷W2’ÓÓÒæF—fU6W76–öå66÷T¶W’†–çWBæW†V7WF–öâ’b`¢æF—fU6W76–öä6öæf–tF–vW7B‡&Wf–÷W2ÂF&vWBæ¶–æB’ÓÓÒæF—fU6W76–öä6öæf–tF–vW7B†–çWBæW†V7WF–öâÂF&vWBæ¶–æB’À¢Ò¢¢VæFVf–æVC°¢6öç7B66÷VçF–æuG&ç7÷'D÷F–öç2Ò°¢öä66÷VçF–ætWfVçC¢–çWBæöä66÷VçF–ætWfVçBò7–æ2†WfVçC¢'WfVçB’Óâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öåöWF†÷&—G•÷Væf–Æ&ÆR"“°¢–b†–çWBç&VÖ÷FUv&Õ&V6÷fW'’bbWfVçBç'Vä–BÓÓÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–B’°¢–b‚&V6÷fW'•W6vR’F‡&÷ræWrW'&÷"‚&æF—fU÷&V6÷fW'•÷W6vU÷6÷W&6U÷Vç&÷fVâ"“°¢6öç7B6÷W&6RÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G“°¢v—B7W'&VçBæ66WE&V6÷fW'”66÷VçF–ætWfVçB†WfVçBÂ‚’Óâ&V6÷fW'•W6vR†WfVçBÂ°¢'VææW$–ç7Fæ6T–C¢6÷W&6Rç'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢6÷W&6RæVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢6÷W&6Rç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢6÷W&6Rææ÷&ÖÆ—¦VE6W76–öä–BÀ¢GW&ä–C¢6÷W&6RçGW&ä–BÂ—FVÔ–C¢6÷W&6Ræ—FVÔ–BÀ¢Ò’“°¢&WGW&ã°¢Ð¢v—B7W'&VçBæ66WD66÷VçF–ætWfVçB†WfVçB“°¢Ò¢VæFVf–æVBÀ¢öå&V6÷fW'”66÷VçF–ætWfVçC¢–çWBæöä66÷VçF–ætWfVçBò7–æ2†WfVçC¢'WfVçBÂ6÷W&6S¢&ÖWFW'3ÄæöäçVÆÆ&ÆSÇG—Vöb&V6÷fW'•W6vSãå³Ò’Óâ°¢òòöæÇ’W6vRæVVG2&÷fVâ&V6÷fW'’6÷W&6RâÆ–fV7–6ÆRWfVçBF†@¢òòf–Ç2†W&R6Æ÷6W2F†R'VææW"6öææV7F–öâv—F†÷WBâ4²ÂæBF†P¢òò'VææW"F†Vâ&WÆ—2F†BWfVçBv—F†÷WBVæBà¢–b‚—4æF—fUW6vT66÷VçF–ætWfVçB†WfVçB’’&WGW&ã°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷&V6÷fW'•÷W6vU÷6÷W&6U÷Vç&÷fVâ"“°¢v—B7W'&VçBæ66WE&V6÷fW'”66÷VçF–ætWfVçB†WfVçBÂ‚’Óâ°¢–b‚&V6÷fW'•W6vR’F‡&÷ræWrW'&÷"‚&æF—fU÷&V6÷fW'•÷W6vU÷6÷W&6U÷Vç&÷fVâ"“°¢&WGW&â&V6÷fW'•W6vR†WfVçBÂ6÷W&6R“°¢Ò“°¢Ò¢VæFVf–æVBÀ¢Ó°¢6öç7BVffV7F—fU'VææW$–ç7Fæ6T–BÐ¢GW&&ÆT&–æF–æsòç'VææW$–ç7Fæ6T–Bóò–çWBç'VææW$–ç7Fæ6T–C°¢6öç7BVffV7F—fTVçf—&öæÖVçDÆV6T–BÐ¢‡ÇVv–åF6²ò&VÖ÷FUF&vWCòæÆV6T–B¢VæFVf–æVB’óòGW&&ÆT&–æF–æsòæVçf—&öæÖVçDÆV6T–Bóð¢–çWBæGW&&ÆTVçf—&öæÖVçDÆV6T–Bóð¢–çWBæW†V7WF–öâæ&–æF–æræW†V7WF–öåv÷&·76T–C°¢Ö¶F—%7–æ2‡&ö÷BÂ²&V7W'6—fS¢G'VRÂÖöFS¢ósÒ“°¢gVæ7F–öâ&VDGW&&ÆU7FFR‚’°¢6öç7B&ö÷BÒ'VææW&E7FFU&ö÷B†–çWBæW†V7WF–öâ“°¢6öç7BGW&&ÆT–FVçF—G’Ò&VE'VææW&DGW&&ÆT–FVçF—G’‡&ö÷B“°¢6öç7BGW&&ÆT&–æF–ærÒ&WF–æVEG&ç6—F–öà¢òÆöE'VææW&DGW&&ÆT&–æF–ær†–çWBæW†V7WF–öâÂ&WF–æVEG&ç6—F–öâ¢¢GW&&ÆT–FVçF—G”ÖF6†W56W76–öâ†GW&&ÆT–FVçF—G’Â–çWBæW†V7WF–öâ¢òGW&&ÆT–FVçF—G¢¢çVÆÃ°¢&WGW&â²&ö÷BÂGW&&ÆT–FVçF—G’ÂGW&&ÆT&–æF–ærÓ°¢Ð¢7–æ2gVæ7F–öâ&W&UÇVv–åF6´÷væW"‚’°¢–b‚ÇVv–åF6²ÇÂ&VÖ÷FUF&vWCòçG&ç7÷'BÓÒ'6æF&÷‚"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"’°¢F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"F6·2&WV—&Rv÷&·76R6W76–öâ"“°¢Ð¢6öç7B²&ö÷BÂGW&&ÆT–FVçF—G’ÂGW&&ÆT&–æF–ærÒÒGW&&ÆU7FFRóóÒ&VDGW&&ÆU7FFR‚“°¢6öç7B&÷f–FW"Ò–çWBæW†V7WF–öâç&÷f–FW#°¢–b‡&÷f–FW"æ¶–æBÓÒ&6öFW‚"bb&÷f–FW"æ¶–æBÓÒ&÷Væ6öFR"bb&÷f–FW"æ¶–æBÓÒ&7‚"’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"F6·2&WV—&Rv÷&·76R†&æW72"“°¢–b†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""’°¢v—B76W'EÇVv–åF6µ&VGF6†ÖVçD&–æF–ær†–çWBÂ&VÖ÷FUF&vWBÂGW&&ÆT&–æF–æròGW&&ÆT–FVçF—G’¢çVÆÂ“°¢Ð¢ÆWB&–÷$FW67&—F–öâÒ–çWBçÇVv–åF6´FW67&—F–öãòçF6´–BÓÓÒ&VÖ÷FUF&vWBç6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–@¢ò–çWBçÇVv–åF6´FW67&—F–öâ¢VæFVf–æVC°¢–b‡&VÖ÷FUF&vWBç6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"bbGW&&ÆT&–æF–ærbb–çWBç&WF–æVEÇVv–åF6´÷væW"bb–çWBç&VÖ÷FUv&Õ&V6÷fW'¢bb–çWBç&VÆVæ6…&VÆV6VB’°¢òòæWrÆöv–6Â6W76–öâ†–æ6ÇVF–ærg&W6‚&WG&–W2’6ææ÷B–æ†W&—BF†RöÆB&ö6W72WF†÷&—G’à¢v—BÇVv–åF6²‡¶¶–æC¢'7F÷'Ò“°¢6öç7B7F÷VCÖVçf—&öæÖVçEF6µ&W7VÇE66†VÖç'6R†v—BÇVv–åF6²‡¶¶–æC¢'7FGW2'Ò’“°¢–b‡7F÷VBæ¶–æBÓÒ'7FGW2"ÇÂ7F÷VBæW†V7WF–öå7F÷VBÓ×G'VR’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"FW&Ö–æF–öâ—2Væ6öæf—&ÖVC²&V6öæ6–ÆRF†R6fVBF6²"“°¢v—BÇVv–åF6²‡¶¶–æC¢&6ö×ÆWFR'Ò“°¢&–÷$FW67&—F–öâÒVæFVf–æVC°¢Ð¢6öç7BFW67&—F–öâÒ&–÷$FW67&—F–öâóòVçf—&öæÖVçEF6µ&W7VÇE66†VÖç'6R†v—BÇVv–åF6²‡²¶–æC¢&FW67&–&R"Ò’“°¢–b†FW67&—F–öâæ¶–æBÓÒ&FW67&—F–öâ"ÇÂFW67&—F–öâæÆVæ6…&W&F–öåfW'6–öâÓÒÇÂFW67&—F–öâç&ö¦V7DWF„6†V6µfW'6–öâÓÒ’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"ÆVæ6‚&W&F–öâcVæf–Æ&ÆR"“°¢6öç7B6fVBÒGW&&ÆT&–æF–æròGW&&ÆT–FVçF—G’2'VææW&DGW&&ÆT–FVçF—G’¢VæFVf–æVC°¢6öç7B&–÷"Ò6fVBò°¢'VææW$–ç7Fæ6T–C¢6fVBç'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢6fVBæVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢6fVBç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢6fVBææ÷&ÖÆ—¦VE6W76–öä–BÀ¢GW&ä–C¢G—Vöb6fVBçGW&ä–BÓÓÒ'7G&–ær"ò6fVBçGW&ä–B¢""À¢—FVÔ–C¢G—Vöb6fVBæ—FVÔ–BÓÓÒ'7G&–ær"ò6fVBæ—FVÔ–B¢""À¢Ò¢VæFVf–æVC°¢6öç7B&WF–æVD÷væW"Ò–çWBç&WF–æVEÇVv–åF6´÷væW#°¢6öç7BF÷F–ærÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'’ÓÒVæFVf–æVBÇÂ–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW"#°¢6öç7BF÷F–öä–FVçF—G’Ò–çWBç&VÖ÷FUv&Õ&V6÷fW'’ò°¢'VææW$–ç7Fæ6T–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçDÆV6T–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’æVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–BÀ¢GW&ä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’çGW&ä–BÂ—FVÔ–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’æ—FVÔ–BÀ¢Ò¢VæFVf–æVC° ¢6öç7B&W7VÖTg&öÒÒ&WF–æVD÷væW"bbF÷F–ærbb–çWBç&VÆVæ6…&VÆV6VBbb&–÷"bb&–÷"æVçf—&öæÖVçDÆV6T–BÓÒ&VÖ÷FUF&vWBæÆV6T–@¢òv—B&W6öÇfUÇVv–åF6µ&W7VÖR†–çWBæF"Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢ÆV6T–C¢&VÖ÷FUF&vWBæÆV6T–BÂ&–÷$–FVçF—G“¢&–÷"Ò’¢VæFVf–æVC°¢–b‡&÷f–FW"æ¶–æBÓÓÒ&7‚"bb&÷f–FW"ævVçBÓÓÒ&çF–w&f—G’"’°¢6öç7B&VgW6ÂÒçF–w&f—G”6öææV7F–öå&VgW6Â‡°¢”¶W“¢&ööÆVâ†–çWBç'VææW$Vçf—&öæÖVçCòätTÔ”ä•ô•ô´U“òçG&–Ò‚’’À¢&VÖ÷FS¢G'VRÀ¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢&VÆV6UVæF–æs¢çF–w&f—G•&VÆV6UVæF–ær‚’À¢&VÖ÷FT6æF–FFTFÖ—GFVC¢fÇ6RÀ¢Ò“°¢–b‡&VgW6Â’F‡&÷ræWrçF–w&f—G”6öææV7F–öä6öæf–wW&F–öäW'&÷"‡&VgW6Â“°¢Ð¢6öç7B†&æW72Ò&÷f–FW"æ¶–æBÓÓÒ&7‚"ò&÷f–FW"ævVçB¢&÷f–FW"æ¶–æC°¢6öç7B7&VFVçF–Ç2Òv—B&W&UÇVv–å'VææW$7&VFVçF–Ç2‡°¢&÷f–FW#¢†&æW72À¢–FVçF—G“¢–çWBæÖævVD”7&VFVçF–Ä–FVçF—G’Â66÷VçD–FVçF—G“¢–çWBæÖævVD”66÷VçD–FVçF—G’À¢†öÖS¢–çWBæÖævVD”7&VFVçF–Ä†öÖRÂVçf—&öæÖVçC¢–çWBç'VææW$Vçf—&öæÖVçBóò·ÒÀ¢Ò“°¢–b†7&VFVçF–Ç2çw&—FV&6²bb‚–çWBæÖævVD”7&VFVçF–Åw&—FV&6°¢ÇÂ&ööÆVâ†7&VFVçF–Ç2çw&—FV&6²ç&WV—&W4vöövÆTvVæW&F–öâ’ÓÒ&ööÆVâ†–çWBæÖævVD”7&VFVçF–Åw&—FV&6²ævöövÆR’’’°¢F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"7&VFVçF–Âw&—FV&6²WF†÷&—G’Væf–Æ&ÆR"“°¢Ð¢òò6ÖRÖÆV6R&V6÷fW'’Ç&VG’†2w&—FV&6²&–æF–ærâ÷'F&ÆRÖ÷fR7&VFW2æWrÆV6Rà¢–b‚‚F÷F–ærÇÂ–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç÷'F&ÆU6÷W&6UF6´–B’bb–çWBæÖævVD”7&VFVçF–Åw&—FV&6²bb7&VFVçF–Ç2æ66÷VçD–FVçF—G’’°¢–b‚&VÖ÷FUF&vWBæÆV6T–B’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"7&VFVçF–ÂÆV6RVæf–Æ&ÆR"“°¢v—B&Vv—7FW%ÇVv–åF6´7&VFVçF–Ä†æFöfb†–çWBæF"Â²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂÆV6T–C¢&VÖ÷FUF&vWBæÆV6T–BÒÀ¢7&VFVçF–Ç2æ66÷VçD–FVçF—G’Â–çWBæÖævVD”7&VFVçF–Åw&—FV&6²À¢7&VFVçF–Ç2æ7&VFVçF–ÃòçG—RÓÓÒ&WF‚Öf–ÆR"ò7&VFVçF–Ç2æ7&VFVçF–Âç&÷f–FW"¢VæFVf–æVB“°¢Ð¢6öç7BF6´6öæf–wW&VDVçf—&öæÖVçBÒÇVv–åF6´6öæf–wW&VDVçf—&öæÖVçB†–çWBç'VææW$Vçf—&öæÖVçB“°¢–b†FW67&—F–öâæ6öæf–wW&VDVçf—&öæÖVçEfW'6–öâÓÒbbö&¦V7Bæ¶W—2‡F6´6öæf–wW&VDVçf—&öæÖVçB’æÆVæwF‚â’°¢v—B–çWBæöäÆösòâ‚'7FFW'""Â·W&6Æ—ÒF†RVçf—&öæÖVçBÇVv–âFöW2æ÷B7W÷'B6öæf–wW&VBVçf—&öæÖVçBf&–&ÆW2âF†W6Rf&–&ÆW2vW&Ræ÷B6WC¢G°¢ö&¦V7Bæ¶W—2‡F6´6öæf–wW&VDVçf—&öæÖVçB’ç6÷'B‚’æ¦ö–â‚"Â"—ÒâWFFRF†RÇVv–âFòFVÆ—fW"F†VÒåÆæ“°¢Ð¢6öç7B÷væW$–çWC¢&ÖWFW'3ÇG—Vöb7&VFUÇVv–å'VææW%F6´÷væW#å³ÒÒ²ââæ7&VFVçF–Ç2ÂF6´–C¢FW67&—F–öâçF6´–BÀ¢W†V7WF–öä6öçFW‡C¢–çWBæW†V7WF–öä6öçFW‡CòçÇVv–å7W÷'FVBò–çWBæW†V7WF–öä6öçFW‡B¢VæFVf–æVBÀ¢òòv&Ò&WF—&VÖVçB6â÷WFÆ—fRF†R'Vâw2FV×÷&'’7&VFVçF–Â†öÖS²6ö×ÆWFRW6W2F†RGW&&ÆR†æFöfbà¢öä7&VFVçF–Ç3¢–çWBæÖævVD”7&VFVçF–Åw&—FV&6²ÇÂ–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò"òVæFVf–æVB¢7&VFVçF–Ç2æöä7&VFVçF–Ç2À¢öä7&VFVçF–Ç5WFFVC¢WfVçBÓâVæDæF—fT7&VFVçF–ÅWFFR†–çWBæF"Â°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂvVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢'VææW$–ç7Fæ6T–C¢F÷F–öä–FVçF—G“òç'VææW$–ç7Fæ6T–Bóò&–÷#òç'VææW$–ç7Fæ6T–BóòVffV7F—fU'VææW$–ç7Fæ6T–BÀ¢WfVçBÀ¢Æ—fUw&—FV&6³¢7&VFVçF–Ç2çw&—FV&6³òæÖöFRÓÓÒ&Æ—fR"ò°¢&÷f–FW#¢†&æW72À¢7–æ6‡&öæ—¦S¢‚’Óâ7–æ5ÇVv–åF6´7&VFVçF–Ä†æFöfb†–çWBæF"Â°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂÆV6T–C¢&VÖ÷FUF&vWBæÆV6T–BÂW‡V7FVEF6´–C¢FW67&—F–öâçF6´–BÀ¢ÒÂ7–æ266÷VçD–FVçF—G’Óâ°¢6öç7B6æ6†÷BÒVçf—&öæÖVçEF6µ&W7VÇE66†VÖç'6R†v—BÇVv–åF6²‡²¶–æC¢&7&VFVçF–Ç2"Â66÷VçD–FVçF—G’ÒÂ²W‡V7FVEF6´–C¢FW67&—F–öâçF6´–BÒ’“°¢–b‡6æ6†÷Bæ¶–æBÓÒ&7&VFVçF–Ç2"’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"7&VFVçF–Â6æ6†÷BVæf–Æ&ÆR"“°¢&WGW&â6æ6†÷Bæ7&VFVçF–Ã°¢Ò’À¢Ò¢VæFVf–æVBÀ¢Ò’À¢v&ÕF6µfW'6–öã¢FW67&—F–öâçv&ÕF6µfW'6–öâÀ¢v—F‡V$7&VFVçF–Ä'&ö¶W%fW'6–öã¢FW67&—F–öâæv—F‡V$7&VFVçF–Ä'&ö¶W%fW'6–öâÀ¢6öæf–wW&VDVçf—&öæÖVçEfW'6–öã¢FW67&—F–öâæ6öæf–wW&VDVçf—&öæÖVçEfW'6–öâÀ¢6öæf–wW&VDVçf—&öæÖVçC¢F6´6öæf–wW&VDVçf—&öæÖVçBÀ¢&VÆV6U&W7VÖUfW'6–öã¢FW67&—F–öâç&VÆV6U&W7VÖUfW'6–öâÀ¢&W7VÖTÆVæ6„–çWG5fW'6–öã¢FW67&—F–öâç&W7VÖTÆVæ6„–çWG5fW'6–öâÀ¢&W7VÖU&VÆVæ6†VE'VææW%fW'6–öã¢FW67&—F–öâç&W7VÖU&VÆVæ6†VE'VææW%fW'6–öâÀ¢&W7VÖT–FVçF—G•fW'6–öã¢FW67&—F–öâç&W7VÖT–FVçF—G•fW'6–öâÀ¢&VÆVæ6ƒ¢–çWBç&VÆVæ6…&VÆV6VBÀ¢ÆVæ6„F–vW7EfW'6–öã¢FW67&—F–öâæÆVæ6„F–vW7EfW'6–öâÀ¢WF†÷&—G•'Vä–C¢FW67&—F–öâç&VÆV6U&W7VÖUfW'6–öâÓÓÒò–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B¢VæFVf–æVBÀ¢&VÆV6VE6÷W&6S¢–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç&VÆV6VE6÷W&6RÀ¢&VÆV6VE6÷W&6U'VææW#¢–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç&VÆV6VE6÷W&6U'VææW"À¢6W76–öä†æFöfc¢–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç÷'F&ÆU6÷W&6UF6´–BÀ¢F÷D–FVçF—G“¢F÷F–öä–FVçF—G’óò†F÷F–ærbb&–÷"ò°¢'VææW$–ç7Fæ6T–C¢&–÷"ç'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢&–÷"æVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢&–÷"ç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢&–÷"ææ÷&ÖÆ—¦VE6W76–öä–BÀ¢GW&ä–C¢&–÷"çGW&ä–Bóò""Â—FVÔ–C¢&–÷"æ—FVÔ–Bóò""À¢Ò¢VæFVf–æVB’Â&ö¦V7DWF„6†V6µfW'6–öã¢FW67&—F–öâç&ö¦V7DWF„6†V6µfW'6–öâÂF6³¢ÇVv–åF6²Â&ö¦V7D–G3¢&VÖ÷FUF&vWBç'VææW%F6µ&ö¦V7D–G2óòµÒÀ¢†&æW72Â&W7VÖTg&öÒÂ&–÷$–FVçF—G“¢&–÷"ò°¢'VææW$–ç7Fæ6T–C¢&–÷"ç'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢&–÷"æVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢&–÷"ç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢&–÷"ææ÷&ÖÆ—¦VE6W76–öä–BÀ¢GW&ä–C¢G—Vöb&–÷"çGW&ä–BÓÓÒ'7G&–ær"ò&–÷"çGW&ä–B¢""À¢—FVÔ–C¢G—Vöb&–÷"æ—FVÔ–BÓÓÒ'7G&–ær"ò&–÷"æ—FVÔ–B¢""À¢Ò¢VæFVf–æVBÀ¢7&VFVçF–Ä–FVçF—G“¢–çWBæÖævVD”7&VFVçF–Ä–FVçF—G’À¢öå6W76–öå&WF–æVC¢7–æ27FFRÓâ°¢v—B–çWBæF"çG&ç67F–öâ†7–æ2G‚Óâ°¢6öç7B6fVBÒv—BG‚çWFFR†Vçf—&öæÖVçDÆV6W2’ç6WB‡²ÖWFFF¢7Æ6öÆW66R‚G¶Vçf—&öæÖVçDÆV6W2æÖWFFFÒÂw·Òs£¦§6öæ"’ÇÂG´¥4ôâç7G&–æv–g’‡°¢'VææW%F6µ6W76–öå&WF–æVC¢G'VRÂ'VææW%F6´–FVçF—G“¢°¢'VææW$–C¢7FFRç'VææW$–ç7Fæ6T–BÂÆV6T–C¢7FFRæVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢7FFRç'Vä–BÂ6W76–öä–C¢7FFRææ÷&ÖÆ—¦VE6W76–öä–BÂGW&ä–C¢7FFRçGW&ä–BÂ—FVÔ–C¢7FFRæ—FVÔ–BÀ¢ÒÀ¢Ò—Ó£¦§6öæ&Ò¢çv†W&R†æB†W†Vçf—&öæÖVçDÆV6W2æ–BÂ&VÖ÷FUF&vWBæÆV6T–B’ÂW†Vçf—&öæÖVçDÆV6W2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W†Vçf—&öæÖVçDÆV6W2ç&÷f–FW$ÆV6T–BÂFW67&—F–öâçF6´–B’’’ç&WGW&æ–ær‡²–C¢Vçf—&öæÖVçDÆV6W2æ–BÒ“°¢–b‡6fVBæÆVæwF‚ÓÒ’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"‡—6–6ÂF6²6†ævVB"“°¢òò¶VWF†RÆV6R&÷rÆö6¶VBVçF–Â—G2Æö6Â6†V6·ö–çB†2&VVâ6fVBà¢6fUÇVv–å'VææW$6†V6·ö–çB‡&ö÷BÂ7FFRÂ7FFR“°¢Ò“°¢ÒÂöäF—7F6†VC¢–çWBæöåF6´F—7F6†VBÀ¢Ö&VGF6†ÖVçDW'&÷#¢W'&÷"Óâv—F…&VÖ÷FU'VææW%GW&å&ööb†W'&÷"Â&ö÷B’À¢Ó°¢–b†–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç&VÆV6VE6÷W&6RbbFW67&—F–öâç&VÆV6U&W7VÖUfW'6–öâÓÒ’F‡&÷ræWrW'&÷"‚%ÇVv–â'VææW"&VÆV6R÷&W7VÖRVæf–Æ&ÆR"“°¢–b†–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÓÓÒ'v&Ò"bb‚7&VFVçF–Ç2æ66÷VçD–FVçF—G’ÇÂFW67&—F–öâçv&ÕF6µfW'6–öâÓÒ’’F‡&÷ræWrW'&÷"‚%ÇVv–âv&ÒF6²6&–Æ—G’÷"66÷VçBVæf–Æ&ÆR"“°¢6öç7B÷væW"Ò&WF–æVD÷væW"óò7&VFUÇVv–å'VææW%F6´÷væW"†÷væW$–çWB“°¢–b‡&WF–æVD÷væW"’&WF–æVD÷væW"ç&V&–æB†÷væW$–çWB“°¢–çWBæöåÇVv–åF6´÷væW#òâ†÷væW"“°¢&WGW&â²&÷f–FW"ÂFW67&—F–öâÂ&–÷"ÂF÷F–öä–FVçF—G’ÂF÷F–ærÂ÷væW"Ó°¢Ð¢–b‡ÇVv–åF6²bb&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"bb–çWBæW†V7WF–öâç66†VÖÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"bb–çWBæW†V7WF–öâç66†VÖÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"’°¢6öç7B²&÷f–FW"ÂFW67&—F–öâÂ&–÷"ÂF÷F–öä–FVçF—G’ÂF÷F–ærÂ÷væW"ÒÒv—B‡ÇVv–åF6´÷væW"óóÒ&W&UÇVv–åF6´÷væW"‚’“°¢–b†FW67&—F–öâçv÷&·76Tf–ÆU&VEfW'6–öâÓÓÒ’°¢WF†÷&—G’æ&–æF–ærç&VE&VÖ÷FT”f–ÆRÒ÷væW"ç&VEv÷&·76Tf–ÆS°¢WF†÷&—G’æ&–æF–ærç&VE&VÖ÷FUF6´f–ÆRÒf–ÆRÓâ÷væW"ç&VEv÷&·76Tf–ÆR†f–ÆRæ6öçFVçE&VbÂf–ÆRæ'—FU6—¦R“°¢Ð¢òòF†RÇVv–âw27&VFRÖöæÇ’v÷&·76R6†ææVÂ—2F†RöæÇ’fW&–f–VB–ç7FÆÂF‚–çFð¢òò—G2F6²v÷&·76S²v—F†÷WB—BF†R'Vâ—2æWfW"öffW&VBF÷væÆöEö'F–f7Bà¢–b†FW67&—F–öâçv÷&·76Tf–ÆUw&—FUfW'6–öâÓÓÒ’°¢WF†÷&—G’æ&–æF–æræ–ç7FÆÅ&VÖ÷FT'F–f7BÒ7&VFUÇVv–ä'F–f7D–ç7FÆÆW"†÷væW"çw&—FUv÷&·76Tf–ÆR“°¢Ð¢–b†FW67&—F–öâçv÷&·76Tf–ÆU&VEfW'6–öâÓÓÒÇÂFW67&—F–öâçv÷&·76Tf–ÆUw&—FUfW'6–öâÓÓÒ’°¢G–æÖ–5FööÇ2Òv—BWF†÷&—G”Wö6‚æFVf–æ—F–öç2‚“°¢Ð¢6öç7BW†V7WFUFööÂÒ†6ÆÃ¢&ÖWFW'3Å6W76–öäWF†÷&—G”Wö6…²&W†V7WFR%Óå³Ò’Óâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷FööÅöWF†÷&—G•÷Væf–Æ&ÆR"“°¢&WGW&â7W'&VçBæW†V7WFR†6ÆÂ“°¢Ó°¢6öç7B&6¶VæBÒ7&VFTæF—fU6W76–öä&6¶VæB†–çWBæW†V7WF–öâÂ°¢&WF–æVE7—7FVÔ–ç7G'V7F–öç2À¢òòF†RÇVv–â&W6öÇfW2F†RdÒF—&V7F÷'’v†–ÆR&W&–ærF†RÆVæ6‚â6÷&R¶VW0¢òò—G2†÷7BVçf—&öæÖVçB÷WBöbF†RÇVv–âæB&V6÷&G2F†R&W&VBF—&V7F÷'’à¢'VææW$–ç7Fæ6T–C¢&–÷#òç'VææW$–ç7Fæ6T–BóòVffV7F—fU'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçC¢·ÒÀ¢v÷&¶–ætF—&V7F÷'”WF†÷&—G“¢''VææW%÷&W&VEöÆVæ6‚"ÂG–æÖ–5FööÇ2ÂG–æÖ–5FööÄ†æFÆW#¢W†V7WFUFööÂÀ¢6ö×ÆWF–öäfVVF&6³¢7–æ2&W7VÇBÓâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷FööÅöWF†÷&—G•÷Væf–Æ&ÆR"“°¢v—B7W'&VçBæFVf–æ—F–öç2‚“°¢&WGW&âæF—fT6ö×ÆWF–öäfVVF&6²†–çWBæF"Â7W'&VçBç'Vä–BÂ&W7VÇB“°¢ÒÀ¢6öFW…G&ç7÷'Df7F÷'“¢&V6÷fW'’Óâ7&VFU'VææW&D6öFW…G&ç7÷'B‡²&÷f–FW#¢&÷f–FW"æ¶–æBÂ7FFTF—&V7F÷'“¢&ö÷BÀ¢ââæ66÷VçF–æuG&ç7÷'D÷F–öç2À¢âââ†–çWBç&V6÷fW'•W'÷6RÓÓÒ'7F÷ö6ÆVçW"ò²&V6÷fW'•W'÷6S¢'7F÷ö6ÆVçW"26öç7BÒ¢·Ò’À¢ÖV7W&T÷W&F–öã¢&ö6W72æVçbäõDTÅôU…õ%DU%ôõDÅôTäEô”åCòçG&–Ò‚’òÖV7W&U'VææW$÷W&F–öâ¢VæFVf–æVBÀ¢&V6÷&EF–Ö–æu&V6V—C¢&ö6W72æVçbäõDTÅôU…õ%DU%ôõDÅôTäEô”åCòçG&–Ò‚’ò&V6÷&E'VææW%F–Ö–æu&V6V—B¢VæFVf–æVBÀ¢ââæ÷væW"æG&—fW"ÂvWBWF†÷&—G•'Vä–B‚’²&WGW&â÷væW"æG&—fW"æWF†÷&—G•'Vä–C²ÒÂ'VææW$'F–f7C¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7BóòFW67&—F–öâç'VææW"À¢öä7&VFVçF–Ç5WFFVC¢WfVçBÓâ÷væW"æ7&VFVçF–Ç5WFFVB†WfVçB’À¢6öçG&öÅÆæU&Vv—7G&F–öã¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6Rò7–æ2†WF†÷&—G’Â–FVçF—G’Â6–væÂ’Óâ°¢v—BæF—fU'VææW$6†V6·ö–çE&Vv—7G&F–öâ‡°¢ââææF—fU'VææW$6†V6·ö–çEW'6—7FVæ6R†–çWBæF"Â–çWBæ6öçG&öÆÆW%W'6—7FVæ6Ræ&ö÷D–BÀ¢‚’Óâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷FööÅöWF†÷&—G•÷Væf–Æ&ÆR"“°¢&WGW&â7W'&VçBç'Vä–C°¢ÒÂFWF6„æF—fU6W76–öç4f÷%&W7F'B’À¢&–æF–æs¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢Ò’†WF†÷&—G’Â–FVçF—G’“°¢&WGW&â÷væW"æG&—fW"æ6öçG&öÅÆæU&Vv—7G&F–öâ†WF†÷&—G’Â–FVçF—G’Â6–væÂ“°¢Ò¢÷væW"æG&—fW"æ6öçG&öÅÆæU&Vv—7G&F–öâÀ¢&V6÷fW%6VÖçF–5FööÄ–çWC¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6Rò6ÆÂÓâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçBÇÂ7W'&VçBç'Vä–BÓÒ6ÆÂæ6÷'&VÆF–öâç'Vä–B’F‡&÷ræWrW'&÷"‚&æF—fU÷FööÅöWF†÷&—G•öWö6…÷&Wfö¶VB"“°¢&WGW&â7W'&VçBç&V6÷fW"‡²FööÃ¢6ÆÂæ÷W&F–öä–BÂ6ÆÄ–C¢6ÆÂæ6ÆÄ–BÂ&wVÖVçG3¢6ÆÂæ–çWBÒÂ6ÆÂæFÖ—76–öâ“°¢Ò¢VæFVf–æVBÀ¢âââ‡&÷f–FW"æ¶–æBÓÓÒ&6öFW‚"ò²F—6&ÆT6öFW…vV%6V&6ƒ¢'vV%6V&6‚"–â&÷f–FW"bb&÷f–FW"çvV%6V&6‚ÓÓÒ&F—6&ÆVB"Ò¢·Ò’À¢âââ‡&÷f–FW"æ¶–æBÓÓÒ&7‚"ò²7„vVçC¢&÷f–FW"ævVçBÀ¢7„6æF–FFU&öf–ÆS¢&÷f–FW"ævVçBÓÓÒ'’"òVæFVf–æVB¢&W6öÇfT7…VÆ–f–6F–öâ‡&÷f–FW"Â&ö6W72æVçb’À¢7…W&Ö—76–öäÖöFS¢&÷f–FW"çW&Ö—76–öäÖöFRÂ7„ÖöFS¢&÷f–FW"æÖöFRÂ•F†–æ¶–ætÆWfVÃ¢&÷f–FW"ç•F†–æ¶–ætÆWfVÂÀ¢6ÆVFTVff÷'C¢&6ÆVFTVff÷'B"–â&÷f–FW"ò&÷f–FW"æ6ÆVFTVff÷'B¢VæFVf–æVBÀ¢w&ö´Vff÷'C¢&w&ö´Vff÷'B"–â&÷f–FW"ò&÷f–FW"æw&ö´Vff÷'B¢VæFVf–æVBÀ¢w&ö´F—6&ÆUvV%6V&6ƒ¢&w&ö´F—6&ÆUvV%6V&6‚"–â&÷f–FW"ò&÷f–FW"æw&ö´F—6&ÆUvV%6V&6‚¢VæFVf–æVBÀ¢7…W&Ö—76–öäÖöFU–ææVC¢G'VRÒ¢·Ò’À¢âââ†æF—fU&÷f–FW%7F'FVEGW&ç2‡&÷f–FW"’ò²&÷f–FW%7F'FVEGW&ç3¢G'VRÒ¢·Ò’À¢âââ‡&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"ò²÷Væ6öFUW&Ö—76–öäÖöFS¢&÷f–FW"çW&Ö—76–öäÖöFRÒ¢·Ò’À¢'VææW%&V6öææV7Dw&6T×3¢$TÔõDUõ%TääU%õ$T4ôääT5Eôu$4UôÕ2Â'VææW%&ö6W75&V6öææV7Dw&6T×3¢çVÆÂÀ¢Æ–fV7–6ÆUöÆ–7“¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’À¢'VçF–ÖT6öçFW‡C¢''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öâò–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡B¢çVÆÂÀ¢W‡FW&æÆÇ•6æF&÷†VC¢G'VRÂ&6T–ç7G'V7F–öç3¢&V6÷fW'“òæ&6T–ç7G'V7F–öç2À¢&W7VÖTG–æÖ–5FööÇ3¢G–æÖ–5FööÇ2Â&W7VÖT6ö×ÆWF–öä6öçG&7C¢²&Wf—6–öã¢–çWBæW†V7WF–öâæ6ö×ÆWF–öä6öçG&7Bæ6öçG&7Bç&Wf—6–öâÀ¢7&—FW&–öä–G3¢–çWBæW†V7WF–öâæ6ö×ÆWF–öä6öçG&7Bæ6öçG&7Bæ7&—FW&–æÖ†7&—FW&–öâÓâ7&—FW&–öâæ–B’ÒÀ¢&W7VÖT7F—fUGW&ä–C¢&V6÷fW'“òçW'6—7FVE6W76–öãòæ7F—fUGW&ä–BóòçVÆÂÂ&W7VÖU&÷f–FW%6W76–öã¢&V6÷fW'“òçW'6—7FVE6W76–öâÀ¢'–FVçF—G“¢F÷F–öä–FVçF—G’óò²'VææW$–ç7Fæ6T–C¢&–÷#òç'VææW$–ç7Fæ6T–BóòVffV7F—fU'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçDÆV6T–C¢&–÷#òæVçf—&öæÖVçDÆV6T–BóòVffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢GW&ä–C¢F÷F–ærò&–÷"çGW&ä–B¢GW&âÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÀ¢—FVÔ–C¢F÷F–ærò&–÷"æ—FVÔ–B¢—FVÒÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÒÀ¢Ò’çG&ç7÷'BÀ¢Ò“°¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“òç&Wfö¶R‚“°¢6W76–öåFööÄWF†÷&—G”Wö6‡2ç6WB‡6W76–öå66÷T–BÂWF†÷&—G”Wö6‚“°¢&WGW&â²ââæ&6¶VæBÂFW67&—F÷#¢‚’Óâ&6¶VæBæFW67&—F÷"‚’Â÷Vå6W76–öã¢6W76–öâÓâ&6¶VæBæ÷Vå6W76–öâ‡6W76–öâ’À¢&V6÷fW%6W76–öã¢‡6æ6†÷BÂ÷F–öç2’Óâ&6¶VæBç&V6÷fW%6W76–öâ‡6æ6†÷BÂ÷F–öç2’À¢&–æDÖævVE6W76–öã¢‡6W76–öâÂ÷F–öç2’Óâ°¢–b‚÷F–öç3òç&VÆV6U&W7VÖTöæÇ’ÇÂFW67&—F–öâç&VÆV6U&W7VÖUfW'6–öâÓÓÒ’ÇVv–åF6µ6W76–öä÷væW'2ç6WB‡6W76–öâÂ÷væW"“°¢&WGW&â6W76–öã°¢ÒÓ°¢Ð¢–b†–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcb"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚"’°¢–b‡F&vWBæ¶–æBÓÓÒ'&VÖ÷FR"bb–çWBæF÷Ev÷&·76U&ö÷B’F‡&÷ræWrW'&÷"‚&F÷E÷&VÖ÷FU÷v÷&·76Uö66W75÷Væf–Æ&ÆR"“°¢6öç7B&VÖ÷FTF÷BÒF&vWBæ¶–æBÓÓÒ'&VÖ÷FR ¢òv—B&W&U&VÖ÷FTW‡FW&æÅ'VææW"‡²–çWBÂF&vWBÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â&ö÷BÀ¢–FVçF—G“¢²'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢GW&ä–C¢GW&âÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÂ—FVÔ–C¢—FVÒÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÒÒ¢¢çVÆÃ°¢6öç7B&V6÷fW&VE&ö6W72Ò–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…öW†—7F–æu÷'VææW""ò–çWBç&W7F'E&V6÷fW'’ç&ö6W72¢çVÆÃ°¢6öç7BW‡FW&æÄW†V7WF–öâÒ–çWBæW†V7WF–öã°¢6öç7BW‡FW&æÄ÷F–öç2Ò°¢7FFTF—&V7F÷'“¢&ö÷BÂ'VææW$&–æ'“¢&VÖ÷FTF÷Còç'VææW$&–æ'’óò&W6öÇfUW&6Æ—'VææW$&–æ'’‚’À¢'VææW$'F–f7C¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7BÀ¢'VææW%&V6öææV7Dw&6T×3¢&VÖ÷FTF÷Bò$TÔõDUõ%TääU%õ$T4ôääT5Eôu$4UôÕ2¢VæFVf–æVBÀ¢&V6÷fW%6VÖçF–5FööÄ–çWC¢†6ÆÃ¢²÷W&F–öä–C¢7G&–æs²6ÆÄ–C¢7G&–æs²–çWC¢Væ¶æ÷vã²FÖ—76–öã¢6VÖçF–4–çWDFÖ—76–öâÒ’Óà¢WF†÷&—G”Wö6‚ç&V6÷fW"‡²FööÃ¢6ÆÂæ÷W&F–öä–BÂ6ÆÄ–C¢6ÆÂæ6ÆÄ–BÂ&wVÖVçG3¢6ÆÂæ–çWBÒÂ6ÆÂæFÖ—76–öâ’À¢âââ‡&VÖ÷FTF÷Bóò·Ò’À¢–FVçF—G“¢²'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂæ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢GW&ä–C¢GW&âÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÂ—FVÔ–C¢—FVÒÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÒÀ¢6öçG&öÅÆæU&Vv—7G&F–öã¢&VÖ÷FTF÷Còæ6öçG&öÅÆæU&Vv—7G&F–öâóò7&VFTæF—fU'VææW$W†V7WF–öäG&—fW"‡°¢F&vWBÂ&–æF–æs¢–çWBæW†V7WF–öâæ&–æF–ærÂG&6S¢–çWBçG&6RÂöäÆös¢–çWBæöäÆörÀ¢Ò’æ6öçG&öÅÆæU&Vv—7G&F–öâÀ¢F÷DW†—7F–æu'VææW#¢&VÖ÷FTF÷CòæF÷DW†—7F–æu'VææW"óò‡&V6÷fW&VE&ö6W72ò²ââç&V6÷fW&VE&ö6W72À¢—4Æ—fS¢‚’Óâ&V6÷fW'•&ö6W74Ö”&TÆ—fR‡&V6÷fW&VE&ö6W72’À¢6–væÃ¢‡6–væÃ¢æöFT¥2å6–væÇ2Ò%4”uDU$Ò"’Óâ6–væÅfW&–f–VE&V6÷fW'•&ö6W72‡&V6÷fW&VE&ö6W72Â6–væÂ’Ò¢VæFVf–æVB’À¢Ó°¢6öç7B&6¶VæD÷F–öç2Ò°¢öå7vã¢–çWBæöå7vâÂG–æÖ–5FööÇ2À¢G–æÖ–5FööÄ†æFÆW#¢7–æ2†6ÆÃ¢&ÖWFW'3Å6W76–öäWF†÷&—G”Wö6…²&W†V7WFR%Óå³Ò’Óâ°¢v—B76W'DW‡FW&æÄæF—fU'VäWF†÷&—G’†–çWBæF"ÂW‡FW&æÄW†V7WF–öâ“²&WGW&âWF†÷&—G”Wö6‚æW†V7WFR†6ÆÂ“°¢ÒÀ¢6ö×ÆWF–öäfVVF&6³¢7–æ2‡&W7VÇC¢'7G'V7GW&VE'Vå&W7VÇB’Óâ°¢v—B76W'DW‡FW&æÄæF—fU'VäWF†÷&—G’†–çWBæF"ÂW‡FW&æÄW†V7WF–öâ“²v—BF–ÖT6öçG&öÆÆW"‚'FööÅöWF†÷&—G’"Â‚’ÓâWF†÷&—G”Wö6‚æFVf–æ—F–öç2‚’“°¢&WGW&âæF—fT6ö×ÆWF–öäfVVF&6²†–çWBæF"ÂW‡FW&æÄW†V7WF–öâæ&–æF–ærç'Vä–BÂ&W7VÇB“°¢ÒÀ¢Ó°¢6öç7B&6¶VæBÒW‡FW&æÄW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc‚ ¢ò7&VFTæF—fU6W76–öä&6¶VæB†W‡FW&æÄW†V7WF–öâÂ²ââæ&6¶VæD÷F–öç2Â×W6U'VææW$÷F–öç3¢²ââæW‡FW&æÄ÷F–öç2Â÷'C¢×W6U'VææW$'&ö¶W"†–çWBæF"’ç÷'B†W‡FW&æÄW†V7WF–öâ’ÒÒ¢¢7&VFTæF—fU6W76–öä&6¶VæB†W‡FW&æÄW†V7WF–öâÂ²ââæ&6¶VæD÷F–öç2ÂF÷E'VææW$÷F–öç3¢²ââæW‡FW&æÄ÷F–öç2Â÷'C¢F÷E'VææW$'&ö¶W"†–çWBæF"’ç÷'B†W‡FW&æÄW†V7WF–öâ’ÒÒ“°¢6öç7B&–÷"Ò6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“²–b‡&–÷"’&–÷"ç&Wfö¶R‚“°¢6W76–öåFööÄWF†÷&—G”Wö6‡2ç6WB‡6W76–öå66÷T–BÂWF†÷&—G”Wö6‚“°¢&WGW&â²ââæ&6¶VæBÂFW67&—F÷#¢‚’Óâ&6¶VæBæFW67&—F÷"‚’Â÷Vå6W76–öã¢–çWBÓâ&6¶VæBæ÷Vå6W76–öâ†–çWB’À¢&V6÷fW%6W76–öã¢‡6æ6†÷BÂ÷F–öç2’Óâ&6¶VæBç&V6÷fW%6W76–öâ‡6æ6†÷BÂ÷F–öç2’Â&–æDÖævVE6W76–öã¢6W76–öâÓâ6W76–öâÓ°¢Ð¢–b‡&VÖ÷FUF&vWBbb–çWBæ6öçG&öÆÆW%W'6—7FVæ6RbbGW&&ÆTæF—fT†&æW757F÷&vR‚’’°¢6W76–öä†&æW74&6·W÷væW'2ç6WB†WF†÷&—G”Wö6‚Âv—BæF—fT†&æW74&6·W÷væW"†–çWBæF"Â°¢ââæ–çWBæW†V7WF–öâæ&–æF–ærÂ&ö÷D–C¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6Ræ&ö÷D–BÀ¢Ò’“°¢Ð¢6öç7B&VÖ÷FU'VçF–ÖU&ö÷BÒ&VÖ÷FUF&vW@¢ò÷6—‚æ¦ö–â€¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢"çW&6Æ—×'VçF–ÖR"À¢'W&6Æ—×'VææW""À¢¢¢çVÆÃ°¢6öç7B&WV—&W5&VÖ÷FU&÷f–FW%6²Ð¢&VÖ÷FUF&vWBÓÒçVÆÂb`¢†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"ÇÀ¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"“°¢6öç7B'F–f7E7F÷&vRÒ&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"bb–çWBæ6öçG&öÆÆW%W'6—7FVæ6P¢bb–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"òGW&&ÆTæF—fT†&æW757F÷&vR‚’¢çVÆÃ°¢6öç7B&÷f–FW$'F–f7G56–væÂÒ‡7F÷ó¢&÷'E6–væÂ’Óâ°¢6öç7B6–væÇ2Ò¶–çWBæW†V7WF–öä6öçFW‡Còç6–væÂÂ7F÷Òæf–ÇFW"‚‡6–væÂ“¢6–væÂ—2&÷'E6–væÂÓâ6–væÂÓÒVæFVf–æVB“°¢&WGW&â6–væÇ2æÆVæwF‚ò&÷'E6–væÂæç’‡6–væÇ2’¢æWr&÷'D6öçG&öÆÆW"‚’ç6–væÃ°¢Ó°¢6öç7BÆ—fU&÷f–FW%&V6÷fW'’Ò–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ÇÂ–çWBç&VÖ÷FUv&Õ&V6÷fW'’ÓÒVæFVf–æVC°¢6öç7B'F–f7D&6·WÒ'F–f7E7F÷&vRòv—BfW&–g”æF—fT†&æW74&6·W7G&VÖVB‡²&ö÷BÂW†V7WF–öã¢–çWBæW†V7WF–öâÀ¢'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÒ’¢çVÆÃ°¢ÆWB&÷f–FW$'F–f7G2Ò'F–f7E7F÷&vRò'F–f7D&6·WòæÖæ–fW7Bç&÷f–FW$'F–f7G0¢óò–çWBç&÷f–FW%6´FÖ—76–öå6÷W&6Sòæ'F–f7G22æF—fU&÷f–FW$'F–f7E&V6V—BÂVæFVf–æVB¢VæFVf–æVC°¢–b†'F–f7E7F÷&vRbb&÷f–FW$'F–f7G2bbGW&&ÆT&–æF–ærÓÒçVÆÂbbÆ—fU&÷f–FW%&V6÷fW'¢bbGW&&ÆT–FVçF—G”ÖF6†W56W76–öâ†GW&&ÆT–FVçF—G’Â–çWBæW†V7WF–öâ’’°¢&÷f–FW$'F–f7G2Òv—B&V6÷&FVE6W76–öå&÷f–FW$'F–f7G2†–çWBæF"Â–çWBæW†V7WF–öâÂGW&&ÆT–FVçF—G’ç'Vä–B“°¢Ð¢ÆWBÆVv7•&÷f–FW$6öçF–çV—G’ÒGW&&ÆT&–æF–ærÓÒçVÆÂbb&÷f–FW$'F–f7G3°¢–b‡&÷f–FW$'F–f7G2bb'F–f7E7F÷&vRbbÆ—fU&÷f–FW%&V6÷fW'’’v—B&W7F÷&TæF—fU&÷f–FW$'F–f7G2‡²F#¢–çWBæF"Â7F÷&vS¢'F–f7E7F÷&vRÀ¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ&V6V—C¢&÷f–FW$'F–f7G2À¢F&vWE&ö÷C¢'F–f7D&6·Wò¦ö–â†'F–f7D&6·Wç&ö÷BÂ'&÷f–FW"Ö'F–f7G2"’¢¦ö–â‡&ö÷BÂ'&÷f–FW"Ö'F–f7G2"’À¢6–væÃ¢&÷f–FW$'F–f7G56–væÂ‚’Ò“°¢6öç7B&W7F÷&VD'F–f7DF—&V7F÷'’Ò'F–f7D&6·Wò¦ö–â†'F–f7D&6·Wç&ö÷BÂ'&÷f–FW"Ö'F–f7G2"’¢¦ö–â‡&ö÷BÂ'&÷f–FW"Ö'F–f7G2"“°¢ÆWB÷Vä6öFTÆVæ6„'F–f7G3¢÷Vä6öFTÆVæ6„'F–f7G2ÂVæFVf–æVC°¢6öç7BF÷F–æuW'6—7FVE&VÖ÷FU'VææW"Ò&VÖ÷FUF&vWBÓÒçVÆÀ¢bb–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢bb–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7BÓÒVæFVf–æVC°¢6öç7B&VÖ÷FT÷Vä6öFT'F–f7G2Ò&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'76‚"bb–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"bbF÷F–æuW'6—7FVE&VÖ÷FU'VææW ¢òv—BF–ÖT6öçG&öÆÆW"‚&6ö×æ–öå÷6VÆV7F–öâ"Â‚’Óâ&W6öÇfU&VÖ÷FT÷Vä6öFT'F–f7G2‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â&VÖ÷FT7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢6öæf–wW&VE&÷f–FW%6³¢–çWBç'VææW%&VÖ÷FU&÷f–FW%6µF‚Â6öæf–wW&VE'VææW#¢–çWBç'VææW%&VÖ÷FT&–æ'•F‚À¢'VçF–ÖU&ö÷C¢&ö6W72æVçbåU$4Ä•õ%TääU%õ$TÔõDUõ%TåD”ÔU5õD‚À¢Ò’’¢çVÆÃ°¢6öç7B&VÖ÷FT÷Vä6öFTÖæ–fW7BÒ&VÖ÷FT÷Vä6öFT'F–f7G0¢òv—BfW&–g•&VÖ÷FU&÷f–FW%6´Öæ–fW7B‡&VÖ÷FT÷Vä6öFT'F–f7G2ç&÷f–FW%6²’¢çVÆÃ°¢6öç7B&VÖ÷FT6ÆVFRÒ&VÖ÷FUF&vWBÓÒçVÆÂbb–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"bb–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ&6ÆVFR#°¢6öç7B&VÖ÷FT6ÆVFU'VææW$&–æ'’Ò&VÖ÷FT6ÆVFRbbF÷F–æuW'6—7FVE&VÖ÷FU'VææW ¢òv—B&W6öÇfU&VÖ÷FUW&6Æ—'VææW$&–æ'’‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â&VÖ÷FT7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ6öæf–wW&VEFƒ¢–çWBç'VææW%&VÖ÷FT&–æ'•F‚Ò¢¢çVÆÃ°¢6öç7B&VÖ÷FT6ÆVFUF&vWBÒ&VÖ÷FT6ÆVFU'VææW$&–æ'’òv—B&–æ'•F&vWDg&öÔ†VFW"‡&VÖ÷FT6ÆVFU'VææW$&–æ'’Â'VææW$&–æ'•F&vWB’¢çVÆÃ°¢6öç7BW6T'VæFÆVD6ÆVFU6²Ò&VÖ÷FT6ÆVFRbbF÷F–æuW'6—7FVE&VÖ÷FU'VææW"bb–çWBç'VææW%&VÖ÷FU&÷f–FW%6µFƒòçG&–Ò‚“°¢–b‡W6T'VæFÆVD6ÆVFU6²bb&VÖ÷FT6ÆVFUF&vWBÓÒ&Æ–çW‚×ƒcB"bb&VÖ÷FT6ÆVFUF&vWBÓÒ&Æ–çW‚Ö&ÓcB"’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢6ÆVFR&VÖ÷FR&÷f–FW"6·2&WV—&RVÆ–f–VBÆ–çW‚F&vWB"“°¢Ð¢6öç7B'VæFÆVD6ÆVFTÖæ–fW7BÒW6T'VæFÆVD6ÆVFU6²bb‡&VÖ÷FT6ÆVFUF&vWBÓÓÒ&Æ–çW‚×ƒcB"ÇÂ&VÖ÷FT6ÆVFUF&vWBÓÓÒ&Æ–çW‚Ö&ÓcB"¢ò'VæFÆVE&VÖ÷FU&÷f–FW%6´Öæ–fW7EF‚‡VæFVf–æVBÂ&VÖ÷FT6ÆVFUF&vWB’¢çVÆÃ°¢6öç7B'VæFÆVD6ÆVFU&ö÷BÒ'VæFÆVD6ÆVFTÖæ–fW7BbbW†—7G57–æ2†¦ö–â†F—&æÖR†'VæFÆVD6ÆVFTÖæ–fW7B’Â&æöFUöÖöGVÆW2"’¢òF—&æÖR†'VæFÆVD6ÆVFTÖæ–fW7B’¢çVÆÃ°¢òò’w2W‡Æ–6—B÷W&F÷"–×÷'B7WÆ–W2F†RF&vWB×ÆFf÷&ÒWF†÷&—G’âæWfW ¢òò7V'7F—GWFRÖ26öçG&öÆÆW"FVÖöâ÷"G'W7Bâ–ÖvRw26VÆb×&W÷'FVB†6†W2à¢òòW†—7F–ærW‡Æ–6—B÷fW'&–FW2æBWfW'’÷F†W"&÷f–FW"¶VWF†V—"öÆBF‚à¢6öç7B&VÖ÷FU”6ö×æ–öâÒF÷F–æuW'6—7FVE&VÖ÷FU'VææW"òçVÆÂ¢v—BF–ÖT6öçG&öÆÆW"‚&6ö×æ–öå÷6VÆV7F–öâ"Â‚’Óâ6VÆV7E&VÖ÷FU”6ö×æ–öâ‡°¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"Â&VÖ÷FS¢&VÖ÷FUF&vWBÓÒçVÆÂÀ¢&–æ'”÷fW'&–FS¢–çWBç'VææW%&VÖ÷FT&–æ'•F‚Â6´÷fW'&–FS¢–çWBç'VææW%&VÖ÷FU&÷f–FW%6µF‚À¢v÷&·76U&ö÷C¢–çWBæW†V7WF–öâçv÷&·76Ræ7vBÀ¢Ò’“°¢6öç7B6öæf–wW&VE&÷f–FW%6µ&ö÷BÐ¢&VÖ÷FT÷Vä6öFT'F–f7G3òç&÷f–FW%6²ÇÂ–çWBç'VææW%&VÖ÷FU&÷f–FW%6µFƒòçG&–Ò‚’ÇÂ&VÖ÷FU”6ö×æ–öãòç&÷f–FW%6²ÇÂ'VæFÆVD6ÆVFU&ö÷BÇÂçVÆÃ°¢6öç7BW6T'VæFÆVE&VÖ÷FT–ÖvT76WG2Ð¢‡&WV—&W5&VÖ÷FU&÷f–FW%6²bb6öæf–wW&VE&÷f–FW%6µ&ö÷Bb`¢†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"ÇÂ&VÖ÷FT6ÆVFR’’ÇÀ¢6†÷VÆEW6T'VæFÆVD7„–ÖvT76WG2‡°¢&WV—&W5&VÖ÷FU&÷f–FW%6²Â6öæf–wW&VE&÷f–FW%6µ&ö÷BÀ¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"À¢Ò“°¢6öç7B7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÒ&VÖ÷FU'VçF–ÖU&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU'VçF–ÖU&ö÷BÂ'&÷f–FW"×6²"¢¢çVÆÃ°¢ÆWB7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷C¢7G&–ærÂçVÆÂÒçVÆÃ°¢6öç7B&VÖ÷FT&–æ'’Ò&VÖ÷FU'VçF–ÖU&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU'VçF–ÖU&ö÷BÂ&&–â"Â'W&6Æ—×'VææW&B"¢¢çVÆÃ°¢ÆWB7W'&VçE&÷f–FW%6´Öæ–fW7C¢&VÖ÷FU&÷f–FW%6´Öæ–fW7BÂVæFVf–æVC°¢6öç7B&W6öÇfT7W'&VçE&÷f–FW%6´Öæ–fW7BÒ‚’Óâ°¢–b†7W'&VçE&÷f–FW%6´Öæ–fW7B’&WGW&â7W'&VçE&÷f–FW%6´Öæ–fW7C°¢7W'&VçE&÷f–FW%6´Öæ–fW7BÒ‚‚’Óâ°¢–b‡W6T'VæFÆVE&VÖ÷FT–ÖvT76WG2’°¢&WGW&â'VæFÆVD6ÆVFTÖæ–fW7Bbb‡&VÖ÷FT6ÆVFUF&vWBÓÓÒ&Æ–çW‚×ƒcB"ÇÂ&VÖ÷FT6ÆVFUF&vWBÓÓÒ&Æ–çW‚Ö&ÓcB"¢ò&VD'VæFÆVE&VÖ÷FU&÷f–FW%6´Öæ–fW7B†'VæFÆVD6ÆVFTÖæ–fW7BÂ&VÖ÷FT6ÆVFUF&vWB¢¢&VD'VæFÆVE&VÖ÷FU&÷f–FW%6´Öæ–fW7B‚“°¢Ð¢&WGW&â&VÖ÷FT÷Vä6öFTÖæ–fW7Bóò&W6öÇfU&VÖ÷FU&÷f–FW%6µ6÷W&6R†6öæf–wW&VE&÷f–FW%6µ&ö÷B’æÖæ–fW7C°¢Ò’‚“°¢&WGW&â7W'&VçE&÷f–FW%6´Öæ–fW7C°¢Ó°¢òò÷&F–æ'’W"×GW&â÷Vä6öFR6öçF–çVF–öâ&W7F÷&W2F†R6ÖRGW&&ÆR&÷f–FW ¢òò7FFRWfVâv†VâæòFVÖöâ7W'f—fVBâ—G2ÆVæ6‚&öf–ÆR&–æG2F†RFÖ—GFV@¢òò'F–f7B'—FW2æBF‡2§W7B2Æ—fR&VGF6†ÖVçBFöW2à¢6öç7B&VGF6…&÷f–FW%6²Ò–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ÇÂ–çWBç&VÖ÷FUv&Õ&V6÷fW'’ÓÒVæFVf–æVC°¢ÆWB&WF–å&÷f–FW%6²Ò&VGF6…&÷f–FW%6²ÇÂ–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR"bbGW&&ÆT&–æF–ærÓÒçVÆÃ°¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²bb&WF–å&÷f–FW%6²’&W6öÇfT7W'&VçE&÷f–FW%6´Öæ–fW7B‚“°¢òòF†RG&ç7÷'B†6†W2'VææW$&–æ'’öâF†R6öçG&öÆÆW"&Vf÷&RâW‡FW&æÀ¢òòÆVæ6†W"7F'G2'VææW&Bâ¶VWF†B'F–f7B–FVçF—G’–âF†R6öçG&öÆÆW"w0¢òòf–ÆW7—7FVÓ²F†R&VÖ÷FRÆVæ6†W"6W&FVÇ’÷vç2F†R6æF&÷‚6öÖÖæBF‚à¢òòv†VââW‡Æ–6—B&VÖ÷FR'F–f7B—26öæf–wW&VBÂ&W&U&VÖ÷FU'VææW"7FvW0¢òòF†W6RW†7B'—FW2B&VÖ÷FT&–æ'’&Vf÷&RÆVæ6‚à¢6öç7BF&vWDÖF6†VD6öFW„'F–f7BÒ&VÖ÷FUF&vWBÓÒçVÆÂbb–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚#°¢òòF†RW'6—7FVBFÖ—76–öâ÷vç27W'f—f–ær'VææW"w2–FVçF—G’âÆö6Â&VÆV6P¢òòf–ÆW2&RÆVæ6‚–çWG2æBÖ’æòÆöævW"W†—7Böâ&WÆ6VÖVçB6öçG&öÆÆW"à¢6öç7B6öçG&öÆÆW%'VææW$&–æ'’ÒF÷F–æuW'6—7FVE&VÖ÷FU'VææW ¢ò–çWBç'VææW%&VÖ÷FT&–æ'•FƒòçG&–Ò‚’ÇÂv—B&W6öÇfUW&6Æ—'VææW$&–æ'”7–æ2‚¢¢F&vWDÖF6†VD6öFW„'F–f7@¢òv—BF–ÖT6öçG&öÆÆW"‚''VææW%ö&–æ'’"Â‚’Óâ&W6öÇfU&VÖ÷FUW&6Æ—'VææW$&–æ'’‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â&VÖ÷FT7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ6öæf–wW&VEFƒ¢–çWBç'VææW%&VÖ÷FT&–æ'•F‚Ò’¢¢&VÖ÷FUF&vW@¢ò&VÖ÷FT÷Vä6öFT'F–f7G3òç'VææW$&–æ'’ÇÂ&VÖ÷FT6ÆVFU'VææW$&–æ'’ÇÂ–çWBç'VææW%&VÖ÷FT&–æ'•FƒòçG&–Ò‚’ÇÂ&VÖ÷FU”6ö×æ–öãòç'VææW$&–æ'’ÇÂ‡W6T'VæFÆVE&VÖ÷FT–ÖvT76WG2òv—BfW&–f–VD'VæFÆVE&VÖ÷FU'VææW$&–æ'’‚’¢v—B&W6öÇfUW&6Æ—'VææW$&–æ'”7–æ2‚’¢¢v—B&W6öÇfUW&6Æ—'VææW$&–æ'”7–æ2‚“°¢ÆWB&÷f–FW%6´WF†÷&—G”g&öÔfÆÆ&6²ÒfÇ6S°¢6öç7B&÷f–FW%6´WF†÷&—G”&–æF–ærÒ‚’Óâ‡°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂvVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢v÷&·76T–C¢&÷f–FW%6µv÷&·76T–B†–çWBæW†V7WF–öâæ&–æF–æræW†V7WF–öåv÷&·76T–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂVffV7F—fTVçf—&öæÖVçDÆV6T–B’Â6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢&VÖ÷FT7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ&÷f–FW$F–vW7C¢æF—fU6†#Sb†–çWBæW†V7WF–öâç&÷f–FW"’À¢Ò“°¢6öç7B6VÆV7E&÷f–FW%6´WF†÷&—G’Ò‡&VGF6ƒ¢&ööÆVâ’Óâ°¢&÷f–FW%6´WF†÷&—G”g&öÔfÆÆ&6²ÒfÇ6S°¢&WGW&â&WV—&W5&VÖ÷FU&÷f–FW%6²ò&W6öÇfU&VÖ÷FU&÷f–FW%6´WF†÷&—G’‡°¢7FFTF—&V7F÷'“¢&ö÷BÀ¢&–æF–æs¢&÷f–FW%6´WF†÷&—G”&–æF–ær‚’À¢&VGF6‚À¢&WF–å&÷f–FW%6³¢&÷f–FW$'F–f7G2bb‡&VGF6‚ÇÂ&WF–å&÷f–FW%6²’À¢'VææW$'F–f7C¢‚’Óâ&VE'VææW&D'F–f7D&–æF–ær†6öçG&öÆÆW%'VææW$&–æ'’’À¢7W'&VçC¢‚’Óâ°¢–b‡&÷f–FW$'F–f7G3òæÖæ–fW7B’&WGW&â&÷f–FW$'F–f7G2æÖæ–fW7B2&VÖ÷FU&÷f–FW%6´Öæ–fW7C°¢&÷f–FW%6´WF†÷&—G”g&öÔfÆÆ&6²ÒG'VS°¢&WGW&â&W6öÇfT7W'&VçE&÷f–FW%6´Öæ–fW7B‚“°¢ÒÀ¢Ò’¢çVÆÃ°¢Ó°¢ÆWB&÷f–FW%6´WF†÷&—G’ÒF÷F–æuW'6—7FVE&VÖ÷FU'VææW"òçVÆÂ¢6VÆV7E&÷f–FW%6´WF†÷&—G’‡&VGF6…&÷f–FW%6²“°¢ÆWBW‡V7FVE&÷f–FW%6´Öæ–fW7C¢&VÖ÷FU&÷f–FW%6´Öæ–fW7BÂçVÆÂÒ&÷f–FW%6´WF†÷&—G“òæÖæ–fW7@¢óò&÷f–FW$'F–f7G3òæÖæ–fW7B2&VÖ÷FU&÷f–FW%6´Öæ–fW7BóòçVÆÃ°¢ÆWB&÷f–FW%6µfW&–f–VBÒfÇ6S°¢òò6WBv†VâW'6—7FVB×'VææW"&VGF6†ÖVçBf–æG2F†B'VææW"6WGFÆVBæ@¢òòW†—FVBâF†RG&ç7÷'BF†Vâ&VÆVæ6†W2—Bg&öÒGW&&ÆR7FFRÂv†–6‚æVVG0¢òòF†RFÖ—GFVB&÷f–FW"6²w2ÆVæ6‚–çWG2F†BF÷F–öâFöW2æ÷Bà¢ÆWB&VÆVæ6†W56WGFÆVE&VÖ÷FU'VææW"ÒfÇ6S°¢ÆWB&WÆ6W5Væç7vW&VDÆ—fU'VææW"ÒfÇ6S°¢6öç7BW‡Æ–6—E&VÖ÷FT6öFW‚Ò–çWBç'VææW%&VÖ÷FT6öFW…FƒòçG&–Ò‚’ÇÂçVÆÃ°¢6öç7B&VÖ÷FT6öFW„çÕ7V2Ò–çWBç'VææW%&VÖ÷FT6öFW„çÕ7V3òçG&–Ò‚’ÇÂçVÆÃ°¢–b†W‡Æ–6—E&VÖ÷FT6öFW‚bb&VÖ÷FT6öFW„çÕ7V2’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6öFW…÷6÷W&6Uö6öæfÆ–7B"“°¢Ð¢6öç7B&VÖ÷FT6öFW„&–æ'’Ð¢&VÖ÷FU'VçF–ÖU&ö÷Bbb–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚ ¢ò&VÖ÷FT6öFW„çÕ7V0¢ò÷6—‚æ¦ö–â€¢&VÖ÷FU'VçF–ÖU&ö÷BÀ¢&†&æW76W2"À¢&6öFW‚"À¢&æöFUöÖöGVÆW2"À¢"æ&–â"À¢&6öFW‚"À¢¢¢÷6—‚æ¦ö–â‡&VÖ÷FU'VçF–ÖU&ö÷BÂ&&–â"Â&6öFW‚"¢¢çVÆÃ°¢6öç7B&VÖ÷FU6W76–öäF–vW7BÒ7&VFT†6‚‚'6†#Sb"¢çWFFR†æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’¢æF–vW7B‚&†W‚"“°¢6öç7B&VÖ÷FU6W76–öå&ö÷BÒ&VÖ÷FU'VçF–ÖU&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU'VçF–ÖU&ö÷BÂ'6W76–öç2"Â&VÖ÷FU6W76–öäF–vW7B¢¢çVÆÃ°¢6öç7B&VÖ÷FU7FFTF—&V7F÷'’Ò&VÖ÷FU6W76–öå&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU6W76–öå&ö÷BÂ''VææW""¢¢VæFVf–æVC°¢6öç7B&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÒ&VÖ÷FU6W76–öå&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU6W76–öå&ö÷BÂ&f–ÆW7—7FVÒ"¢¢çVÆÃ°¢6öç7BW'6—7FVæ6U&öf–ÆRÒ&W6öÇfTæF—fT†&æW75W'6—7FVæ6U&öf–ÆR€¢–çWBæW†V7WF–öâÀ¢“°¢6öç7B6æF&÷„ÆV6T7V—6—F–öâÐ¢&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚ ¢ò‡&VÖ÷FUF&vWBç6æF&÷„ÆV6T7V—6—F–öâóòçVÆÂ¢¢çVÆÃ°¢6öç7B&VÖ÷FUW'6—7FVæ6UF‚Ò€¢F—&V7F÷'“¢æF—fT†&æW75W'6—7FVæ6TF—&V7F÷'’À¢“¢7G&–ærÂçVÆÂÓà¢F—&V7F÷'’æÆö6F–öâÓÓÒ''VææW" ¢ò‡&VÖ÷FU7FFTF—&V7F÷'’óòçVÆÂ¢¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÂF—&V7F÷'’ææÖR¢¢çVÆÃ°¢òò&V6öææV7BFòÆ—fR&VÖ÷FR'VææW"7FvW2æ÷F†–ærVæÆW72—B&VÆVæ6†W2Â6ð¢òò—BFöW2æ÷Bv—BöâF†—26W'fW"w26¶–ÆÂ66†R&Vf÷&R&V6†–ærF†R'VææW"à¢6öç7B'VçF–ÖT6öçFW‡E6÷W&6RÒ''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öà¢òv—B&W&U'VçF–ÖT6öçFW‡E6÷W&6R†–çWBæF"Â–çWBæW†V7WF–öâæ&–æF–ærÂ–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡BÀ¢²FVfW%VçF–Å7FvVC¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""bb&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÓÒçVÆÂÒ¢¢çVÆÃ°¢6öç7B6÷W&6U'VçF–ÖT6öçFW‡BÒ'VçF–ÖT6öçFW‡E6÷W&6SòæFW67&–&VBóòçVÆÃ°¢6öç7B&VÖ÷FU'VçF–ÖT6öçFW‡C¢æF—fU'VçF–ÖT6öçFW‡E6æ6†÷BÂçVÆÂÐ¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷Bbb6÷W&6U'VçF–ÖT6öçFW‡@¢ò°¢ââç6÷W&6U'VçF–ÖT6öçFW‡BÀ¢–ç7G'V7F–öç3¢°¢ââç6÷W&6U'VçF–ÖT6öçFW‡Bæ–ç7G'V7F–öç2À¢'VæFÆS¢°¢ââç6÷W&6U'VçF–ÖT6öçFW‡Bæ–ç7G'V7F–öç2æ'VæFÆRÀ¢&ö÷EFƒ¢÷6—‚æ¦ö–â€¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÀ¢&6öçFW‡B"À¢&–ç7G'V7F–öç2"À¢’À¢ÒÀ¢ÒÀ¢6¶–ÆÇ3¢6÷W&6U'VçF–ÖT6öçFW‡Bç6¶–ÆÇ2æÖ‚‡6¶–ÆÂÂ–æFW‚’Óâ‡°¢ââç6¶–ÆÂÀ¢'VæFÆS¢°¢ââç6¶–ÆÂæ'VæFÆRÀ¢&ö÷EFƒ¢÷6—‚æ¦ö–â€¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÀ¢&6öçFW‡B"À¢'6¶–ÆÇ2"À¢G¶–æFW‡ÒÒG·6¶–ÆÂæ'VæFÆRæF–vW7Bç6Æ–6RƒÂ"—ÖÀ¢’À¢ÒÀ¢Ò’’À¢Ð¢¢6÷W&6U'VçF–ÖT6öçFW‡C°¢ÆWB&VÖ÷FU&W&VBÒfÇ6S°¢ÆWB&VÖ÷FT†&æW757FFU&W&VBÒfÇ6S°¢òò6WBv†VâF†—2–çfö6F–öâw2WF†÷&—G’&÷FF–öâÖ÷fVBF†RÆ—fR'VææW"7FFP¢òò–çFò—G2Wö6‚&6†—fRâÆFW"†÷7B&W&F–öâfÆ–FFW2F†B6æ6†÷@¢òò–ç7FVBöb&WV—&–ærÂ÷"&R×7Fv–ærÂF†R&WF—&VBÆ—fR7FFRà¢ÆWB&6†—fVE&÷FF–öå'VææW%7FFUFƒ¢7G&–ærÂçVÆÂÒçVÆÃ°¢ÆWB6VÆV7FVE&VÖ÷FTÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFRÂçVÆÂÒçVÆÃ°¢ÆWB&VÖ÷FT6'VæFÆTÖ–æs¢²6÷W&6UFƒ¢7G&–æs²F&vWEFƒ¢7G&–ærÒÂçVÆÂÐ¢çVÆÃ°¢ÆWB&W6öÇfU&VÖ÷FU'VææW%&ö6W757væVC¢‚‚’Óâfö–B’ÂçVÆÂÒçVÆÃ°¢6öç7B&VÖ÷FU'VææW%&ö6W757væVBÒ&VÖ÷FUF&vW@¢òæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfU7væVB’Óâ°¢&W6öÇfU&VÖ÷FU'VææW%&ö6W757væVBÒ&W6öÇfU7væVC°¢Ò¢¢&öÖ—6Rç&W6öÇfR‚“° ¢6öç7B6µ&÷f–FW"ÒFõ6µ&÷f–FW"†–çWBæW†V7WF–öâç&÷f–FW"“°¢6öç7BfW&–g•&VÖ÷FU&÷f–FW%6²Ò7–æ2‡6µ&ö÷C¢7G&–ær’Óâ°¢–b‡&÷f–FW%6µfW&–f–VBbb6µ&ö÷BÓÓÒ7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷B’&WGW&ã°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"ÇÂW‡V7FVE&÷f–FW%6´Öæ–fW7B¢&WGW&ã°¢6öç7B6VÂÒ&VÖ÷FU&÷f–FW%6µ6VÂ‡&VÖ÷FUF&vWB“°¢v—BfW&–g•&VÖ÷FU&÷f–FW%6´–FVçF—G’‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ6µ&ö÷BÂÖæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÀ¢âââ‡6µ&÷f–FW"ò²&÷f–FW#¢6µ&÷f–FW"Ò¢·Ò’Ââââ‡6VÂò²6VÂÒ¢·Ò’Ò“°¢&÷f–FW%6µfW&–f–VBÒG'VS°¢Ó° ¢6öç7B&VÖ÷FTæF—fT'F–f7G2Ò&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW"bb&VÖ÷FT&–æ'’bb&VÖ÷FU'VçF–ÖU&ö÷@¢ò7&VFU&VÖ÷FTæF—fT'F–f7E&W&F–öâ‡°¢F&vWC¢&VÖ÷FUF&vWBÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â&VÖ÷FT&–æ'’Â6öçG&öÆÆW%'VææW$&–æ'’À¢&VÖ÷FU'VçF–ÖU&ö÷BÂ&VÖ÷FT6öFW„&–æ'’Â'VææW%&VÖ÷FT&–æ'•Fƒ¢–çWBç'VææW%&VÖ÷FT&–æ'•F‚À¢'VææW%&VÖ÷FT6öFW…Fƒ¢–çWBç'VææW%&VÖ÷FT6öFW…F‚Â'VææW%&VÖ÷FT6öFW„çÕ7V3¢–çWBç'VææW%&VÖ÷FT6öFW„çÕ7V2À¢ÖöFVÃ¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚"ò–çWBæW†V7WF–öâç&÷f–FW"æÖöFVÂ¢çVÆÂÀ¢&WW6U&WF–æVE'VææW#¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"ÂF&vWEÆFf÷&Ô'F–f7EfW&–f–VC¢&VÖ÷FT÷Vä6öFT'F–f7G2ÓÒçVÆÂÇÂ&VÖ÷FU”6ö×æ–öâÓÒçVÆÂÇÂW6T'VæFÆVE&VÖ÷FT–ÖvT76WG2ÇÂF&vWDÖF6†VD6öFW„'F–f7BÇÂ&VÖ÷FT6ÆVFRÀ¢G&6S¢–çWBçG&6RÂöäÆös¢–çWBæöäÆörÀ¢&÷f–FW%6µ&ö÷G3¢&WV—&W5&VÖ÷FU&÷f–FW%6²bb7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷@¢ò·7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷BÂ"ö÷B÷W&6Æ—×'VææW"÷&÷f–FW"×6²%Ò¢VæFVf–æVBÀ¢Ò¢¢çVÆÃ°¢6öç7BfW&–g•&VÖ÷FU'VææW"Ò7–æ2†ÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFRÂW†V7WF&ÆSó¢7G&–ærÂçVÆÂ’Óâ°¢–b‡&VÖ÷FTæF—fT'F–f7G2’v—B&VÖ÷FTæF—fT'F–f7G2çfW&–g•&VÖ÷FU'VææW"†ÖöFRÂW†V7WF&ÆRóòVæFVf–æVB“°¢Ó°¢6öç7BfW&–g•&VÖ÷FT6öFW‚Ò7–æ2‚’Óâ²v—B&VÖ÷FTæF—fT'F–f7G3òçfW&–g•&VÖ÷FT6öFW‚‚“²Ó° ¢òò7W7FöÒ÷W&F÷"×6VÆV7FVB6²—2âW‡Æ–6—B'VçF–ÖR6VÆV7F–öââF†P¢òò7FæF&BÖ–ÖvRF‚—2F†RFVfVÇBG&ç7÷'B6÷W&6RÂæ÷BâWw&FR&WVW7Bà¢6öç7BW‡Æ–6—E&÷f–FW%6µ6VÆV7F–öâÒ&ööÆVâ†–çWBç'VææW%&VÖ÷FU&÷f–FW%6µFƒòçG&–Ò‚¢bb–çWBç'VææW%&VÖ÷FU&÷f–FW%6µF‚çG&–Ò‚’ÓÒ"ö÷B÷W&6Æ—×'VææW"÷&÷f–FW"×6²"“°¢6öç7BÆöDFÖ—GFVE&÷f–FW%6µ&V6V—BÒ7–æ2‚“¢&öÖ—6SÄFÖ—GFVE&÷f–FW%6µ&V6V—BÂVæFVf–æVCâÓâ°¢–b‚&WF–å&÷f–FW%6²ÇÂ&÷f–FW%6´WF†÷&—G”g&öÔfÆÆ&6²ÇÂW‡Æ–6—E&÷f–FW%6µ6VÆV7F–öâ’&WGW&âVæFVf–æVC°¢6öç7B6æF–FFU'Vä–G2Ò²ââææWr6WB…°¢âââ†–çWBç&VÖ÷FUv&Õ&V6÷fW'’ò¶–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–EÒ¢µÒ’À¢âââ†–çWBç&÷f–FW%6´FÖ—76–öå6÷W&6Rò¶–çWBç&÷f–FW%6´FÖ—76–öå6÷W&6Rç'Vä–EÒ¢µÒ’À¢GW&&ÆT–FVçF—G“òç'Vä–BÀ¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢Òæf–ÇFW"‚‡fÇVR“¢fÇVR—27G&–ærÓâG—VöbfÇVRÓÓÒ'7G&–ær"bbfÇVRæÆVæwF‚â’•Ó°¢6öç7B6W76–öä–BÒæF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ“°¢f÷"†6öç7B6÷W&6U'Vä–Böb6æF–FFU'Vä–G2’°¢ÆWB6÷W&6S¢²&V6V—Có¢Væ¶æ÷vã²7FFSó¢Væ¶æ÷vâÒÂVæFVf–æVBÐ¢–çWBç&÷f–FW%6´FÖ—76–öå6÷W&6Sòç'Vä–BÓÓÒ6÷W&6U'Vä–Bò–çWBç&÷f–FW%6´FÖ—76–öå6÷W&6R¢VæFVf–æVC°¢–b‚6÷W&6Rbb–çWBæF"bbG—Vöb–çWBæF"ç6VÆV7BÓÓÒ&gVæ7F–öâ"’°¢G'’°¢6÷W&6RÒ†v—B–çWBæF"ç6VÆV7B‡°¢&V6V—C¢7ÃÇVæ¶æ÷vãæG¶†V'F&VE'Vç2ç'VææW%&öf–ÆT§6öçÒÓâvæF—fU&÷f–FW%6´FÖ—76–öâvÀ¢7FFS¢7ÃÇVæ¶æ÷vãæG¶†V'F&VE'Vç2ç'VææW%&öf–ÆT§6öçÒÓâvæF—fU&÷f–FW%6´FÖ—76–öå7FFRvÀ¢Ò’æg&öÒ††V'F&VE'Vç2’çv†W&R†æB€¢W††V'F&VE'Vç2æ–BÂ6÷W&6U'Vä–B’À¢W††V'F&VE'Vç2æ6ö×ç”–BÂ–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–B’À¢W††V'F&VE'Vç2ævVçD–BÂ–çWBæW†V7WF–öâæ&–æF–ærævVçD–B’À¢W††V'F&VE'Vç2ç'VçF–ÖTÖöFRÂ&æF—fR"’À¢’’æÆ–Ö—Bƒ’•³Ó°¢Ò6F6‚°¢6÷W&6RÒVæFVf–æVC°¢Ð¢Ð¢6öç7BfW&–f–VBÒfW&–f–VE&÷f–FW%6´FÖ—76–öå&V6V—B‡°¢&V6V—C¢6÷W&6Sòç&V6V—BÀ¢7FFS¢6÷W&6Sòç7FFRÀ¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢vVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢'Vä–C¢6÷W&6U'Vä–BÀ¢6W76–öä–BÀ¢'VææW$–ç7Fæ6T–C¢6÷W&6U'Vä–BÓÓÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'“òæ–FVçF—G’ç'Vä–@¢ò–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'VææW$–ç7Fæ6T–@¢¢VffV7F—fU'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçDÆV6T–C¢6÷W&6U'Vä–BÓÓÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'“òæ–FVçF—G’ç'Vä–@¢ò–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’æVçf—&öæÖVçDÆV6T–@¢¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢Ò“°¢–b‡fW&–f–VB’&WGW&âfW&–f–VC°¢Ð¢&WGW&âVæFVf–æVC°¢Ó°¢6öç7BW6T–ç7FÆÆVE&÷f–FW%6²Ò7–æ2†öä–Ö×WF&ÆU&V¦V7FVCó¢†W'&÷#¢Væ¶æ÷vâ’Óâfö–B’Óâ°¢6öç7BW‡V7FVBÒW‡V7FVE&÷f–FW%6´Öæ–fW7C°¢–b‚W‡V7FVBÇÂ&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"’&WGW&âfÇ6S°¢6öç7BFÖ—GFVE&V6V—BÒv—BÆöDFÖ—GFVE&÷f–FW%6µ&V6V—B‚“°¢f÷"†6öç7B–ç7FÆÆF–öâöb&VÖ÷FTæF—fT'F–f7G3òç&÷f–FW%6´–çfVçF÷'’‚’óòµÒ’°¢G'’°¢6öç7BÖæ–fW7BÒv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'&÷f–FW%÷6²æ6ö×F–&–Æ—G’"Â‚’ÓâfW&–g•&VÖ÷FU&÷f–FW%6´–FVçF—G’‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ6µ&ö÷C¢–ç7FÆÆF–öâç&ö÷BÀ¢Öæ–fW7C¢W‡V7FVBÂ–ç7FÆÆF–öâÀ¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"2²¶–æC¢&÷Væ6öFR"ÒÂ²¶–æC¢&7‚#²vVçC¢7G&–ærÒÀ¢&WV—&TW†7D–FVçF—G“¢&WF–å&÷f–FW%6²ÇÂW‡Æ–6—E&÷f–FW%6µ6VÆV7F–öâÀ¢&WV—&T7W'&VçD÷Vä6öFU&÷‡“¢&WF–å&÷f–FW%6°¢bb'VææW$Vçf—&öæÖVçCòåU$4Ä•ôõTä4ôDUõU$dõ$Ôä4UôD”täõ5D”52ÓÓÒ#"À¢âââ†FÖ—GFVE&V6V—Bò²FÖ—GFVE&V6V—BÒ¢·Ò’À¢Ò’Â²GG&–'WFW3¢²F&vWC¢–ç7FÆÆF–öâç&ö÷BÓÓÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷Bò'v÷&·76R"¢&–ÖvR"ÒÒ“°¢–b‚&WF–å&÷f–FW%6²’°¢&÷f–FW%6´WF†÷&—G’ç6VÆV7B†Öæ–fW7B“°¢ÒVÇ6R–b†FÖ—GFVE&V6V—Bbb&÷f–FW%6´WF†÷&—G’bbÖæ–fW7BæF–vW7BÓÒ&÷f–FW%6´WF†÷&—G’æÖæ–fW7BæF–vW7B’°¢6öç7B&W6W'fVE'VææW"Ò&÷f–FW%6´WF†÷&—G’ç'VææW$'F–f7C°¢&÷f–FW%6´WF†÷&—G’Ò&W6öÇfU&VÖ÷FU&÷f–FW%6´WF†÷&—G’‡°¢7FFTF—&V7F÷'“¢&ö÷BÀ¢&–æF–æs¢&÷f–FW%6´WF†÷&—G”&–æF–ær‚’À¢&VGF6ƒ¢fÇ6RÀ¢&WF–å&÷f–FW%6³¢fÇ6RÀ¢'VææW$'F–f7C¢‚’Óâ&W6W'fVE'VææW"À¢7W'&VçC¢‚’ÓâÖæ–fW7BÀ¢Ò“°¢&÷f–FW%6´WF†÷&—G”g&öÔfÆÆ&6²ÒfÇ6S°¢Ð¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÒÖæ–fW7C°¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ–ç7FÆÆF–öâç&ö÷C°¢&÷f–FW%6µfW&–f–VBÒG'VS°¢&WGW&âG'VS°¢Ò6F6‚†W'&÷"’°¢–b†W'&÷"–ç7Fæ6VöbW'&÷"bbW'&÷"ææÖRÓÓÒ$&÷'DW'&÷""’F‡&÷rW'&÷#°¢–b†–ç7FÆÆF–öâæ–Ö×WF&ÆR’öä–Ö×WF&ÆU&V¦V7FVCòâ†W'&÷"“°¢Ð¢Ð¢&WGW&âfÇ6S°¢Ó° ¢6öç7B&W&U&VÖ÷FU'VææW$76WG2Ò7–æ2€¢&WV—&VDÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFRÀ¢’Óâ°¢–b€¢&VÖ÷FUF&vWBÇÀ¢&VÖ÷FT6öÖÖæE'VææW"ÇÀ¢&VÖ÷FT&–æ'’ÇÀ¢&VÖ÷FU&W&V@¢¢&WGW&ã°¢6VÆV7FVE&VÖ÷FTÖöFRÒ&WV—&VDÖöFS°¢–b†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ÇÂ–çWBç&VÖ÷FUv&Õ&V6÷fW'’’°¢–b†–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7Bbb&VÆVæ6†W56WGFÆVE&VÖ÷FU'VææW"’°¢&VÖ÷FU&W&VBÒG'VS°¢&WGW&ã°¢Ð¢v—B&VÖ÷FTæF—fT'F–f7G3òçfW&–g•&VÖ÷FU'VææW"‡&WV—&VDÖöFRÂVæFVf–æVBÂG'VR“°¢–b†'F–f7E7F÷&vRbb&÷f–FW$'F–f7G2’°¢&÷f–FW%6µfW&–f–VBÒG'VS°¢&VÖ÷FU&W&VBÒG'VS°¢&WGW&ã°¢Ð¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²’°¢ÆWB–Ö×WF&ÆU&V¦V7F–öã¢Væ¶æ÷vâÒçVÆÃ°¢–b†v—BW6T–ç7FÆÆVE&÷f–FW%6²†W'&÷"Óâ²–Ö×WF&ÆU&V¦V7F–öâóóÒW'&÷#²Ò’’°¢&VÖ÷FU&W&VBÒG'VS°¢&WGW&ã°¢Ð¢–b‡7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷B’°¢G'’°¢v—BfW&–g•&VÖ÷FU&÷f–FW%6²‡7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷B“°¢Ò6F6‚†W'&÷"’°¢–b†–Ö×WF&ÆU&V¦V7F–öâbb—4Ö—76–æu&÷f–FW%6´&–æ'”W'&÷"†W'&÷"’’°¢F‡&÷r–Ö×WF&ÆU&V¦V7F–öã°¢Ð¢F‡&÷rW'&÷#°¢Ð¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷C°¢ÒVÇ6R–b†–Ö×WF&ÆU&V¦V7F–öâ’°¢F‡&÷r–Ö×WF&ÆU&V¦V7F–öã°¢Ð¢Ð¢&VÖ÷FU&W&VBÒG'VS°¢&WGW&ã°¢Ð¢v—B&VÖ÷FTæF—fT'F–f7G3òç&W&R‡&WV—&VDÖöFR“°¢–b†'F–f7E7F÷&vRbb&÷f–FW$'F–f7G2’°¢&÷f–FW%6µfW&–f–VBÒG'VS°¢&VÖ÷FU&W&VBÒG'VS°¢&WGW&ã°¢Ð¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²bbv—BW6T–ç7FÆÆVE&÷f–FW%6²‚’’°¢&VÖ÷FU&W&VBÒG'VS°¢&WGW&ã°¢Ð¢–b€¢&WV—&W5&VÖ÷FU&÷f–FW%6²b`¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bb`¢7FvVE&VÖ÷FU&÷f–FW%6µ&ö÷@¢’°¢6öç7B6÷W&6U'Vä–BÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“òç'Vä–Bóò–çWBæW†V7WF–öâæ&–æF–ærç'Vä–C°¢6öç7B7F'GW6–væÂÒæF—fU6W76–öå7F'GW2ævWB‡6÷W&6U'Vä–B“òç&÷f–FW%6µ6÷W&6T&÷'Bç6–væÃ°¢6öç7B6öçFW‡E6–væÂÒ–çWBæW†V7WF–öä6öçFW‡Còæ7F—fRò–çWBæW†V7WF–öä6öçFW‡Bç6–væÂ¢VæFVf–æVC°¢6öç7B6÷W&6U6–væÇ2Ò·7F'GW6–væÂÂ6öçFW‡E6–væÅÒæf–ÇFW"‚‡6–væÂ“¢6–væÂ—2&÷'E6–væÂÓâ6–væÂ“°¢6öç7B&W&VBÒv—B&W&U&VÖ÷FU&÷f–FW%6´öåF&vWB‡°¢F&vWC¢&VÖ÷FUF&vWBÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â6öæf–wW&VE&÷f–FW%6µ&ö÷BÀ¢Öæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÂâââ‡6µ&÷f–FW"ò²&÷f–FW#¢6µ&÷f–FW"Ò¢·Ò’À¢G&6S¢–çWBçG&6RÂöäÆös¢–çWBæöäÆörÀ¢6–væÃ¢6÷W&6U6–væÇ2æÆVæwF‚ò&÷'E6–væÂæç’‡6÷W&6U6–væÇ2’¢VæFVf–æVBÀ¢66WE&÷fVææ6TF–ffW&Væ6W3¢&÷f–FW%6µ&÷fVææ6U&WW6TÆÆ÷vVB‡²&WF–å&÷f–FW%6²ÂW‡Æ–6—E&÷f–FW%6µ6VÆV7F–öâÀ¢WF†÷&—G•6VÆV7F&ÆS¢&÷f–FW%6´WF†÷&—G’ÓÒçVÆÂÒ’À¢Ò“°¢–b‡&W&VBæÖæ–fW7BæF–vW7BÓÒW‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7B’°¢&÷f–FW%6´WF†÷&—G’ç6VÆV7B‡&W&VBæÖæ–fW7B“°¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÒ&W&VBæÖæ–fW7C°¢Ð¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ&W&VBç&ö÷C°¢&÷f–FW%6µfW&–f–VBÒG'VS°¢Ð¢&VÖ÷FU&W&VBÒG'VS°¢Ó° ¢6öç7B&W&U&VÖ÷FU'VææW"Ò7–æ2†ÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFR’Óâ°¢v—B&W&U&VÖ÷FU'VææW$76WG2†ÖöFR“°¢òò6WGFÆVB'VææW"&VÆVæ6†VBg&öÒ—G2GW&&ÆR7FFR&WÆ—2F†R'Vâw0¢òòf—'7BÆVæ6‚Âv†÷6R÷Vä6öFR6öÖÖæBÆ—fW2VæFW"F†RFÖ—GFVB'F–f7@¢òò&ö÷Bâ&V'V–ÆBF†B6ÖR&ö÷C²F†R6²&ö÷Bv÷VÆBf–ÂF†R'VææW"w0¢òòVÆ–f–VB×&öf–ÆR6†V6²à¢6öç7B&VÆVæ6„FÖ—GFVD'F–f7G2Ò&VÆVæ6†W56WGFÆVE&VÖ÷FU'VææW"bb&÷f–FW$'F–f7G2ÓÒVæFVf–æVC°¢–b‚'F–f7E7F÷&vRÇÂ÷Vä6öFTÆVæ6„'F–f7G2ÇÂ&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FUF&vW@¢ÇÂW‡V7FVE&÷f–FW%6´Öæ–fW7BÇÂ†Æ—fU&÷f–FW%&V6÷fW'’bb&VÆVæ6„FÖ—GFVD'F–f7G2’ÇÂÆVv7•&÷f–FW$6öçF–çV—G’’&WGW&ã°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ç7–æ4–âÇÂ&VÖ÷FT6öÖÖæE'VææW"ç7–æ4÷WB’F‡&÷ræWrW'&÷"‚&æF—fU÷&÷f–FW%ö'F–f7G5ö'VÆµ÷G&ç7÷'E÷&WV—&VB"“°¢–b‡&VÆVæ6„FÖ—GFVD'F–f7G2bbÆ—fU&÷f–FW%&V6÷fW'’’v—B&W7F÷&TæF—fU&÷f–FW$'F–f7G2‡²F#¢–çWBæF"Â7F÷&vS¢'F–f7E7F÷&vRÀ¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ&V6V—C¢&÷f–FW$'F–f7G2ÂF&vWE&ö÷C¢&W7F÷&VD'F–f7DF—&V7F÷'’À¢6–væÃ¢&÷f–FW$'F–f7G56–væÂ‚’Ò“°¢6öç7B&ö÷G7G&Ò7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷@¢ò²&ö÷C¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÂÖæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÐ¢¢&VÖ÷FTæF—fT'F–f7G3òç&÷f–FW%6´–çfVçF÷'’‚’æf–æB‡6²Óà¢6²æ–Ö×WF&ÆRbbG—Vöb‡6²æÖæ–fW7B2&VÖ÷FU&÷f–FW%6´Öæ–fW7BÂçVÆÂ“òç–ÆöCòæ'F–f7G3òææöFT6öÖÖæCòçF‚ÓÓÒ'7G&–ær"“°¢–b‚&ö÷G7G&’F‡&÷ræWrW'&÷"‚&æF—fU÷&÷f–FW%ö'F–f7G5ö&ö÷G7G&÷Væf–Æ&ÆR"“°¢6öç7B&ö÷G7G&Öæ–fW7BÒ&ö÷G7G&æÖæ–fW7B2&VÖ÷FU&÷f–FW%6´Öæ–fW7C°¢÷Vä6öFTÆVæ6„'F–f7G2Òv—B&W&U&VÖ÷FT÷Vä6öFT'F–f7G2‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢&ö÷G7G&æöFS¢÷6—‚æ¦ö–â†&ö÷G7G&ç&ö÷BÂ&ö÷G7G&Öæ–fW7Bç–ÆöBæ'F–f7G2ææöFT6öÖÖæBçF‚’À¢Öæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÂæöæ6S¢&æFöÕUT”B‚’À¢âââ‡&÷f–FW$'F–f7G2ò²&W7F÷&VC¢²&V6V—C¢&÷f–FW$'F–f7G2ÂF—&V7F÷'“¢&W7F÷&VD'F–f7DF—&V7F÷'’ÒÐ¢¢²6÷W&6U&ö÷C¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÒ’À¢7FvTf–ÆS¢76WBÓâ7FvU&VÖ÷FU'VææW$f–ÆR‡²F&vWC¢&VÖ÷FUF&vWBÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Âââæ76WBÒ’À¢Ò“°¢Ó° ¢ò¢ ¢¢–ç7V7BF†R&VÖ÷FR†&æW727FFRâöæÇ’–â×Æ6R†÷7B&W&F–öâÖ’W6P¢¢F†—2–çfö6F–öâw2&6†—fVB&÷FF–öâ6æ6†÷C²WfW'’÷F†W"6ÆÆW"À¢¢–æ6ÇVF–ær6Æ÷6R6†V6·ö–çF–ærÂ×W7B–ç7V7BF†RÆ—fR'VææW"7FFRà¢¢ð¢6öç7B&÷fVä÷vä&ö÷G7G&&W7F'BÒ‡'Vä–C¢7G&–ærÂçVÆÂÂVæFVf–æVB’Óà¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ&&ö÷G7G&ö–æ6ö×ÆWFR ¢bb'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–@¢bb†5&VÖ÷FT&ö÷G7G&&W7F'E&ööb†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B“°¢6öç7B&W7F'F&ÆT&ö÷G7G&7FFRÒ‡7FFS¢²–æ6ö×ÆWFU&V6öã¢7G&–ærÂçVÆÃ²æ÷E7W7VæFVE'Vä–Có¢7G&–ærÂçVÆÂÒ’Óà¢‡7FFRæ–æ6ö×ÆWFU&V6öâÓÓÒ&æ÷E÷7W7VæFVB"ÇÂ7FFRæ–æ6ö×ÆWFU&V6öâÓÓÒ'&÷f–FW%÷Væ÷VæVB"¢bb&÷fVä÷vä&ö÷G7G&&W7F'B‡7FFRææ÷E7W7VæFVE'Vä–B“°¢ò¢ ¢¢6öçG&öÆÆW"FWF6†VBÖ–BÖ&ö÷G7G&6â7F÷gFW"7Fv–ærÆVæ6‚f–ÆW0¢¢–çFòF†R6W76–öâ&ö÷B'WB&Vf÷&RÆVæ6†–ær—G2'VææW"âF†RÆVæ6‚w&—FW0¢¢F†R&ö6W72–FVçF—G’Ö&¶W"&Vf÷&RF†R'VææW"7F'G2ÂæBF†R'VææW ¢¢w&—FW2—G27FFRf–ÆRÂ6ò&VÂ6W76–öâ&ö÷B†öÆF–æræV—F†W"æWfW"†B¢¢'VææW"æBæò&÷f–FW"v÷&²âöæÇ’F†R6ÆÆW"w26ÖR×'Vâ6Æ–ÒÂw&çFV@¢¢gFW"F†R&Wf–÷W26öçG&öÆÆW"w2ÆV6RVæFVBÂÖ’7BöâF†—2à¢¢ð¢6öç7B&VÖ÷FT&ö÷G7G&æWfW$ÆVæ6†VE'VææW"Ò7–æ2‚“¢&öÖ—6SÆ&ööÆVãâÓâ°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FU6W76–öå&ö÷BÇÂ&VÖ÷FU7FFTF—&V7F÷'’’&WGW&âfÇ6S°¢6öç7B&ö&RÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"À¢òòâ&6†—fVBWF†÷&—G’Wö6‚†öÆG2&VÂ6W76–öâw2'VææW"7FFRÂ6ð¢òòç’'VææW"7FFR÷"ÆVæ6‚Ö&¶W"ç—v†W&RVæFW"F†R&ö÷Bf–Ç26Æ÷6VBà¢w6WBÖWS²FW7BÖB"C"bbFW7BÔÂ"C"ÇÂW†—B²f÷"F‚–â"C"""C2""CöWF†÷&—G’ÖWö6‡2#²Fò–bFW7BÖR"GF‚"ÇÂFW7BÔÂ"GF‚#²F†VâW†—B²f“²FöæS²f÷VæCÒB†f–æB"C"ÅÂ‚ÖæÖR'VææW"×7FFRæ§6öâÖòÖæÖR'VææW"×&ö6W72æ–FVçF—G’ÅÂ’×&–çB“²FW7B×¢"Ff÷VæB"rÀ¢'W&6Æ—×'VææW"×VæÆVæ6†VBÖ&ö÷G7G&"Â&VÖ÷FU6W76–öå&ö÷BÀ¢÷6—‚æ¦ö–â‡&VÖ÷FU7FFTF—&V7F÷'’Â''VææW"×7FFRæ§6öâ"’Â÷6—‚æ¦ö–â‡&VÖ÷FU7FFTF—&V7F÷'’Â''VææW"×&ö6W72æ–FVçF—G’"•ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò’æ6F6‚‚‚’ÓâçVÆÂ“°¢&WGW&â&ö&SòæW†—D6öFRÓÓÒbb&ö&RçF–ÖVD÷WC°¢Ó°¢6öç7B–ç7V7D÷våVç&W&VD&ö÷G7G&Ò7–æ2‚“¢&öÖ—6SÇ7G&–ærÂçVÆÃâÓâ°¢6öç7B'Vä–BÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–C°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FU7FFTF—&V7F÷'’ÇÂ&6†—fVE&÷FF–öå'VææW%7FFUF€¢ÇÂ–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÒ&&ö÷G7G&ö–æ6ö×ÆWFR"ÇÂ–çWBç&W7F'E&V6÷fW'’ç'Vä–BÓÒ'Vä–@¢ÇÂ†&æW74&6·W6æF–FFW2‡&ö÷B’ç6öÖR†6æF–FFRÓâW†—7G57–æ2‡&W6öÇfR†6æF–FFRÂ&Öæ–fW7Bæ§6öâ"’’’’&WGW&âçVÆÃ°¢6öç7B'VææW%7FFRÒv—B&VE&VÖ÷FU'VææW%7FFR‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â7FFTF—&V7F÷'“¢&VÖ÷FU7FFTF—&V7F÷'’Ò¢çF†Vâ‡&V6÷&BÂ‚’ÓâçVÆÂ“°¢–b‚'VææW%7FFRbbv—B&VÖ÷FT&ö÷G7G&æWfW$ÆVæ6†VE'VææW"‚’’°¢&V6÷&E&VÖ÷FT&ö÷G7G&&W7F'E&ööb‡'Vä–BÂ&'6VçEö6öæf—&ÖVB"“°¢v—B–çWBæöäÆösòâ‚'7FF÷WB"Â%·W&6Æ—×'VææW%ÒF†R–çFW''WFVB&ö÷G7G&æWfW"7F'FVB—G2'VææW#²&W7F'F–ærF†R&ö÷G7G&åÆâ"“°¢&WGW&â&÷fVä÷vä&ö÷G7G&&W7F'B‡'Vä–B’ò'Vä–B¢çVÆÃ°¢Ð¢–b‚'VææW%7FFRÇÂ'VææW%7FFRç'VææW$–ç7Fæ6T–BÓÒ–çWBç'VææW$–ç7Fæ6T–BÇÂ'VææW%7FFRç'Vä–BÓÒ'Vä–@¢ÇÂ'VææW%7FFRææ÷&ÖÆ—¦VE6W76–öä–BÓÒæF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ¢ÇÂG—Vöb'VææW%7FFRæÆ–fV7–6ÆRÓÒ'7G&–ær"ÇÂ'VææW%7FFRæÆ–fV7–6ÆRÓÓÒ'7W7VæFVB"’&WGW&âçVÆÃ°¢–b‚†5&VÖ÷FT&ö÷G7G&&W7F'E&ööb‡'Vä–B’bb‚‡&VÖ÷FU'VææW%7FFTæWfW$6öææV7FVB‡'VææW%7FFR¢ÇÂ6Æ–ÕF–ÖU&VÖ÷FT&ö÷G7G&&ööd†öÆG2‡'Vä–BÂ'VææW%7FFRç'VææW$–ç7Fæ6T–B’¢bb&V6÷&E&VÖ÷FT&ö÷G7G&&W7F'E&ööb‡'Vä–BÂv—B7F÷7FÆU&VÖ÷FU'VææW$&Vf÷&T&ö÷G7G&‡°¢W†V7WF–öã¢–çWBæW†V7WF–öâÂ'VææW$W†V7WF–öåF&vWC¢–çWBç'VææW$W†V7WF–öåF&vWBÂ–FVçF—G“¢'VææW%7FFRÂöäÆös¢–çWBæöäÆörÀ¢Ò’’’’&WGW&âçVÆÃ°¢&WGW&â&÷fVä÷vä&ö÷G7G&&W7F'B‡'Vä–B’ò'Vä–B¢çVÆÃ°¢Ó°¢6öç7B–ç7V7E&VÖ÷FT†&æW757FFRÒ7–æ2€¢6÷W&6S¢&Æ—fR"Â&†÷7E÷&W&F–öâ"Ò&Æ—fR"À¢“¢&öÖ—6SÇ°¢6ö×ÆWFS¢&ööÆVã°¢'VææW%7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÂçVÆÃ°¢&÷f–FW%6W76–öä–FVçF—G“¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÂçVÆÃ°¢–æ6ö×ÆWFU&V6öã¢'Væf–Æ&ÆR"Â&æ÷E÷7W7VæFVB"Â'&÷f–FW%÷Væ÷VæVB"ÂçVÆÃ°¢æ÷E7W7VæFVE'Vä–Có¢7G&–ærÂçVÆÃ°¢ÓâÓâ°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FU7FFTF—&V7F÷'’’°¢&WGW&â°¢6ö×ÆWFS¢fÇ6RÀ¢'VææW%7FFS¢çVÆÂÀ¢&÷f–FW%6W76–öä–FVçF—G“¢çVÆÂÀ¢–æ6ö×ÆWFU&V6öã¢'Væf–Æ&ÆR"À¢Ó°¢Ð¢6öç7B&6†—fVE'VææW%7FFUF‚Ò6÷W&6RÓÓÒ&†÷7E÷&W&F–öâ ¢ò&6†—fVE&÷FF–öå'VææW%7FFUF‚¢çVÆÃ°¢6öç7B'VææW%7FFUF‚Ò&6†—fVE'VææW%7FFUF‚óð¢÷6—‚æ¦ö–â‡&VÖ÷FU7FFTF—&V7F÷'’Â''VææW"×7FFRæ§6öâ"“°¢6öç7BW66VE'VææW%7FFRÒ'VææW%7FFUF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&WV—&VÖVçG2ÒW'6—7FVæ6U&öf–ÆRæF—&V7F÷&–W2æfÆDÖ‚†F—&V7F÷'’’Óâ°¢6öç7BF‚Ò&VÖ÷FUW'6—7FVæ6UF‚†F—&V7F÷'’“°¢–b‚F‚’&WGW&âµÓ°¢6öç7BW66VBÒF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢–b†F—&V7F÷'’ææÖRÓÒ''VææW""’&WGW&â¶FW7BÖBrG¶W66VGÒvÓ°¢&WGW&â¶&6†—fVE'VææW%7FFUF€¢òFW7BÖBrG¶W66VGÒrbbFW7BÖbrG¶W66VE'VææW%7FFWÒv ¢¢FW7BÖbrG¶W66VGÒ÷'VææW"×7FFRæ§6öâvÓ°¢Ò“°¢6öç7BW66VE&÷f–FW%7FFRÒ÷6—€¢æ¦ö–â‡&VÖ÷FU7FFTF—&V7F÷'’Â'VææW%&÷f–FW%7FFTf–ÆVæÖR†–çWBæW†V7WF–öâ’¢ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B–ç7V7FVBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢G·&WV—&VÖVçG2æ¦ö–â‚"bb"—ÒbbFW7BÖbrG¶W66VE&÷f–FW%7FFWÒrbb&6ScBÂrG¶W66VE'VææW%7FFWÒvÀ¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢–b†–ç7V7FVBæW†—D6öFRÓÒÇÂ–ç7V7FVBçF–ÖVD÷WB’°¢6öç7BVç&W&VD&ö÷G7G&'Vä–BÒ6÷W&6RÓÓÒ&†÷7E÷&W&F–öâ"òv—B–ç7V7D÷våVç&W&VD&ö÷G7G&‚’¢çVÆÃ°¢–b‡Vç&W&VD&ö÷G7G&'Vä–B’°¢&WGW&â°¢6ö×ÆWFS¢fÇ6RÀ¢'VææW%7FFS¢çVÆÂÀ¢&÷f–FW%6W76–öä–FVçF—G“¢çVÆÂÀ¢–æ6ö×ÆWFU&V6öã¢&æ÷E÷7W7VæFVB"À¢æ÷E7W7VæFVE'Vä–C¢Vç&W&VD&ö÷G7G&'Vä–BÀ¢Ó°¢Ð¢&WGW&â°¢6ö×ÆWFS¢fÇ6RÀ¢'VææW%7FFS¢çVÆÂÀ¢&÷f–FW%6W76–öä–FVçF—G“¢çVÆÂÀ¢–æ6ö×ÆWFU&V6öã¢'Væf–Æ&ÆR"À¢Ó°¢Ð¢ÆWB'VææW%7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢G'’°¢'VææW%7FFRÒ&V6÷&B€¢¥4ôâç'6R€¢'VffW"æg&öÒ†–ç7V7FVBç7FF÷WBç&WÆ6R‚õÇ2²örÂ""’Â&&6ScB"’çFõ7G&–ær€¢'WFc‚"À¢’À¢’À¢“°¢Ò6F6‚°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢'VææW%÷7FFUö–çfÆ–Eö§6öâ"“°¢Ð¢6öç7BW‡V7FVD†&æW75'VææW$–ç7Fæ6T–BÒ7FvVE&V6÷fW'“òçF&vWD–FVçF—G’ç'VææW$–ç7Fæ6T–BóòVffV7F—fU'VææW$–ç7Fæ6T–C°¢–b€¢'VææW%7FFRç'VææW$–ç7Fæ6T–BÓÒW‡V7FVD†&æW75'VææW$–ç7Fæ6T–BÇÀ¢'VææW%7FFRææ÷&ÖÆ—¦VE6W76–öä–BÓÒæF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ¢’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢'VææW%ö–FVçF—G’"“°¢Ð¢6öç7B7FvVE&VG”6ÆVçWÐ¢7FvVE&V6÷fW'’ÓÒçVÆÂb`¢'VææW%7FFRæÆ–fV7–6ÆRÓÓÒ'&VG’"b`¢'VææW%7FFRçVæF–æu&÷f–FW$6ÆVçWÒçVÆÂb`¢–ç7V7E&V6öæ6–Æ&ÆU7W7VæE&V6V—E7FFR‡°¢'VææW%7FFRÀ¢6öçG&öÅÆæU7FFS¢&V6÷&B„¥4ôâç'6R‡&VD&÷VæFVDæF—fTf–ÆR‡&W6öÇfR‡&ö÷BÂ&6öçG&öÂ×ÆæR"Â&6öçG&öÂ×ÆæR×7FFRæ§6öâ"’À¢äD•dUô4ôåE$ôÅõÄäUõ5DDUôÔ…ô%•DU2Â''VææW%öGW&&ÆUö–FVçF—G•÷FöõöÆ&vR"’çFõ7G&–ær‚'WFc‚"’’’À¢W‡V7FVD–FVçF—G“¢7FvVE&V6÷fW'’ç&÷Fö6öÄ–FVçF—G’À¢ÆÆ÷uVæF–æu&÷f–FW$6ÆVçW¢G'VRÀ¢ÆÆ÷u&VG”6ÆVçWv–æF÷s¢G'VRÀ¢ÆÆ÷uG&–Æ–æu&V6÷fW'•&ö&W3¢G'VRÀ¢Ò’æö³°¢–b‡'VææW%7FFRæÆ–fV7–6ÆRÓÒ'7W7VæFVB"bb7FvVE&VG”6ÆVçW’°¢6öç7Bæ÷E7W7VæFVE'Vä–BÒG—Vöb'VææW%7FFRç'Vä–BÓÓÒ'7G&–ær"ò'VææW%7FFRç'Vä–B¢çVÆÃ°¢–b‡6÷W&6RÓÓÒ&†÷7E÷&W&F–öâ"bbæ÷E7W7VæFVE'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’°¢v—B–ç7V7D÷våVç&W&VD&ö÷G7G&‚“°¢Ð¢&WGW&â°¢6ö×ÆWFS¢fÇ6RÀ¢'VææW%7FFS¢çVÆÂÀ¢&÷f–FW%6W76–öä–FVçF—G“¢çVÆÂÀ¢–æ6ö×ÆWFU&V6öã¢&æ÷E÷7W7VæFVB"À¢æ÷E7W7VæFVE'Vä–BÀ¢Ó°¢Ð¢ÆWB&÷f–FW%7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢G'’°¢&÷f–FW%7FFRÒv—B&VE&VÖ÷FU'VææW%&÷f–FW%7FFR‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7FFTF—&V7F÷'“¢&VÖ÷FU7FFTF—&V7F÷'’À¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢Ò“°¢Ò6F6‚†W'&÷"’°¢F‡&÷r&VÖ÷FU&÷f–FW%7FFUVç&VF&ÆR†W'&÷"“°¢Ð¢òòöæÇ’F†R–â×Æ6R&W7VÖR†æG2âÖ&–wV÷W2GW&â7F'BFòF†R&W7F÷&V@¢òò'VææW"âÆ—fR6†V6·ö–çB7F–ÆÂ&WV—&W26WGFÆVB&÷f–FW"7FFRà¢6öç7B&÷f–FW%6W76–öä–FVçF—G’Ò‡6÷W&6RÓÓÒ&†÷7E÷&W&F–öâ ¢ò&VÖ÷FU&W7VÖU&÷f–FW%6W76–öä–FVçF—G’¢&÷f–FW%6W76–öä–FVçF—G”g&öÔGW&&ÆU&÷f–FW%7FFR’‡°¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢&÷f–FW%7FFRÀ¢Ò“°¢–b‚&÷f–FW%6W76–öä–FVçF—G”—5&W6VçB‡&÷f–FW%6W76–öä–FVçF—G’’’°¢–b‡6÷W&6RÓÓÒ&†÷7E÷&W&F–öâ"bb&VÖ÷FU&÷f–FW%7FFTæWfW$÷VæVB†–çWBæW†V7WF–öâÂ&÷f–FW%7FFR¢bb&÷fVä÷vä&ö÷G7G&&W7F'B‡G—Vöb'VææW%7FFRç'Vä–BÓÓÒ'7G&–ær"ò'VææW%7FFRç'Vä–B¢çVÆÂ’’°¢&WGW&â°¢6ö×ÆWFS¢fÇ6RÀ¢'VææW%7FFS¢çVÆÂÀ¢&÷f–FW%6W76–öä–FVçF—G“¢çVÆÂÀ¢–æ6ö×ÆWFU&V6öã¢'&÷f–FW%÷Væ÷VæVB"À¢æ÷E7W7VæFVE'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢Ó°¢Ð¢6öç7B&W7F'E&VgW6ÂÒ6÷W&6RÓÓÒ&†÷7E÷&W&F–öâ"ò&VÖ÷FT&ö÷G7G&&W7F'E&VgW6ÄF–væ÷7F–2‡°¢&W7F'D¶–æC¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBóòçVÆÂÀ¢6ÖU'Vã¢'VææW%7FFRç'Vä–BÓÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢&÷f–FW%Væ÷VæVC¢&VÖ÷FU&÷f–FW%7FFTæWfW$÷VæVB†–çWBæW†V7WF–öâÂ&÷f–FW%7FFR’À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢Ò’¢"#°¢F‡&÷ræWrW'&÷"†'VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&÷f–FW%ö–FVçF—G•ö–æ6ö×ÆWFR‚G¶GW&&ÆU&÷f–FW$6†V6·ö–çDf–ÇW&U&V6öâ†–çWBæW†V7WF–öâÂ&÷f–FW%7FFR—ÒG·&W7F'E&VgW6ÇÒ–“°¢Ð¢6öç7B&Wf–÷W4Öæ–fW7BÒ6ö×F–&ÆTæF—fT†&æW74&6·WÖæ–fW7G2‡°¢&ö÷BÀ¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢'VææW$–ç7Fæ6T–C¢W‡V7FVD†&æW75'VææW$–ç7Fæ6T–BÀ¢Ò•³ÓòæÖæ–fW7C°¢–b€¢&Wf–÷W4Öæ–fW7Bb`¢&÷f–FW%6W76–öä–FVçF—G•G&ç6—F–öä—4ÆÆ÷vVB‡°¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢&Wf–÷W3¢&Wf–÷W4Öæ–fW7Bç&÷f–FW%6W76–öä–FVçF—G’À¢7W'&VçC¢&÷f–FW%6W76–öä–FVçF—G’À¢Ò¢’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&÷f–FW%ö–FVçF—G•ö6†ævVB"“°¢Ð¢&WGW&â°¢6ö×ÆWFS¢G'VRÀ¢'VææW%7FFRÀ¢&÷f–FW%6W76–öä–FVçF—G’À¢–æ6ö×ÆWFU&V6öã¢çVÆÂÀ¢Ó°¢Ó° ¢6öç7B&WF–ç4g&W6„&ö÷G7G&'VææW%7FFRÒ7–æ2‚“¢&öÖ—6SÆ&ööÆVãâÓâ°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FU7FFTF—&V7F÷'’ÇÂGW&&ÆT–FVçF—G’’&WGW&âfÇ6S°¢–b‡'VææW&E7FFU&÷fW5Væ6öææV7FVDWF†÷&—G’€¢&ö÷BÀ¢Væ6öææV7FVDWF†÷&—G”–FVçF—G’†GW&&ÆT–FVçF—G’Â–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂæF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’’À¢’’°¢&WGW&âG'VS°¢Ð¢6öç7B'VææW%7FFRÒv—B&VE&VÖ÷FU'VææW%7FFR‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Â7FFTF—&V7F÷'“¢&VÖ÷FU7FFTF—&V7F÷'’Ò“°¢–b‚$TÔõDUõ%TääU%ô”DTåD•E•ôd”TÄE2æWfW'’†f–VÆBÓâ'VææW%7FFU¶f–VÆEÒÓÓÒGW&&ÆT–FVçF—G•¶f–VÆEÒ’’°¢&WGW&âfÇ6S°¢Ð¢&WGW&â'VææW%7FFU&WVW7G4g&W6„&ö÷G7G&‡'VææW%7FFR¢ÇÂ‡'VææW&E7FFU&÷fW4æõ&VÖ÷FUGW&ä6öÖÖæB‡&ö÷B¢bb'VææW%7FFTÖF6†W56WGFÆVDW†—EöÆ–7’‡'VææW%7FFRÂ'6WGFÆVE÷&U÷GW&â"’“°¢Ó° ¢6öç7B6Æ–ÕVçF÷V6†VE&VÖ÷FU6W76–öâÒ7–æ2‚“¢&öÖ—6SÆ&ööÆVãâÓâ°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FU'VçF–ÖU&ö÷BÇÂ&VÖ÷FU6W76–öå&ö÷B’&WGW&âfÇ6S°¢6öç7B6öçG&öÆÆW%7FFRÒ'VææW$6öçG&öÅÆæSòç7F÷&Rç7FFS°¢6öç7B–FVçF—G’Ò6öçG&öÆÆW%7FFRò&V6÷&B†6öçG&öÆÆW%7FFRæ–FVçF—G’’¢&VE'VææW&DGW&&ÆT–FVçF—G’‡&ö÷B“°¢–b‚GW&&ÆT–FVçF—G”ÖF6†W4W†V7WF–öâ†–FVçF—G’Â–çWBæW†V7WF–öâ’ÇÀ¢–FVçF—G“òç'VææW$–ç7Fæ6T–BÓÒVffV7F—fU'VææW$–ç7Fæ6T–BÇÀ¢–FVçF—G“òæVçf—&öæÖVçDÆV6T–BÓÒVffV7F—fTVçf—&öæÖVçDÆV6T–BÇÀ¢†6öçG&öÆÆW%7FFRò'VææW&E7FFT—5Væ6öææV7FVD&ö÷G7G&‡&V6÷&B†6öçG&öÆÆW%7FFR’’¢'VææW&E7FFU&÷fW5Væ6öææV7FVD&ö÷G7G&‡&ö÷B’’’&WGW&âfÇ6S°¢òòv÷&·76R&WW6R÷"&WÆ6VÖVçB6â7V—&RÆV6Rf÷"æWr6W76–öâà¢òò6Æ–ÒF†—2W†7BæWr6W76–öâFöÖ–6ÆÇ’VæFW"&VF&ÆR&VÂF—&V7F÷&–W2à¢òòÖ—76–ærf–ÆW2–ç6–FRâW†—7F–ær6W76–öâæWfW"WF†÷&—¦Rg&W6‚7F'Bà¢6öç7B&ö&RÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"À¢w6WBÖWS²VÖ6²ss²FW7BÖB"C"bbFW7BÔÂ"C"bbFW7B×""C"bbFW7B×‚"C"ÇÂW†—B²–bFW7BÖR"C""bbFW7BÔÂ"C"#²F†VâÖ¶F—"ÒÒ"C"#²f“²FW7BÖB"C""bbFW7BÔÂ"C""bbFW7B×""C""bbFW7B×‚"C""ÇÂW†—B²Ö¶F—"ÒÒ"C2"rÀ¢'W&6Æ—×'VææW"Ö6Æ–Ò×Vç7F'FVB×6W76–öâ"Â&VÖ÷FU'VçF–ÖU&ö÷BÀ¢÷6—‚æF—&æÖR‡&VÖ÷FU6W76–öå&ö÷B’Â&VÖ÷FU6W76–öå&ö÷EÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢&WGW&â&ö&RæW†—D6öFRÓÓÒbb&ö&RçF–ÖVD÷WC°¢Ó° ¢6öç7BÖ÷fT–çFW''WFVD&ö÷G7G&6W76–öä6–FRÒ7–æ2‚“¢&öÖ—6SÆ&ööÆVãâÓâ°¢–b‚&VÖ÷FT6öÖÖæE'VææW"ÇÂ&VÖ÷FU'VçF–ÖU&ö÷BÇÂ&VÖ÷FU6W76–öå&ö÷B’&WGW&âfÇ6S°¢6öç7BÖ÷fVBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"À¢w6WBÖWS²f÷"F—&V7F÷'’–â"C""C"""C2#²FòFW7BÖB"FF—&V7F÷'’"bbFW7BÔÂ"FF—&V7F÷'’"ÇÂW†—B²FöæS²×bÒÒ"C2""CB"rÀ¢'W&6Æ—×'VææW"Ö&ö÷G7G&×&W7F'B"Â&VÖ÷FU'VçF–ÖU&ö÷BÂ÷6—‚æF—&æÖR‡&VÖ÷FU6W76–öå&ö÷B’Â&VÖ÷FU6W76–öå&ö÷BÀ¢G·&VÖ÷FU6W76–öå&ö÷GÒæ&ö÷G7G&×&W7F'BÒG´FFRææ÷r‚—ÒÒG·&æFöÕUT”B‚—ÖÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢3óÀ¢Ò“°¢&WGW&âÖ÷fVBæW†—D6öFRÓÓÒbbÖ÷fVBçF–ÖVD÷WC°¢Ó° ¢6öç7B&V6÷&D–åÆ6T†&æW75&WW6RÒ7–æ2€¢&÷f–FW%6W76–öä–FVçF—G“¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâÀ¢7F'FVDD×2ÒFFRææ÷r‚’À¢’Óâ°¢6öç7Bæ÷rÒFFRææ÷r‚“°¢6öç7BGG&–'WFW2Ò°¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÀ¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢7FFU6÷W&6S¢'6æF&÷…öf–ÆW7—7FVÒ"À¢'—FW5G&ç6fW'&VC¢À¢Ó°¢v—B–çWBçG&6Sòç&V6÷&B‡°¢æÖS¢&†&æW75÷7FFRç&WW6R"À¢7F'FVDD×2À¢VæFVDD×3¢æ÷rÀ¢GG&–'WFW2À¢Ò“°¢v—B–çWBçG&6Sòç&V6÷&B‡°¢æÖS¢'&÷f–FW"ç6W76–öâç&W7VÖR"À¢7F'FVDD×3¢æ÷rÀ¢VæFVDD×3¢æ÷rÀ¢GG&–'WFW3¢°¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÀ¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢–FVçF—G•&W6VçC¢&÷f–FW%6W76–öä–FVçF—G”—5&W6VçB€¢&÷f–FW%6W76–öä–FVçF—G’À¢’À¢ÒÀ¢Ò“°¢Ó° ¢6öç7B&V6÷&D†&æW74&6·W7F×f÷$7W'&VçDÆV6RÒ7–æ2€¢&6·W¢fW&–f–VD†&æW74&6·WÀ¢’Óâ°¢–b‡&VÖ÷FUF&vWCòçG&ç7÷'BÓÒ'6æF&÷‚"ÇÂ&VÖ÷FUF&vWBæÆV6T–B’°¢&WGW&ã°¢Ð¢6öç7BÆV6U&÷rÒv—B–çWBæF ¢ç6VÆV7B‡°¢ÖWFFF¢Vçf—&öæÖVçDÆV6W2æÖWFFFÀ¢&÷f–FW$ÆV6T–C¢Vçf—&öæÖVçDÆV6W2ç&÷f–FW$ÆV6T–BÀ¢6ö×ç”–C¢Vçf—&öæÖVçDÆV6W2æ6ö×ç”–BÀ¢†V'F&VE'Vä–C¢Vçf—&öæÖVçDÆV6W2æ†V'F&VE'Vä–BÀ¢Ò¢æg&öÒ†Vçf—&öæÖVçDÆV6W2¢çv†W&R†W†Vçf—&öæÖVçDÆV6W2æ–BÂ&VÖ÷FUF&vWBæÆV6T–B’¢æÆ–Ö—Bƒ¢çF†Vâ‚‡&÷w2’Óâ&÷w5³ÒóòçVÆÂ“°¢–b‚ÆV6U&÷sòç&÷f–FW$ÆV6T–B’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75ö&6·WöÆV6UöÖ—76–ær"“°¢Ð¢–b€¢6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–Bb`¢6æF&÷„ÆV6T7V—6—F–öâç&÷f–FW$ÆV6T–BÓÒÆV6U&÷rç&÷f–FW$ÆV6T–@¢’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75ö&6·WöÆV6UöÖ—6ÖF6‚"“°¢Ð¢6öç7B7F×Ò7&VFTæF—fT†&æW74&6·W7F×‡°¢Öæ–fW7EFƒ¢&W6öÇfR†&6·Wç&ö÷BÂ&Öæ–fW7Bæ§6öâ"’À¢6W76–öå66÷T–BÀ¢WF†÷&—¦VE&÷f–FW$ÆV6T–C¢ÆV6U&÷rç&÷f–FW$ÆV6T–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢&6·WæÖæ–fW7Bææ÷&ÖÆ—¦VE6W76–öä–BÀ¢'VææW$–ç7Fæ6T–C¢&6·WæÖæ–fW7Bç'VææW$–ç7Fæ6T–BÀ¢6ö×ÆWFVDC¢&6·WæÖæ–fW7Bæ6ö×ÆWFVDBÀ¢Ò“°¢6öç7BÆV6T–BÒ&VÖ÷FUF&vWBæÆV6T–C°¢6öç7BWFFVBÒv—Bw&—FTVçf—&öæÖVçD6ÆVçW†–çWBæF"ÂG‚ÓâG€¢çWFFR†Vçf—&öæÖVçDÆV6W2¢ç6WB‡°¢ÖWFFF¢°¢âââ†ÆV6U&÷ræÖWFFFóò·Ò’À¢æF—fT†&æW74&6·W¢7F×À¢ÒÀ¢WFFVDC¢æWrFFR‚’À¢Ò¢çv†W&R†W†Vçf—&öæÖVçDÆV6W2æ–BÂÆV6T–B’¢ç&WGW&æ–ær‡²–C¢Vçf—&öæÖVçDÆV6W2æ–BÒ¢çF†Vâ‚‡&÷w2’Óâ&÷w5³ÒóòçVÆÂ’Â²6ö×ç”–C¢ÆV6U&÷ræ6ö×ç”–BÂ'Vä–C¢ÆV6U&÷ræ†V'F&VE'Vä–BóòVæFVf–æVBÂÆV6T–BÒ“°¢–b‚WFFVB’F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75ö&6·WöÆV6UöÖ—76–ær"“°¢Ó° ¢òòÆV6Rv—F†÷WBF†—26W76–öâw27FFRÖ’&W7F÷&RF†R&6·Wv†Vâ—G0¢òò6÷W&6R6æF&÷‚—2&WF—&VB÷"–FÆRæBæò&÷f–FW"v÷&²föÆÆ÷vVBF†P¢òò6†V6·ö–çBâF†RfW&–f–VB&6·W—2&WW6VB'’F†R&W7F÷&RÂ6òf–ÆW2&P¢òò†6†VBöæ6Rà¢ÆWB&WF—&VE6÷W&6T&6·W¢fW&–f–VD†&æW74&6·WÂçVÆÂÒçVÆÃ°¢6öç7B&WF—&VE6÷W&6T&6·WWF†÷&—¦VBÒ7–æ2‚“¢&öÖ—6SÆ&ööÆVãâÓâ°¢6öç7B&6·WÒv—BfW&–g”æF—fT†&æW74&6·W7G&VÖVB‡²&ö÷BÂW†V7WF–öã¢–çWBæW†V7WF–öâÂ'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÒ“°¢6öç7B6W76–öä–BÒæF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ“°¢–b‚&6·WÇÂ6W76–öä–B’&WGW&âfÇ6S°¢&WF—&VE6÷W&6T&6·WÒ&6·W°¢&WGW&â&WF—&VE6÷W&6TWF†÷&—¦W4æF—fT&6·W&W7F÷&R†–çWBæF"Â°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ7W'&VçE'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢6W76–öä–BÂÖæ–fW7C¢&6·WæÖæ–fW7BÀ¢Öæ–fW7E6†#Sc¢æF—fT†&æW74&6·WÖæ–fW7E6†#Sb‡&VDf–ÆU7–æ2‡&W6öÇfR†&6·Wç&ö÷BÂ&Öæ–fW7Bæ§6öâ"’’’À¢F&vWE&÷f–FW$ÆV6T–C¢6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–BóòçVÆÂÀ¢Ò“°¢Ó° ¢6öç7B&W7F÷&UfW&–f–VD†&æW74&6·WÒ7–æ2‚’Óâ°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75ö&6·W÷Væf–Æ&ÆR"“°¢Ð¢6öç7B&6·WÒ&WF—&VE6÷W&6T&6·Wóòv—BfW&–g”æF—fT†&æW74&6·W7G&VÖVB‡°¢&ö÷BÀ¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÀ¢Ò“°¢–b‚&6·W’F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75ö&6·W÷Væf–Æ&ÆR"“°¢6öç7B7W'6÷$6öæfÆ–7BÒæF—fT†&æW74&6·W7W'6÷$6öæfÆ–7B‡²&6·W&ö÷C¢&6·Wç&ö÷BÂ7FFU&ö÷C¢&ö÷BÀ¢6öçG&öÆÆW%7FFS¢'VææW$6öçG&öÅÆæSòç7F÷&Rç7FFRÒ“°¢–b†7W'6÷$6öæfÆ–7B’F‡&÷ræWrW'&÷"†7W'6÷$6öæfÆ–7B“°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW75÷7FFRæf–Æ÷fW%÷&W7F÷&R"À¢7–æ2‚’Óâ°¢f÷"†6öç7BF—&V7F÷'’öbW'6—7FVæ6U&öf–ÆRæF—&V7F÷&–W2’°¢6öç7BF&vWEF‚Ò&VÖ÷FUW'6—7FVæ6UF‚†F—&V7F÷'’“°¢–b‚F&vWEF‚’F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&W7F÷&U÷F&vWE÷Væf–Æ&ÆR"“°¢v—B7FvU&VÖ÷FU'VææW$F—&V7F÷'’‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢6÷W&6UFƒ¢&W6öÇfR†&6·Wç&ö÷BÂF—&V7F÷'’ææÖR’À¢F&vWEF‚À¢ÖöFS¢ósÀ¢Ò“°¢Ð¢ÒÀ¢°¢GG&–'WFW3¢°¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÀ¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢7FFU6÷W&6S¢'fW&–f–VEöf–Æ÷fW%ö&6·W"À¢'—FW5G&ç6fW'&VC¢&6·Wæ'—FW2À¢ÒÀ¢ÒÀ¢“°¢6öç7B&W7F÷&VBÒv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ&†&æW75÷7FFRæ–ç7V7B"Â‚’Óâ–ç7V7E&VÖ÷FT†&æW757FFR‚’“°¢–b€¢&W7F÷&VBæ6ö×ÆWFRÇÀ¢&W7F÷&VBç'VææW%7FFRÇÀ¢&W7F÷&VBç&÷f–FW%6W76–öä–FVçF—G’ÇÀ¢6æöæ–6Ä§6öâ‡&W7F÷&VBç&÷f–FW%6W76–öä–FVçF—G’’ÓÐ¢6æöæ–6Ä§6öâ†&6·WæÖæ–fW7Bç&÷f–FW%6W76–öä–FVçF—G’¢’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&W7F÷&VE÷&÷f–FW%ö–FVçF—G•ö6†ævVB"“°¢Ð¢òòFVÆ–&W&FVÇ’æöâ×&WW6&ÆRVçf—&öæÖVçB&V6V—fW2g&W6‚&÷f–FW"ÆV6P¢òòf÷"WfW'’GW&ââ7F×F†BæWrÆV6R26ööâ2F†RfW&–f–VB†÷7B&6·W ¢òò†2&VVâ&W7F÷&VB6òÆFW"&÷f–FW"ö&ö÷G7G&f–ÇW&R6â7F–ÆÂ6ÆVà¢òòF†RW†VÖW&Â6æF&÷‚Wv—F†÷WBF—66&F–ærF†RöæÇ’GW&&ÆR6÷’à¢v—B&V6÷&D†&æW74&6·W7F×f÷$7W'&VçDÆV6R†&6·W“°¢&WGW&â&6·W°¢Ó° ¢6öç7BVç7W&U&VÖ÷FU'VææW"Ò7–æ2†ÆVæ6…66÷S¢&ÆVæ6‚"Â'&V6÷fW'’"Â&æöæR"Ò&ÆVæ6‚"’Óâ°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'7FvRç7–æ2"À¢7–æ2‚’Óâ°¢–b‚6VÆV7FVE&VÖ÷FTÖöFR’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷G&ç7÷'EöÖöFU÷Vç&W6öÇfVB"“°¢Ð¢G'’°¢v—BfW&–g•&VÖ÷FU'VææW"‡6VÆV7FVE&VÖ÷FTÖöFR“°¢v—BfW&–g•&VÖ÷FT6öFW‚‚“°¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²’°¢–b‚7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷B’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FU÷&÷f–FW%ö'F–f7Eö–æ6ö×F–&ÆS¢&÷f–FW"6²v2æ÷B&W&VB"À¢“°¢Ð¢v—BfW&–g•&VÖ÷FU&÷f–FW%6²†7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷B“°¢Ð¢Ò6F6‚°¢&VÖ÷FU&W&VBÒfÇ6S°¢v—B&W&U&VÖ÷FU'VææW"‡6VÆV7FVE&VÖ÷FTÖöFR“°¢Ð¢–b‚&VÖ÷FT†&æW757FFU&W&VB’°¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'7FvRæ76WBæ†öÖR"Â‚’Óà¢ÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'6W76–öâæ6†V6·ö–çBç&W7F÷&R"À¢7–æ2‚’Óâ°¢–b€¢&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"b`¢&VÖ÷FT6öÖÖæE'VææW ¢’°¢6öç7B7V—6—F–öå&V6÷&FVDD×2ÒFFRææ÷r‚“°¢6öç7B&6·Wf–Æ&ÆRÒ†&æW74&6·W6æF–FFW2‡&ö÷B’ç6öÖR€¢†6æF–FFR’Óà¢W†—7G57–æ2‡&W6öÇfR†6æF–FFRÂ&Öæ–fW7Bæ§6öâ"’’À¢“°¢òòv÷&·76R&WÆ6VÖVçB—2–æFWVæFVçBöb&÷f–FW"×6W76–öà¢òò6öçF–çV—G’âFV6–FRF†R6÷W&6R&Vf÷&R&V6÷&F–ær7V—6—F–öâà¢6öç7Bg&W6…&WÆ6VÖVçBÐ¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&WÆ6VÖVçB"b`¢&6·Wf–Æ&ÆRbbv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW75÷7FFRæ&ö÷G7G&ö6Æ–Ò"À¢6Æ–ÕVçF÷V6†VE&VÖ÷FU6W76–öâÀ¢“°¢6öç7BÖ–w&FVE6W76–öä6öçF–çVF–öâÒ6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ&7&VFVB"bb&6·Wf–Æ&ÆP¢bb&VÖ÷FUF&vWBç&WW6&ÆTÆV6T6öæf–wW&VBÓÓÒG'VRbbv—B6å&W7F÷&TÖ–w&FVDæF—fU6W76–öâ†–çWBæF"Â°¢ââæ–çWBæW†V7WF–öâæ&–æF–ærÂv÷&·76T–C¢–çWBæW†V7WF–öâæ&–æF–æræW†V7WF–öåv÷&·76T–BÀ¢6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’ÂÆöv–6Ä7vC¢–çWBæW†V7WF–öâçv÷&·76Ræ7vBÂ&VÖ÷FT7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢Ò“°¢6öç7B&W7F÷&T–çFô7&VFVE6æF&÷‚Ð¢6†÷VÆE&W7F÷&TæF—fT†&æW74&6·W–çFõ6æF&÷‚‡°¢7V—6—F–öä÷WF6öÖS ¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRóòçVÆÂÀ¢&WW6&ÆTÆV6T6öæf–wW&VC ¢&VÖ÷FUF&vWBç&WW6&ÆTÆV6T6öæf–wW&VBÀ¢&6·Wf–Æ&ÆRÀ¢Ö–w&FVE6W76–öä6öçF–çVF–öâÀ¢òòÖ–w&F–öâÇ&VG’WF†÷&—¦W2F†R&W7F÷&S²6¶—F†R6V6öæB&ööbà¢&WF—&VE6÷W&6T6öçF–çVF–öã¢Ö–w&FVE6W76–öä6öçF–çVF–öâbb6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ&7&VFVB ¢bb&6·Wf–Æ&ÆRbb&VÖ÷FUF&vWBç&WW6&ÆTÆV6T6öæf–wW&VBÓÓÒG'VRbbv—B&WF—&VE6÷W&6T&6·WWF†÷&—¦VB‚’À¢Ò“°¢v—B–çWBçG&6Sòç&V6÷&B‡°¢æÖS¢'6æF&÷‚æÆV6Ræ7V—6—F–öâ"À¢7F'FVDD×3¢7V—6—F–öå&V6÷&FVDD×2À¢VæFVDD×3¢7V—6—F–öå&V6÷&FVDD×2À¢GG&–'WFW3¢°¢&÷f–FW#¢&VÖ÷FUF&vWBç&÷f–FW$¶W’óò'6æF&÷‚"À¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS ¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢÷WF6öÖS¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRóò'Væ¶æ÷vâ"À¢7FFU6÷W&6S ¢g&W6…&WÆ6VÖVç@¢ò&æWu÷6æF&÷‚ ¢¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&WÆ6VÖVçB"ÇÀ¢&W7F÷&T–çFô7&VFVE6æF&÷€¢ò'fW&–f–VEöf–Æ÷fW%ö&6·W ¢¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB ¢ò'6æF&÷…öf–ÆW7—7FVÒ ¢¢&æWu÷6æF&÷‚"À¢'—FW5G&ç6fW'&VC¢À¢ÒÀ¢Ò“°¢–b‡6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"bbF÷FVE&ö6W72b`¢†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ÇÂ–çWBç&VÖ÷FUv&Õ&V6÷fW'’’’°¢òò7F—fR&V6÷fW'’æBfW&–f–VB–FÆRv&Ò†æFöfbF÷BF†P¢òòW†7B7W'f—f–ær&ö6W72Â&F†W"F†â&W7F÷&–ær7W7VæFV@¢òòW"×GW&â&6·Wâ–FVçF—G’öÆV6Rõ”BvVæW&F–öâvW&RfW&–f–V@¢òò&÷fS²&Vg&W6‚F†B&ööbgFW"ç’&W&F–öâv—BâF†P¢òòG&ç7÷'B7F–ÆÂWF†VçF–6FW2F†RGW&&ÆR%WF†÷&—G’à¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'6æF&÷‚æÆV6Rç&W7VÖR"Â7–æ2‚’Óâ°¢v—B–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç&WfÆ–FFR‚“°¢–b‚v—BF÷FVE&ö6W72æ—4Æ—fR‚’’°¢F‡&÷ræWr&VÖ÷FU'VææW%&V6÷fW'”W'&÷"‡²7FvS¢'&ö6W75÷fW&–f–6F–öâ"Â&V6öã¢'&ö6W75öæ÷E÷'Vææ–ær"Ò“°¢Ð¢Ò“°¢ÒVÇ6R–b‡6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"bb&WÆ6W5Væç7vW&VDÆ—fU'VææW"’°¢v—B–çWBæöäÆösòâ‚'7FF÷WB"Â%·W&6Æ—×'VææW%ÒF†R'VææW"ÆVgB—G2&V6÷fW'’&VBVæç7vW&VBæBÖFRæò&öw&W73² ¢²'F†R&VÆVæ6‚7F÷2—BæB—G2&ö6W72Æ–æVvRÂF†Vâ&W7F÷&W2—G26fVB¦÷W&æÂåÆâ"“°¢ÒVÇ6R–b‡6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"bbF÷FVE&ö6W72bb7FvVE&V6÷fW'’b`¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""b`¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'6æF&÷‚æÆV6Rç&W7VÖR"Â&WF–ç4g&W6„&ö÷G7G&'VææW%7FFR’’°¢v—B–çWBæöäÆösòâ‚'7FF÷WB"Â%·W&6Æ—×'VææW%Ò7F'F–æræWr'VææW"g&öÒF†R6fVB7FFRöbF†R'VææW"v†÷6R6öææV7F–öâÆV6RVæFVBåÆâ"“°¢ÒVÇ6R–b‡6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"bb6WGFÆVEv&Õ&VÆVæ6‚bb–çWBç&VÖ÷FUv&Õ&V6÷fW'’’°¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'6æF&÷‚æÆV6Rç&W7VÖR"Â‚’Óà¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’ç&WfÆ–FFR‚’À¢“°¢v—B–çWBæöäÆösòâ‚'7FF÷WB"Â%·W&6Æ—×'VææW%Ò7F'F–æræWrv&Ò'VææW"g&öÒF†R6fVB7FFRöbF†RW†—FVB'VææW"åÆâ"“°¢ÒVÇ6R–b‡6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&W7VÖVB"’°¢6öç7B&WW6U7F'FVDD×2ÒFFRææ÷r‚“°¢6öç7B7FFRÒv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'6æF&÷‚æÆV6Rç&W7VÖR"À¢‚’Óâ–ç7V7E&VÖ÷FT†&æW757FFR‚&†÷7E÷&W&F–öâ"’À¢°¢GG&–'WFW3¢°¢&÷f–FW#¢&VÖ÷FUF&vWBç&÷f–FW$¶W’óò'6æF&÷‚"À¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS ¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢÷WF6öÖS¢'&W7VÖVB"À¢ÒÀ¢ÒÀ¢“°¢–b€¢7FFRæ6ö×ÆWFRÇÀ¢7FFRç'VææW%7FFRÇÀ¢7FFRç&÷f–FW%6W76–öä–FVçF—G¢’°¢6öç7BFV6—6–öâÒv—B&W6öÇfU&W7VÖVD–æ6ö×ÆWFT†&æW75&V6÷fW'’‡°¢&ö÷BÀ¢&6·Wf–Æ&ÆRÀ¢–æ6ö×ÆWFU&V6öã¢7FFRæ–æ6ö×ÆWFU&V6öâÀ¢&WW6&ÆTÆV6T6öæf–wW&VC¢&VÖ÷FUF&vWBç&WW6&ÆTÆV6T6öæf–wW&VBÀ¢&W7F'F&ÆT&ö÷G7G&¢&W7F'F&ÆT&ö÷G7G&7FFR‡7FFR’À¢&W7F÷&TGW&&ÆT&6·W¢‚’Óâ&W7F÷&TGW&&ÆT†&æW74f÷$W†V7WF–öâ†–çWBæF"Â–çWBæW†V7WF–öâÂ&ö÷B’À¢F¶U&÷fVä&ö÷G7G&&W7F'C¢7–æ2‚’Óà¢v—BÖ÷fT–çFW''WFVD&ö÷G7G&6W76–öä6–FR‚¢bbF¶U&VÖ÷FT&ö÷G7G&&W7F'E&ööb†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’À¢&WF—&VE6÷W&6T&6·WWF†÷&—¦VBÀ¢6Æ–ÕVçF÷V6†VE&VÖ÷FU6W76–öâÀ¢Ò“°¢–b†FV6—6–öâÓÓÒ'&W7F÷&U÷&WF—&VE÷6÷W&6R"’°¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ'6æF&÷‚æÆV6Rç&WÆ6VÖVçB"Â&W7F÷&UfW&–f–VD†&æW74&6·WÂ°¢GG&–'WFW3¢²&÷f–FW#¢&VÖ÷FUF&vWBç&÷f–FW$¶W’óò'6æF&÷‚"Â†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÂ÷WF6öÖS¢'&W7VÖVB"Â&V6öã¢'7FFUö'6VçB"ÒÀ¢Ò“°¢ÒVÇ6R–b†FV6—6–öâÓÓÒ&f–Åö6Æ÷6VB"’°¢F‡&÷ræWrW'&÷"†'VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&W7VÖVEòG·7FFRæ–æ6ö×ÆWFU&V6öçÖ“°¢Ð¢ÒVÇ6R°¢v—B&V6÷&D–åÆ6T†&æW75&WW6R€¢7FFRç&÷f–FW%6W76–öä–FVçF—G’À¢&WW6U7F'FVDD×2À¢“°¢Ð¢ÒVÇ6R–b€¢6æF&÷„ÆV6T7V—6—F–öãòæ÷WF6öÖRÓÓÒ'&WÆ6VÖVçB ¢’°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'6æF&÷‚æÆV6Rç&WÆ6VÖVçB"À¢7–æ2‚’Óâ°¢–b‚g&W6…&WÆ6VÖVçB’v—B&W7F÷&UfW&–f–VD†&æW74&6·W‚“°¢ÒÀ¢°¢GG&–'WFW3¢°¢&÷f–FW#¢&VÖ÷FUF&vWBç&÷f–FW$¶W’óò'6æF&÷‚"À¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS ¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢÷WF6öÖS¢'&WÆ6VÖVçB"À¢&V6öã¢6æF&÷„ÆV6T7V—6—F–öâç&V6öâóò'Væ¶æ÷vâ"À¢ÒÀ¢ÒÀ¢“°¢ÒVÇ6R–b‡&W7F÷&T–çFô7&VFVE6æF&÷‚’°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'6æF&÷‚æÆV6Rç&WÆ6VÖVçB"À¢&W7F÷&UfW&–f–VD†&æW74&6·WÀ¢°¢GG&–'WFW3¢°¢&÷f–FW#¢&VÖ÷FUF&vWBç&÷f–FW$¶W’óò'6æF&÷‚"À¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS ¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢÷WF6öÖS¢&7&VFVB"À¢&V6öã¢'&WW6UöF—6&ÆVB"À¢ÒÀ¢ÒÀ¢“°¢ÒVÇ6R°¢6öç7B&WW6U7F'FVDD×2ÒFFRææ÷r‚“°¢6öç7B7FFRÒv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ&†&æW75÷7FFRæ–ç7V7B"Â‚’Óâ–ç7V7E&VÖ÷FT†&æW757FFR‚&†÷7E÷&W&F–öâ"’“°¢–b€¢7FFRæ6ö×ÆWFRb`¢7FFRç'VææW%7FFRb`¢7FFRç&÷f–FW%6W76–öä–FVçF—G¢’°¢òò&RÖVçG'’v†–ÆRF†—2æWvÇ’Ö7&VFVBÆV6R—2Ç&VG’'Vææ–ær†f÷ ¢òòW†×ÆRG&ç7÷'B&V6öææV7B’7F–ÆÂW6W2F†R–â×Æ6R7FFRà¢v—B&V6÷&D–åÆ6T†&æW75&WW6R€¢7FFRç&÷f–FW%6W76–öä–FVçF—G’À¢&WW6U7F'FVDD×2À¢“°¢ÒVÇ6R–b†&6·Wf–Æ&ÆR’°¢òò6öçF–çVF–öâF†B†2GW&&ÆR&6·W'WBæò&V6÷&FVB&WW6&ÆP¢òòÆV6Rv2æ÷B&÷f–FW"Ö6öæf—&ÖVBÆ÷7BâæWfW"6–ÆVçFÇ’7&VFRæWp¢òò&÷f–FW"6W76–öâg&öÒF†BÖ&–wV÷W27FFRà¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢&6·W÷v—F†÷WE÷&WW6&ÆUöÆV6R"“°¢ÒVÇ6R–b‡&W7F'F&ÆT&ö÷G7G&7FFR‡7FFR’’°¢–b‚†v—BÖ÷fT–çFW''WFVD&ö÷G7G&6W76–öä6–FR‚¢bbF¶U&VÖ÷FT&ö÷G7G&&W7F'E&ööb†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B¢bbv—B6Æ–ÕVçF÷V6†VE&VÖ÷FU6W76–öâ‚’’’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢7&VFVEöæ÷E÷7W7VæFVB"“°¢Ð¢Ð¢Ð¢ÒVÇ6R–b‡&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW"’°¢òòÆö6ÂæBvVæW&–254‚W†V7WF–öâ&WF–âF†V—"W†—7F–ær6†V6·ö–ç@¢òò&V†f–÷"âF†RÖæ–fW7BÖöæÇ’f–Æ÷fW"vFRÆ–W2FòÖævVB6æF&÷€¢òò&WÆ6VÖVçBÂv†W&R&÷f–FW"ÆV6R&÷fVææ6R—2f–Æ&ÆRà¢f÷"†6öç7BF—&V7F÷'’öbW'6—7FVæ6U&öf–ÆRæF—&V7F÷&–W2’°¢6öç7BÆö6ÄF—&V7F÷'’Ò&W6öÇfR‡&ö÷BÂF—&V7F÷'’ææÖR“°¢6öç7B&VÖ÷FTF—&V7F÷'’Ò&VÖ÷FUW'6—7FVæ6UF‚†F—&V7F÷'’“°¢–b€¢&VÖ÷FTF—&V7F÷'’b`¢W†—7G57–æ2†Æö6ÄF—&V7F÷'’’b`¢†v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ&†&æW75÷7FFRçF…ö6†V6²"Â‚’Óâ&VÖ÷FU'VææW%F„W†—7G2‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢òòâ&6†—fVB&÷FF–öâ6æ6†÷B6÷VçG22&W6VçBÂ6ð¢òò&WF—&VB'VææW"7FFR—2æ÷B7FvVB&W6–FR—Bv–âà¢Fƒ ¢F—&V7F÷'’ææÖRÓÓÒ''VææW" ¢ò&6†—fVE&÷FF–öå'VææW%7FFUF‚óò÷6—‚æ¦ö–â‡&VÖ÷FTF—&V7F÷'’Â''VææW"×7FFRæ§6öâ"¢¢&VÖ÷FTF—&V7F÷'’À¢¶–æC ¢F—&V7F÷'’ææÖRÓÓÒ''VææW""ò&f–ÆR"¢&F—&V7F÷'’"À¢Ò’’¢’°¢v—B7FvU&VÖ÷FU'VææW$F—&V7F÷'’‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢6÷W&6UFƒ¢Æö6ÄF—&V7F÷'’À¢F&vWEFƒ¢&VÖ÷FTF—&V7F÷'’À¢ÖöFS¢ósÀ¢W†6ÇVFTVçG&–W3¢F—&V7F÷'’æW†6ÇVFTVçG&–W2À¢Ò“°¢Ð¢Ð¢Ð¢ÒÀ¢°¢GG&–'WFW3¢°¢ÖöFS¢&VÖ÷FUF&vWCòçG&ç7÷'Bóò&Æö6Â"À¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢ÒÀ¢ÒÀ¢’À¢“°¢&VÖ÷FT†&æW757FFU&W&VBÒG'VS°¢Ð¢òòWF†÷&—G’&÷FF–öâæVVG2GW&&ÆR†—7F÷'’Â&Vf÷&RF†RG&ç7÷'Bw&—FW0¢òòF†—2GW&âw2ÆVæ6‚f–ÆW2â7FvR76WG2öæÇ’BF†R7GVÂÆVæ6‚6òvP¢òòæV—F†W"WÆöB7FÆR6öçFW‡Bæ÷"G&ç6fW"WfW'’'VæFÆRGv–6Röâ&W7VÖRà¢–b†ÆVæ6…66÷RÓÓÒ&æöæR"’&WGW&ã°¢òò&W7VÖR6â&W&R÷&÷FFRGW&&ÆR7FFR&Vf÷&RF†RG&ç7÷'B7&VFW0¢òòF†—2–çfö6F–öâw2—6öÆFVB6öFW‚WF‚ö6öæf–râF†RÆFW"ÆVæ6‚×W7@¢òò7F–ÆÂ7FvRF†÷6Rg&W6‚f–ÆW2WfVâv†Vâ†—7F÷'’v2Ç&VG’&W7F÷&VBà¢òòÆVæ6‚ÖFW&–Â—2æWfW"&V6÷fW&VBg&öÒf–Æ÷fW"&6·Wà¢–b‡&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW"’°¢v—B7FvU&VÖ÷FTÆVæ6„76WG2‡°¢66÷S¢ÆVæ6…66÷RÀ¢&ö÷BÀ¢G&ç7÷'C¢&VÖ÷FUF&vWBçG&ç7÷'BÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢W'6—7FVæ6TF—&V7F÷&–W3¢W'6—7FVæ6U&öf–ÆRæF—&V7F÷&–W2æÖ†F—&V7F÷'’Óâ‡°¢æÖS¢F—&V7F÷'’ææÖRÀ¢Æö6F–öã¢F—&V7F÷'’æÆö6F–öâÀ¢F&vWEFƒ¢&VÖ÷FUW'6—7FVæ6UF‚†F—&V7F÷'’’À¢Ò’’À¢'VçF–ÖT6öçFW‡C¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷Bbb'VçF–ÖT6öçFW‡E6÷W&6Rbb&VÖ÷FU'VçF–ÖT6öçFW‡@¢ò²6÷W&6S¢v—B'VçF–ÖT6öçFW‡E6÷W&6Ræf÷%7Fv–ær‚’ÂF&vWC¢&VÖ÷FU'VçF–ÖT6öçFW‡BÂf–ÆW7—7FVÕ&ö÷C¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÐ¢¢çVÆÂÀ¢6'VæFÆTÖ–æs¢&VÖ÷FT6'VæFÆTÖ–ærÀ¢7FvTf–ÆS¢76WBÓâ7FvU&VÖ÷FU'VææW$f–ÆR‡²F&vWC¢&VÖ÷FUF&vWBÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Âââæ76WBÒ’À¢7FvTF—&V7F÷'“¢76WBÓâ7FvU&VÖ÷FU'VææW$F—&V7F÷'’‡²F&vWC¢&VÖ÷FUF&vWBÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Âââæ76WBÒ’À¢—6öÆFVD6öFW…6¶–ÆÇ3¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚ ¢bb‚&†öÖTÖöFR"–â–çWBæW†V7WF–öâbb–çWBæW†V7WF–öâæ†öÖTÖöFRÓÓÒ'&V6öæf–wW&VB"¢ò²v÷&·76U&ö÷C¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÒ¢VæFVf–æVBÀ¢G&6S¢–çWBçG&6RÀ¢Ò“°¢Ð¢ÒÀ¢°¢GG&–'WFW3¢°¢F&vWC¢&VÖ÷FUF&vWCòçG&ç7÷'Bóò&Æö6Â"À¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢ÒÀ¢ÒÀ¢“°¢Ó° ¢òòW"×GW&â6æF&÷‚—2&VÆV6VBgFW"F†R'VâÂ6òF†R&6·W—2F†RöæÇ¢òò6÷’öbF†R&÷f–FW"6W76–öââv†Vâ—B—2æ÷B6fVBgFW"F†R&W7VÇBv0¢òò66WFVBÂÖ&²F†R6†V6·ö–çBæ÷B&W7VÖ&ÆS¢F†RæW‡B'Vâ7F'G2g&W6€¢òò&÷f–FW"6W76–öâ–ç7FVBöbf–Æ–æröæ6RöâF†RÖ—76–ær7FFRâ&WF–æV@¢òò6æF&÷‚÷"54‚†÷7B¶VW2F†RÆ—fR7FFRÂ6ò—B¶VW2F†R&W7VÖRF‚à¢ÆWB&÷f–FW%7FFUVç6fVDÖ&¶VBÒfÇ6S°¢òò6WBöæ6RF†RGW&&ÆR&6·W—27F÷&VBâÆFW"Æö6ÂV&Æ–6F–öâÂ7F×À¢òò÷"6ÆVçWf–ÇW&RÆVfW2F†B&6·W&W7F÷&&ÆRÂ6ò—B—2æ÷BÖ&¶VBà¢ÆWB6†V6·ö–çD&6·W7F÷&VBÒfÇ6S°¢6öç7B6†V6·ö–çE&VÖ÷FU'VææW"Ò7–æ2€¢6WGFÆVÖVçC¢'6WGFÆVB"Â'Vç6WGFÆVB"À¢’Óâ°¢ÆWB6fVC¢&ööÆVã°¢6†V6·ö–çD&6·W7F÷&VBÒfÇ6S°¢G'’°¢6fVBÒv—BW'6—7E&VÖ÷FU'VææW$6†V6·ö–çB‡6WGFÆVÖVçB“°¢Ò6F6‚†W'&÷"’°¢–b‚6†V6·ö–çD&6·W7F÷&VBbb&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"bb&VÖ÷FUF&vWBç&WW6&ÆTÆV6T6öæf–wW&VBÓÒG'VR’°¢&÷f–FW%7FFUVç6fVDÖ&¶VBÒv—BÖ&´66WFVE'Vå&÷f–FW%7FFUVç6fVB†–çWBæF"Â–çWBæW†V7WF–öâæ&–æF–ær¢æ6F6‚‚‚’ÓâfÇ6R’ÇÂ&÷f–FW%7FFUVç6fVDÖ&¶VC°¢òòÆörf–ÇW&R6ææ÷B&WÆ6RF†R6†V6·ö–çBW'&÷"à¢–b‡&÷f–FW%7FFUVç6fVDÖ&¶VB’v—B&öÖ—6Rç&W6öÇfR†–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%Ò&÷f–FW"7FFRv2æ÷B6fVBgFW"F†R66WFVB&W7VÇC²F†RæW‡B'Vâ7F'G2g&W6‚&÷f–FW"6W76–öåÆâ"À¢’’æ6F6‚‚‚’ÓâVæFVf–æVB“°¢Ð¢F‡&÷rW'&÷#°¢Ð¢òòÆFW"6fRöbF†—2'Vâw27FFR&W7F÷&W2F†R&W7VÖRF‚â–b6ÆV&–æp¢òòf–Ç2ÂF†RæW‡B'Vâ7F–ÆÂ7F'G2g&W6‚Âv†–6‚—26fRà¢–b‡6fVBbb&÷f–FW%7FFUVç6fVDÖ&¶VB’°¢v—B6ÆV%'Vå&÷f–FW%7FFUVç6fVB†–çWBæF"Â–çWBæW†V7WF–öâæ&–æF–ær’æ6F6‚‚‚’ÓâVæFVf–æVB“°¢&÷f–FW%7FFUVç6fVDÖ&¶VBÒfÇ6S°¢Ð¢Ó°¢6öç7BW'6—7E&VÖ÷FU'VææW$6†V6·ö–çBÒ7–æ2€¢6WGFÆVÖVçC¢'6WGFÆVB"Â'Vç6WGFÆVB"À¢“¢&öÖ—6SÆ&ööÆVãâÓâ°¢–b€¢&VÖ÷FT6öÖÖæE'VææW"ÇÀ¢&VÖ÷FU7FFTF—&V7F÷'’ÇÀ¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷@¢¢&WGW&âfÇ6S°¢6öç7BGW&&ÆU7F÷&vRÒGW&&ÆTæF—fT†&æW757F÷&vR‚“°¢6öç7B7W'&VçDWF†÷&—G’Ò6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B’óòWF†÷&—G”Wö6ƒ°¢6öç7B&6·W÷væW"ÒGW&&ÆU7F÷&vP¢ò6W76–öä†&æW74&6·W÷væW'2ævWB†7W'&VçDWF†÷&—G’’óò6W76–öä†&æW74&6·W÷væW'2ævWB†WF†÷&—G”Wö6‚’óòçVÆÀ¢¢çVÆÃ°¢–b†GW&&ÆU7F÷&vRbb&6·W÷væW"’F‡&÷ræWrW'&÷"‚&æF—fUö†&æW75÷7F÷&vUö÷væW%öÖ—76–ær"“°¢–b†&6·W÷væW"’v—B76W'DæF—fT†&æW74&6·W÷væW"†–çWBæF"Â&6·W÷væW"“°¢òòG&ç7÷'B&VÆV6RÇ6ò'Vç2v†Vâ&÷f–FW"&ö÷G7G&f–ÆVBâ–âF†B66P¢òò'VææW&B†2æòGW&&ÆR&÷f–FW"–FVçF—G’†æBÖ’æ÷B†fR7&VFVBF†P¢òò&÷f–FW"W'6—7FVæ6RF—&V7F÷'’BÆÂ’Â6òGFV×F–ærf–Æ÷fW"&6·W ¢òòv÷VÆB&WÆ6RF†R÷&–v–æÂ&÷f–FW"W'&÷"v—F€¢òò'VææW%ö†&æW75÷7FFUöÖ—6ÖF6†âöæÇ’6†V6·ö–çB†&æW72F†B'VææW&@¢òò†2&÷fVB6ö×ÆWFRâÖÆf÷&ÖVB÷"–FVçF—G’Ö6öæfÆ–7F–ær7FFR7F–ÆÀ¢òòF‡&÷w2g&öÒ–ç7V7E&VÖ÷FT†&æW757FFRæBF†W&Vf÷&Rf–Ç26Æ÷6VBà¢òòG&÷VB6æF&÷‚6öææV7F–öâ&WVG2F†R&VB†&÷VæFVB’–ç7FVBö`¢òòÆ÷6–ærF†RöæÇ’&6·WöbF†R&÷f–FW"6W76–öâà¢6öç7B–ç7V7Df÷$6†V6·ö–çBÒ‚’Óâ&WG'•G&ç6–VçE&VÖ÷FT6†V6·ö–çE&VB€¢‚’ÓâÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ&†&æW75÷7FFRæ–ç7V7B"Â‚’Óâ–ç7V7E&VÖ÷FT†&æW757FFR‚’’À¢†GFV×BÂGFV×G2’Óâ–çWBæöäÆösòâ€¢'7FFW'""À¢·W&6Æ—×'VææW%Ò&VÖ÷FR6†V6·ö–çB–ç7V7F–öâ–çFW''WFVB†GFV×BG¶GFV×GÒöbG¶GFV×G7Ò“²&VF–ærF†R6WGFÆVB7FFRv–åÆæÀ¢’À¢“°¢ÆWB6†V6·ö–çF&ÆRÒv—B–ç7V7Df÷$6†V6·ö–çB‚“°¢òòF†R&VÖ÷FR'VææW"w&—FW2—G27W7VæFVBÆ–fV7–6ÆRæB&÷f–FW"7FFP¢òò&Vf÷&RF†R÷WFW"&ö6W72Ö÷væW"%2æV6W76&–Ç’ö'6W'fW26ö×ÆWF–öâà¢òòÆÆ÷rfW'’6ÖÆÂ&÷VæFVBf—6–&–Æ—G’v–æF÷rv—F†÷WBWfW"66WF–ærà¢òò7F—fRÂ–æ6ö×ÆWFRÂÖÆf÷&ÖVBÂ÷"–FVçF—G’Ö6öæfÆ–7F–ær6†V6·ö–çBà¢f÷"†ÆWBGFV×BÒ²6†V6·ö–çF&ÆRæ6ö×ÆWFRbbGFV×BÂ3²GFV×B²²’°¢v—BæWr&öÖ—6SÇfö–Câ‚‡&W6öÇfR’Óâ6WEF–ÖV÷WB‡&W6öÇfRÂ’“°¢6†V6·ö–çF&ÆRÒv—B–ç7V7Df÷$6†V6·ö–çB‚“°¢Ð¢–b‚6†V6·ö–çF&ÆRæ6ö×ÆWFR’°¢6öç7B–æ6ö×ÆWFTf–ÇW&RÒ&VÖ÷FT6†V6·ö–çD–æ6ö×ÆWFTf–ÇW&R€¢6WGFÆVÖVçBÀ¢6†V6·ö–çF&ÆRæ–æ6ö×ÆWFU&V6öâÀ¢“°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢·W&6Æ—×'VææW%Ò&VÖ÷FR6†V6·ö–çBG¶–æ6ö×ÆWFTf–ÇW&Rò&f–ÆVB"¢'6¶—VB'Ó¢W†7B7W7VæFVB†&æW727FFRVæf–Æ&ÆR‡&ö6W73ÒG·6WGFÆVÖVçGÒ&V6öãÒG¶6†V6·ö–çF&ÆRæ–æ6ö×ÆWFU&V6öçÒ•ÆæÀ¢“°¢–b†–æ6ö×ÆWFTf–ÇW&R’F‡&÷r–æ6ö×ÆWFTf–ÇW&S°¢&WGW&âfÇ6S°¢Ð¢6öç7B&6·W7äGG&–'WFW2Ò°¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÀ¢†&æW73¢–çWBæW†V7WF–öâç6W76–öâæG&—fW$¶–æBÀ¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÀ¢7FFU6÷W&6S¢'6æF&÷…öf–ÆW7—7FVÒ"À¢'—FW5G&ç6fW'&VC¢À¢Ó°¢G'’°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'6W76–öâæ6†V6·ö–çBçW'6—7B"À¢‚’Óà¢ÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW75÷7FFRæ&6·WçW'6—7B"À¢7–æ2‚’Óâ°¢6öç7B&6·W&ö÷BÒ†&æW74&6·W&ö÷B‡&ö÷B“°¢Ö¶F—%7–æ2†&6·W&ö÷BÂ²&V7W'6—fS¢G'VRÂÖöFS¢ósÒ“°¢6öç7BVæF–æu&ö÷BÒ&W6öÇfR€¢&6·W&ö÷BÀ¢çVæF–ærÒG·&æFöÕUT”B‚—ÖÀ¢“°¢òò&VF–ærF†R6WGFÆVB7FFR÷WBöbF†R6æF&÷‚w&—FW2æ÷F†–æp¢òòGW&&ÆRÂ6òG&÷VB6æF&÷‚6öææV7F–öâ6â&WVBF†Rv†öÆP¢òò&VBâv—F†÷WBF†—2ÂöæR&W6WBÆ÷6W2F†RöæÇ’6÷’öbF†P¢òò&÷f–FW"6W76–öâv†VâF†RW"×GW&â6æF&÷‚—2&VÆV6VBà¢6öç7B6GW&U6WGFÆVE7FFRÒ7–æ2‚’Óâ°¢&Õ7–æ2‡VæF–æu&ö÷BÂ²&V7W'6—fS¢G'VRÂf÷&6S¢G'VRÒ“°¢6öç7BfW&–f–VBÒv—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ&†&æW75÷7FFRæ–ç7V7B"Â‚’Óâ–ç7V7E&VÖ÷FT†&æW757FFR‚’“°¢–b€¢fW&–f–VBæ6ö×ÆWFRÇÀ¢fW&–f–VBç'VææW%7FFRÇÀ¢fW&–f–VBç&÷f–FW%6W76–öä–FVçF—G¢’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢6†V6·ö–çEö–FVçF—G•ö–æ6ö×ÆWFR"“°¢Ð¢Ö¶F—%7–æ2‡VæF–æu&ö÷BÂ²&V7W'6—fS¢G'VRÂÖöFS¢ósÒ“°¢f÷"†6öç7BF—&V7F÷'’öbW'6—7FVæ6U&öf–ÆRæF—&V7F÷&–W2’°¢6öç7B6÷W&6UF‚Ò&VÖ÷FUW'6—7FVæ6UF‚†F—&V7F÷'’“°¢–b‚6÷W&6UF‚¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢6†V6·ö–çE÷6÷W&6U÷Væf–Æ&ÆR"“°¢6öç7BF&vWEF‚Ò&W6öÇfR‡VæF–æu&ö÷BÂF—&V7F÷'’ææÖR“°¢v—B7–æ5&VÖ÷FU'VææW$F—&V7F÷'”÷WB‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢6÷W&6UF‚À¢F&vWEF‚À¢ÖöFS¢ósÀ¢W†6ÇVFTVçG&–W3¢&VÖ÷FT†&æW74&6·WW†6ÇVFTVçG&–W2†F—&V7F÷'’’À¢Ò“°¢–b‚W†—7G57–æ2‡F&vWEF‚’’°¢F‡&÷ræWrW'&÷"‚''VææW%ö†&æW75÷7FFUöÖ—6ÖF6ƒ¢6†V6·ö–çEöF—&V7F÷'•öÖ—76–ær"“°¢Ð¢Ð¢&WGW&âfW&–f–VBç&÷f–FW%6W76–öä–FVçF—G“°¢Ó°¢G'’°¢6öç7B&÷f–FW%6W76–öä–FVçF—G’Òv—B&WG'•G&ç6–VçE&VÖ÷FT6†V6·ö–çE&VB€¢6GW&U6WGFÆVE7FFRÀ¢†GFV×BÂGFV×G2’Óâ–çWBæöäÆösòâ€¢'7FFW'""À¢·W&6Æ—×'VææW%Ò&VÖ÷FR6†V6·ö–çB&VB–çFW''WFVB†GFV×BG¶GFV×GÒöbG¶GFV×G7Ò“²&VF–ærF†R6WGFÆVB7FFRv–åÆæÀ¢’À¢“°¢6öç7BÖæ–fW7BÒv—B'V–ÆDæF—fT†&æW74&6·WÖæ–fW7E7G&VÖVB‡°¢&6·W&ö÷C¢VæF–æu&ö÷BÀ¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢'VææW$–ç7Fæ6T–C¢–çWBç'VææW$–ç7Fæ6T–BÀ¢&÷f–FW%6W76–öä–FVçF—G’À¢6÷W&6U&÷f–FW$ÆV6T–C ¢6æF&÷„ÆV6T7V—6—F–öãòç&÷f–FW$ÆV6T–Bóð¢&VÖ÷FUF&vWCòæÆV6T–Bóð¢–çWBæGW&&ÆTVçf—&öæÖVçDÆV6T–Bóð¢'Væ¶æ÷vâ"À¢Ò“°¢–b‡&÷f–FW$'F–f7G2’Öæ–fW7Bç&÷f–FW$'F–f7G2Ò&÷f–FW$'F–f7G3°¢&6·W7äGG&–'WFW2æ'—FW5G&ç6fW'&VBÐ¢Öæ–fW7BæF—&V7F÷&–W2ç&VGV6R€¢‡F÷FÂÂF—&V7F÷'’’ÓâF÷FÂ²F—&V7F÷'’æ'—FW2À¢À¢“°¢6öç7BFV×÷&'”Öæ–fW7BÒ&W6öÇfR€¢VæF–æu&ö÷BÀ¢&Öæ–fW7Bæ§6öâçF×"À¢“°¢6öç7BÖæ–fW7EF‚Ò&W6öÇfR‡VæF–æu&ö÷BÂ&Öæ–fW7Bæ§6öâ"“°¢w&—FTf–ÆU7–æ2‡FV×÷&'”Öæ–fW7BÂ¥4ôâç7G&–æv–g’†Öæ–fW7B’Â°¢Væ6öF–æs¢'WFc‚"À¢ÖöFS¢ócÀ¢Ò“°¢&VæÖU7–æ2‡FV×÷&'”Öæ–fW7BÂÖæ–fW7EF‚“° ¢–b†GW&&ÆU7F÷&vRbb&6·W÷væW"’°¢v—BW'6—7DæF—fT†&æW74&6·W‡²F#¢–çWBæF"Â7F÷&vS¢GW&&ÆU7F÷&vRÂ÷væW#¢&6·W÷væW"À¢66÷TF–vW7C¢7&VFT†6‚‚'6†#Sb"’çWFFR‡6W76–öå66÷T–B’æF–vW7B‚&†W‚"’Â&ö÷C¢VæF–æu&ö÷BÀ¢G&ç6fW$–FÆUF–ÖV÷WD×3¢äD•dUô„$äU55õUÄôEô”DÄUõD”ÔTõUEôÕ2Ò“°¢Ð¢òòv—F†÷WBGW&&ÆR7F÷&vRF†RÆö6ÂV&Æ–6F–öâ&VÆ÷r—2F†P¢òò6fS²—G2&W7VÇB—2Væ6W'F–âöæ6R—B7F'G2Â6ò¶VWF†P¢òò&W7VÖRF‚&F†W"F†âF—66&B&6·WF†BÖ’W†—7Bà¢6†V6·ö–çD&6·W7F÷&VBÒG'VS°¢v—BV&Æ—6„æF—fT†&æW74&6·W‡°¢F#¢–çWBæF"Â6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢66÷TF–vW7C¢7&VFT†6‚‚'6†#Sb"’çWFFR‡6W76–öå66÷T–B’æF–vW7B‚&†W‚"’Â&6·W&ö÷BÂVæF–æu&ö÷BÀ¢7F×¢&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"bb&VÖ÷FUF&vWBæÆV6T–Bò7–æ27W'&VçE&ö÷BÓâ°¢v—B&V6÷&D†&æW74&6·W7F×f÷$7W'&VçDÆV6R‡°¢&ö÷C¢7W'&VçE&ö÷BÂÖæ–fW7BÂ'—FW3¢&6·W7äGG&–'WFW2æ'—FW5G&ç6fW'&VBÀ¢Ò“°¢Ò¢VæFVf–æVBÀ¢Ò“°¢Òf–æÆÇ’°¢v—B&VÖ÷fTæF—fT†&æW74&6·W‡VæF–æu&ö÷B“°¢Ð¢ÒÀ¢°¢GG&–'WFW3¢&6·W7äGG&–'WFW2À¢ÒÀ¢’À¢²&VçDæÖS¢'F6²ç6WGFÆR"ÒÀ¢“°¢Ò6F6‚†W'&÷"’°¢6öç7BFWF–ÂÒ&VF7E6Vç6—F—fUFW‡B€¢W'&÷"–ç7Fæ6VöbW'&÷"òW'&÷"æÖW76vR¢7G&–ær†W'&÷"’À¢¢ç&WÆ6R‚õµÇ%ÆåÒ²örÂ""¢ç6Æ–6RƒÂS"“°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢·W&6Æ—×'VææW%Ò&VÖ÷FR6†V6·ö–çBf–ÆVC¢G¶FWF–ÂÇÂ'Væ¶æ÷vâf–ÇW&R'ÕÆæÀ¢“°¢F‡&÷rW'&÷#°¢Ð¢&WGW&âG'VS°¢Ó°¢6öç7BGF6†ÖVçD6öçFW‡C¢æF—fU'VææW$GF6†ÖVçD6öçFW‡BÒ°¢6†V6·ö–çC¢6†V6·ö–çE&VÖ÷FU'VææW"À¢G&6S¢–çWBçG&6RÀ¢öäÆös¢–çWBæöäÆörÀ¢Ó°¢6W76–öäGF6†ÖVçE&Vv—7G&F–öä6öçFW‡G2ç6WB‡6W76–öå66÷T–BÂ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂGF6†ÖVçD6öçFW‡B“° ¢6öç7B&W&TW‡FW&æÅ'VææW%7FFRÐ¢&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW ¢ò7–æ2‚’Óâ°¢6VÆV7FVE&VÖ÷FTÖöFRóóÒ&W6öÇfU&VÖ÷FU'VææW%G&ç7÷'DÖöFR‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW$–æw&W74WF†÷&—¦VC¢–çWBç'VææW$–æw&W74WF†÷&—¦VBÓÓÒG'VRÀ¢'VææW%V&Æ–5W&Ã¢–çWBç'VææW%V&Æ–5W&ÂÀ¢Ò“°¢v—BVç7W&U&VÖ÷FU'VææW"‚&æöæR"“°¢Ð¢¢VæFVf–æVC°¢6öç7B&6†—fTW‡FW&æÅ'VææW%7FFRÐ¢&VÖ÷FT6öÖÖæE'VææW"bb&VÖ÷FU7FFTF—&V7F÷'’bb&VÖ÷FU6W76–öå&ö÷@¢ò7–æ2†&6†—fS¢²&6†—fT¶W“¢7G&–ærÒ’Óâ°¢–b‚õå³Ó–Öe×³#GÒBòçFW7B†&6†—fRæ&6†—fT¶W’’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUöWF†÷&—G•ö&6†—fUö–çfÆ–B"“°¢Ð¢6öç7B6÷W&6UF‚Ò÷6—‚æ¦ö–â€¢&VÖ÷FU7FFTF—&V7F÷'’À¢''VææW"×7FFRæ§6öâ"À¢“°¢6öç7B&6†—fTF—&V7F÷'’Ò÷6—‚æ¦ö–â€¢&VÖ÷FU6W76–öå&ö÷BÀ¢&WF†÷&—G’ÖWö6‡2"À¢Wö6‚ÒG¶&6†—fRæ&6†—fT¶W—ÖÀ¢“°¢6öç7B&6†—fVE7FFUF‚Ò÷6—‚æ¦ö–â€¢&6†—fTF—&V7F÷'’À¢''VææW"×7FFRæ§6öâ"À¢“°¢6öç7B&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢$TÔõDUõ%TääU%ôUD„õ$•E•ô$4„•dUõ45$•BÀ¢'W&6Æ—×'VææW"ÖWF†÷&—G’Ö&6†—fR"À¢6÷W&6UF‚À¢&6†—fTF—&V7F÷'’À¢&6†—fVE7FFUF‚À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUöWF†÷&—G•ö&6†—fUöf–ÆVB"“°¢Ð¢ÆWB&6†—fVE7FFS¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢G'’°¢&6†—fVE7FFRÒ&V6÷&B€¢¥4ôâç'6R€¢'VffW"æg&öÒ€¢&W7VÇBç7FF÷WBç&WÆ6R‚õÇ2²örÂ""’À¢&&6ScB"À¢’çFõ7G&–ær‚'WFc‚"’À¢’À¢“°¢Ò6F6‚°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUöWF†÷&—G•ö&6†—fUöf–ÆVB"“°¢Ð¢òò&W7VÖVB&÷FF–öâæWfW"&W&VBF†R†÷7B&Vf÷&RF†—2Ö÷fRÂ6ð¢òòF†RÆVæ6‚w2†÷7B&W&F–öâ×W7Bf–æBF†R7FFR†W&Rà¢&6†—fVE&÷FF–öå'VææW%7FFUF‚Ò&6†—fVE7FFUFƒ°¢&WGW&â&6†—fVE7FFS°¢Ð¢¢VæFVf–æVC° ¢6öç7B&VÖ÷FU&ö6W74ÆVæ6†W"Ð¢&VÖ÷FUF&vWBbb&VÖ÷FT6öÖÖæE'VææW"bb&VÖ÷FT&–æ'’bb&VÖ÷FU7FFTF—&V7F÷'¢ò7&VFU&VÖ÷FU'VææW%&ö6W74ÆVæ6†W"‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢&VÖ÷FT&–æ'’À¢&ö6W74–FVçF—G•Fƒ¢÷6—‚æ¦ö–â€¢&VÖ÷FU7FFTF—&V7F÷'’À¢''VææW"×&ö6W72æ–FVçF—G’"À¢’À¢7FFTF—&V7F÷'“¢&VÖ÷FU7FFTF—&V7F÷'’À¢F–væ÷7F–74F—&V7F÷'“¢÷6—‚æ¦ö–â‡&VÖ÷FU6W76–öå&ö÷BÂ&F–væ÷7F–72"’À¢'VææW$–ç7Fæ6T–C¢7FvVE&V6÷fW'“òçF&vWD–FVçF—G’ç'VææW$–ç7Fæ6T–BóòVffV7F—fU'VææW$–ç7Fæ6T–BÀ¢F—6µ&W6W'fUFƒ¢&VÖ÷FU'VææW$F—6µ&W6W'fUF‚‡&VÖ÷FUF&vWB’À¢Vç7W&T'F–f7C¢7V2Óâ°¢6öç7B6÷W&6U'VâÒ7V2ææF—fU'VææW"bb7V2ææF—fU'VææW"æ–FVçF—G’ç'Vä–BÓÒ–çWBæW†V7WF–öâæ&–æF–ærç'Vä–C°¢6öç7B—6öÆFVD6öFW‚Ò–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚ ¢bb‚&†öÖTÖöFR"–â–çWBæW†V7WF–öâbb–çWBæW†V7WF–öâæ†öÖTÖöFRÓÓÒ'&V6öæf–wW&VB"“°¢&WGW&âVç7W&U&VÖ÷FU'VææW"‡6÷W&6U'Vâò—6öÆFVD6öFW‚ò'&V6÷fW'’"¢&æöæR"¢&ÆVæ6‚"“°¢ÒÀ¢öå7vã¢–çWBæöå7vâÀ¢öäÆös¢–çWBæöäÆörÀ¢G&6S¢–çWBçG&6RÀ¢öå'VææW%&ö6W757væVC¢‚’Óâ&W6öÇfU&VÖ÷FU'VææW%&ö6W757væVCòâ‚’À¢Ò¢¢VæFVf–æVC°¢6öç7B'VææW$W†V7WF–öã¢æF—fTW†V7WF–öä–çWBÒ&VÖ÷FUF&vW@¢ò°¢ââæ–çWBæW†V7WF–öâÀ¢v÷&·76S¢°¢ââæ–çWBæW†V7WF–öâçv÷&·76RÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢ÒÀ¢Ð¢¢–çWBæW†V7WF–öã°¢6öç7B&V6öæf–wW&VD†öÖRÒ&†öÖTÖöFR"–â–çWBæW†V7WF–öâbb–çWBæW†V7WF–öâæ†öÖTÖöFRÓÓÒ'&V6öæf–wW&VB#°¢6öç7B—4w&ö²Ò–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"bb–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ&w&ö²#°¢6öç7B—4çF–w&f—G’Ò–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"bb–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ&çF–w&f—G’#°¢ÆWBVffV7F—fU'VææW$Vçf—&öæÖVçD&6S¢æöFT¥2å&ö6W74VçbÒ°¢âââ†—4w&ö²ÇÂ—4çF–w&f—G¢ò'VææW$Vçf—&öæÖVçBóò·Ð¢¢&W6öÇfTæF—fU&÷f–FW$Vçf—&öæÖVçB†–çWBæW†V7WF–öâç&÷f–FW"Â'VææW$Vçf—&öæÖVçB’’À¢Ó°¢6öç7Bw&ö´7&VFVçF–ÂÒ—4w&ö²òv—B&W&Tw&öµ'VææW$7&VFVçF–Ç2‡°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂVçf—&öæÖVçC¢VffV7F—fU'VææW$Vçf—&öæÖVçD&6RÂ&VÖ÷FS¢&ööÆVâ‡&VÖ÷FUF&vWB’À¢ÖævVD†öÖS¢–çWBæÖævVD”7&VFVçF–Ä†öÖRÀ¢Ò’¢çVÆÃ°¢–b†w&ö´7&VFVçF–Â’VffV7F—fU'VææW$Vçf—&öæÖVçD&6RÒw&ö´7&VFVçF–ÂæVçf—&öæÖVçC°¢6öç7BçF–w&f—G”7&VFVçF–ÂÒ—4çF–w&f—G’òv—B&W&TçF–w&f—G•'VææW$7&VFVçF–Ç2‡°¢Vçf—&öæÖVçC¢VffV7F—fU'VææW$Vçf—&öæÖVçD&6RÂ&VÖ÷FS¢&ööÆVâ‡&VÖ÷FUF&vWB’ÂÖævVD†öÖS¢–çWBæÖævVD”7&VFVçF–Ä†öÖRÀ¢Æ–fV7–6ÆTÖöFS¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’æÖöFRÂ66÷VçDVÖ–Ã¢–çWBæÖævVD”66÷VçDVÖ–ÂÀ¢Ò’¢çVÆÃ°¢–b†çF–w&f—G”7&VFVçF–Â’VffV7F—fU'VææW$Vçf—&öæÖVçD&6RÒçF–w&f—G”7&VFVçF–ÂæVçf—&öæÖVçC°¢òòF†R6W'fW"Ö†VÆBFööÂWF†÷&—G’÷vç2F†—27&VFVçF–ÂâFòæ÷BFVÆ—fW"¢òòGWÆ–6FR…EEÔ56W'fW"÷"—G2&V&W"Fö¶VâFòF†R&÷f–FW"à¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•ôäD•dUôÔ5ôäÔS°¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•ôäD•dUôÔ5õU$Ã°¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•ôäD•dUôÔ5õDô´Tã°¢òòF†—2WF†÷&—G’&—B—2FW&—fVBöæÇ’g&öÒF†R6VÆV7FVBW†V7WF–öâF&vWBà¢òòæWfW"ÆWBâvVçBÂVçf—&öæÖVçB&–æF–ærÂ÷"†÷7Bf&–&ÆRF—6&ÆRF†P¢òò6öFW‚6æF&÷‚f÷"Æö6Â'VææW"'’7WÇ––ærF†R6ÖR¶W’à¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•õ%TääU%ôU…DU$äÅõ4äD$õƒ°¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•õ%TääU%ô„ôÔUôÔôDS°¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•õ%TääU%õ$U$TEô„$äU55ô„ôÔS°¢FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•ô5…ôUD…ô¥4ôåôd”ÄS°¢–b‡&V6öæf–wW&VD†öÖR’°¢–b‡&VÖ÷FT6öÖÖæE'VææW"’°¢6öç7B†öÖRÒv—B&VE&VÖ÷FUW6W$†öÖR‡&VÖ÷FT6öÖÖæE'VææW"“°¢òòF‡2g&öÒF†R6öçG&öÆÆW"w266÷VçB6ææ÷B6VÆV7B&VÖ÷FR66÷VçBw26öæf–rà¢6öç7B†÷7EF„¶W—2ÒæWr6WB…²$4ôDU…ô„ôÔR"Â$4ÄTDUô4ôäd”uôD•""Â%„Duô4ôäd”uô„ôÔR"Â%„DuôDDô„ôÔR"Â%„Duô44„Uô„ôÔR%Ò“°¢6öç7B6öæf–wW&VBÒ6öæf–wW&VDVçf—&öæÖVçB†VffV7F—fU'VææW$Vçf—&öæÖVçD&6R“°¢f÷"†6öç7B¶W’öb†÷7EF„¶W—2’FVÆWFRVffV7F—fU'VææW$Vçf—&öæÖVçD&6U¶¶W•Ó°¢–b†6öæf–wW&VBåU$4Ä•ô4ôäd”uU$TEôTåeô´U•2ÓÒVæFVf–æVB’°¢VffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•ô4ôäd”uU$TEôTåeô´U•2Ò¥4ôâç7G&–æv–g’€¢ö&¦V7Bæ¶W—2†6öæf–wW&VB’æf–ÇFW"†¶W’Óâ¶W’ÓÒ%U$4Ä•ô4ôäd”uU$TEôTåeô´U•2"bb¶W’ÓÒ%U$4Ä•õ4T5$UEôTåeô´U•2"bb†÷7EF„¶W—2æ†2†¶W’’’À¢“°¢Ð¢VffV7F—fU'VææW$Vçf—&öæÖVçD&6Rä„ôÔRÒ†öÖS°¢ÒVÇ6R°¢VffV7F—fU'VææW$Vçf—&öæÖVçD&6Rä„ôÔRóóÒW6W$–æfò‚’æ†öÖVF—#°¢Ð¢Ð¢–b‡&V6öæf–wW&VD†öÖR’VffV7F—fU'VææW$Vçf—&öæÖVçD&6RåU$4Ä•õ%TääU%ô„ôÔUôÔôDRÒ'&V6öæf–wW&VB#°¢6öç7B7W'6÷$6Æ÷VE'VçF–ÖRÒ–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB ¢ò&W&T7W'6÷$6Æ÷VE'VçF–ÖR‡²F#¢–çWBæF"ÂW†V7WF–öã¢–çWBæW†V7WF–öâÂ&ö÷BÂVçf—&öæÖVçC¢VffV7F—fU'VææW$Vçf—&öæÖVçD&6RÀ¢WF†÷&—G”7W'&VçC¢‚’Óâ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B’ÓÓÒWF†÷&—G”Wö6‚Ò’¢çVÆÃ°¢–b†7W'6÷$6Æ÷VE'VçF–ÖR’VffV7F—fU'VææW$Vçf—&öæÖVçD&6RÒ7W'6÷$6Æ÷VE'VçF–ÖRæVçf—&öæÖVçC°¢6öç7BVffV7F—fU'VææW$Vçf—&öæÖVçC¢æöFT¥2å&ö6W74VçbÒ&VÖ÷FU'VçF–ÖU&ö÷@¢ò°¢ââæVffV7F—fU'VææW$Vçf—&öæÖVçD&6RÀ¢òòF†R&÷f–FW"†öÖR—2'VææW"Ö÷væVB7FFRÂæ÷BF†RW†V7WF–öâv÷&·76Rà¢òò6öFW‚w2W&Ö—76–öâ&öf–ÆRW‡Æ–6—FÇ’FVæ–W2„ôÔRæB4ôDU…ô„ôÔRâ–`¢òòV—F†W"ö–çG2B&VÖ÷FT7vBÂF†BFVç’'VÆR6†F÷w2F†Rv÷&·76Rw&—FP¢òòw&çBæBF†R&÷f–FW"6ææ÷B–æ—F–Æ—¦R—G26†VÆÂ6æF&÷‚÷"VF—Bà¢âââ‡&V6öæf–wW&VD†öÖRò·Ò¢°¢„ôÔS¢÷6—‚æ¦ö–â‡&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÂ&6öFW‚Ö†öÖR"’À¢4ôDU…ô„ôÔS¢÷6—‚æ¦ö–â‡&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÂ&6öFW‚Ö†öÖR"’À¢Ò’À¢U$4Ä•õtõ$µ54Uô5tC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢âââ‡&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'6æF&÷‚ ¢ò²U$4Ä•õ%TääU%ôU…DU$äÅõ4äD$õƒ¢#"Ð¢¢·Ò’À¢Ð¢¢°¢ââæVffV7F—fU'VææW$Vçf—&öæÖVçD&6RÀ¢U$4Ä•õtõ$µ54Uô5tC¢–çWBæW†V7WF–öâçv÷&·76Ræ7vBÀ¢Ó°¢6öç7B&6†—fT6öçF–çV—G•7FFRÒ7–æ2€¢&Wf–÷W3ó¢W'6—7FVDæF—fU6W76–öâÀ¢÷F–öç3ó¢°¢fW&–f–VE&VÖ÷FU7FvVE7F÷ó¢v—FVCÅ&WGW&åG—SÇG—Vöb7F÷&VÖ÷FU'VææW$f÷%&WÆ6VÖVçCãâÂçVÆÃ°¢ÒÀ¢’Óâ°¢6öç7B&÷fVå&VÖ÷FU7FvVE7F÷Ò÷F–öç3òçfW&–f–VE&VÖ÷FU7FvVE7F÷ÓÓÒ&'6VçEö6öæf—&ÖVB ¢ÇÂ÷F–öç3òçfW&–f–VE&VÖ÷FU7FvVE7F÷ÓÓÒ'7F÷VB ¢ÇÂ÷F–öç3òçfW&–f–VE&VÖ÷FU7FvVE7F÷ÓÓÒ&¶–ÆÆVB#°¢–b‚&÷fVå&VÖ÷FU7FvVE7F÷bb†5&WF–æVEv&ÕG&ç6—F–öäWf–FVæ6R‡&ö÷B’’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷v&Õ÷G&ç6—F–öå÷&V6÷fW'•÷Vç&÷fVâ"“°¢Ð¢6öç7B&6†—fVDBÒFFRææ÷r‚“°¢6öç7B&6†—fUFö¶VâÒG¶&6†—fVDGÒÒG·&æFöÕUT”B‚—Ö°¢6öç7B&6†—fU&ö÷BÒ&W6öÇfR‡&ö÷BÂ&6öçF–çV—G’Ö'&V·2"Â&6†—fUFö¶Vâ“°¢Ö¶F—%7–æ2†&6†—fU&ö÷BÂ²&V7W'6—fS¢G'VRÂÖöFS¢ósÒ“°¢v—B7W'6÷$6Æ÷VE'VçF–ÖSòæ&6†—fT6†V6·ö–çB†&6†—fU&ö÷BÂ&Wf–÷W2“°¢–b‡&VÖ÷FT6öÖÖæE'VææW"bb&VÖ÷FU6W76–öå&ö÷B’°¢6öç7BW66VE6÷W&6RÒ&VÖ÷FU6W76–öå&ö÷Bç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&6†—fVE&VÖ÷FRÒG·&VÖ÷FU6W76–öå&ö÷GÒæ6öçF–çV—G’Ö'&V²ÒG¶&6†—fUFö¶VçÖ°¢6öç7BW66VD&6†—fRÒ&6†—fVE&VÖ÷FRç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢–bFW7BÖBrG¶W66VE6÷W&6WÒs²F†Vâ×brG¶W66VE6÷W&6WÒrrG¶W66VD&6†—fWÒs²f–À¢ÒÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢3óÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢òòF†RÆö6Â6öçF–çV—G’7FFR†2æ÷BÖ÷fVB–WBâ¶VWF†R&÷VæFVBÀ¢òò&VF7FVB&VÖ÷FR÷WGWC¢—B—2F†RöæÇ’Wf–FVæ6Röbv‡’F†RÖ÷fP¢òòf–ÆVBæB†÷r×V6‚öbF†R&VÖ÷FR6W76–öâföÆFW"—B6†ævVBà¢6öç7B÷WGWBÒ&VF7E6Vç6—F—fUFW‡B†G·&W7VÇBç7FFW'"óò"'ÕÆâG·&W7VÇBç7FF÷WBóò"'Ö’çG&–Ò‚’ç6Æ–6R‚ÓS"“°¢F‡&÷ræWrW'&÷"€¢'VææW%ö6öçF–çV—G•ö'&Vµö&6†—fUöf–ÆVC¢W†—CÒG·&W7VÇBæW†—D6öFWÒF–ÖVD÷WCÒG·&W7VÇBçF–ÖVD÷WGÒG¶÷WGWBòG¶÷WGWGÖ¢"'ÖÀ¢“°¢Ð¢Ð¢æ÷FTæF—fU'VææW$Wf–FVæ6R†&6†—fVDB“°¢Ö÷fTæF—fT6öçF–çV—G•7FFR‡&ö÷BÂ&6†—fU&ö÷B“°¢&VÖ÷FU&W&VBÒfÇ6S°¢&WF–å&÷f–FW%6²ÒfÇ6S°¢ÆVv7•&÷f–FW$6öçF–çV—G’ÒfÇ6S°¢&÷f–FW$'F–f7G2ÒVæFVf–æVC°¢÷Vä6öFTÆVæ6„'F–f7G2ÒVæFVf–æVC°¢&÷f–FW%6´WF†÷&—G’Ò6VÆV7E&÷f–FW%6´WF†÷&—G’†fÇ6R“°¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÒ&÷f–FW%6´WF†÷&—G“òæÖæ–fW7BóòçVÆÃ°¢&÷f–FW%6µfW&–f–VBÒfÇ6S°¢Ó°¢6öç7BÆö6Å&V6÷fW'•&ö6W72Ð¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…öW†—7F–æu÷'VææW" ¢ò–çWBç&W7F'E&V6÷fW'’ç&ö6W70¢¢çVÆÃ°¢6öç7Bv&ÕfW&–f–6F–öâÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'¢òv—BfW&–g•&VÖ÷FUv&Õ'VææW$÷%6WGFÆVDW†—B‡°¢&VÖ÷FUv&Õ&V6÷fW'“¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’À¢F&vWBÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢Ò¢¢çVÆÃ°¢6öç7B6WGFÆVEv&Õ&VÆVæ6‚Òv&ÕfW&–f–6F–öãòç6WGFÆVEv&Õ&VÆVæ6‚ÓÓÒG'VS°¢6öç7BF÷FVE&ö6W72Ð¢7FvVE&V6÷fW'’bb–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢òv—BfW&–g•7FvVE&VÖ÷FU'VææW"‡²&V6÷fW'“¢7FvVE&V6÷fW'’ÂW†V7WF–öã¢–çWBæW†V7WF–öâÂF&vWBÂ6Æ–Ó¢–çWBç&W7F'E&V6÷fW'’Ò¢¢v&ÕfW&–f–6F–öà¢òv&ÕfW&–f–6F–öâæF÷FVE&ö6W70¢¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW" ¢òv—BfW&–g•&VÖ÷FU'VææW$÷%6WGFÆVDW†—B‡°¢6Æ–Ó¢–çWBç&W7F'E&V6÷fW'’À¢F&vWBÀ¢–FVçF—G“¢GW&&ÆT–FVçF—G’óò·ÒÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’À¢&÷f–FW$GFV×C¢–çWBç&W7F'E&V6÷fW'’ç&÷f–FW$GFV×BÀ¢6öçG&öÅÆæU&ö÷C¢&ö÷BÀ¢Væç7vW&VE'VææW%&öw&W73¢°¢6öçG&öÆÆW$6¶VE6÷W&6U6W¢&VE'VææW&D6öçG&öÆÆW$6¶VE6÷W&6U6W‡&ö÷B’À¢öå&WÆ6S¢‚’Óâ²&WÆ6W5Væç7vW&VDÆ—fU'VææW"ÒG'VS²ÒÀ¢ÒÀ¢Ò’æ6F6‚†W'&÷"Óâ°¢F‡&÷rv—F…&VÖ÷FU'VææW%GW&å&ööb†W'&÷"Â&ö÷B“°¢Ò¢¢F&vWBæ¶–æBÓÓÒ&Æö6Â"bbÆö6Å&V6÷fW'•&ö6W70¢ò°¢ââæÆö6Å&V6÷fW'•&ö6W72À¢—4Æ—fS¢‚’Óâ&V6÷fW'•&ö6W74Ö”&TÆ—fR†Æö6Å&V6÷fW'•&ö6W72’À¢6–væÃ¢‡6–væÃ¢æöFT¥2å6–væÇ2’Óà¢6–væÅfW&–f–VE&V6÷fW'•&ö6W72†Æö6Å&V6÷fW'•&ö6W72Â6–væÂ’À¢Ð¢¢VæFVf–æVC°¢–b‚†–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ÇÂ6WGFÆVEv&Õ&VÆVæ6‚’bbF÷FVE&ö6W72’°¢òò&–æBF†R&VÆVæ6‚FòF†R6²F†—26W76–öâv2FÖ—GFVBv—F‚‡F†R6fV@¢òòWF†÷&—G’ÂfW&–f–VB2âW†7B–ç7FÆÆVB–FVçF—G’’ÂæWfW"æWvW"öæRà¢&VÆVæ6†W56WGFÆVE&VÖ÷FU'VææW"ÒG'VS°¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²’°¢–b†'F–f7E7F÷&vRbb&÷f–FW$'F–f7G2bbGW&&ÆT&–æF–ærÓÒçVÆÂbbGW&&ÆT–FVçF—G”ÖF6†W56W76–öâ†GW&&ÆT–FVçF—G’Â–çWBæW†V7WF–öâ’’°¢&÷f–FW$'F–f7G2Òv—B&V6÷&FVE6W76–öå&÷f–FW$'F–f7G2†–çWBæF"Â–çWBæW†V7WF–öâÂGW&&ÆT–FVçF—G’ç'Vä–B“°¢–b‡&÷f–FW$'F–f7G2’ÆVv7•&÷f–FW$6öçF–çV—G’ÒfÇ6S°¢Ð¢–b†F÷F–æuW'6—7FVE&VÖ÷FU'VææW"ÇÂ&÷f–FW$'F–f7G2’°¢&÷f–FW%6´WF†÷&—G’Ò6VÆV7E&÷f–FW%6´WF†÷&—G’‡G'VR“°¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÒ&÷f–FW%6´WF†÷&—G“òæÖæ–fW7@¢óò&÷f–FW$'F–f7G3òæÖæ–fW7B2&VÖ÷FU&÷f–FW%6´Öæ–fW7@¢óòW‡V7FVE&÷f–FW%6´Öæ–fW7C°¢Ð¢Ð¢Ð¢–b†F÷FVE&ö6W72bb&VÖ÷FUF&vWB’°¢6öç7BÖ&µ7væVBÒ&W6öÇfU&VÖ÷FU'VææW%&ö6W757væVB2‚‚’Óâfö–B’ÂçVÆÃ°¢Ö&µ7væVCòâ‚“°¢Ð¢6öç7BW†V7WFT7W'&VçEFööÄWF†÷&—G’Ò€¢6ÆÃ¢&ÖWFW'3Å6W76–öäWF†÷&—G”Wö6…²&W†V7WFR%Óå³ÒÀ¢’Óâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷FööÅöWF†÷&—G•÷Væf–Æ&ÆR"“°¢6öç7BGF6†ÖVçE'Vä–BÒ'VææW$6öçG&öÅÆæSòç7F÷&Sòç7FFRæ–FVçF—G’ç'Vä–C°¢–b†GF6†ÖVçE'Vä–BbbGF6†ÖVçE'Vä–BÓÒ7W'&VçBç'Vä–B’°¢F‡&÷ræWræF—fU'VææW%6÷W&6U&V6öæ6–Æ–F–öå&WV—&VDW'&÷"‚'6VÖçF–2"“°¢Ð¢&WGW&â7W'&VçBæW†V7WFR†6ÆÂ“°¢Ó°¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²’°¢v—B&W&TæF—fU&VÖ÷FU'VææW"‡²F&vWBÂ'VææW$–æw&W74WF†÷&—¦VC¢–çWBç'VææW$–æw&W74WF†÷&—¦VBÓÓÒG'VRÀ¢'VææW%V&Æ–5W&Ã¢–çWBç'VææW%V&Æ–5W&ÂÂ'VææW$6'VæFÆUFƒ¢–çWBç'VææW$6'VæFÆUF‚À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ&W&U&VÖ÷FS¢&W&U&VÖ÷FU'VææW"Ò“°¢Ð¢6öç7BF–væ÷7F–4÷væW"Ò²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ6W76–öå66÷S¢æF—fU6W76–öå66÷T¶W’†–çWBæW†V7WF–öâ’Ó°¢6öç7BF–væ÷7F–72ÒæWræF—fU6W76–öäF–væ÷7F–72†F–væ÷7F–4÷væW"ÂF–væ÷7F–4÷væW"À¢†÷væW"ÂF–væ÷7F–4¶–æB’ÓâÆövvW"æ–æfò‡²6ö×ç”–C¢÷væW"æ6ö×ç”–BÂ'Vä–C¢÷væW"ç'Vä–BÂF–væ÷7F–4¶–æBÒÂ$æF—fR6W76–öâF–væ÷7F–2v—F†÷WBâ7F—fR'Vâ&V6÷&FW""’À¢÷væW"ÓâÆövvW"çv&â‡²6ö×ç”–C¢÷væW"æ6ö×ç”–BÂ'Vä–C¢÷væW"ç'Vä–BÒÂ$æF—fR6W76–öâF–væ÷7F–2&V6÷&F–ærf–ÆVB"’“°¢6öç7BF–væ÷7F–4ÆV6RÒF–væ÷7F–72æ7F—fFR†F–væ÷7F–4÷væW"Â–çWBæöäÆör“°¢–çWBæöäF–væ÷7F–4ÆV6Sòâ†F–væ÷7F–4ÆV6R“°¢6öç7B7&VFVçF–Ç2Ò&W&TæF—fT7&VFVçF–Åw&—FV&6²‡°¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂF#¢–çWBæF"Â6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂ&–æF–æs¢–çWBæÖævVD”7&VFVçF–Åw&—FV&6²À¢&÷f–FW#¢–çWBæW†V7WF–öâç&÷f–FW"Â6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’Â&ö÷BÂ&V6öæf–wW&VD†öÖRÀ¢FW7F–æF–öä†öÖS¢w&ö´7&VFVçF–Âòw&ö´7&VFVçF–Âæ†öÖR¢–çWBæÖævVD”7&VFVçF–Ä†öÖRÂçF–w&f—G”7&VFVçF–ÂÀ¢&VÖ÷FS¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷Bbb&VÖ÷FT6öÖÖæE'VææW"ò²&ö÷C¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÂ'VææW#¢&VÖ÷FT6öÖÖæE'VææW"Ò¢VæFVf–æVBÀ¢Ò“°¢6öç7B7&VFVçF–ÅWFFW2Ò7&VFVçF–Ç2bb7&VFTæF—fT7&VFVçF–ÅWFFT÷væW"†WfVçBÓâVæDæF—fT7&VFVçF–ÅWFFR†–çWBæF"Â°¢6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂvVçD–C¢–çWBæW†V7WF–öâæ&–æF–ærævVçD–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢æF—fU6W76–öä¶W’†–çWBæW†V7WF–öâ’Â'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÂWfVçBÂÆ—fUw&—FV&6³¢7&VFVçF–Ç2æÆ—fUw&—FV&6²À¢Ò’“°¢6öç7B&6¶VæBÒ7&VFTæF—fU6W76–öä&6¶VæB‡'VææW$W†V7WF–öâÂ°¢&WF–æVE7—7FVÔ–ç7G'V7F–öç2À¢'VææW$–ç7Fæ6T–C ¢&WF–æVEG&ç6—F–öãòç'VææW$–ç7Fæ6T–Bóò–çWBç'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçC¢VffV7F—fU'VææW$Vçf—&öæÖVçBÀ¢ö'6W'f&–Æ—G“¢–çWBæö'6W'f&–Æ—G’À¢v÷&¶–ætF—&V7F÷'”WF†÷&—G“¢&VÖ÷FUF&vW@¢ò'&VÖ÷FU÷'VææW" ¢¢&Æö6Åöf–ÆW7—7FVÒ"À¢öå7vã¢–çWBæöå7vâÀ¢G–æÖ–5FööÇ2À¢6ö×ÆWF–öäfVVF&6³¢7–æ2‡&W7VÇB’Óâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçB’F‡&÷ræWrW'&÷"‚&æF—fU÷6W76–öå÷FööÅöWF†÷&—G•÷Væf–Æ&ÆR"“°¢v—B7W'&VçBæFVf–æ—F–öç2‚“²òò&V¦V7B&Wfö¶VB'VâWF†÷&—G’&Vf÷&R&VF–ærF6²7FFRà¢&WGW&âæF—fT6ö×ÆWF–öäfVVF&6²†–çWBæF"Â7W'&VçBç'Vä–BÂ&W7VÇB“°¢ÒÀ¢G–æÖ–5FööÄ†æFÆW#¢W†V7WFT7W'&VçEFööÄWF†÷&—G’À¢7„G–æÖ–5FööÄ†æFÆW#¢W†V7WFT7W'&VçEFööÄWF†÷&—G’À¢÷Væ6öFU'VçF–ÖTF—&V7F÷'“¢&W6öÇfR€¢&W6öÇfUW&6Æ—–ç7Fæ6U&ö÷B‚’À¢''VçF–ÖR"À¢'W&6Æ—×'VææW""À¢&÷Væ6öFR"À¢’À¢7…'VçF–ÖTF—&V7F÷'“¢&W6öÇfR€¢&W6öÇfUW&6Æ—–ç7Fæ6U&ö÷B‚’À¢''VçF–ÖR"À¢'W&6Æ—×'VææW""À¢&7‚"À¢’À¢6öFW…G&ç7÷'Df7F÷'“¢‡&V6÷fW'”6öçFW‡B’Óâ°¢6öç7B'VæFÆRÒ7&VFU'VææW&D6öFW…G&ç7÷'B‡°¢âââ†–çWBç&V6÷fW'•W'÷6RÓÓÒ'7F÷ö6ÆVçW"ò²&V6÷fW'•W'÷6S¢'7F÷ö6ÆVçW"26öç7BÒ¢·Ò’À¢ÖV7W&T÷W&F–öã¢&ö6W72æVçbäõDTÅôU…õ%DU%ôõDÅôTäEô”åCòçG&–Ò‚’òÖV7W&U'VææW$÷W&F–öâ¢VæFVf–æVBÀ¢&V6÷&EF–Ö–æu&V6V—C¢&ö6W72æVçbäõDTÅôU…õ%DU%ôõDÅôTäEô”åCòçG&–Ò‚’ò&V6÷&E'VææW%F–Ö–æu&V6V—B¢VæFVf–æVBÀ¢òò&VÖ÷FRÆVæ6†W'2&V6÷&BF†V—"÷vâ7FvRæBÆVæ6‚7ç2à¢öå7F'GW7FW¢‡7FW¢&ÖWFW'3ÇG—Vöb&V6÷&DæF—fU'VææW%7F'GW7FWå³Ò’Óà¢&V6÷&DæF—fU'VææW%7F'GW7FW†–çWBçG&6RÂ7FWÂ&VÖ÷FUF&vWBò'&VÖ÷FR"¢&Æö6Â"’À¢öå7vã¢–çWBæöå7vâÀ¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚"ò²F—6&ÆT6öFW…vV%6V&6ƒ¢'vV%6V&6‚"–â–çWBæW†V7WF–öâç&÷f–FW"bb–çWBæW†V7WF–öâç&÷f–FW"çvV%6V&6‚ÓÓÒ&F—6&ÆVB"Ò¢·Ò’À¢†öÖTÖöFS¢&V6öæf–wW&VD†öÖRò'&V6öæf–wW&VB"¢&—6öÆFVB"À¢ââæ66÷VçF–æuG&ç7÷'D÷F–öç2À¢öä7&VFVçF–Ç5WFFVC¢7&VFVçF–ÅWFFW3òæöä7&VFVçF–Ç5WFFVBÀ¢&÷f–FW# ¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"ò&7W'6÷%ö6Æ÷VB"¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6öFW‚ ¢ò&6öFW‚ ¢¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR ¢ò&÷Væ6öFR ¢¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6ÆVFUöÖævVB ¢ò&6ÆVFUöÖævVB ¢¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&w5övVçF6÷&R ¢ò&w5övVçF6÷&R ¢¢–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚ ¢ò&7‚ ¢¢VæFVf–æVBÀ¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚ ¢ò°¢7„vVçC¢–çWBæW†V7WF–öâç&÷f–FW"ævVçBÀ¢òò&VBöæÇ’F†R6W'fW"÷W&F÷"Vçf—&öæÖVçBÂæWfW"vVçB÷'VçF–ÖRVçbà¢7„6æF–FFU&öf–ÆS¢–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ'’ ¢òVæFVf–æV@¢¢&W6öÇfT7…VÆ–f–6F–öâ†–çWBæW†V7WF–öâç&÷f–FW"Â&ö6W72æVçb’À¢7„6æF–FFTFÖ—76–öã¢–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ&çF–w&f—G’ ¢òò&VÆV6VB&öf–ÆR6'&–W2æò6æF–FFRw&çBà¢òçF–w&f—G•&VÆV6UVæF–ær‚’ò&W6öÇfTçF–w&f—G”6æF–FFTFÖ—76–öâ‡²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂÖöFVÃ¢–çWBæW†V7WF–öâç&÷f–FW"æÖöFVÂÀ¢F&vWC¢çF–w&f—G”6æF–FFUF&vWB„&ööÆVâ‡&VÖ÷FUF&vWB’’ÒÂ&ö6W72æVçb’¢VæFVf–æV@¢¢–çWBæW†V7WF–öâç&÷f–FW"ævVçBÓÓÒ&¶–Ö’"bbTÄ”d”TEô5…õ$ôd”ÄU2æ¶–Ö’çVÆ–f–6F–öå7FGW2ÓÓÒ'VæF–ær ¢ò&W6öÇfT¶–Ö”6æF–FFTFÖ—76–öâ‡²6ö×ç”–C¢–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–BÂÖöFVÃ¢–çWBæW†V7WF–öâç&÷f–FW"æÖöFVÂÀ¢F&vWC¢&VÖ÷FUF&vWBò²ÆFf÷&Ó¢&Æ–çW‚"Â&6†—FV7GW&S¢'ƒcB"Ò¢²ÆFf÷&Ó¢&ö6W72çÆFf÷&ÒÂ&6†—FV7GW&S¢&ö6W72æ&6‚ÒÒÂ&ö6W72æVçb¢¢VæFVf–æVBÀ¢7…W&Ö—76–öäÖöFS¢–çWBæW†V7WF–öâç&÷f–FW"çW&Ö—76–öäÖöFRÀ¢7„ÖöFS¢–çWBæW†V7WF–öâç&÷f–FW"æÖöFRÀ¢•F†–æ¶–ætÆWfVÃ¢–çWBæW†V7WF–öâç&÷f–FW"ç•F†–æ¶–ætÆWfVÂÀ¢6ÆVFTVff÷'C¢&6ÆVFTVff÷'B"–â–çWBæW†V7WF–öâç&÷f–FW"ò–çWBæW†V7WF–öâç&÷f–FW"æ6ÆVFTVff÷'B¢VæFVf–æVBÀ¢w&ö´Vff÷'C¢&w&ö´Vff÷'B"–â–çWBæW†V7WF–öâç&÷f–FW"ò–çWBæW†V7WF–öâç&÷f–FW"æw&ö´Vff÷'B¢VæFVf–æVBÀ¢w&ö´F—6&ÆUvV%6V&6ƒ¢&w&ö´F—6&ÆUvV%6V&6‚"–â–çWBæW†V7WF–öâç&÷f–FW"ò–çWBæW†V7WF–öâç&÷f–FW"æw&ö´F—6&ÆUvV%6V&6‚¢VæFVf–æVBÀ¢7…W&Ö—76–öäÖöFU–ææVC ¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcB"ÇÀ¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcR"ÇÀ¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçcr"ÇÀ¢–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc’"ÇÂ–çWBæW†V7WF–öâç66†VÖÓÓÒ'W&6Æ—ææF—fRÖW†V7WF–öâÖ–çWBçc"À¢7…'VçF–ÖTF—&V7F÷'“¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÂ&7‚"¢¢&W6öÇfR€¢&W6öÇfUW&6Æ—–ç7Fæ6U&ö÷B‚’À¢''VçF–ÖR"À¢'W&6Æ—×'VææW""À¢&7‚"À¢’À¢Ð¢¢·Ò’À¢âââ†æF—fU&÷f–FW%7F'FVEGW&ç2†–çWBæW†V7WF–öâç&÷f–FW"’ò²&÷f–FW%7F'FVEGW&ç3¢G'VRÒ¢·Ò’À¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7W'6÷%ö6Æ÷VB"ò²7W'6÷$6Æ÷VC¢–çWBæW†V7WF–öâç&÷f–FW"æ7W'6÷$6Æ÷VBÒ¢·Ò’À¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&÷Væ6öFR ¢ò°¢÷Væ6öFUW&Ö—76–öäÖöFS¢–çWBæW†V7WF–öâç&÷f–FW"çW&Ö—76–öäÖöFRÀ¢Ð¢¢·Ò’À¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&6ÆVFUöÖævVB ¢ò°¢ÖævVE&öf–ÆS¢°¢ââæ–çWBæW†V7WF–öâç&÷f–FW"æÖævVE&öf–ÆRÀ¢Ö…6W76–öäÆ—7D6÷7EW6C ¢–çWBæW†V7WF–öâç&÷f–FW"æÖ…6W76–öäÆ—7D6÷7EW6BÀ¢ÖöFVÃ¢–çWBæW†V7WF–öâç&÷f–FW"æÖöFVÂÀ¢ÒÀ¢Ð¢¢·Ò’À¢âââ†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&w5övVçF6÷&R ¢ò°¢vVçD6÷&U&öf–ÆS¢°¢ââæ–çWBæW†V7WF–öâç&÷f–FW"ævVçD6÷&U&öf–ÆRÀ¢Ö„W7F–ÖFVE6W76–öä6÷7EW6C ¢–çWBæW†V7WF–öâç&÷f–FW"æÖ„W7F–ÖFVE6W76–öä6÷7EW6BÀ¢Ö„—FW&F–öç3 ¢–çWBæW†V7WF–öâç&÷f–FW"æ–çfö6F–öäÆ–Ö—G2æÖ„—FW&F–öç2À¢Ö„÷WGWEFö¶Vç3 ¢–çWBæW†V7WF–öâç&÷f–FW"æ–çfö6F–öäÆ–Ö—G2æÖ„÷WGWEFö¶Vç2À¢F–ÖV÷WE6V6öæG3 ¢–çWBæW†V7WF–öâç&÷f–FW"æ–çfö6F–öäÆ–Ö—G2çF–ÖV÷WE6V6öæG2À¢ÖöFVÃ¢–çWBæW†V7WF–öâç&÷f–FW"æÖöFVÂÀ¢ÒÀ¢Ð¢¢·Ò’À¢âââ†W‡V7FVE&÷f–FW%6´Öæ–fW7Bbb7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷@¢ò°¢&÷f–FW%6µ&ö÷C¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢&÷f–FW$æöFT6öÖÖæC¢÷6—‚æ¦ö–â€¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2ææöFT6öÖÖæBçF‚À¢’À¢&÷f–FW$æöFT6öÖÖæE6†#Sc ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2ææöFT6öÖÖæ@¢ç6†#SbÀ¢&÷f–FW%6´WF†÷&—G”F–vW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7BÀ¢÷Væ6öFT6öÖÖæC¢÷6—‚æ¦ö–â€¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G0¢æ÷Væ6öFTW†V7WF&ÆRçF‚À¢’À¢÷Væ6öFT6öÖÖæE6†#Sc ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G0¢æ÷Væ6öFTW†V7WF&ÆRç6†#SbÀ¢÷Væ6öFU&÷‡•Fƒ¢÷6—‚æ¦ö–â€¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2æ÷Væ6öFU&÷‡¢çF‚À¢’À¢÷Væ6öFU&÷‡•6†#Sc ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2æ÷Væ6öFU&÷‡¢ç6†#SbÀ¢7…6–FV6%Fƒ¢÷6—‚æ¦ö–â€¢7F—fU&VÖ÷FU&÷f–FW%6µ&ö÷BÀ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2æ7…6–FV6"çF‚À¢’À¢7…6–FV6%6†#Sc ¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2æ7…6–FV6 ¢ç6†#SbÀ¢Ð¢¢·Ò’À¢âââ†÷Vä6öFTÆVæ6„'F–f7G2ò°¢&÷f–FW%6µ&ö÷C¢÷Vä6öFTÆVæ6„'F–f7G2ç&ö÷BÀ¢&÷f–FW$æöFT6öÖÖæC¢÷Vä6öFTÆVæ6„'F–f7G2çF‡2ææöFT6öÖÖæBÀ¢&÷f–FW$æöFT6öÖÖæE6†#Sc¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2ææöFT6öÖÖæBç6†#SbÀ¢÷Væ6öFT6öÖÖæC¢÷Vä6öFTÆVæ6„'F–f7G2çF‡2æ÷Væ6öFTW†V7WF&ÆRÀ¢÷Væ6öFT6öÖÖæE6†#Sc¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2æ÷Væ6öFTW†V7WF&ÆRç6†#SbÀ¢÷Væ6öFU&÷‡•Fƒ¢÷Vä6öFTÆVæ6„'F–f7G2çF‡2æ÷Væ6öFU&÷‡’À¢÷Væ6öFU&÷‡•6†#Sc¢W‡V7FVE&÷f–FW%6´Öæ–fW7Bç–ÆöBæ'F–f7G2æ÷Væ6öFU&÷‡’ç6†#SbÀ¢&÷f–FW%6´WF†÷&—G”F–vW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BæF–vW7BÀ¢Ò¢·Ò’À¢7FFTF—&V7F÷'“¢&ö÷BÀ¢'VææW$&–æ'“¢6öçG&öÆÆW%'VææW$&–æ'’À¢'VææW$'F–f7C¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6Sòç'VææW$'F–f7Bóò&÷f–FW%6´WF†÷&—G“òç'VææW$'F–f7BÀ¢&V6÷fW%6VÖçF–5FööÄ–çWC¢6ÆÂÓâ°¢6öç7B7W'&VçBÒ6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‚7W'&VçBÇÂ7W'&VçBç'Vä–BÓÒ6ÆÂæ6÷'&VÆF–öâç'Vä–B’F‡&÷ræWrW'&÷"‚&æF—fU÷FööÅöWF†÷&—G•öWö6…÷&Wfö¶VB"“°¢&WGW&â7W'&VçBç&V6÷fW"‡²FööÃ¢6ÆÂæ÷W&F–öä–BÂ6ÆÄ–C¢6ÆÂæ6ÆÄ–BÂ&wVÖVçG3¢6ÆÂæ–çWBÒÂ6ÆÂæFÖ—76–öâ“°¢ÒÀ¢6öFW„6öÖÖæC¢&VÖ÷FT6öFW„&–æ'’óòVæFVf–æVBÀ¢6÷W&6T6öFW„†öÖS¢&VÖ÷FUF&vW@¢ò&W6öÇfU6÷W&6T6öFW„†öÖR‡&W6öÇfTæF—fU&÷f–FW$Vçf—&öæÖVçB†–çWBæW†V7WF–öâç&÷f–FW"Â'VææW$Vçf—&öæÖVçB’¢¢VæFVf–æVBÀ¢'VææW%&V6öææV7Dw&6T×3¢&VÖ÷FUF&vWBò$TÔõDUõ%TääU%õ$T4ôääT5Eôu$4UôÕ2¢VæFVf–æVBÀ¢òò6öçG&öÆÆW"w2&÷VæFVB&V6öææV7BGFV×B—2æ÷BF†R&VÖ÷FR÷væW"w0¢òòÆ–fWF–ÖRâ&WF–â—BF‡&÷Vv‚&W7F'G2VçF–Â—G2WF†VçF–6FVBÆV6P¢òòW‡—&W2÷"W‡Æ–6—B7F÷÷7W7Vç6–öâ&÷fW2F†BW†V7WF–öâVæFVBà¢òòv&ÒÆö6Â'VææW"÷WFÆ—fW2—G2GW&ã²&÷VæB—B–b—G26öçG&öÆÆW"F–W2à¢'VææW%&ö6W75&V6öææV7Dw&6T×3¢&VÖ÷FUF&vWBòçVÆÂ¢Æö6Å'VææW%&ö6W75&V6öææV7Dw&6T×2†–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’’À¢Vçf—&öæÖVçC¢VffV7F—fU'VææW$Vçf—&öæÖVçBÀ¢ö'6W'f&–Æ—G“¢–çWBæö'6W'f&–Æ—G’À¢öäF–væ÷7F–3¢ÖW76vRÓâF–væ÷7F–72ç&V6÷&B€¢·W&6Æ—×'VææW%Ò'VææW&BF–væ÷7F–3¢G·&VF7E6Vç6—F—fUFW‡B†ÖW76vR’ç6Æ–6R‚ÓEó“b—ÕÆæÀ¢’À¢Æ–fV7–6ÆUöÆ–7“¢–çWBæW†V7WF–öâç6W76–öâæÆ–fV7–6ÆUöÆ–7’À¢'VçF–ÖT6öçFW‡C ¢''VçF–ÖT6öçFW‡B"–â–çWBæW†V7WF–öà¢ò–çWBæW†V7WF–öâç'VçF–ÖT6öçFW‡@¢¢çVÆÂÀ¢'VææW%'VçF–ÖT6öçFW‡C¢&VÖ÷FU'VçF–ÖT6öçFW‡BÀ¢&6T–ç7G'V7F–öç3¢&V6÷fW'”6öçFW‡Còæ&6T–ç7G'V7F–öç2À¢'VææW$f–ÆW7—7FVÕ&ö÷C¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BóòVæFVf–æVBÀ¢&W7VÖUv÷&¶–ætF—&V7F÷'“¢'VææW$W†V7WF–öâçv÷&·76Ræ7vBÀ¢W‡FW&æÆÇ•6æF&÷†VC¢&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"À¢÷Væ6öFU'VçF–ÖTF—&V7F÷'“¢&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷@¢ò÷6—‚æ¦ö–â‡&VÖ÷FU'VææW$f–ÆW7—7FVÕ&ö÷BÂ&÷Væ6öFR"¢¢VæFVf–æVBÀ¢&W7VÖTG–æÖ–5FööÇ3¢G–æÖ–5FööÇ2À¢&W7VÖT6ö×ÆWF–öä6öçG&7C¢°¢&Wf—6–öã¢–çWBæW†V7WF–öâæ6ö×ÆWF–öä6öçG&7Bæ6öçG&7Bç&Wf—6–öâÀ¢7&—FW&–öä–G3 ¢–çWBæW†V7WF–öâæ6ö×ÆWF–öä6öçG&7Bæ6öçG&7Bæ7&—FW&–æÖ€¢†7&—FW&–öâ’Óâ7&—FW&–öâæ–BÀ¢’À¢ÒÀ¢&W7VÖT7F—fUGW&ä–C ¢&V6÷fW'”6öçFW‡CòçW'6—7FVE6W76–öãòæ7F—fUGW&ä–BóòçVÆÂÀ¢&W7VÖU&÷f–FW%6W76–öã¢&V6÷fW'”6öçFW‡CòçW'6—7FVE6W76–öâÀ¢&÷f–FW%&V6÷fW'•öÆ–7“ ¢çF–w&f—G”f÷&6W56ÖU6W76–öå&V6÷fW'’†–çWBæW†V7WF–öâç&÷f–FW"¢ò'6ÖU÷6W76–öåööæÇ’ ¢¢&V6÷fW'”6öçFW‡Còç&÷f–FW%&V6÷fW'•öÆ–7’óð¢†–çWBæW†V7WF–öâç&÷f–FW"æ¶–æBÓÓÒ&7‚"b`¢–çWBæW†V7WF–öâæ–çFW&7F–öå&W7öç6W2æÆVæwF‚â ¢ò&ÆÆ÷u÷&WÆ6VÖVçEögFW%öv÷fW&æVE÷v—B ¢¢VæFVf–æVB’À¢'–FVçF—G“¢7FvVE&V6÷fW'’ò7FvVE&V6÷fW'’çF&vWD–FVçF—G’¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’ò°¢'VææW$–ç7Fæ6T–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçDÆV6T–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’æVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–BÀ¢GW&ä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’çGW&ä–BÀ¢—FVÔ–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’æ—FVÔ–BÀ¢Ò¢–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ò°¢òò&VGF6†ÖVçBfW&–f–VBÆÂ6—‚GW&&ÆRf–VÆG2v–ç7BF†R7W'f—f–æp¢òò'VææW"âv&Ò†æFöfbW6W2÷VRGF6†ÖVçBGW&âö—FVÒ”G3²FW&—f–æp¢òò&WÆ6VÖVçG2g&öÒ'Vä–Bv÷VÆB&WVW7BF–ffW&VçB6ÖR×'VâWF†÷&—G’à¢'VææW$–ç7Fæ6T–C¢GW&&ÆT–FVçF—G’ç'VææW$–ç7Fæ6T–B27G&–ærÀ¢Vçf—&öæÖVçDÆV6T–C¢GW&&ÆT–FVçF—G’æVçf—&öæÖVçDÆV6T–B27G&–ærÀ¢'Vä–C¢GW&&ÆT–FVçF—G’ç'Vä–B27G&–ærÀ¢æ÷&ÖÆ—¦VE6W76–öä–C¢GW&&ÆT–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–B27G&–ærÀ¢GW&ä–C¢GW&&ÆT–FVçF—G’çGW&ä–B27G&–ærÀ¢—FVÔ–C¢GW&&ÆT–FVçF—G’æ—FVÔ–B27G&–ærÀ¢Ò¢°¢'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÀ¢Vçf—&öæÖVçDÆV6T–C¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÀ¢æ÷&ÖÆ—¦VE6W76–öä–C ¢–çWBæW†V7WF–öâç6W76–öâææ÷&ÖÆ—¦VE6W76–öä–Bóð¢6W76–öâÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÀ¢GW&ä–C¢GW&âÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÀ¢—FVÔ–C¢—FVÒÒG¶–çWBæW†V7WF–öâæ&–æF–ærç'Vä–GÖÀ¢ÒÀ¢v&ÕG&ç6—F–öå&Vv—7G&F–öäÖöFS¢7FvVE&V6÷fW'’bb&VÖ÷FUF&vWCòçG&ç7÷'BÓÓÒ'6æF&÷‚"b`¢&VÖ÷FUF&vWBæVffV7F—fT6&–Æ—F–W3òç'VææW%vV%6ö6¶WD–æw&W72ÓÓÒG'VP¢ò'&÷WFVE÷6ÖUöVæGö–çB ¢¢&WF–æVEG&ç6—F–öâÇÂ7FvVE&V6÷fW'’ò'&÷WFVEö6öææV7B"¢VæFVf–æVBÀ¢WF†÷&—¦Uv&ÕG&ç6—F–öå&V6÷fW'“¢7FvVE&V6÷fW'¢ò7–æ2‚’Óâ°¢–b‚7FvVE&V6÷fW'•VæF–ær’&WGW&ã°¢6öç7B7W'&VçBÒv—BfW&–g•7FvVDGF6†ÖVçE&W7F'B†–çWBÂ7FvVE&V6÷fW'’Â'v&ÕöWF†÷&—¦F–öâ"“°¢–b‚7W'&VçBÇÂ7W'&VçBçFV×ÆFTF–vW7BÓÒ7FvVE&V6÷fW'’çFV×ÆFTF–vW7B’°¢F‡&÷ræF—fU7FvVDGF6†ÖVçE&VgW6Â‡²6†V6³¢'v&ÕöWF†÷&—¦F–öâ"Â&VgW6VD'“¢²'FV×ÆFUö6†ævVB%ÒÒ“°¢Ð¢Ð¢¢&WF–æVEG&ç6—F–öà¢ò7–æ2€¢7FvS ¢&&Vf÷&Uö&ö÷G7G&"Â&&Vf÷&U÷7vâ"Â&&Vf÷&UöWF†VçF–6F–öâ"À¢’Óâ°¢–b‚&V6÷fW'•VæF–ær’&WGW&ã°¢6öç7B7W'&VçBÒv—BfW&–g•v&ÕG&ç6—F–öå&W7F'B†–çWB“°¢–b€¢7W'&VçBçG&ç6—F–öä–BÓÒ&WF–æVEG&ç6—F–öâçG&ç6—F–öä–BÇÀ¢‡7FvRÓÓÒ&&Vf÷&Uö&ö÷G7G&"b`¢7W'&VçBç7FFTf–ævW'&–çBÓÐ¢&WF–æVEG&ç6—F–öâç7FFTf–ævW'&–çB¢’°¢F‡&÷ræWrW'&÷"€¢&æF—fU÷'VææW%÷v&Õ÷G&ç6—F–öå÷&V6÷fW'•÷Vç&÷fVâ"À¢“°¢Ð¢Ð¢¢VæFVf–æVBÀ¢öåv&ÕG&ç6—F–öå&V6÷fW'”6ö×ÆWFVC¢&WF–æVEG&ç6—F–öà¢ò†6ö×ÆWFVC¢²G&ç6—F–öä–C¢7G&–ærÒ’Óâ°¢òòöæÇ’F†R6¶vRw2g&W6‚6ö×ÆWFVBæWrÖWF†÷&—G’6æ6†÷B6à¢òò&V6‚F†—26ÆÆ&6²âFöÖ'7FöæR÷"6ÆÆW"†–çB6ææ÷B&WF—&P¢òòF†R6W'fW"w2VæF–ær×&V6÷fW'’FÖ—76–öâ6†V6·2à¢–b†6ö×ÆWFVCòçG&ç6—F–öä–BÓÒ&WF–æVEG&ç6—F–öâçG&ç6—F–öä–B’°¢F‡&÷ræWrW'&÷"€¢&æF—fU÷'VææW%÷v&Õ÷G&ç6—F–öå÷&V6÷fW'•÷Vç&÷fVâ"À¢“°¢Ð¢&V6÷fW'•VæF–ærÒfÇ6S°¢Ð¢¢VæFVf–æVBÀ¢ââæ7&VFTæF—fU'VææW$W†V7WF–öäG&—fW"‡°¢&ö6W73¢°¢'VææW%7FFTF—&V7F÷'“¢&VÖ÷FU7FFTF—&V7F÷'’À¢&VE'VææW%7FFS ¢&VÖ÷FU7FFTF—&V7F÷'’bb&VÖ÷FT6öÖÖæE'VææW ¢ò‚’Óà¢&VE&VÖ÷FU'VææW%7FFR‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7FFTF—&V7F÷'“¢&VÖ÷FU7FFTF—&V7F÷'’À¢Ò¢¢VæFVf–æVBÀ¢&W&TW‡FW&æÅ'VææW%7FFRÀ¢&6†—fTW‡FW&æÅ'VææW%7FFRÀ¢'VææW%&ö6W74ÆVæ6†W#¢&VÖ÷FU&ö6W74ÆVæ6†W"À¢F÷DW†—7F–æu'VææW#¢F÷FVE&ö6W72À¢ÒÀ¢F&vWBÀ¢6öçG&öÆÆW%W'6—7FVæ6S¢–çWBæ6öçG&öÆÆW%W'6—7FVæ6RòæF—fU'VææW$6†V6·ö–çEW'6—7FVæ6R€¢–çWBæF"Â–çWBæ6öçG&öÆÆW%W'6—7FVæ6Ræ&ö÷D–BÂ‚’Óâ°¢&WGW&â‡6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B’óòWF†÷&—G”Wö6‚’ç'Vä–C°¢ÒÂFWF6„æF—fU6W76–öç4f÷%&W7F'B’¢VæFVf–æVBÀ¢&–æF–æs¢–çWBç&VÖ÷FUv&Õ&V6÷fW'¢ò²ââæ–çWBæW†V7WF–öâæ&–æF–ærÂ'Vä–C¢–çWBç&VÖ÷FUv&Õ&V6÷fW'’æ–FVçF—G’ç'Vä–BÐ¢¢–çWBæW†V7WF–öâæ&–æF–ærÀ¢'VææW$–æw&W74WF†÷&—¦VC¢–çWBç'VææW$–æw&W74WF†÷&—¦VBÀ¢'VææW%V&Æ–5W&Ã¢–çWBç'VææW%V&Æ–5W&ÂÀ¢'VææW$6'VæFÆUFƒ¢–çWBç'VææW$6'VæFÆUF‚À¢&W&U&VÖ÷FS¢&W&U&VÖ÷FU'VææW"À¢&ö6W757F'FVC¢&VÖ÷FU'VææW%&ö6W757væVBÀ¢6†V6·ö–çC¢6†V6·ö–çE&VÖ÷FU'VææW"À¢G&6S¢–çWBçG&6RÀ¢öäÆös¢–çWBæöäÆörÀ¢&W6öÇfTGF6†ÖVçE&Vv—7G&F–öä6öçFW‡C¢'Vä–BÓà¢6W76–öäGF6†ÖVçE&Vv—7G&F–öä6öçFW‡G2ævWB‡6W76–öå66÷T–BÂ'Vä–B’À¢Ö6'VæFÆS¢6÷W&6UF‚Óâ°¢–b‚&VÖ÷FT&–æ'’’&WGW&â6÷W&6UFƒ°¢6öç7BF&vWEF‚Ò÷6—‚æ¦ö–â‡÷6—‚æF—&æÖR‡&VÖ÷FT&–æ'’’Â''VææW"Ö6Ö'VæFÆRçVÒ"“°¢&VÖ÷FT6'VæFÆTÖ–ærÒ²6÷W&6UF‚ÂF&vWEF‚Ó°¢&WGW&âF&vWEFƒ°¢ÒÀ¢&Vf÷&T6öææV7C¢7–æ2…ö–FVçF—G’ÂWF†÷&—G’’Óâ°¢'VææW$6öçG&öÅÆæRÒWF†÷&—G“°¢v—B–çWBç&VÖ÷FUv&Õ&V6÷fW'“òç&WfÆ–FFR‚“°¢–b‡7FvVE&V6÷fW'’bbWF†÷&—G’ç7F÷&Rç7FFRç7FvVE'VäGF6†ÖVçB’°¢6öç7B7W'&VçBÒv—BfW&–g•7FvVDGF6†ÖVçE&W7F'B†–çWBÂ7FvVE&V6÷fW'’Â&6öææV7E÷&V6†V6²"“°¢6öç7B&VgW6VD'“¢æF—fU7FvVDGF6†ÖVçE&VgW6ÅµÒÒµÓ°¢–b‚7W'&VçBÇÂ7W'&VçBçFV×ÆFTF–vW7BÓÒ7FvVE&V6÷fW'’çFV×ÆFTF–vW7B’&VgW6VD'’çW6‚‚'FV×ÆFUö6†ævVB"“°¢–b‚7W'&VçBÇÂæF—fU6†#Sb†7W'&VçBçF&vWD–FVçF—G’’ÓÒæF—fU6†#Sb‡7FvVE&V6÷fW'’çF&vWD–FVçF—G’’’°¢&VgW6VD'’çW6‚‚'F&vWEö–FVçF—G•ö6†ævVB"“°¢Ð¢–b‡&VgW6VD'’æÆVæwF‚’F‡&÷ræF—fU7FvVDGF6†ÖVçE&VgW6Â‡²6†V6³¢&6öææV7E÷&V6†V6²"Â&VgW6VD'’Ò“°¢Ð¢–b‡&WF–æVEG&ç6—F–öâbb&V6÷fW'•VæF–ær’°¢6öç7B7W'&VçBÒv—BfW&–g•v&ÕG&ç6—F–öå&W7F'B†–çWB“°¢–b†7W'&VçBç7FFTf–ævW'&–çBÓÒ&WF–æVEG&ç6—F–öâç7FFTf–ævW'&–çB’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷v&Õ÷G&ç6—F–öå÷&V6÷fW'•÷Vç&÷fVâ"“°¢Ð¢Ð¢ÒÀ¢Ò’À¢Ò“°¢&WGW&âçF–w&f—G”7&VFVçF–Ãòæ†öÖRò&–æDçF–w&f—G•G&ç7÷'E&WF—&VÖVçB†'VæFÆR’¢'VæFÆRçG&ç7÷'C°¢ÒÀ¢Ò“°¢6öç7B&÷VæDÖævVE6W76–öç2ÒæWrvVµ6WCÄæF—fU6W76–öãâ‚“°¢6öç7Bw&ÖævVE6W76–öâÒ‡6W76–öã¢æF—fU6W76–öâ“¢æF—fU6W76–öâÓâ°¢7&VFVçF–ÅWFFW3òæ&–æE6W76–öâ‡6W76–öâ“°¢–b†7W'6÷$6Æ÷VE'VçF–ÖRbb&÷VæDÖævVE6W76–öç2æ†2‡6W76–öâ’’°¢&÷VæDÖævVE6W76–öç2æFB‡6W76–öâ“°¢6öç7B6Æ÷6RÒ6W76–öâæ6Æ÷6Ræ&–æB‡6W76–öâ“°¢6W76–öâæ6Æ÷6RÒ7–æ2†÷F–öç2’Óâ²7W'6÷$6Æ÷VE'VçF–ÖRçVç&Vv—7FW"‚“²&WGW&â6Æ÷6R†÷F–öç2“²Ó°¢6öç7B6æ6VÂÒ6W76–öâæ6æ6VÃòæ&–æB‡6W76–öâ“°¢–b†6æ6VÂ’6W76–öâæ6æ6VÂÒ‚ââæ&w2’Óâ²7W'6÷$6Æ÷VE'VçF–ÖRçVç&Vv—7FW"‚“²&WGW&â6æ6VÂ‚ââæ&w2“²Ó°¢6öç7BFWF6‚Ò6W76–öâæFWF6„6öçG&öÆÆW$f÷%&W7F'Còæ&–æB‡6W76–öâ“°¢–b†FWF6‚’6W76–öâæFWF6„6öçG&öÆÆW$f÷%&W7F'BÒ7–æ2‚’Óâ²7W'6÷$6Æ÷VE'VçF–ÖRçVç&Vv—7FW"‚“²&WGW&âFWF6‚‚“²Ó°¢Ð¢–b†7&VFVçF–Ç3òæ&–æEGW&âbb&÷VæDÖævVE6W76–öç2æ†2‡6W76–öâ’’°¢&÷VæDÖævVE6W76–öç2æFB‡6W76–öâ“°¢&WGW&â7&VFVçF–Ç2æ&–æEGW&â‡6W76–öâ“°¢Ð¢&WGW&â6W76–öã°¢Ó°¢–çWBæW†V7WF–öä6öçFW‡Còç6–væÂçF‡&÷t–d&÷'FVB‚“°¢6öç7B&–÷$WF†÷&—G”Wö6‚Ò6W76–öåFööÄWF†÷&—G”Wö6‡2ævWB‡6W76–öå66÷T–B“°¢–b‡&–÷$WF†÷&—G”Wö6‚bb&–÷$WF†÷&—G”Wö6‚ÓÒWF†÷&—G”Wö6‚’°¢&–÷$WF†÷&—G”Wö6‚ç&Wfö¶R‚“°¢Ð¢6W76–öåFööÄWF†÷&—G”Wö6‡2ç6WB‡6W76–öå66÷T–BÂWF†÷&—G”Wö6‚“°¢6öç7B&V6÷&DFÖ—GFVE&÷f–FW%6²Ò7–æ2‡6W76–öã¢æF—fU6W76–öâÂ–FVçF—G“¢&ÖWFW'3ÄæF—fU6W76–öä&6¶VæE²&÷Vå6W76–öâ%Óå³Õ²&–FVçF—G’%ÒÂ&WF–æVC¢&ööÆVâ’Óâ°¢–b‡&WF–æVBbb&VÖ÷FUF&vWBbb&WV—&W5&VÖ÷FU&÷f–FW%6²’°¢6öç7B6÷W&6U'Vä–BÒ–çWBç&VÖ÷FUv&Õ&V6÷fW'“òæ–FVçF—G’ç'Vä–BóòGW&&ÆT–FVçF—G“òç'Vä–C°¢–b‡G—Vöb6÷W&6U'Vä–BÓÓÒ'7G&–ær"bb6÷W&6U'Vä–B’°¢G'’°¢v—B&VÖVÖ&W%&V6÷fW&VDæF—fU&÷f–FW%6²†–çWBæF"Â6W76–öâÂ²–FVçF—G’Â6÷W&6U'Vä–BÀ¢'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÀ¢6÷W&6S¢–çWBç&÷f–FW%6´FÖ—76–öå6÷W&6RÀ¢öå&VgW6VC¢7–æ2&V6öâÓâ°¢ÆövvW"çv&â‡²'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ6÷W&6U'Vä–BÂ&V6öâÒÂ'6fVB&÷f–FW"×6²FÖ—76–öâv2æ÷B&WW6VB"“°¢v—B–çWBæöäÆösòâ‚'7FFW'""Â·W&6Æ—×'VææW%Ò6fVB&÷f–FW"×6²FÖ—76–öâv2æ÷B&WW6VB‡&V6öãÒG·&V6öçÒ•Ææ“°¢ÒÒ“°¢Ò6F6‚°¢G'’²v—B–çWBæöäÆösòâ‚'7FFW'""Â%·W&6Æ—×'VææW%Ò&–÷"&÷f–FW"×6²FÖ—76–öâ&V6V—B—2Væf–Æ&ÆUÆâ"“²Ò6F6‚·Ð¢Ð¢Ð¢ÒVÇ6R–b‡&÷f–FW%6µfW&–f–VBbb&÷f–FW%6´WF†÷&—G’bbW‡V7FVE&÷f–FW%6´Öæ–fW7B’°¢&VÖVÖ&W$FÖ—GFVDæF—fU&÷f–FW%6²‡6W76–öâÂ²–FVçF—G’ÂÖæ–fW7C¢W‡V7FVE&÷f–FW%6´Öæ–fW7BÀ¢'VææW$–ç7Fæ6T–C¢VffV7F—fU'VææW$–ç7Fæ6T–BÂVçf—&öæÖVçDÆV6T–C¢VffV7F—fTVçf—&öæÖVçDÆV6T–BÒ“°¢Ð¢–b‡&÷f–FW%6µfW&–f–VBbb&÷f–FW%6´WF†÷&—G’’°¢v—B&V6÷&DFÖ—GFVE&VÖ÷FU&÷f–FW%6²‡&÷f–FW%6´WF†÷&—G’ÂÖW76vRÓâ–çWBæöäÆösòâ‚'7FFW'""ÂÖW76vR’“°¢Ð¢Ó°¢ÆWB&WÆ6VÖVçD&6¶VæC¢ÖævVE'VææW&D&6¶VæBÂçVÆÂÒçVÆÃ°¢6öç7BÖævVD&6¶VæBÒ°¢&–æDÖævVE6W76–öã¢‡6W76–öâÂ÷F–öç2’Óâ&WÆ6VÖVçD&6¶Væ@¢ò&WÆ6VÖVçD&6¶VæBæ&–æDÖævVE6W76–öâ‡6W76–öâÂ÷F–öç2’¢w&ÖævVE6W76–öâ‡6W76–öâ’À¢&÷f–FW%GW&äæWfW$—77VVC¢‚’Óâ&WÆ6VÖVçD&6¶VæCòç&÷f–FW%GW&äæWfW$—77VV@¢ò&WÆ6VÖVçD&6¶VæBç&÷f–FW%GW&äæWfW$—77VVB‚¢¢'VææW$6öçG&öÅÆæRÓÒVæFVf–æVBbb'VææW&E7FFT†4æõ&÷f–FW%GW&â‡'VææW$6öçG&öÅÆæRç7F÷&Rç7FFR2Væ¶æ÷vâ2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãâ’À¢&÷f–FW$FÖ—76–öå&WV—&VC¢‚’Óâ&WÆ6VÖVçD&6¶VæCòç&÷f–FW$FÖ—76–öå&WV—&V@¢ò&WÆ6VÖVçD&6¶VæBç&÷f–FW$FÖ—76–öå&WV—&VB‚¢¢&ööÆVâ†'F–f7E7F÷&vRbb‡&÷f–FW$'F–f7G2ÇÂÆVv7•&÷f–FW$6öçF–çV—G’bbÆ—fU&÷f–FW%&V6÷fW'’’’À¢&÷f–FW$FÖ—76–öåW'6—7FVC¢'F–f7E7F÷&vRò7–æ2‡7F÷ó¢&÷'E6–væÂ’Óâ°¢–b‡&WÆ6VÖVçD&6¶VæB’&WGW&â&WÆ6VÖVçD&6¶VæBç&÷f–FW$FÖ—76–öåW'6—7FVCòâ‡7F÷“°¢6öç7B&6·W÷væW"Ò6W76–öä†&æW74&6·W÷væW'2ævWB†WF†÷&—G”Wö6‚“°¢–b‚†Æ—fU&÷f–FW%&V6÷fW'’ÇÂÆVv7•&÷f–FW$6öçF–çV—G’’bb&÷f–FW$'F–f7G2’&WGW&ã°¢–b‚&6·W÷væW"ÇÂW‡V7FVE&÷f–FW%6´Öæ–fW7BÇÂ&VÖ÷FT6öÖÖæE'VææW"’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷&÷f–FW%ö'F–f7G5öFÖ—76–öåöÖ—76–ær"“°¢Ð¢–b‡&÷f–FW$'F–f7G2’°¢v—B&WF–äW†—7F–ætæF—fU&÷f–FW$'F–f7G2‡²F#¢–çWBæF"Â÷væW#¢&6·W÷væW"Â&V6V—C¢&÷f–FW$'F–f7G2Ò“°¢&WGW&ã°¢Ð¢–b‚÷Vä6öFTÆVæ6„'F–f7G2’F‡&÷ræWrW'&÷"‚&æF—fU÷&÷f–FW%ö'F–f7G5öFÖ—76–öåöÖ—76–ær"“°¢6öç7B6–væÂÒ&÷f–FW$'F–f7G56–væÂ‡7F÷“°¢–b‚&VÖ÷FUF&vWB’F‡&÷ræWrW'&÷"‚&æF—fU÷&÷f–FW%ö'F–f7G5öFÖ—76–öåöÖ—76–ær"“°¢6öç7BÆVæ6‚Ò÷Vä6öFTÆVæ6„'F–f7G2ÂÖæ–fW7BÒW‡V7FVE&÷f–FW%6´Öæ–fW7C°¢7&6…ö–çB‚&æF—fRç&÷f–FW%ö'F–f7G2æ&Vf÷&Uö6GW&R"Â²f–Ã¢‚’Óà¢æWræF—fU&÷f–FW$'F–f7EG&ç6fW%F–ÖV÷WDW'&÷"‚'WÆöB"ÂæF—fU&÷f–FW$'F–f7EG&ç6fW$&÷VæG2æÖ–æ–×VÕ7FW×2Â’Ò“°¢6öç7B&WW6RÒ‚’Óâ&WF–å&VG”æF—fU&÷f–FW$'F–f7G2‡²F#¢–çWBæF"Â÷væW#¢&6·W÷væW"ÂÖæ–fW7BÀ¢ÆVæ6…&ö÷C¢ÆVæ6‚ç&ö÷BÂ66÷VçEV–C¢ÆVæ6‚æ66÷VçEV–BÒ“°¢&÷f–FW$'F–f7G2Òv—B&WW6R‚’óòv—B6†&TæF—fU&÷f–FW$'F–f7D6GW&R‡°¢¶W“¢G¶–çWBæW†V7WF–öâæ&–æF–æræ6ö×ç”–GÓ¢G¶Öæ–fW7BæF–vW7GÖÂ6–væÂÂ&WW6RÀ¢6GW&S¢†6GW&U6–væÂÂ†öÆB’Óâ6GW&U&VÖ÷FTæF—fU&÷f–FW$'F–f7G2‡²'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢&VÖ÷FT7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂÆVæ6‚ÂÖæ–fW7BÂ6–væÃ¢6GW&U6–væÂÂ6öçFW‡C¢–çWBæW†V7WF–öä6öçFW‡BÂ†öÆBÒÀ¢6÷W&6RÓâ&WF–äæF—fU&÷f–FW$'F–f7G2‡²F#¢–çWBæF"Â7F÷&vS¢'F–f7E7F÷&vRÂ÷væW#¢&6·W÷væW"Â6÷W&6RÀ¢6–væÃ¢6GW&U6–væÂÒ’’À¢Ò“°¢Ò¢VæFVf–æVBÀ¢&–æDF–væ÷7F–56W76–öã¢6W76–öâÓâ°¢–b‡&WÆ6VÖVçD&6¶VæB’&WGW&â&WÆ6VÖVçD&6¶VæBæ&–æDF–væ÷7F–56W76–öãòâ‡6W76–öâ“°¢6öç7B&WF–æVBÒæF—fU6W76–öäF–væ÷7F–72‡6W76–öâ“°¢–b‡&WF–æVBbb&WF–æVBÓÒF–væ÷7F–72’°¢6öç7BÆV6RÒ&WF–æVBæ7F—fFR†F–væ÷7F–4÷væW"Â–çWBæöäÆör“°¢–çWBæöäF–væ÷7F–4ÆV6Sòâ†ÆV6R“°¢ÒVÇ6RF–væ÷7F–72æ&–æB‡6W76–öâ“°¢ÒÀ¢6W76–öä6†V6·ö–çEW'6—7FVC¢6æ6†÷BÓâ°¢–b‡&WÆ6VÖVçD&6¶VæB’&WGW&â&WÆ6VÖVçD&6¶VæBç6W76–öä6†V6·ö–çEW'6—7FVCòâ‡6æ6†÷B“°¢6öç7B7FvVBÒ'VææW$6öçG&öÅÆæSòç7F÷&Rç7FFRç7FvVE'VäGF6†ÖVçC°¢–b‡7FvVBbb6æ6†÷Bæ–FVçF—G’ç'Vä–BÓÓÒ7FvVBçF&vWD–FVçF—G’ç'Vä–Bb`¢6æ6†÷Bæ–FVçF—G’ç6W76–öä–BÓÓÒ7FvVBçF&vWD–FVçF—G’ææ÷&ÖÆ—¦VE6W76–öä–B’°¢–b‡'VææW$6öçG&öÅÆæRæÖ&µ7FvVEF&vWD6†V6·ö–çEV&Æ—6†VB‡7FvVBçF&vWD–FVçF—G’’’°¢7FvVE&V6÷fW'•VæF–ærÒfÇ6S°¢Ð¢Ð¢ÒÀ¢FW67&—F÷#¢‚’Óâ‡&WÆ6VÖVçD&6¶VæBóò&6¶VæB’æFW67&—F÷"‚’À¢÷Vå6W76–öã¢7–æ2‡6W76–öä–çWB’Óâ°¢7W'6÷$6Æ÷VE'VçF–ÖSòç&Vv—7FW"‚“°¢G'’°¢6öç7B6W76–öâÒv—B&6¶VæBæ÷Vå6W76–öâ‡6W76–öä–çWB“°¢6öç7BÖævVBÒw&ÖævVE6W76–öâ‡6W76–öâ“°¢v—B&V6÷&DFÖ—GFVE&÷f–FW%6²†ÖævVBÂ6W76–öä–çWBæ–FVçF—G’Â&ööÆVâ†F÷FVE&ö6W72’“°¢&WGW&âÖævVC°¢Ò6F6‚†W'&÷"’²7W'6÷$6Æ÷VE'VçF–ÖSòçVç&Vv—7FW"‚“²F‡&÷rW'&÷#²Ð¢ÒÀ¢&V6÷fW%6W76–öã¢7–æ2‡6æ6†÷BÂ÷F–öç2’Óâ°¢7W'6÷$6Æ÷VE'VçF–ÖSòç&Vv—7FW"‡²6ÆVçWöæÇ“¢G'VRÒ“°¢G'’°¢6öç7B&W7VÇBÒ&6¶VæBç&V6÷fW%6W76–öâòv—B&6¶VæBç&V6÷fW%6W76–öâ‡6æ6†÷BÂ÷F–öç2’¢²&V6÷fW&VC¢fÇ6RÂ&V6öã¢&G&—fW"FöW2æ÷B7W÷'B&V6÷fW'’"Ó°¢6öç7B6W76–öâÒ&W7VÇBç6W76–öâòw&ÖævVE6W76–öâ‡&W7VÇBç6W76–öâ’¢VæFVf–æVC°¢–b‡&W7VÇBç&V6÷fW&VBbb6W76–öâ’v—B&V6÷&DFÖ—GFVE&÷f–FW%6²‡6W76–öâÂ6æ6†÷Bæ–FVçF—G’Â&ööÆVâ†F÷FVE&ö6W72’“°¢–b‚&W7VÇBç&V6÷fW&VBÇÂ6W76–öâ’7W'6÷$6Æ÷VE'VçF–ÖSòçVç&Vv—7FW"‚“°¢&WGW&â6W76–öâò²ââç&W7VÇBÂ6W76–öâÒ¢&W7VÇC°¢Ò6F6‚†W'&÷"’²7W'6÷$6Æ÷VE'VçF–ÖSòçVç&Vv—7FW"‚“²F‡&÷rW'&÷#²Ð¢ÒÀ¢÷Vå&WÆ6VÖVçE6W76–öã¢7–æ2‡6W76–öä–çWBÂ&Wf–÷W2’Óâ°¢–b†æF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’’°¢F‡&÷ræWræF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"‚“°¢Ð¢6öç7B&VGF6„6Æ–ÒÒ–çWBç&W7F'E&V6÷fW'“òæ¶–æBÓÓÒ'&VGF6…÷&VÖ÷FU÷'VææW""ò–çWBç&W7F'E&V6÷fW'’¢çVÆÃ°¢–b‚&VGF6„6Æ–Òbb–çWBç&VÖ÷FUv&Õ&V6÷fW'’’°¢F‡&÷ræWrW'&÷"‚&æF—fU÷'VææW%÷&WÆ6VÖVçE÷&WV—&W5ög&W6…öÆVæ6‚"“°¢Ð¢ÆWBfW&–f–VE7FvVE7F÷¢v—FVCÅ&WGW&åG—SÇG—Vöb7F÷&VÖ÷FU'VææW$f÷%&WÆ6VÖVçCãâÂçVÆÂÒçVÆÃ°¢–b‡&VGF6„6Æ–Ò’°¢fW&–f–VE7FvVE7F÷Òv—B7F÷&VÖ÷FU'VææW$f÷%&WÆ6VÖVçB‡°¢W†V7WF–öã¢–çWBæW†V7WF–öâÀ¢'VææW$W†V7WF–öåF&vWC¢–çWBç'VææW$W†V7WF–öåF&vWBÀ¢&ö÷BÀ¢GW&&ÆT–FVçF—G’À¢7FvVE&V6÷fW'’À¢öäÆös¢–çWBæöäÆörÀ¢Ò“°¢–b‡fW&–f–VE7FvVE7F÷ÓÓÒ'7F÷öf–ÆVB"ÇÂfW&–f–VE7FvVE7F÷ÓÓÒ'7F÷÷Vç&÷fVâ"’°¢F‡&÷ræWrW'&÷"†æF—fU÷'VææW%÷&WÆ6VÖVçEòG·fW&–f–VE7FvVE7F÷Ö“°¢Ð¢Ð¢–b†æF—fU'Vç4FWF6†–ætf÷%&W7F'Bæ†2†–çWBæW†V7WF–öâæ&–æF–ærç'Vä–B’’°¢F‡&÷ræWræF—fT6öçG&öÆÆW$FWF6†VDf÷%&W7F'DW'&÷"‚“°¢Ð¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢'&÷f–FW"ç6W76–öâæ&6†—fUö&Vf÷&U÷&WÆ6VÖVçB"À¢‚’Óâ&6†—fT6öçF–çV—G•7FFR‡&Wf–÷W2Â°¢fW&–f–VE&VÖ÷FU7FvVE7F÷¢7FvVE&V6÷fW'’òfW&–f–VE7FvVE7F÷¢çVÆÂÀ¢Ò’À¢²&VçDæÖS¢&æF—fRç6W76–öâæW†V7WFR"ÒÀ¢“°¢–b‡&VGF6„6Æ–Ò’°¢6öç7B²&VÖ÷FS¢÷&VÖ÷FRÂ7FvVDGF6†ÖVçC¢÷7FvVBÂââæ6Æ–ÒÒÒ&VGF6„6Æ–Ó°¢6öç7Bg&W6‚Òv—B7&VFU'VææW&D&6¶VæEv—F†–å6W76–öä6Æ–Ò‡°¢ââæ–çWBÀ¢'VææW$Vçf—&öæÖVçBÀ¢&W&U'VææW$Vçf—&öæÖVçC¢VæFVf–æVBÀ¢&VÖ÷FUv&Õ&V6÷fW'“¢VæFVf–æVBÀ¢&W7F'E&V6÷fW'“¢²ââæ6Æ–ÒÂ¶–æC¢&&ö÷G7G&ö–æ6ö×ÆWFR"ÒÀ¢ÒÂ6W76–öå66÷T–B“°¢&WÆ6VÖVçD&6¶VæBÒg&W6ƒ°¢&WGW&âg&W6‚æ÷Vå6W76–öâ‡6W76–öä–çWB“°¢Ð¢òòF†R&6†—fRG&÷VBF†R&W7F÷&VB&÷f–FW"'F–f7G2æBF†V—"ÆVæ6€¢òòF‡2âF†R&WÆ6VÖVçBG&ç7÷'B&VG2—G2ÆVæ6‚–çWG2v†Vâ—B—0¢òò'V–ÇBÂ&Vf÷&R—G2'VææW"—27FvVBÂ6ò7FvRF†VÒv–âf—'7Bâv—F†÷W@¢òòF†—26W76–öâ&W7F÷&VBg&öÒ6fVB'F–f7G2‡v†–6‚æWfW"6VÆV7G2¢òò6²&ö÷B’&WÆ6W2—G6VÆbv—F‚æò÷Vä6öFRW†V7WF&ÆRÂæBç’÷F†W ¢òò6W76–öâÆVæ6†W2g&öÒF†R6²&ö÷Bv†–ÆR—G26fVB&V6V—BæÖW2F†P¢òò'F–f7B&ö÷BÂv†–6‚F†RæW‡B6öçF–çVF–öâw2'VææW"&V¦V7G2à¢–b‡&WV—&W5&VÖ÷FU&÷f–FW%6²’°¢òòf÷&6RgVÆÂ&W&F–öâ†W&R&F†W"F†â&VÇ––æröâF†R&6†—fP¢òò†f–ær6ÆV&VB—C¢&W&VBfÆr÷"66†VBÆVæ6‚–çWG2ÆVgB÷fW ¢òòg&öÒF†R&6†—fVB6W76–öâv÷VÆBÖ¶RF†—26–ÆVçBæòÖ÷à¢&VÖ÷FU&W&VBÒfÇ6S°¢÷Vä6öFTÆVæ6„'F–f7G2ÒVæFVf–æVC°¢v—B&W&TæF—fU&VÖ÷FU'VææW"‡²F&vWBÂ'VææW$–æw&W74WF†÷&—¦VC¢–çWBç'VææW$–æw&W74WF†÷&—¦VBÓÓÒG'VRÀ¢'VææW%V&Æ–5W&Ã¢–çWBç'VææW%V&Æ–5W&ÂÂ'VææW$6'VæFÆUFƒ¢–çWBç'VææW$6'VæFÆUF‚À¢'Vä–C¢–çWBæW†V7WF–öâæ&–æF–ærç'Vä–BÂ&W&U&VÖ÷FS¢&W&U&VÖ÷FU'VææW"Ò“°¢Ð¢7W'6÷$6Æ÷VE'VçF–ÖSòç&Vv—7FW"‚“°¢G'’°¢6öç7B6W76–öâÒv—B&6¶VæBæ÷Vå6W76–öâ‡6W76–öä–çWB“°¢6öç7BÖævVBÒw&ÖævVE6W76–öâ‡6W76–öâ“°¢v—B&V6÷&DFÖ—GFVE&÷f–FW%6²†ÖævVBÂ6W76–öä–çWBæ–FVçF—G’ÂfÇ6R“°¢&WGW&âÖævVC°¢Ò6F6‚†W'&÷"’²7W'6÷$6Æ÷VE'VçF–ÖSòçVç&Vv—7FW"‚“²F‡&÷rW'&÷#²Ð¢ÒÀ¢Ò6F—6f–W2ÖævVE'VææW&D&6¶VæC°¢–b‡6WGFÆVEv&Õ&VÆVæ6‚’°¢6WGFÆVEv&Õ'VææW%&VÆVæ6„&6¶VæG2æFB†ÖævVD&6¶VæB“°¢Ð¢&WGW&âÖævVD&6¶VæC°§Ð ¦W‡÷'BgVæ7F–öâ7&VFU&VÖ÷FTæF—fT'F–f7E&W&F–öâ†–çWC¢°¢F&vWC¢W‡G&7CÄFFW$W†V7WF–öåF&vWBÂ²¶–æC¢'&VÖ÷FR"Óã°¢'VææW#¢6öÖÖæDÖævVE'VçF–ÖU'VææW#°¢&VÖ÷FT&–æ'“¢7G&–æs°¢6öçG&öÆÆW%'VææW$&–æ'“¢7G&–æs°¢&VÖ÷FU'VçF–ÖU&ö÷C¢7G&–æs°¢&VÖ÷FT6öFW„&–æ'“ó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FT&–æ'•Fƒó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FT6öFW…Fƒó¢7G&–ærÂçVÆÃ°¢'VææW%&VÖ÷FT6öFW„çÕ7V3ó¢7G&–ærÂçVÆÃ°¢ÖöFVÃó¢7G&–ærÂçVÆÃ°¢&WW6U&WF–æVE'VææW#ó¢&ööÆVã°¢F&vWEÆFf÷&Ô'F–f7EfW&–f–VCó¢&ööÆVã°¢&÷f–FW%6µ&ö÷G3ó¢&VFöæÇ’7G&–æuµÓ°¢G&6Só¢æF—fU'VåG&6S°¢öäÆösó¢‡7G&VÓ¢'7FF÷WB"Â'7FFW'""Â6‡Væ³¢7G&–ær’Óâ&öÖ—6SÇfö–Cã°§Ò’°¢6öç7B&VÖ÷FUF&vWBÒ–çWBçF&vWC°¢6öç7B&VÖ÷FT6öÖÖæE'VææW"Ò–çWBç'VææW#°¢6öç7B²&VÖ÷FT&–æ'’Â6öçG&öÆÆW%'VææW$&–æ'’Â&VÖ÷FU'VçF–ÖU&ö÷BÒÒ–çWC°¢6öç7B&VÖ÷FT6öFW„&–æ'’Ò–çWBç&VÖ÷FT6öFW„&–æ'’óòçVÆÃ°¢6öç7BW‡Æ–6—E&VÖ÷FT6öFW‚Ò–çWBç'VææW%&VÖ÷FT6öFW…FƒòçG&–Ò‚’ÇÂçVÆÃ°¢6öç7B&VÖ÷FT6öFW„çÕ7V2Ò–çWBç'VææW%&VÖ÷FT6öFW„çÕ7V3òçG&–Ò‚’ÇÂçVÆÃ°¢–b†W‡Æ–6—E&VÖ÷FT6öFW‚bb&VÖ÷FT6öFW„çÕ7V2’F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6öFW…÷6÷W&6Uö6öæfÆ–7B"“°¢ÆWB&÷f–FW%6´–çfVçF÷'“¢&÷f–FW%6´–ç7FÆÆF–öåµÒÒµÓ°¢6öç7BfW&–g•&VÖ÷FU'VææW"Ò7–æ2€¢&WV—&VDÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFRÀ¢W†V7WF&ÆRÒ&VÖ÷FT&–æ'’À¢–ç7V7E&÷f–FW%6·2ÒfÇ6RÀ¢’Óâ°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"ÇÂW†V7WF&ÆR’&WGW&ã°¢ÆWBÖWFFF&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢W†V7WF&ÆRÀ¢&w3¢²"ÒÖ'V–ÆBÖÖWFFF"Ââââ†–ç7V7E&÷f–FW%6·2ò†–çWBç&÷f–FW%6µ&ö÷G2óòµÒ’æfÆDÖ‡&ö÷BÓâ²"Ò×&÷f–FW"×6²×&ö÷B"Â&ö÷EÒ’¢µÒ•ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢3óÀ¢Ò“°¢–b†–ç7V7E&÷f–FW%6·2bb–çWBç&÷f–FW%6µ&ö÷G3òæÆVæwF‚bbÖWFFF&W7VÇBæW†—D6öFRÓÒçVÆÀ¢bbÖWFFF&W7VÇBæW†—D6öFRÓÒbbÖWFFF&W7VÇBçF–ÖVD÷WBbbÖWFFF&W7VÇBç6–væÂ’°¢ÖWFFF&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡²6öÖÖæC¢W†V7WF&ÆRÂ&w3¢²"ÒÖ'V–ÆBÖÖWFFF%ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÂ'—756W76–öã¢G'VRÂF–ÖV÷WD×3¢3óÒ“°¢Ð¢–b†ÖWFFF&W7VÇBæW†—D6öFRÓÒÇÂÖWFFF&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7E÷fW&–f–6F–öåöf–ÆVB"“°¢Ð¢ÆWBÖWFFF¢&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢G'’°¢ÖWFFFÒ¥4ôâç'6R†ÖWFFF&W7VÇBç7FF÷WB’2&V6÷&CÇ7G&–ærÂVæ¶æ÷vãã°¢Ò6F6‚†W'&÷"’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7EöÖWFFFö–çfÆ–B"Â°¢6W6S¢W'&÷"À¢Ò“°¢Ð¢76W'E&VÖ÷FU'VææW$'V–ÆDÖWFFF†ÖWFFFÂ&WV—&VDÖöFR“°¢–b†–ç7V7E&÷f–FW%6·2’°¢&÷f–FW%6´–çfVçF÷'’Ò'&’æ—4'&’†ÖWFFFç&÷f–FW%6·2¢òÖWFFFç&÷f–FW%6·2æf–ÇFW"‚‡6²“¢6²—2&÷f–FW%6´–ç7FÆÆF–öâÓà¢G—Vöb6³òç&ö÷BÓÓÒ'7G&–ær"bb–çWBç&÷f–FW%6µ&ö÷G3òæ–æ6ÇVFW2‡6²ç&ö÷B’ÓÓÒG'VP¢bbG—Vöb6²æ–Ö×WF&ÆRÓÓÒ&&ööÆVâ"’¢µÓ°¢Ð¢Ó° ¢6öç7B&W÷'FVD6öFW…fW'6–öç2ÒæWr6WCÇ7G&–ærÂçVÆÃâ‚“°¢6öç7BfW&–g•&VÖ÷FT6öFW‚Ò7–æ2†W†V7WF&ÆRÒ&VÖ÷FT6öFW„&–æ'’’Óâ°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"ÇÂW†V7WF&ÆR’&WGW&ã°¢6öç7BfW'6–öå&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢W†V7WF&ÆRÀ¢&w3¢²"Ò×fW'6–öâ%ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢3óÀ¢Ò“°¢–b‡fW'6–öå&W7VÇBæW†—D6öFRÓÒÇÂfW'6–öå&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6öFW…ö'F–f7E÷fW&–f–6F–öåöf–ÆVB"“°¢Ð¢6öç7BfW'6–öä÷WGWBÒG·fW'6–öå&W7VÇBç7FF÷WGÕÆâG·fW'6–öå&W7VÇBç7FFW''Ö°¢6öç7BfW'6–öâÒ'6T6öFW„6Æ•fW'6–öâ‡fW'6–öä÷WGWB“°¢–b‡fW'6–öâÓÒ$TÔõDUõ$õd”DU%õ4µõ”å2æ6öFW‚bb&W÷'FVD6öFW…fW'6–öç2æ†2‡fW'6–öâ’’°¢&W÷'FVD6öFW…fW'6–öç2æFB‡fW'6–öâ“°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢·W&6Æ—×'VææW%ÒW6–ær–ç7FÆÆVB6öFW‚G·fW'6–öâóò'Vç&V6övæ—¦VBfW'6–öâ'Ò†–ÖvR–ç7FÆÂ–âGµ$TÔõDUõ$õd”DU%õ4µõ”å2æ6öFW‡Ò“²6ö×F–&–Æ—G’—26†V6¶VB'’F†RæF—fR×6W'fW%ÆæÀ¢“°¢Ð¢Ó° ¢6öç7BF—66÷fW%&V–ç7FÆÆVDW†V7WF&ÆRÒ7–æ2€¢æÖS¢'W&6Æ—×'VææW&B"Â&6öFW‚"À¢’Óâ°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"’&WGW&âçVÆÃ°¢&WGW&âF—66÷fW%&VÖ÷FTW†V7WF&ÆR‡&VÖ÷FT6öÖÖæE'VææW"Â&VÖ÷FUF&vWBç&VÖ÷FT7vBÂæÖR“°¢Ó° ¢6öç7BÆ–æµ&V–ç7FÆÆVDW†V7WF&ÆRÒ7–æ2€¢6÷W&6UFƒ¢7G&–ærÀ¢F&vWEFƒ¢7G&–ærÀ¢’Óâ°¢–b‚&VÖ÷FUF&vWBÇÂ&VÖ÷FT6öÖÖæE'VææW"’&WGW&ã°¢6öç7BW66VE6÷W&6RÒ6÷W&6UF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7BW66VEF&vWBÒF&vWEF‚ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7BW66VDF—&V7F÷'’Ò÷6—‚æF—&æÖR‡F&vWEF‚’ç&WÆ6TÆÂ‚"r"Â"uÅÂrr"“°¢6öç7B&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢F&vWEF‚ÓÓÒ&VÖ÷FT6öFW„&–æ'¢ò'V–ÆE&VÖ÷FT6öFW„ÆVæ6†W$6öÖÖæB‡6÷W&6UF‚ÂF&vWEF‚¢¢VÖ6²ss²Ö¶F—"×rG¶W66VDF—&V7F÷'—Òrbb°¢Æâ×6fârG¶W66VE6÷W&6WÒrrG¶W66VEF&vWGÒvÀ¢ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢–b‡&W7VÇBæW†—D6öFRÓÒÇÂ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&V–ç7FÆÆVEöÆ–æµöf–ÆVB"“°¢Ð¢Ó° ¢6öç7B&W&RÒ7–æ2‡&WV—&VDÖöFS¢&VÖ÷FU'VææW%G&ç7÷'DÖöFR’Óâ°¢6öç7BÖF6†W46öçG&öÆÆW%'VææW$'F–f7BÒ7–æ2†W†V7WF&ÆS¢7G&–ær“¢&öÖ—6SÆ&ööÆVãâÓâ°¢òò7G&VÖVBöæ6RW"&ö÷BæB&WW6VBv†–ÆRF†R&–æ'’—2Væ6†ævVC²¢òò7–æ6‡&öæ÷W23Ô"&VB†W&R&Æö6¶VBF†RWfVçBÆö÷öâWfW'’'Vâà¢6öç7BW‡V7FVBÒ†v—B66†VDf–ÆU6†#Sb†6öçG&öÆÆW%'VææW$&–æ'’’’ç6Æ–6R‚'6†#Sc¢"æÆVæwF‚“°¢G'’°¢6öç7B&ö&RÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢°¢"Ö2"À¢wFW7B×‚"C"ÇÂW†—B²–b6öÖÖæB×b6†#Sg7VÒâöFWböçVÆÂ#âc²F†Vâ6†#Sg7VÒ"C#²VÇ6R6†7VÒÖ#Sb"C#²f’rÀ¢'W&6Æ—×'VææW"Ö'F–f7B"À¢W†V7WF&ÆRÀ¢ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢óÀ¢Ò“°¢&WGW&â&ö&RæW†—D6öFRÓÓÒbb&ö&RçF–ÖVD÷WBb`¢õå¶ÖcÓ•×³cGÕÇ2òçFW7B‡&ö&Rç7FF÷WB’b`¢&ö&Rç7FF÷WBçG&–Ò‚’ç7Æ—B‚õÇ2²ò•³ÒÓÓÒW‡V7FVC°¢Ò6F6‚°¢&WGW&âfÇ6S°¢Ð¢Ó°¢6öç7B&W&U'VææW"Ò7–æ2‚’Óâ°¢ÆWB'VææW$'F–f7E&W&VBÒfÇ6S°¢ÆWBWÆöFVE'VææW"ÒfÇ6S°¢ÆWB6öçG&öÆÆW%'VææW$F–vW7C¢7G&–ærÂçVÆÂÒçVÆÃ°¢–b€¢–çWBç&WW6U&WF–æVE'VææW"ÓÓÒG'VRb`¢W†—7G57–æ2†6öçG&öÆÆW%'VææW$&–æ'’¢’°¢'VææW$'F–f7E&W&VBÒv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7BçfW&–g•÷&WF–æVB"À¢‚’ÓâÖF6†W46öçG&öÆÆW%'VææW$'F–f7B‡&VÖ÷FT&–æ'’’À¢“°¢Ð¢6öç7BW‡Æ–6—E&VÖ÷FT&–æ'’Ò–çWBç'VææW%&VÖ÷FT&–æ'•FƒòçG&–Ò‚’ÇÂçVÆÃ°¢6öç7B6öçG&öÆÆW$'F–f7Df–Æ&ÆRÒW†—7G57–æ2†6öçG&öÆÆW%'VææW$&–æ'’“°¢–b‚'VææW$'F–f7E&W&VBb`¢Ö•W6U&V–ç7FÆÆVE'VææW$'F–f7B†W‡Æ–6—E&VÖ÷FT&–æ'’Â6öçG&öÆÆW$'F–f7Df–Æ&ÆR’’°¢6öç7B&V–ç7FÆÆVE'VææW"Òv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7BæF—66÷fW""À¢‚’ÓâW‡Æ–6—E&VÖ÷FT&–æ'¢òF—66÷fW%&V–ç7FÆÆVDW†V7WF&ÆR‚'W&6Æ—×'VææW&B"’æ6F6‚‚‚’ÓâçVÆÂ¢¢F—66÷fW%&V–ç7FÆÆVDW†V7WF&ÆR‚'W&6Æ—×'VææW&B"’À¢“°¢–b‡&V–ç7FÆÆVE'VææW"’°¢G'’°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7BçfW&–g•÷&V–ç7FÆÆVB"À¢‚’ÓâfW&–g•&VÖ÷FU'VææW"‡&WV—&VDÖöFRÂ&V–ç7FÆÆVE'VææW"’À¢“°¢–b†6öçG&öÆÆW$'F–f7Df–Æ&ÆRb`¢v—BÖF6†W46öçG&öÆÆW%'VææW$'F–f7B‡&V–ç7FÆÆVE'VææW"’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FU÷&V–ç7FÆÆVEö'F–f7EöÖ—6ÖF6‚"“°¢Ð¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7BæÆ–æ²"À¢‚’ÓâÆ–æµ&V–ç7FÆÆVDW†V7WF&ÆR‡&V–ç7FÆÆVE'VææW"Â&VÖ÷FT&–æ'’’À¢“°¢'VææW$'F–f7E&W&VBÒG'VS°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%ÒW6–ær&V–ç7FÆÆVB'VææW&Bg&öÒF†R6æF&÷‚–ÖvUÆâ"À¢“°¢Ò6F6‚°¢'VææW$'F–f7E&W&VBÒfÇ6S°¢Ð¢Ð¢Ð¢–b‚'VææW$'F–f7E&W&VBbb&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚"bb6öçG&öÆÆW$'F–f7Df–Æ&ÆR’°¢6öçG&öÆÆW%'VææW$F–vW7BÒv—B66†VDf–ÆU6†#Sb†6öçG&öÆÆW%'VææW$&–æ'’“°¢6öç7B66†VE'VææW"Òv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7Bæ66†UöÆöö·W"À¢‚’ÓâF—66÷fW$66†VE76…'VææW"‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢F–vW7C¢6öçG&öÆÆW%'VææW$F–vW7BÀ¢Ò’À¢“°¢–b†66†VE'VææW"’°¢G'’°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7BçfW&–g•ö66†VB"À¢‚’ÓâfW&–g•&VÖ÷FU'VææW"‡&WV—&VDÖöFRÂ66†VE'VææW"’À¢“°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢''VææW"æ'F–f7Bæ–ç7FÆÅö66†VB"À¢‚’Óâ–ç7FÆÄ66†VE76…'VææW"‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢66†VEFƒ¢66†VE'VææW"À¢F&vWEFƒ¢&VÖ÷FT&–æ'’À¢Ò’À¢“°¢'VææW$'F–f7E&W&VBÒG'VS°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%Ò&WW6–ær66†VB'VææW&Bg&öÒF†R54‚†÷7EÆâ"À¢“°¢Ò6F6‚°¢'VææW$'F–f7E&W&VBÒfÇ6S°¢Ð¢Ð¢Ð¢–b‚'VææW$'F–f7E&W&VB’°¢6öç7B6÷W&6T&–æ'’Ò6öçG&öÆÆW%'VææW$&–æ'“°¢–b‚W†—7G57–æ2‡6÷W&6T&–æ'’’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö'F–f7E÷Væf–Æ&ÆR"“°¢Ð¢–b‚W‡Æ–6—E&VÖ÷FT&–æ'’bb–çWBçF&vWEÆFf÷&Ô'F–f7EfW&–f–VB’°¢6öç7BÆFf÷&ÒÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢'6‚"À¢&w3¢²"Ö2"Â'VæÖR×3²VæÖRÖÒ%ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚"ò$TÔõDUõ54…õÄDdõ$Õõ$ô$UõD”ÔTõUEôÕ2¢óÀ¢Ò“°¢6öç7B·&VÖ÷FT÷2Ò""Â&VÖ÷FT&6‚Ò"%ÒÒÆFf÷&Òç7FF÷W@¢çG&–Ò‚¢ç7Æ—B‚õÇ#õÆâò“°¢6öç7BÆö6Ä÷2Ð¢&ö6W72çÆFf÷&ÒÓÓÒ&F'v–â ¢ò$F'v–â ¢¢&ö6W72çÆFf÷&ÒÓÓÒ&Æ–çW‚ ¢ò$Æ–çW‚ ¢¢&ö6W72çÆFf÷&Ó°¢6öç7BÆö6Ä&6‚Ð¢&ö6W72æ&6‚ÓÓÒ'ƒcB ¢ò'ƒƒeócB ¢¢&ö6W72æ&6‚ÓÓÒ&&ÓcB ¢ò&&6ƒcB ¢¢&ö6W72æ&6ƒ°¢6öç7B&6„ÖF6†W2Ð¢&VÖ÷FT&6‚ÓÓÒÆö6Ä&6‚ÇÀ¢†Æö6Ä&6‚ÓÓÒ&&6ƒcB"bb&VÖ÷FT&6‚ÓÓÒ&&ÓcB"“°¢–b€¢ÆFf÷&ÒæW†—D6öFRÓÒÇÀ¢ÆFf÷&ÒçF–ÖVD÷WBÇÀ¢&VÖ÷FT÷2ÓÒÆö6Ä÷2ÇÀ¢&6„ÖF6†W0¢’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FUö'F–f7E÷ÆFf÷&ÕöÖ—6ÖF6ƒ¢6öæf–wW&RU$4Ä•õ%TääU%õ$TÔõDUô$”ä%•õD‚f÷"F†R&VÖ÷FRõ2æB&6†—FV7GW&R"À¢“°¢Ð¢Ð¢v—B7FvU&VÖ÷FU'VææW$f–ÆR‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢6÷W&6UFƒ¢6÷W&6T&–æ'’À¢F&vWEFƒ¢&VÖ÷FT&–æ'’À¢ÖöFS¢ósÀ¢Ò“°¢WÆöFVE'VææW"ÒG'VS°¢Ð¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ''VææW"æ'F–f7BçfW&–g’"Â‚’Óà¢fW&–g•&VÖ÷FU'VææW"‡&WV—&VDÖöFRÂVæFVf–æVBÂG'VR’À¢“°¢–b‡WÆöFVE'VææW"bb&VÖ÷FUF&vWBçG&ç7÷'BÓÓÒ'76‚"bb6öçG&öÆÆW$'F–f7Df–Æ&ÆR’°¢6öçG&öÆÆW%'VææW$F–vW7BóóÒv—B66†VDf–ÆU6†#Sb†6öçG&öÆÆW%'VææW$&–æ'’“°¢v—B÷VÆFT66†VE76…'VææW"‡°¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢6÷W&6T&–æ'“¢&VÖ÷FT&–æ'’À¢F–vW7C¢6öçG&öÆÆW%'VææW$F–vW7BÀ¢Ò“°¢Ð¢Ó°¢6öç7B&W&T†&æW72Ò7–æ2‚’Óâ°¢–b‡&VÖ÷FT6öFW„&–æ'’bbW‡Æ–6—E&VÖ÷FT6öFW‚’°¢–b‚W†—7G57–æ2†W‡Æ–6—E&VÖ÷FT6öFW‚’’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6öFW…ö'F–f7E÷Væf–Æ&ÆR"“°¢Ð¢v—B7FvU&VÖ÷FU'VææW$f–ÆR‡°¢F&vWC¢&VÖ÷FUF&vWBÀ¢'VææW#¢&VÖ÷FT6öÖÖæE'VææW"À¢6÷W&6UFƒ¢W‡Æ–6—E&VÖ÷FT6öFW‚À¢F&vWEFƒ¢&VÖ÷FT6öFW„&–æ'’À¢ÖöFS¢ósÀ¢Ò“°¢v—BfW&–g•&VÖ÷FT6öFW‚‚“°¢Ð¢–b‡&VÖ÷FT6öFW„&–æ'’bb&VÖ÷FT6öFW„çÕ7V2’°¢ÆWBW6VE&V–ç7FÆÆVD6öFW‚ÒfÇ6S°¢6öç7B&V–ç7FÆÆVD6öFW‚Òv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BæF—66÷fW""À¢‚’ÓâF—66÷fW%&V–ç7FÆÆVDW†V7WF&ÆR‚&6öFW‚"’À¢“°¢–b‡&V–ç7FÆÆVD6öFW‚’°¢G'’°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BçfW&–g•÷&V–ç7FÆÆVB"À¢‚’ÓâfW&–g•&VÖ÷FT6öFW‚‡&V–ç7FÆÆVD6öFW‚’À¢“°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BæÆ–æ²"À¢‚’Óà¢Æ–æµ&V–ç7FÆÆVDW†V7WF&ÆR‡&V–ç7FÆÆVD6öFW‚Â&VÖ÷FT6öFW„&–æ'’’À¢“°¢W6VE&V–ç7FÆÆVD6öFW‚ÒG'VS°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%ÒW6–ær&V–ç7FÆÆVB6öFW‚g&öÒF†R6æF&÷‚–ÖvUÆâ"À¢“°¢Ò6F6‚°¢W6VE&V–ç7FÆÆVD6öFW‚ÒfÇ6S°¢Ð¢Ð¢–b‚W6VE&V–ç7FÆÆVD6öFW‚’°¢6öç7B–ç7FÆÅ&ö÷BÒ÷6—‚æ¦ö–â€¢&VÖ÷FU'VçF–ÖU&ö÷BÀ¢&†&æW76W2"À¢&6öFW‚"À¢“°¢6öç7B–ç7FÆÅ&W7VÇBÒv—B&VÖ÷FT6öÖÖæE'VææW"æW†V7WFR‡°¢6öÖÖæC¢&çÒ"À¢&w3¢°¢&–ç7FÆÂ"À¢"Ò×&Vf—‚"À¢–ç7FÆÅ&ö÷BÀ¢"ÒÖæòÖVF—B"À¢"ÒÖæòÖgVæB"À¢&VÖ÷FT6öFW„çÕ7V2À¢ÒÀ¢7vC¢&VÖ÷FUF&vWBç&VÖ÷FT7vBÀ¢'—756W76–öã¢G'VRÀ¢F–ÖV÷WD×3¢ƒóÀ¢Ò“°¢–b†–ç7FÆÅ&W7VÇBæW†—D6öFRÓÒÇÂ–ç7FÆÅ&W7VÇBçF–ÖVD÷WB’°¢F‡&÷ræWrW'&÷"‚''VææW%÷&VÖ÷FUö6öFW…ö–ç7FÆÅöf–ÆVB"“°¢Ð¢Ð¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BçfW&–g’"À¢‚’ÓâfW&–g•&VÖ÷FT6öFW‚‚’À¢“°¢Ð¢–b‡&VÖ÷FT6öFW„&–æ'’bbW‡Æ–6—E&VÖ÷FT6öFW‚bb&VÖ÷FT6öFW„çÕ7V2’°¢6öç7B&V–ç7FÆÆVD6öFW‚Òv—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BæF—66÷fW""À¢‚’ÓâF—66÷fW%&V–ç7FÆÆVDW†V7WF&ÆR‚&6öFW‚"’À¢“°¢–b‚&V–ç7FÆÆVD6öFW‚’°¢F‡&÷ræWrW'&÷"€¢''VææW%÷&VÖ÷FUö6öFW…ö'F–f7E÷Væf–Æ&ÆS¢–ç7FÆÂ6öFW‚–âF†R6æF&÷‚–ÖvR÷"6öæf–wW&RU$4Ä•õ%TääU%õ$TÔõDUô4ôDU…ôåÕõ5T2"À¢“°¢Ð¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BçfW&–g•÷&V–ç7FÆÆVB"À¢‚’ÓâfW&–g•&VÖ÷FT6öFW‚‡&V–ç7FÆÆVD6öFW‚’À¢“°¢v—BÖV7W&TæF—fU'VææW%7â†–çWBçG&6RÂ&†&æW72æ'F–f7BæÆ–æ²"Â‚’Óà¢Æ–æµ&V–ç7FÆÆVDW†V7WF&ÆR‡&V–ç7FÆÆVD6öFW‚Â&VÖ÷FT6öFW„&–æ'’’À¢“°¢v—BÖV7W&TæF—fU'VææW%7â€¢–çWBçG&6RÀ¢&†&æW72æ'F–f7BçfW&–g’"À¢‚’ÓâfW&–g•&VÖ÷FT6öFW‚‚’À¢“°¢v—B–çWBæöäÆösòâ€¢'7FFW'""À¢%·W&6Æ—×'VææW%ÒW6–ær&V–ç7FÆÆVB6öFW‚g&öÒF†R6æF&÷‚–ÖvUÆâ"À¢“°¢Ð¢Ó°¢–b‡&VÖ÷FT6öÖÖæE'VææW"æÆÆ÷t6öæ7W'&VçE7–æ4÷W&F–öç2ÓÓÒG'VRb`¢&VÖ÷FT6öFW„&–æ'’bbW‡Æ–6—E&VÖ÷FT6öFW‚bb&VÖ÷FT6öFW„çÕ7V2’°¢6öç7B6WGFÆVBÒv—B&öÖ—6RæÆÅ6WGFÆVB…·&W&U'VææW"‚’Â&W&T†&æW72‚•Ò“°¢f÷"†6öç7B&W7VÇBöb6WGFÆVB’–b‡&W7VÇBç7FGW2ÓÓÒ'&V¦V7FVB"’F‡&÷r&W7VÇBç&V6öã°¢ÒVÇ6R°¢v—B&W&U'VææW"‚“°¢v—B&W&T†&æW72‚“°¢Ð¢Ó°¢&WGW&â²&W&RÂfW&–g•&VÖ÷FU'VææW"ÂfW&–g•&VÖ÷FT6öFW‚Â&÷f–FW%6´–çfVçF÷'“¢‚’Óâ&÷f–FW%6´–çfVçF÷'’Ó°§Ð 