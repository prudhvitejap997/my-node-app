const queue = require("./taskQueue");

const emailTemplates = [
  { to: "alice@example.com", subject: "Welcome!", body: "Thanks for joining." },
  { to: "bob@example.com", subject: "Invoice #1042", body: "Your invoice is ready." },
  { to: "carol@example.com", subject: "Password Reset", body: "Click to reset." },
];

const reportTypes = ["sales", "inventory", "user-activity", "error-summary"];
const cleanupTargets = ["tmp-files", "expired-sessions", "old-logs", "stale-cache"];

function enqueueRandom() {
  const rand = Math.random();

  if (rand < 0.5) {
    const t = emailTemplates[Math.floor(Math.random() * emailTemplates.length)];
    const id = queue.add("email", t, 1);
    console.log(`[Producer] Queued email task ${id}: ${t.subject}`);
  } else if (rand < 0.8) {
    const reportType = reportTypes[Math.floor(Math.random() * reportTypes.length)];
    const id = queue.add("report", { reportType, dateRange: "last-7-days" }, 2);
    console.log(`[Producer] Queued report task ${id}: ${reportType}`);
  } else {
    const target = cleanupTargets[Math.floor(Math.random() * cleanupTargets.length)];
    const id = queue.add("cleanup", { target, olderThanDays: 7 }, 0);
    console.log(`[Producer] Queued cleanup task ${id}: ${target}`);
  }
}

function start(intervalMs = 3000) {
  console.log(`[Producer] Emitting tasks every ${intervalMs}ms...`);
  setInterval(enqueueRandom, intervalMs);
  // Seed a few tasks immediately on startup
  for (let i = 0; i < 3; i++) enqueueRandom();
}

module.exports = { start };
