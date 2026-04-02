import { PrismaClient, AccountStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const users = [
    { name: "Alice Analyst", email: "alice@ticketing-lab.local" },
    { name: "Bob Booker", email: "bob@ticketing-lab.local" },
    { name: "Admin User", email: "admin@ticketing-lab.local" }
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        passwordHash: "bootstrap-placeholder-hash",
        accountStatus: AccountStatus.ACTIVE
      }
    });
  }

  await prisma.event.createMany({
    data: [
      {
        title: "Mock Stadium Concert",
        venue: "Arena One",
        eventDate: new Date("2026-06-15T19:30:00Z"),
        totalTickets: 500,
        availableTickets: 500
      },
      {
        title: "Championship Final",
        venue: "National Dome",
        eventDate: new Date("2026-07-02T18:00:00Z"),
        totalTickets: 350,
        availableTickets: 350
      }
    ],
    skipDuplicates: true
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
