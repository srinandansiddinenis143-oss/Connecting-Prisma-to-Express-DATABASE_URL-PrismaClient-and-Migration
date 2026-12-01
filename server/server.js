// Express entry point: connects to PostgreSQL through Prisma, then starts listening.
import "dotenv/config"; // loads DATABASE_URL from .env before anything reads process.env
import express from "express";
import cors from "cors";
import threadsRouter from "./routes/threads.js";
import prisma from "./prisma/client.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/threads", threadsRouter);

const PORT = 3001;

async function start() {
  try {
    // Connect first: if DATABASE_URL is wrong, fail loudly instead of serving requests.
    await prisma.$connect();
    console.log("✅ Prisma connected to PostgreSQL");

    app.listen(PORT, () => {
      console.log(`✅ Threadbase API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Prisma could not connect. Check DATABASE_URL in server/.env");
    console.error(error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

// Close the connection pool cleanly on Ctrl+C or a container stop.
async function shutdown() {
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

start();
