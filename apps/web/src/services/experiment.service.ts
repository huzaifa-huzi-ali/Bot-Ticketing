import { createExperimentRun, updateState } from "../lib/store";

export async function createExperimentService() {
  return {
    async startRun(runName: string, scenarioType: string, notes?: string) {
      return updateState((state) => {
        const run = createExperimentRun(runName, scenarioType, notes);
        state.experimentRuns.push(run);
        return run;
      });
    },
    async finishRun(runId: string, outcome: { success: number; failure: number; blocked: number; captcha: number }) {
      return updateState((state) => {
        const run = state.experimentRuns.find((entry) => entry.id === runId);
        if (!run) {
          throw new Error("Experiment run not found.");
        }
        run.endedAt = new Date().toISOString();
        run.successCount = outcome.success;
        run.failureCount = outcome.failure;
        run.blockedCount = outcome.blocked;
        run.captchaCount = outcome.captcha;
        return run;
      });
    }
  };
}
