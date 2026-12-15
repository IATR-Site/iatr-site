import * as migration_20261201_230322_initial from './20261201_230322_initial';
import * as migration_20261215_234840_members from './20261215_234840_members';
import * as migration_20261215_235500_enable_rls from './20261215_235500_enable_rls';

export const migrations = [
  {
    up: migration_20261201_230322_initial.up,
    down: migration_20261201_230322_initial.down,
    name: '20261201_230322_initial',
  },
  {
    up: migration_20261215_234840_members.up,
    down: migration_20261215_234840_members.down,
    name: '20261215_234840_members'
  },
  {
    up: migration_20261215_235500_enable_rls.up,
    down: migration_20261215_235500_enable_rls.down,
    name: '20261215_235500_enable_rls',
  },
];
