const scheduler = require("./scheduler");
const producer = require("./taskProducer");
const queue = require("./taskQueue");

queue.on("taskAdded", (t) => {});
queue.on("taskCompleted", () => {});
queue.on("taskRetry", (t) => console.log(`[Queue] Retrying task ${t.id} (attempt ${t.attempts})`));
queue.on("taskFailed", (t) => console.error(`[Queue] Task ${t.id} permanently failed: ${t.error}`));

console.log("=== Task Scheduler Starting ===\n");

scheduler.start();
producer.start(3000);

process.on("SIGINT", () => {
  console.log("\n[Shutdown] Final stats:", queue.stats());
  process.exit(0);
});
