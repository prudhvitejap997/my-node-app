const queue = require("../taskQueue");

async function runCleanup(task) {
  const { target, olderThanDays } = task.payload;
  await new Promise((r) => setTimeout(r, 200));
  const deleted = Math.floor(Math.random() * 50);
  return { target, olderThanDays, deletedCount: deleted, cleanedAt: new Date() };
}

async function run() {
  const task = queue.pick("cleanup");
  if (!task) return;
  console.log(`[CleanupWorker] Cleaning: ${task.payload.target}`);
  try {
    const result = await runCleanup(task);
    queue.complete(task.id, result);
    console.log(`[CleanupWorker] Done: removed ${result.deletedCount} items`);
  } catch (err) {
    queue.fail(task.id, err);
    console.warn(`[CleanupWorker] Failed: ${err.message}`);
  }
}

module.exports = { run };
