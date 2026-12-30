import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(FavoritesService);
  });

  it('stores the selected driver and team across service instances', () => {
    service.selectDriver('driver_1');
    service.selectTeam('team_1');

    expect(service.favoriteDriverId()).toBe('driver_1');
    expect(service.favoriteTeamId()).toBe('team_1');

    const restoredService = new FavoritesService();
    expect(restoredService.favoriteDriverId()).toBe('driver_1');
    expect(restoredService.favoriteTeamId()).toBe('team_1');
  });

  it('clears either favorite when selection is empty', () => {
    service.selectDriver('driver_1');
    service.selectTeam('team_1');

    service.selectDriver(null);
    service.selectTeam('');

    expect(service.favoriteDriverId()).toBeNull();
    expect(service.favoriteTeamId()).toBeNull();

    const restoredService = new FavoritesService();
    expect(restoredService.favoriteDriverId()).toBeNull();
    expect(restoredService.favoriteTeamId()).toBeNull();
  });
});
