import { Queue } from "bullmq";

const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";

export const bookingQueue = new Queue("booking-requests", {
  connection: {
    url: redisUrl
  }
});
