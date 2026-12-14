import { app } from "./app.js";
import { env } from "./config/env.js";

const server = app.listen(env.PORT, (error?: Error) => {
  // Express 5 also calls this function when starting fails.
  // The "error" handler below prints the real message in that case.
  if (error) {
    return;
  }
  console.log(`Mayura Support API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  console.log(`Health check: http://localhost:${env.PORT}/api/health`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${env.PORT} is already in use. Close the other program or change PORT in .env.`);
  } else {
    console.error("Server failed to start:", error);
  }
  process.exit(1);
});

function shutdown(signal: string): void {
  console.log(`${signal} received. Shutting down...`);
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});
