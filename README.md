# 📝 To-Do List — HTML/CSS/TypeScript (Bootstrap)

Applicazione **To-Do List** sviluppata in **TypeScript** (compilato in `dist/`) con **Bootstrap 5** e **Bootstrap Icons**.  
Permette di gestire attività con titolo e date, segnarle come completate, ordinarle, filtrare e cancellarle con interfaccia semplice e animazioni leggere.

---

## 🚀 Funzionalità principali

- ➕ **Aggiunta task** con titolo, data inizio e data fine (validate: `fine ≥ inizio`)
- ✅ **Completa/Incompleta**: toggle con un click
- ❌ **Elimina**: effetto barratura → fade-out → rimozione
- 🔍 **Ricerca live** nei titoli
- 🔄 **Filtro ciclico**: Tutte → Non completate → Completate
- 📅 **Ordinamento**: Nuove → Vecchie o viceversa
- ⚡ **Azioni bulk**: segna tutte completate, rimuovi completate, svuota tutto
- 🔀 **Switch Lista/Mappa**: scegli la struttura dati (Array o Map)
- 📱 **Layout responsive** grazie a Bootstrap
- 🎨 **Stile personalizzato** con sfondo, card centrata e animazioni CSS

---

## 📂 Struttura progetto

```
├── index.html            → markup principale; importa `dist/main.js`
├── style.css             → personalizzazioni grafiche e animazioni
├── src/
│   ├── main.ts           → logica UI: eventi, rendering, filtri/ordinamenti
│   ├── controllo.ts      → gestore centrale: switch Lista/Map
│   ├── lista.ts          → implementazione con Array
│   ├── mappa.ts          → implementazione con Map
│   └── types.ts          → tipi condivisi
└── dist/                 → output JS compilato (`tsc`)
    ├── main.js
    ├── controllo.js
    ├── lista.js
    ├── mappa.js
    └── types.js
```

---

## ▶️ Come avviare

Clona la repository ed entra nella cartella del progetto:

```
git clone https://github.com/FrancescoTria/Esercitazione_To_Do_List_TS.git
cd Esercitazione_To_Do_List
```

Installa le dipendenze e compila TypeScript:

```
npm install
npx tsc --watch
```

Apri `index.html` nel browser (il file referenzia `dist/main.js`). Con `--watch` attivo le modifiche in `src/` ricompilano automaticamente.

In alternativa, per una compilazione singola:

```
npx tsc
```

Ora puoi usare la To-Do List 🚀

---

## 🔧 Configurazione TypeScript

- `tsconfig.json` è configurato per:
  - `rootDir: src` → sorgenti TypeScript
  - `outDir: dist` → output JavaScript con `sourceMap: true`
  - `target: ES2020`, `module: ESNext` (lo script in `index.html` è `type="module"`)

---

## 💡 Note d'uso

- Lo switch Lista/Map è gestito in `src/controllo.ts`. La UI carica sempre `dist/main.js`.
- Non serve un server: apri direttamente `index.html`. Se usi estensioni che bloccano file locali, avvia un semplice server statico.
