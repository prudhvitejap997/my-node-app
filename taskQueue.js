const { EventEmitter } = require("events");

class TaskQueue extends EventEmitter {
  constructor() {
    super();
    this.queue = [];
    this.processing = new Map();
    this.completed = [];
    this.failed = [];
  }

  add(type, payload, priority = 0) {
    const task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      payload,
      priority,
      status: "pending",
      createdAt: new Date(),
      attempts: 0,
    };
    this.queue.push(task);
    this.queue.sort((a, b) => b.priority - a.priority);
    this.emit("taskAdded", task);
    return task.id;
  }

  pick(type) {
    const idx = this.queue.findIndex(
      (t) => t.status === "pending" && (!type || t.type === type)
    );
    if (idx === -1) return null;
    const task = this.queue.splice(idx, 1)[0];
    task.status = "processing";
    task.startedAt = new Date();
    task.attempts++;
    this.processing.set(task.id, task);
    return task;
  }

  complete(id, result) {
    const task = this.processing.get(id);
    if (!task) return;
    task.status = "completed";
    task.completedAt = new Date();
    task.result = result;
    this.processing.delete(id);
    this.completed.push(task);
    this.emit("taskCompleted", task);
  }

  fail(id, error) {
    const task = this.processing.get(id);
    if (!task) return;
    if (task.attempts < 3) {
      task.status = "pending";
      this.processing.delete(id);
      this.queue.unshift(task);
      this.emit("taskRetry", task);
    } else {
      task.status = "failed";
      task.failedAt = new Date();
      task.error = error.message;
      this.processing.delete(id);
      this.failed.push(task);
      this.emit("taskFailed", task);
    }
  }

  stats() {
    return {
      pending: this.queue.length,
      processing: this.processing.size,
      completed: this.completed.length,
      failed: this.failed.length,
    };
  }
}

module.exports = new TaskQueue();
