#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import { Shmaker } from './core/Shmaker';

const shmaker = new Shmaker();

program
  .name('shmaker')
  .description('Shmaker Dev - A powerful Node.js/TypeScript project structure generator')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize a new project structure')
  .action(async () => {
    try {
      await shmaker.init();
    } catch (error) {
      console.error(chalk.red('❌ Initialization failed:'), error);
      process.exit(1);
    }
  });

program
  .command('test')
  .description('Test if project structure matches configuration')
  .action(async () => {
    try {
      await shmaker.testStructure();
    } catch (error) {
      console.error(chalk.red('❌ Structure test failed:'), error);
      process.exit(1);
    }
  });

program
  .command('generate <type> <name>')
  .description('Generate a new component (controller, model, route, middleware, service)')
  .action(async (type: string, name: string) => {
    const validTypes = ['controller', 'model', 'route', 'middleware', 'service'];
    
    if (!validTypes.includes(type)) {
      console.log(chalk.red(`❌ Invalid type: ${type}. Valid types are: ${validTypes.join(', ')}`));
      process.exit(1);
    }

    if (!name || name.length === 0) {
      console.log(chalk.red('❌ Component name is required'));
      process.exit(1);
    }

    try {
      await shmaker.generateComponent(type as any, name);
    } catch (error) {
      console.error(chalk.red(`❌ Failed to generate ${type}:`), error);
      process.exit(1);
    }
  });

program
  .command('migrate <name>')
  .description('Create a new database migration (Laravel-like)')
  .action(async (name: string) => {
    console.log(chalk.yellow('🚧 Migration feature coming soon!'));
    // Implementation for migrations would go here
  });

program
  .command('list')
  .description('List all available commands and components')
  .action(() => {
    console.log(chalk.blue('📋 Available Shmaker Commands:\n'));
    
    console.log(chalk.white('Project Management:'));
    console.log('  shmaker init           - Initialize new project');
    console.log('  shmaker test           - Test project structure\n');
    
    console.log(chalk.white('Component Generation:'));
    console.log('  shmaker generate controller <name>');
    console.log('  shmaker generate model <name>');
    console.log('  shmaker generate route <name>');
    console.log('  shmaker generate middleware <name>');
    console.log('  shmaker generate service <name>\n');
    
    console.log(chalk.white('Database:'));
    console.log('  shmaker migrate <name> - Create new migration\n');
    
    console.log(chalk.white('Information:'));
    console.log('  shmaker list           - Show this help');
    console.log('  shmaker --help         - Show detailed help');
  });

// Handle unknown commands
program.on('command:*', () => {
  console.log(chalk.red(`❌ Invalid command: ${program.args.join(' ')}`));
  console.log(`See 'shmaker --help' for available commands.`);
  process.exit(1);
});

program.parse();