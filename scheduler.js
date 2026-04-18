const cron = require("node-cron");
const emailWorker = require("./workers/emailWorker");
const reportWorker = require("./workers/reportWorker");
const cleanupWorker = require("./workers/cleanupWorker");
const queue = require("./taskQueue");

function start() {
  // Email worker — every 5 seconds, drains all pending email tasks
  cron.schedule("*/5 * * * * *", async () => {
    let task;
    while ((task = queue.queue.find((t) => t.type === "email" && t.status === "pending"))) {
      await emailWorker.run();
    }
  });

  // Report worker — every 10 seconds
  cron.schedule("*/10 * * * * *", async () => {
    await reportWorker.run();
  });

  // Cleanup worker — every 30 seconds
  cron.schedule("*/30 * * * * *", async () => {
    await cleanupWorker.run();
  });

  // Stats printer — every 15 seconds
  cron.schedule("*/15 * * * * *", () => {
    const s = queue.stats();
    console.log(
      `\n[Stats] pending=${s.pending} | processing=${s.processing} | completed=${s.completed} | failed=${s.failed}\n`
    );
  });

  console.log("[Scheduler] All jobs registered and running.");
}

module.exports = { start };
