import { z } from "zod";

const webEnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  SESSION_SECRET: z.string().min(16),
  ADMIN_EMAIL: z.string().email()
});

const botEnvSchema = z.object({
  BOT_BASE_URL: z.string().url(),
  BOT_CONCURRENCY: z.coerce.number().int().positive().default(5)
});

export function createWebConfig(env: NodeJS.ProcessEnv) {
  const parsed = webEnvSchema.parse(env);
  return {
    databaseUrl: parsed.DATABASE_URL,
    redisUrl: parsed.REDIS_URL,
    appUrl: parsed.NEXT_PUBLIC_APP_URL,
    sessionSecret: parsed.SESSION_SECRET,
    adminEmail: parsed.ADMIN_EMAIL
  };
}

export function createBotConfig(env: NodeJS.ProcessEnv) {
  const parsed = botEnvSchema.parse({
    BOT_BASE_URL: env.BOT_BASE_URL ?? env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    BOT_CONCURRENCY: env.BOT_CONCURRENCY ?? 5
  });

  return {
    baseUrl: parsed.BOT_BASE_URL,
    concurrency: parsed.BOT_CONCURRENCY
  };
}
