import { Injectable, signal } from '@angular/core';

const DRIVER_FAVORITE_KEY = 'apex.favoriteDriverId';
const TEAM_FAVORITE_KEY = 'apex.favoriteTeamId';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly favoriteDriverId = signal<string | null>(null);
  readonly favoriteTeamId = signal<string | null>(null);
  private readonly storage: Storage | null;

  constructor() {
    this.storage = this.getStorage();
    this.favoriteDriverId.set(this.readFavorite(DRIVER_FAVORITE_KEY));
    this.favoriteTeamId.set(this.readFavorite(TEAM_FAVORITE_KEY));
  }

  selectDriver(driverId: string | null): void {
    const favoriteId = driverId || null;
    this.writeFavorite(DRIVER_FAVORITE_KEY, favoriteId);
    this.favoriteDriverId.set(favoriteId);
  }

  selectTeam(teamId: string | null): void {
    const favoriteId = teamId || null;
    this.writeFavorite(TEAM_FAVORITE_KEY, favoriteId);
    this.favoriteTeamId.set(favoriteId);
  }

  private getStorage(): Storage | null {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage;
    } catch (error) {
      throw new Error('Could not access browser storage for favorites.', { cause: error });
    }
  }

  private readFavorite(key: string): string | null {
    if (!this.storage) {
      return null;
    }

    try {
      return this.storage.getItem(key) || null;
    } catch (error) {
      throw new Error('Could not load saved favorites from browser storage.', { cause: error });
    }
  }

  private writeFavorite(key: string, favoriteId: string | null): void {
    if (!this.storage) {
      throw new Error('Browser storage is not available to save favorite selections.');
    }

    try {
      if (favoriteId) {
        this.storage.setItem(key, favoriteId);
      } else {
        this.storage.removeItem(key);
      }
    } catch (error) {
      throw new Error('Could not save favorite selections to browser storage.', { cause: error });
    }
  }
}
