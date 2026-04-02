const steps = [
  "Copy .env.example to .env",
  "Run pnpm install",
  "Start PostgreSQL and Redis with docker compose up -d postgres redis",
  "Run pnpm db:migrate",
  "Run pnpm db:seed"
];

for (const [index, step] of steps.entries()) {
  console.log(`${index + 1}. ${step}`);
}
