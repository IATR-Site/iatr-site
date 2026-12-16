import * as migration_20261201_230322_initial from './20261201_230322_initial';
import * as migration_20261215_234840_members from './20261215_234840_members';
import * as migration_20261215_235500_enable_rls from './20261215_235500_enable_rls';
import * as migration_20261216_054254_frontend_blocks_and_navigation from './20261216_054254_frontend_blocks_and_navigation';
import * as migration_20261216_204745_storage_prefix_fields from './20261216_204745_storage_prefix_fields';

export const migrations = [
  {
    up: migration_20261201_230322_initial.up,
    down: migration_20261201_230322_initial.down,
    name: '20261201_230322_initial',
  },
  {
    up: migration_20261215_234840_members.up,
    down: migration_20261215_234840_members.down,
    name: '20261215_234840_members',
  },
  {
    up: migration_20261215_235500_enable_rls.up,
    down: migration_20261215_235500_enable_rls.down,
    name: '20261215_235500_enable_rls',
  },
  {
    up: migration_20261216_054254_frontend_blocks_and_navigation.up,
    down: migration_20261216_054254_frontend_blocks_and_navigation.down,
    name: '20261216_054254_frontend_blocks_and_navigation',
  },
  {
    up: migration_20261216_204745_storage_prefix_fields.up,
    down: migration_20261216_204745_storage_prefix_fields.down,
    name: '20261216_204745_storage_prefix_fields'
  },
];
