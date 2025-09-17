// main.ts
import { useMap, useList, getManager } from './controllo.js';
import type { Task } from './types.js';

/* ===== Tipi globali per Bootstrap (niente globals.d.ts) ===== */
declare global {
    interface Window {
        bootstrap?: {
            Tooltip: new (el: Element, opts?: any) => {
                hide: () => void;
                dispose: () => void;
                setContent?: (obj: Record<string, string>) => void;
            };
        };
    }
}

/* =======================
   Tooltips robusti (PRIMA di tutto)
   ======================= */
const tooltipDelegate = window.bootstrap?.Tooltip
    ? new window.bootstrap.Tooltip(document.body, {
        selector: '[data-bs-toggle="tooltip"]',
        trigger: 'hover focus',
        container: 'body',
        boundary: 'window'
    })
    : null as unknown as null;

// Nasconde e smonta il tooltip associato a un elemento
function hideTooltipFor(el: HTMLElement | null): void {
    if (!window.bootstrap?.Tooltip || !el) return;
    const inst = (window as any).bootstrap.Tooltip.getInstance(el);
    if (inst) {
        inst.hide();
        el.addEventListener('hidden.bs.tooltip', () => inst.dispose(), { once: true });
    }
    el.blur();
}

// Prima di qualsiasi click chiudi e pulisci
document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    const btn = target?.closest('.complete-btn, .delete-btn, [data-bs-toggle="tooltip"]') as HTMLElement | null;
    if (btn) hideTooltipFor(btn);
    document.querySelectorAll<HTMLElement>('.tooltip.show').forEach(n => n.remove());
}, true);

/* =======================
   Stato UI (filtri, ricerca, ordinamento)
   ======================= */
let currentFilter: 'all' | 'todo' | 'done' = 'all';
let currentSort: 'desc' | 'asc' = 'desc';
let searchQuery = '';

/* =======================
   Riferimenti DOM
   ======================= */
const form = document.getElementById('taskForm') as HTMLFormElement;
const input = document.getElementById('taskInput') as HTMLInputElement;
const startDate = document.getElementById('startDate') as HTMLInputElement;
const endDate = document.getElementById('endDate') as HTMLInputElement;
const list = document.getElementById('taskList') as HTMLUListElement;
const counter = document.getElementById('counter') as HTMLDivElement;
const emptyState = document.getElementById('emptyState') as HTMLDivElement;

const filterBtn = document.getElementById('filterBtn') as HTMLButtonElement | null;
const sortBtn = document.getElementById('sortBtn') as HTMLButtonElement | null;
const searchInput = document.getElementById('searchInput') as HTMLInputElement | null;

const markAllBtn = document.getElementById('markAllBtn') as HTMLButtonElement | null;
const removeCompletedBtn = document.getElementById('removeCompletedBtn') as HTMLButtonElement | null;
const clearAllBtn = document.getElementById('clearAllBtn') as HTMLButtonElement | null;

const modeSwitch = document.getElementById('modeSwitch') as HTMLInputElement | null;

/* =======================
   Utils
   ======================= */
function formatDate(iso: string): string {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
}
function clearValidation(): void {
    [input, startDate, endDate].forEach(el => el.classList.remove('is-invalid', 'is-valid'));
}
function markInvalid(el: HTMLElement, message?: string): void {
    el.classList.add('is-invalid');
    const fb = el.nextElementSibling as HTMLElement | null;
    if (fb && fb.classList.contains('invalid-feedback') && message) fb.textContent = message;
}

// Con delega attiva non creiamo istanze manuali
function initTooltip(_el: HTMLElement): void { /* noop */ }

// Aggiorna il contenuto del tooltip se esiste già un'istanza
function refreshTooltip(el: HTMLElement | null): void {
    if (!window.bootstrap?.Tooltip || !el) return;
    const inst = (window as any).bootstrap.Tooltip.getInstance(el);
    const title = el.getAttribute('data-bs-title') || el.getAttribute('title') || '';
    if (inst && typeof inst.setContent === 'function') {
        inst.setContent({ '.tooltip-inner': title });
    }
}

function updateFilterBtnUI(): void {
    if (!filterBtn) return;
    if (currentFilter === 'all') {
        filterBtn.className = 'btn btn-outline-secondary';
        filterBtn.innerHTML = '<i class="bi bi-funnel me-1"></i><span class="filter-label">Mostra: Tutte</span>';
    } else if (currentFilter === 'todo') {
        filterBtn.className = 'btn btn-outline-primary';
        filterBtn.innerHTML = '<i class="bi bi-funnel me-1"></i><span class="filter-label">Mostra: Non completate</span>';
    } else {
        filterBtn.className = 'btn btn-outline-success';
        filterBtn.innerHTML = '<i class="bi bi-funnel me-1"></i><span class="filter-label">Mostra: Completate</span>';
    }
    refreshTooltip(filterBtn);
}
function updateSortBtnUI(): void {
    if (!sortBtn) return;
    if (currentSort === 'desc') {
        sortBtn.className = 'btn btn-outline-secondary';
        sortBtn.innerHTML = '<i class="bi bi-sort-down me-1"></i><span class="sort-label">Ordina: Nuove → Vecchie</span>';
        sortBtn.setAttribute('data-bs-title', 'Ordina per data: più recenti prima');
    } else {
        sortBtn.className = 'btn btn-outline-secondary';
        sortBtn.innerHTML = '<i class="bi bi-sort-up me-1"></i><span class="sort-label">Ordina: Vecchie → Nuove</span>';
        sortBtn.setAttribute('data-bs-title', 'Ordina per data: più vecchie prima');
    }
    refreshTooltip(sortBtn);
}
function cycleFilter(): void {
    currentFilter = currentFilter === 'all' ? 'todo'
        : currentFilter === 'todo' ? 'done'
            : 'all';
    updateFilterBtnUI();
    render();
}
function cycleSort(): void {
    currentSort = currentSort === 'desc' ? 'asc' : 'desc';
    updateSortBtnUI();
    render();
}

/* =======================
   Event Listeners
   ======================= */
[input, startDate, endDate].forEach(el => {
    el.addEventListener('input', () => el.classList.remove('is-invalid'));
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearValidation();

    const text = input.value.trim();
    const start = startDate.value;
    const end = endDate.value;

    let valid = true;
    if (!text) { markInvalid(input, 'Inserisci un titolo.'); valid = false; }
    if (!start) { markInvalid(startDate, 'Serve la data di inizio.'); valid = false; }
    if (!end) { markInvalid(endDate, 'Serve la data di fine.'); valid = false; }
    if (valid && end < start) {
        markInvalid(endDate, 'La fine deve essere uguale o successiva all’inizio.');
        valid = false;
    }
    if (!valid) return;

    getManager().addTask(text, start, end);

    form.reset();
    input.focus();
    render();
});

filterBtn?.addEventListener('click', cycleFilter);
sortBtn?.addEventListener('click', cycleSort);

searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    render();
});

markAllBtn?.addEventListener('click', () => { getManager().markAll(); render(); });
removeCompletedBtn?.addEventListener('click', () => { getManager().removeCompleted(); render(); });
clearAllBtn?.addEventListener('click', () => { getManager().clearAll(); render(); });

// Event delegation su lista
list.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    const completeBtn = target?.closest('.complete-btn') as HTMLButtonElement | null;
    if (completeBtn) {
        hideTooltipFor(completeBtn);
        const li = completeBtn.closest('li') as HTMLLIElement | null;
        const id = li?.dataset?.id;
        if (id) getManager().toggleDone(id);
        render();
        return;
    }
    const deleteBtn = target?.closest('.delete-btn') as HTMLButtonElement | null;
    if (deleteBtn) {
        hideTooltipFor(deleteBtn);
        const li = deleteBtn.closest('li') as HTMLLIElement | null;
        const id = li?.dataset?.id;
        if (id) getManager().removeTask(id);
        render();
    }
});

// Switch Lista/Mappa
modeSwitch?.addEventListener('change', () => {
    const label = document.querySelector('.mode-label') as HTMLElement | null;
    const icon = modeSwitch.nextElementSibling?.querySelector('i') as HTMLElement | null;

    if (modeSwitch.checked) {
        useMap();
        if (label) label.textContent = 'Mappa';
        if (icon) icon.className = 'bi bi-diagram-3';
    } else {
        useList();
        if (label) label.textContent = 'Lista';
        if (icon) icon.className = 'bi bi-list-ul';
    }
    render();
});

const loadFakeBtn = document.getElementById('loadFakeBtn') as HTMLButtonElement | null;
loadFakeBtn?.addEventListener('click', () => { promises(); });

/* =======================
   Rendering
   ======================= */
function render(): void {
    list.innerHTML = '';

    const q = searchQuery.trim().toLowerCase();
    const items: Task[] = [];
    for (const t of getManager().getAll()) {
        const matchFilter = currentFilter === 'all' ? true : currentFilter === 'todo' ? !t.completed : t.completed;
        const matchSearch = !q || t.text.toLowerCase().includes(q);
        if (matchFilter && matchSearch) items.push(t);
    }

    items.sort((a, b) => {
        const sa = a.start || '';
        const sb = b.start || '';
        if (sa !== sb) return currentSort === 'desc' ? sb.localeCompare(sa) : sa.localeCompare(sb);
        return currentSort === 'desc' ? Number(b.id) - Number(a.id) : Number(a.id) - Number(b.id);
    });

    for (const task of items) {
        renderItem(task);
    }

    const allTasks = getManager().getAll();
    const tot = allTasks.length;
    const done = allTasks.filter(t => t.completed).length;

    counter.innerHTML = tot
        ? `<span class="badge text-bg-primary"><i class="bi bi-check2 me-1"></i>${done} completati</span>
       <span class="badge text-bg-secondary"><i class="bi bi-list-ul me-1"></i>${tot} totali</span>`
        : `<span class="badge text-bg-light text-secondary">Vuoto</span>`;

    emptyState.style.display = items.length ? 'none' : 'block';

    refreshTooltip(filterBtn);
    refreshTooltip(sortBtn);
}

function renderItem(task: Task): void {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.dataset.id = task.id;

    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.flexDirection = 'column';
    left.style.gap = '.2rem';

    const titleRow = document.createElement('div');
    titleRow.style.display = 'flex';
    titleRow.style.alignItems = 'center';
    titleRow.style.gap = '.5rem';

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;
    if (task.completed) text.classList.add('completed');
    titleRow.appendChild(text);

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.innerHTML = `
    <span class="badge text-bg-light border"><i class="bi bi-play-fill me-1"></i>Inizio: ${formatDate(task.start)}</span>
    <span class="badge text-bg-light border"><i class="bi bi-flag me-1"></i>Fine: ${formatDate(task.end)}</span>
  `;

    left.appendChild(titleRow);
    left.appendChild(meta);

    const spacer = document.createElement('div');
    spacer.className = 'flex-grow-1';

    const completeBtn = document.createElement('button');
    completeBtn.type = 'button';
    completeBtn.className = task.completed ? 'btn btn-success complete-btn' : 'btn btn-outline-secondary complete-btn';
    completeBtn.setAttribute('aria-label', task.completed ? 'Segna come incompleto' : 'Segna come completato');
    completeBtn.setAttribute('data-bs-toggle', 'tooltip');
    completeBtn.setAttribute('data-bs-title', task.completed ? 'Segna come incompleto' : 'Segna come completato');
    completeBtn.innerHTML = task.completed ? '<i class="bi bi-check2-circle"></i>' : '<i class="bi bi-check2"></i>';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-light delete-btn';
    delBtn.setAttribute('aria-label', 'Elimina');
    delBtn.setAttribute('data-bs-toggle', 'tooltip');
    delBtn.setAttribute('data-bs-title', 'Elimina');
    delBtn.innerHTML = '<i class="bi bi-x-lg"></i>';

    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.gap = '.5rem';

    li.appendChild(left);
    li.appendChild(spacer);
    li.appendChild(completeBtn);
    li.appendChild(delBtn);

    if (task.completed) {
        li.classList.add('completed-item');
        meta.querySelectorAll('.badge').forEach(b => b.classList.add('badge-done'));
    }

    list.appendChild(li);

    initTooltip(completeBtn);
    initTooltip(delBtn);
}



export async function promises(): Promise<void> {
    try {
        const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=2');
        if (!res.ok) throw new Error('Errore nella fetch: ' + res.status);
        const todos = (await res.json()) as Array<{ title: string }>;

        todos.forEach(todo => {
            const fakeStart = new Date().toISOString().split('T')[0];
            const fakeEnd = fakeStart;
            getManager().addTask(todo.title, fakeStart, fakeEnd);
        });

        render();
    } catch (err) {
        console.error('Errore promises():', err);
    }
}

/* =======================
   Avvio
   ======================= */
updateFilterBtnUI();
updateSortBtnUI();
render();
promises();
