import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

describe('CLI Commands', () => {
  const cliPath = require.resolve('../../src/index.ts');

  describe('help command', () => {
    it('should display help information', async () => {
      const { stdout } = await execAsync(`ts-node ${cliPath} --help`);
      
      expect(stdout).toContain('Usage:');
      expect(stdout).toContain('shmaker init');
      expect(stdout).toContain('shmaker generate');
    });
  });

  describe('list command', () => {
    it('should list all available commands', async () => {
      const { stdout } = await execAsync(`ts-node ${cliPath} list`);
      
      expect(stdout).toContain('Available Shmaker Commands');
      expect(stdout).toContain('shmaker init');
      expect(stdout).toContain('shmaker generate');
      expect(stdout).toContain('shmaker test');
    });
  });

  describe('invalid command', () => {
    it('should show error for invalid command', async () => {
      try {
        await execAsync(`ts-node ${cliPath} invalid-command`);
      } catch (error: any) {
        expect(error.stderr).toContain('Invalid command');
      }
    });
  });
});