export interface Task {
    id: string;
    text: string;
    start: string;   // ISO yyyy-mm-dd
    end: string;     // ISO yyyy-mm-dd
    completed: boolean;
    createdAt: number; // Date.now()
}

export interface TaskManager {
    addTask(text: string, start: string, end: string): Task;
    toggleDone(id: string): void;
    removeTask(id: string): void;
    markAll(): void;
    removeCompleted(): void;
    clearAll(): void;
    getAll(): Task[];
}
