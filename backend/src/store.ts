import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialState } from './seed.js';
import type { CloudDeployState } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DEFAULT_DB_PATH = resolve(__dirname, '../data/db.json');

export class StateStore {
  private readonly filePath: string;
  private state: CloudDeployState;

  constructor(filePath = process.env.DATA_FILE || DEFAULT_DB_PATH) {
    this.filePath = filePath;
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): CloudDeployState {
    try {
      if (existsSync(this.filePath)) {
        const raw = readFileSync(this.filePath, 'utf8');
        return JSON.parse(raw) as CloudDeployState;
      }
    } catch (error) {
      console.warn('[store] Failed to load existing state file, resetting to seed:', error);
    }

    const seeded = createInitialState();
    this.persist(seeded);
    return seeded;
  }

  private persist(nextState: CloudDeployState): void {
    const dir = dirname(this.filePath);
    mkdirSync(dir, { recursive: true });
    const tmpPath = `${this.filePath}.tmp`;
    writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf8');
    renameSync(tmpPath, this.filePath);
  }

  getState(): CloudDeployState {
    return this.state;
  }

  update(mutator: (current: CloudDeployState) => void): CloudDeployState {
    mutator(this.state);
    this.persist(this.state);
    return this.state;
  }
}

export function formatTimeNow(): string {
  return new Date().toTimeString().slice(0, 8);
}

export function formatDateTimeNow(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}
