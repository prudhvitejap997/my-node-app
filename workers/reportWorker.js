const queue = require("../taskQueue");

async function generateReport(task) {
  const { reportType, dateRange } = task.payload;
  await new Promise((r) => setTimeout(r, 600));
  return {
    reportType,
    dateRange,
    rows: Math.floor(Math.random() * 1000) + 1,
    generatedAt: new Date(),
  };
}

async function run() {
  const task = queue.pick("report");
  if (!task) return;
  console.log(`[ReportWorker] Generating: ${task.payload.reportType}`);
  try {
    const result = await generateReport(task);
    queue.complete(task.id, result);
    console.log(`[ReportWorker] Done: ${result.rows} rows — ${task.id}`);
  } catch (err) {
    queue.fail(task.id, err);
    console.warn(`[ReportWorker] Failed: ${err.message}`);
  }
}

module.exports = { run };
