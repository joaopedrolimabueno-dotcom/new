import { Usuario } from '../types/types';
import { storageAdapter } from './storageAdapter';

const AUTH_USER_KEY = 'obra_gestor_user';
const AUTH_TIMESTAMP_KEY = 'obra_gestor_auth_timestamp';
const CACHE_DURATION = 24 * 60 * 60 * 1000;

export const authStorage = {
  saveUser: (user: Usuario): void => {
    try {
      storageAdapter.setItem(AUTH_USER_KEY, JSON.stringify(user));
      storageAdapter.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
      console.log('[AuthStorage] User saved successfully');
    } catch (error) {
      console.error('[AuthStorage] Error saving user:', error);
    }
  },

  getUser: (): Usuario | null => {
    try {
      const userJson = storageAdapter.getItem(AUTH_USER_KEY);
      const timestamp = storageAdapter.getItem(AUTH_TIMESTAMP_KEY);

      if (!userJson || !timestamp) {
        return null;
      }

      const timeDiff = Date.now() - parseInt(timestamp, 10);
      if (timeDiff > CACHE_DURATION) {
        console.log('[AuthStorage] Cache expired, clearing user');
        authStorage.clearUser();
        return null;
      }

      const user = JSON.parse(userJson);
      console.log('[AuthStorage] User retrieved from cache:', user.email);
      return user;
    } catch (error) {
      console.error('[AuthStorage] Error retrieving user:', error);
      return null;
    }
  },

  clearUser: (): void => {
    try {
      storageAdapter.removeItem(AUTH_USER_KEY);
      storageAdapter.removeItem(AUTH_TIMESTAMP_KEY);
      console.log('[AuthStorage] User cache cleared');
    } catch (error) {
      console.error('[AuthStorage] Error clearing user:', error);
    }
  },

  hasValidCache: (): boolean => {
    try {
      const timestamp = storageAdapter.getItem(AUTH_TIMESTAMP_KEY);
      if (!timestamp) return false;

      const timeDiff = Date.now() - parseInt(timestamp, 10);
      return timeDiff <= CACHE_DURATION;
    } catch (error) {
      return false;
    }
  },

  updateTimestamp: (): void => {
    try {
      storageAdapter.setItem(AUTH_TIMESTAMP_KEY, Date.now().toString());
      console.log('[AuthStorage] Timestamp updated');
    } catch (error) {
      console.error('[AuthStorage] Error updating timestamp:', error);
    }
  }
};
