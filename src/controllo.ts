// controllo.ts
import { TaskMap } from './mappa.js';
import { TaskList } from './lista.js';
import type { TaskManager } from './types.js';

let taskManager: TaskManager = new TaskMap(); // default: Mappa

export function useMap(): void {
    taskManager = new TaskMap();
}
export function useList(): void {
    taskManager = new TaskList();
}
export function getManager(): TaskManager {
    return taskManager;
}
