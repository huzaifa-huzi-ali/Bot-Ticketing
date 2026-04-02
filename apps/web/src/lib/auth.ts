import { cookies, headers } from "next/headers";
import type { AuthResult, IdentityContext, UserDto } from "@ticketing-lab/types";
import { createId } from "./ids";
import { createSecurityLog, createSessionRecord, findUserByEmail, getUserBySession, updateState } from "./store";

const sessionCookieName = "ticketing_lab_session";

export function getSessionCookieName() {
  return sessionCookieName;
}

export async function getIdentityContext(): Promise<IdentityContext> {
  const headerStore = await headers();
  return {
    ipLabel: headerStore.get("x-ip-label") ?? "ip-A",
    deviceFingerprint: headerStore.get("x-device-fingerprint") ?? "fingerprint-1",
    userAgentLabel: headerStore.get("x-user-agent-label") ?? "browser-default"
  };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  return getUserBySession(cookieStore.get(sessionCookieName)?.value);
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Authentication required");
  }
  return user;
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const user = await findUserByEmail(email);
  const identity = await getIdentityContext();
  if (!user || user.password !== password) {
    await updateState((state) => {
      state.securityLogs.push(
        createSecurityLog("login_failed", "/api/auth?action=login", 10, "Invalid credentials supplied.", identity)
      );
    });
    return { ok: false, message: "Invalid email or password." };
  }
  if (user.accountStatus !== "ACTIVE") {
    return { ok: false, message: `Account is ${user.accountStatus.toLowerCase()}.` };
  }

  const session = createSessionRecord(user.id, identity.ipLabel, identity.deviceFingerprint, identity.userAgentLabel);

  await updateState((state) => {
    state.sessions.push(session);
    state.securityLogs.push(
      createSecurityLog("login_success", "/api/auth?action=login", 0, "User logged in.", identity, user.id)
    );
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, session.sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });

  return { ok: true, message: "Logged in successfully.", user, sessionToken: session.sessionToken };
}

export async function signupUser(name: string, email: string, password: string): Promise<AuthResult> {
  const existing = await findUserByEmail(email);
  if (existing) {
    return { ok: false, message: "Email already exists." };
  }

  const user: UserDto = {
    id: createId("usr"),
    name,
    email,
    password,
    accountStatus: "ACTIVE",
    createdAt: new Date().toISOString()
  };

  await updateState((state) => {
    state.users.push(user);
    state.securityLogs.push(
      createSecurityLog("signup_success", "/api/auth?action=signup", 0, "New test account created.", {
        ipLabel: "ip-A",
        deviceFingerprint: "fingerprint-1",
        userAgentLabel: "browser-default"
      }, user.id)
    );
  });

  return loginUser(email, password);
}

export async function logoutUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  await updateState((state) => {
    state.sessions = state.sessions.filter((session) => session.sessionToken !== sessionToken);
  });
  cookieStore.delete(sessionCookieName);
}
