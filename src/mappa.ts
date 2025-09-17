// mappa.ts
import type { Task, TaskManager } from './types.js';

export class TaskMap implements TaskManager {
    private tasks: Map<string, Task> = new Map();
    private nextId = 1;

    addTask(text: string, start: string, end: string): Task {
        const id = String(this.nextId++);
        const task: Task = { id, text, start, end, completed: false, createdAt: Date.now() };
        this.tasks.set(id, task);
        return task;
    }

    toggleDone(id: string): void {
        const t = this.tasks.get(id);
        if (t) t.completed = !t.completed;
    }

    removeTask(id: string): void {
        this.tasks.delete(id);
    }

    markAll(): void {
        for (const t of this.tasks.values()) t.completed = true;
    }

    removeCompleted(): void {
        for (const [id, t] of this.tasks) if (t.completed) this.tasks.delete(id);
    }

    clearAll(): void {
        this.tasks.clear();
    }

    getAll(): Task[] {
        return Array.from(this.tasks.values());
    }
}
