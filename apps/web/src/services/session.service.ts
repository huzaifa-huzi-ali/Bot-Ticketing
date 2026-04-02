import { getCurrentUser, getIdentityContext } from "../lib/auth";
import { findSession } from "../lib/store";

export async function createSessionService() {
  return {
    async getCurrentUser() {
      return getCurrentUser();
    },
    async getIdentity() {
      return getIdentityContext();
    },
    async getSession(sessionToken: string) {
      return findSession(sessionToken);
    }
  };
}
