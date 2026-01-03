/* eslint-disable @typescript-eslint/no-var-requires */
const { execSync } = require('child_process');
const path = require('path');

const command = process.argv[2];
const name = process.argv[3];

if (!name) {
  console.error('Error: Migration name is required');
  console.log(
    'Usage: node scripts/migration.js [create|generate] <MigrationName>',
  );
  process.exit(1);
}

const migrationsPath = path.join(
  'src',
  'module',
  'database',
  'migrations',
  name,
);

const commands = {
  create: `npm run typeorm -- migration:create ${migrationsPath}`,
  generate: `env-cmd npm run typeorm -- migration:generate ${migrationsPath} --dataSource src/module/database/data-source.ts`,
};

if (!commands[command]) {
  console.error(`Error: Unknown command "${command}"`);
  console.log('Available commands: create, generate');
  process.exit(1);
}

try {
  execSync(commands[command], { stdio: 'inherit' });
} catch (error) {
  process.exit(1);
}
