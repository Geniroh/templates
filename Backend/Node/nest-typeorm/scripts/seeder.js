/* eslint-disable @typescript-eslint/no-var-requires */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const command = process.argv[2];
const name = process.argv[3];

const commands = {
  create: () => {
    if (!name) {
      console.error('Error: Seeder name is required');
      console.log('Usage: npm run seed:create <SeederName>');
      process.exit(1);
    }
    // Ensure the seeds directory exists
    const seedsDir = path.resolve(__dirname, '../src/module/database/seeds');
    if (!fs.existsSync(seedsDir)) {
      fs.mkdirSync(seedsDir, { recursive: true });
      console.log(`Created directory: ${seedsDir}`);
    }
    return `env-cmd ts-node -r tsconfig-paths/register ./node_modules/typeorm-extension/bin/cli.cjs seed:create --root src/module/database/seeds --name ${name}`;
  },
  run: () => {
    return `env-cmd ts-node -r tsconfig-paths/register ./node_modules/typeorm-extension/bin/cli.cjs seed:run --dataSource src/module/database/data-source.ts`;
  },
};

if (!commands[command]) {
  console.error(`Error: Unknown command "${command}"`);
  console.log('Available commands: create, run');
  process.exit(1);
}

try {
  execSync(commands[command](), { stdio: 'inherit' });
} catch (error) {
  process.exit(1);
}
