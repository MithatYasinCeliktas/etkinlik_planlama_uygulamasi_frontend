import { Injectable } from '@angular/core';
import { SESSION_STORAGE_KEYS } from '../constants/session-storage.keys';
import { User } from '../models';

@Injectable({ providedIn: 'root' })
export class SessionStorageService {
  persistUser(user: User): void {
    sessionStorage.setItem(SESSION_STORAGE_KEYS.userId, String(user.id));
    sessionStorage.setItem(SESSION_STORAGE_KEYS.email, user.email);
    sessionStorage.setItem(SESSION_STORAGE_KEYS.fullName, user.fullName);
  }

  readUser(): User | null {
    const id = sessionStorage.getItem(SESSION_STORAGE_KEYS.userId);
    const email = sessionStorage.getItem(SESSION_STORAGE_KEYS.email);
    const fullName = sessionStorage.getItem(SESSION_STORAGE_KEYS.fullName);
    if (!id || !email || !fullName) {
      return null;
    }
    return { id: Number(id), email, fullName };
  }

  clearSession(): void {
    sessionStorage.removeItem(SESSION_STORAGE_KEYS.userId);
    sessionStorage.removeItem(SESSION_STORAGE_KEYS.email);
    sessionStorage.removeItem(SESSION_STORAGE_KEYS.fullName);
  }
}
