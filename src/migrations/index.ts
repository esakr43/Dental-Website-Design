import * as migration_20261202_162814_initial from './20261202_162814_initial';
import * as migration_20261202_164951_map_location from './20261202_164951_map_location';

export const migrations = [
  {
    up: migration_20261202_162814_initial.up,
    down: migration_20261202_162814_initial.down,
    name: '20261202_162814_initial',
  },
  {
    up: migration_20261202_164951_map_location.up,
    down: migration_20261202_164951_map_location.down,
    name: '20261202_164951_map_location'
  },
];
