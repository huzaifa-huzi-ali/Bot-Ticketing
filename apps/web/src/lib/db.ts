type PrismaClientLike = {
  $connect?: () => Promise<void>;
  $disconnect?: () => Promise<void>;
};

declare global {
  var prisma: PrismaClientLike | undefined;
}

// This stays intentionally lightweight until `pnpm exec prisma generate` runs successfully.
export const db: PrismaClientLike = globalThis.prisma ?? {};

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = db;
}
