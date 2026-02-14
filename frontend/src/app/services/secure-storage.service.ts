import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SecureStorageService {
  private isCordova = typeof window !== 'undefined' && !!window.cordova;

  async set(key: string, value: string) {
    if (!this.isCordova || !(window as any).cordova) {
      localStorage.setItem(key, value);
      return;
    }

    const secureStorage = await this.getSecureStorage();
    if (secureStorage) {
      await new Promise<void>((resolve, reject) => {
        secureStorage.set(resolve, reject, key, value);
      });
      return;
    }

    localStorage.setItem(key, value);
  }

  async get(key: string): Promise<string | null> {
    if (!this.isCordova || !(window as any).cordova) {
      return localStorage.getItem(key);
    }

    const secureStorage = await this.getSecureStorage();
    if (secureStorage) {
      return await new Promise<string | null>((resolve) => {
        secureStorage.get((value: string) => resolve(value), () => resolve(null), key);
      });
    }

    return localStorage.getItem(key);
  }

  async remove(key: string) {
    if (!this.isCordova || !(window as any).cordova) {
      localStorage.removeItem(key);
      return;
    }

    const secureStorage = await this.getSecureStorage();
    if (secureStorage) {
      await new Promise<void>((resolve, reject) => {
        secureStorage.remove(resolve, reject, key);
      });
      return;
    }

    localStorage.removeItem(key);
  }

  private async getSecureStorage(): Promise<any | null> {
    const storageFactory = (window as any).SecureStorage || (window as any).cordova?.plugins?.SecureStorage;
    if (!storageFactory) return null;

    return await new Promise((resolve) => {
      const storage = new storageFactory(
        () => resolve(storage),
        () => resolve(null),
        'community_app_storage',
      );
    });
  }
}