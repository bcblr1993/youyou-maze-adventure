import { STORAGE_KEY } from './constants.js';

export function createDefaultSave() {
  return {
    unlockedLevel: 1,
    starsByLevel: {},
    youyouCostume: 'explorer',
    babaCostume: 'classic',
    parentUnlock: false,
    muted: false,
    bgmEnabled: true,
    seenChapters: {}
  };
}

export class GameStorage {
  constructor(storageObj = null) {
    this.storage =
      storageObj ||
      (typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null);
  }

  load() {
    if (!this.storage) return createDefaultSave();
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSave();
      return { ...createDefaultSave(), ...JSON.parse(raw) };
    } catch {
      return createDefaultSave();
    }
  }

  save(data) {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota / private mode errors gracefully
    }
  }
}
