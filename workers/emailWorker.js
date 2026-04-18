const queue = require("../taskQueue");

async function processEmail(task) {
  const { to, subject, body } = task.payload;
  await new Promise((r) => setTimeout(r, 300));
  // Simulate occasional failure
  if (Math.random() < 0.1) throw new Error("SMTP timeout");
  return { sent: true, to, subject, timestamp: new Date() };
}

async function run() {
  const task = queue.pick("email");
  if (!task) return;
  console.log(`[EmailWorker] Processing: ${task.payload.subject} → ${task.payload.to}`);
  try {
    const result = await processEmail(task);
    queue.complete(task.id, result);
    console.log(`[EmailWorker] Done: ${task.id}`);
  } catch (err) {
    queue.fail(task.id, err);
    console.warn(`[EmailWorker] Failed (attempt ${task.attempts}): ${err.message}`);
  }
}

module.exports = { run };
