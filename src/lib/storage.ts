import type { StateStorage } from 'zustand/middleware';

export interface StorageRepository<T> {
  getItem(key: string): T | null;
  setItem(key: string, value: T): void;
  removeItem(key: string): void;
  clearPrefix(prefix: string): void;
}

export class LocalStorageRepository<T = string> implements StorageRepository<T> {
  private readonly namespace: string;

  constructor(namespace = 'lifeos') {
    this.namespace = namespace;
  }

  private resolveKey(key: string): string {
    return key.startsWith(`${this.namespace}:`) ? key : `${this.namespace}:${key}`;
  }

  getItem(key: string): T | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(this.resolveKey(key));
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  setItem(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.resolveKey(key), JSON.stringify(value));
    } catch (error) {
      console.error('Lỗi lưu dữ liệu localStorage:', error);
    }
  }

  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(this.resolveKey(key));
    } catch (error) {
      console.error('Lỗi xóa dữ liệu localStorage:', error);
    }
  }

  clearPrefix(prefix: string): void {
    if (typeof window === 'undefined') return;
    const fullPrefix = this.resolveKey(prefix);
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(fullPrefix)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach((k) => window.localStorage.removeItem(k));
  }
}

export const lifeOSRepository = new LocalStorageRepository<unknown>('lifeos_v1');

/**
 * Adapter tương thích chuẩn Zustand persist middleware,
 * tách biệt khỏi localStorage trực tiếp để dễ thay bằng API/IndexedDB về sau.
 */
export function createRepositoryStateStorage(): StateStorage {
  return {
    getItem: (name: string): string | null => {
      if (typeof window === 'undefined') return null;
      try {
        return window.localStorage.getItem(`lifeos_v1:${name}`);
      } catch {
        return null;
      }
    },
    setItem: (name: string, value: string): void => {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(`lifeos_v1:${name}`, value);
      } catch (error) {
        console.error('Không thể ghi state vào repository:', error);
      }
    },
    removeItem: (name: string): void => {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.removeItem(`lifeos_v1:${name}`);
      } catch (error) {
        console.error('Không thể xóa state trong repository:', error);
      }
    },
  };
}
