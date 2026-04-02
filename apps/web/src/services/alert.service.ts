import { createAlert, updateState } from "../lib/store";

export async function createAlertService() {
  return {
    async dispatchAlert(alertType: string, severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL", description: string, relatedUserId?: string) {
      return updateState((state) => {
        const alert = createAlert(alertType, severity, description, relatedUserId);
        state.adminAlerts.push(alert);
        return alert;
      });
    }
  };
}
