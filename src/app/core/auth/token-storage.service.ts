import { Injectable } from '@angular/core';
import { AuthSession } from '../models/auth.model';

const SESSION_KEY = 'esyrent.session';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  load(): AuthSession | null {
    const rawValue = sessionStorage.getItem(SESSION_KEY);
    if (!rawValue) {
      return null;
    }

    try {
      return JSON.parse(rawValue) as AuthSession;
    } catch {
      this.clear();
      return null;
    }
  }

  save(session: AuthSession): void {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  clear(): void {
    sessionStorage.removeItem(SESSION_KEY);
  }
}
