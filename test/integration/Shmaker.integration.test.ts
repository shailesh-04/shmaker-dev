import { Shmaker } from '../../src/core/Shmaker';
import * as fs from 'fs-extra';
import * as path from 'path';

jest.mock('fs-extra');
jest.mock('child_process');
jest.mock('inquirer');

const mockedFs = fs as jest.Mocked<typeof fs>;

describe('Shmaker Integration', () => {
  let shmaker: Shmaker;

  beforeEach(() => {
    shmaker = new Shmaker();
    jest.clearAllMocks();
    
    // Mock process.cwd to return a test directory
    jest.spyOn(process, 'cwd').mockReturnValue('/test/project');
  });

  describe('init', () => {
    it('should create complete project structure', async () => {
      // Mock inquirer responses
      const inquirer = require('inquirer');
      inquirer.prompt.mockResolvedValue({
        typescript: true,
        src: true,
        projectName: 'test-project',
        description: 'Test project',
        author: 'Test Author',
        database: 'mysql',
        socket: true,
        auth: true
      });

      // Mock file system operations
      mockedFs.writeJson.mockResolvedValue();
      mockedFs.writeFile.mockResolvedValue();
      mockedFs.ensureDir.mockResolvedValue();
      mockedFs.pathExists.mockResolvedValue(false);

      await shmaker.init();

      // Verify shmaker.json was created
      expect(mockedFs.writeJson).toHaveBeenCalledWith(
        '/test/project/shmaker.json',
        expect.any(Object),
        { spaces: 2 }
      );

      // Verify package.json was created
      expect(mockedFs.writeJson).toHaveBeenCalledWith(
        '/test/project/package.json',
        expect.any(Object),
        { spaces: 2 }
      );

      // Verify additional files were created
      expect(mockedFs.writeFile).toHaveBeenCalledWith(
        '/test/project/.env',
        expect.any(String)
      );
      expect(mockedFs.writeFile).toHaveBeenCalledWith(
        '/test/project/.gitignore',
        expect.any(String)
      );
      expect(mockedFs.writeFile).toHaveBeenCalledWith(
        '/test/project/README.md',
        expect.any(String)
      );
    });
  });

  describe('testStructure', () => {
    it('should return matches true when structure is correct', async () => {
      const mockConfig = {
        typescript: true,
        src: true,
        structure: {
          "index": ["index.ts"],
          "config": {
            "index": ["App.ts"]
          }
        }
      };

      mockedFs.pathExists.mockResolvedValue(true);
      mockedFs.readJson.mockResolvedValue(mockConfig);
      mockedFs.readdir
        .mockResolvedValueOnce(['index.ts', 'config'])
        .mockResolvedValueOnce(['App.ts']);

      const result = await shmaker.testStructure();

      expect(result.matches).toBe(true);
      expect(result.missingFiles).toHaveLength(0);
      expect(result.extraFiles).toHaveLength(0);
    });

    it('should detect structure mismatches', async () => {
      const mockConfig = {
        typescript: true,
        src: true,
        structure: {
          "index": ["index.ts"],
          "config": {
            "index": ["App.ts", "Server.ts"]
          }
        }
      };

      mockedFs.pathExists.mockResolvedValue(true);
      mockedFs.readJson.mockResolvedValue(mockConfig);
      mockedFs.readdir
        .mockResolvedValueOnce(['index.ts', 'config'])
        .mockResolvedValueOnce(['App.ts']); // Server.ts is missing

      const result = await shmaker.testStructure();

      expect(result.matches).toBe(false);
      expect(result.missingFiles).toContain('config/Server.ts');
    });
  });

  describe('generateComponent', () => {
    beforeEach(() => {
      const mockConfig = {
        typescript: true,
        src: true,
        structure: {
          controllers: { index: [] },
          models: { index: [] },
          routers: { index: [] },
          middlewares: { index: [] },
          services: { index: [] }
        }
      };

      mockedFs.pathExists.mockResolvedValue(true);
      mockedFs.readJson.mockResolvedValue(mockConfig);
    });

    it('should generate controller component', async () => {
      await shmaker.generateComponent('controller', 'User');

      expect(mockedFs.ensureDir).toHaveBeenCalled();
      expect(mockedFs.writeFile).toHaveBeenCalledWith(
        '/test/project/src/controllers/User.ts',
        expect.any(String)
      );
    });

    it('should generate model component', async () => {
      await shmaker.generateComponent('model', 'Product');

      expect(mockedFs.writeFile).toHaveBeenCalledWith(
        '/test/project/src/models/Product.ts',
        expect.any(String)
      );
    });

    it('should generate route component', async () => {
      await shmaker.generateComponent('route', 'Auth');

      expect(mockedFs.writeFile).toHaveBeenCalledWith(
        '/test/project/src/routers/Auth.ts',
        expect.any(String)
      );
    });
  });
});