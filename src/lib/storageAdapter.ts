type StorageType = 'localStorage' | 'sessionStorage' | 'memory';

class StorageAdapter {
  private storageType: StorageType;
  private memoryStorage: Map<string, string>;
  private storageAvailability: {
    localStorage: boolean;
    sessionStorage: boolean;
  };

  constructor() {
    this.memoryStorage = new Map();
    this.storageAvailability = {
      localStorage: this.testStorage('localStorage'),
      sessionStorage: this.testStorage('sessionStorage')
    };

    this.storageType = this.determineStorageType();

    console.log('[StorageAdapter] Initialized with:', {
      type: this.storageType,
      availability: this.storageAvailability,
      isBoltEnvironment: this.isBoltEnvironment()
    });
  }

  private isBoltEnvironment(): boolean {
    try {
      return window.location.hostname.includes('bolt.new') ||
             window.location.hostname.includes('stackblitz');
    } catch {
      return false;
    }
  }

  private testStorage(type: 'localStorage' | 'sessionStorage'): boolean {
    try {
      const storage = window[type];
      const testKey = '__storage_test__';
      storage.setItem(testKey, 'test');
      storage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn(`[StorageAdapter] ${type} is not available:`, e);
      return false;
    }
  }

  private determineStorageType(): StorageType {
    if (this.storageAvailability.localStorage) {
      return 'localStorage';
    }
    if (this.storageAvailability.sessionStorage) {
      console.warn('[StorageAdapter] localStorage unavailable, using sessionStorage');
      return 'sessionStorage';
    }
    console.warn('[StorageAdapter] No browser storage available, using memory storage (will not persist)');
    return 'memory';
  }

  getItem(key: string): string | null {
    try {
      switch (this.storageType) {
        case 'localStorage':
          return window.localStorage.getItem(key);
        case 'sessionStorage':
          return window.sessionStorage.getItem(key);
        case 'memory':
          return this.memoryStorage.get(key) || null;
      }
    } catch (error) {
      console.error('[StorageAdapter] Error getting item:', error);
      if (this.storageType !== 'memory') {
        console.warn('[StorageAdapter] Falling back to memory storage');
        this.storageType = 'memory';
        return this.memoryStorage.get(key) || null;
      }
      return null;
    }
  }

  setItem(key: string, value: string): void {
    try {
      switch (this.storageType) {
        case 'localStorage':
          window.localStorage.setItem(key, value);
          break;
        case 'sessionStorage':
          window.sessionStorage.setItem(key, value);
          break;
        case 'memory':
          this.memoryStorage.set(key, value);
          break;
      }
    } catch (error) {
      console.error('[StorageAdapter] Error setting item:', error);
      if (this.storageType !== 'memory') {
        console.warn('[StorageAdapter] Falling back to memory storage');
        this.storageType = 'memory';
        this.memoryStorage.set(key, value);
      }
    }
  }

  removeItem(key: string): void {
    try {
      switch (this.storageType) {
        case 'localStorage':
          window.localStorage.removeItem(key);
          break;
        case 'sessionStorage':
          window.sessionStorage.removeItem(key);
          break;
        case 'memory':
          this.memoryStorage.delete(key);
          break;
      }
    } catch (error) {
      console.error('[StorageAdapter] Error removing item:', error);
      if (this.storageType !== 'memory') {
        this.storageType = 'memory';
        this.memoryStorage.delete(key);
      }
    }
  }

  clear(): void {
    try {
      switch (this.storageType) {
        case 'localStorage':
          window.localStorage.clear();
          break;
        case 'sessionStorage':
          window.sessionStorage.clear();
          break;
        case 'memory':
          this.memoryStorage.clear();
          break;
      }
    } catch (error) {
      console.error('[StorageAdapter] Error clearing storage:', error);
      if (this.storageType !== 'memory') {
        this.storageType = 'memory';
        this.memoryStorage.clear();
      }
    }
  }

  getStorageType(): StorageType {
    return this.storageType;
  }

  isPersistent(): boolean {
    return this.storageType !== 'memory';
  }
}

export const storageAdapter = new StorageAdapter();
