// lista.ts
import type { Task, TaskManager } from './types.js';

export class TaskList implements TaskManager {
    private tasks: Task[] = [];
    private nextId = 1;

    addTask(text: string, start: string, end: string): Task {
        const id = String(this.nextId++);
        const task: Task = { id, text, start, end, completed: false, createdAt: Date.now() };
        this.tasks.push(task);
        return task;
    }

    toggleDone(id: string): void {
        const t = this.tasks.find(t => t.id === id);
        if (t) t.completed = !t.completed;
    }

    removeTask(id: string): void {
        this.tasks = this.tasks.filter(t => t.id !== id);
    }

    markAll(): void {
        this.tasks.forEach(t => { t.completed = true; });
    }

    removeCompleted(): void {
        this.tasks = this.tasks.filter(t => !t.completed);
    }

    clearAll(): void {
        this.tasks = [];
    }

    getAll(): Task[] {
        return [...this.tasks];
    }
}
