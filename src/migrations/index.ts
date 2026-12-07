import * as migration_20261207_164226_initial from './20261207_164226_initial';
import * as migration_20261207_173527_site_layout from './20261207_173527_site_layout';

export const migrations = [
  {
    up: migration_20261207_164226_initial.up,
    down: migration_20261207_164226_initial.down,
    name: '20261207_164226_initial',
  },
  {
    up: migration_20261207_173527_site_layout.up,
    down: migration_20261207_173527_site_layout.down,
    name: '20261207_173527_site_layout'
  },
];
