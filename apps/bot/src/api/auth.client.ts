import type { BotIdentity } from "./http.client";
import { BotHttpClient, BotHttpError } from "./http.client";

export async function loginOrSignup(
  baseUrl: string,
  identity: BotIdentity,
  email: string,
  password: string,
  name = "Bot User"
) {
  const client = new BotHttpClient(baseUrl);

  try {
    await client.request("/api/auth?action=login", {
      method: "POST",
      identity,
      body: { email, password }
    });
    return client;
  } catch (error) {
    try {
      await client.request("/api/auth?action=signup", {
        method: "POST",
        identity,
        body: { name, email, password }
      });
      return client;
    } catch (signupError) {
      if (signupError instanceof BotHttpError && signupError.status === 400) {
        await client.request("/api/auth?action=login", {
          method: "POST",
          identity,
          body: { email, password }
        });
        return client;
      }
      throw signupError;
    }
  }
}
