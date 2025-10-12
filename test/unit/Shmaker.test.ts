import { Shmaker } from '../../src/core/Shmaker';
import { TemplateGenerator } from '../../src/templates';
import { mockProjectConfig, mockAnswers } from '../mocks';
import * as fs from 'fs-extra';
import * as path from 'path';

// Mock dependencies
jest.mock('fs-extra');
jest.mock('child_process');
jest.mock('inquirer');

const mockedFs = fs as jest.Mocked<typeof fs>;

describe('Shmaker', () => {
  let shmaker: Shmaker;

  beforeEach(() => {
    shmaker = new Shmaker();
    jest.clearAllMocks();
  });

  describe('generateStructure', () => {
    it('should generate correct structure for TypeScript project', () => {
      const structure = (shmaker as any).generateStructure(mockAnswers);
      
      expect(structure).toHaveProperty('index');
      expect(structure.index).toContain('index.ts');
      expect(structure.config.index).toContain('App.ts');
      expect(structure.config.index).toContain('Server.ts');
    });

    it('should generate correct structure for JavaScript project', () => {
      const jsAnswers = { ...mockAnswers, typescript: false };
      const structure = (shmaker as any).generateStructure(jsAnswers);
      
      expect(structure.index).toContain('index.js');
      expect(structure.config.index).toContain('App.js');
    });

    it('should include database config when database is selected', () => {
      const structure = (shmaker as any).generateStructure(mockAnswers);
      
      expect(structure.config.index).toContain('Mysql.ts');
    });

    it('should include auth components when auth is enabled', () => {
      const structure = (shmaker as any).generateStructure(mockAnswers);
      
      expect(structure.controllers.index).toContain('Auth.ts');
      expect(structure.models.index).toContain('User.ts');
      expect(structure.routers.index).toContain('Auth.ts');
      expect(structure.middlewares.index).toContain('auth.ts');
    });
  });

  describe('getPackageScripts', () => {
    beforeEach(() => {
      (shmaker as any).config = mockProjectConfig;
    });

    it('should return correct scripts for TypeScript project', () => {
      const scripts = (shmaker as any).getPackageScripts();
      
      expect(scripts.start).toBe('node dist/index.js');
      expect(scripts.build).toBe('tsc');
      expect(scripts.dev).toBe('nodemon --exec ts-node src/index.ts');
    });

    it('should return correct scripts for JavaScript project', () => {
      (shmaker as any).config.typescript = false;
      const scripts = (shmaker as any).getPackageScripts();
      
      expect(scripts.start).toBe('node index.js');
      expect(scripts.dev).toBe('nodemon index.js');
    });
  });

  describe('getDependencies', () => {
    beforeEach(() => {
      (shmaker as any).config = mockProjectConfig;
    });

    it('should include base dependencies', () => {
      const deps = (shmaker as any).getDependencies();
      
      expect(deps.express).toBeDefined();
      expect(deps.cors).toBeDefined();
      expect(deps.helmet).toBeDefined();
    });

    it('should include database dependencies when specified', () => {
      const deps = (shmaker as any).getDependencies();
      
      expect(deps.mysql2).toBeDefined();
    });

    it('should include auth dependencies when auth is enabled', () => {
      const deps = (shmaker as any).getDependencies();
      
      expect(deps.bcryptjs).toBeDefined();
      expect(deps.jsonwebtoken).toBeDefined();
    });
  });

  describe('createFile', () => {
    beforeEach(() => {
      (shmaker as any).config = mockProjectConfig;
    });

    it('should create file with correct template', async () => {
      const filePath = '/test/path/index.ts';
      const template = 'test template content';
      
      // Mock getTemplate method
      (shmaker as any).getTemplate = jest.fn().mockReturnValue(template);
      
      await (shmaker as any).createFile(filePath, 'index', 'index.ts');
      
      expect(mockedFs.writeFile).toHaveBeenCalledWith(filePath, template);
    });
  });

  describe('compareStructure', () => {
    it('should detect missing files', async () => {
      const basePath = '/test';
      const structure = {
        "index": ["index.ts"],
        "config": {
          "index": ["App.ts"]
        }
      };

      mockedFs.readdir.mockResolvedValue([]); // No files exist
      
      const result = await (shmaker as any).compareStructure(basePath, structure);
      
      expect(result.missingFiles).toContain('index.ts');
      expect(result.missingFiles).toContain('config/');
    });

    it('should detect extra files', async () => {
      const basePath = '/test';
      const structure = {
        "index": ["index.ts"]
      };

      mockedFs.readdir.mockResolvedValue(['index.ts', 'extra.file']);
      
      const result = await (shmaker as any).compareStructure(basePath, structure);
      
      expect(result.extraFiles).toContain('extra.file');
    });

    it('should return empty arrays when structure matches', async () => {
      const basePath = '/test';
      const structure = {
        "index": ["index.ts"],
        "config": {
          "index": ["App.ts"]
        }
      };

      mockedFs.readdir
        .mockResolvedValueOnce(['index.ts', 'config']) // Root dir
        .mockResolvedValueOnce(['App.ts']); // Config dir
      
      const result = await (shmaker as any).compareStructure(basePath, structure);
      
      expect(result.missingFiles).toHaveLength(0);
      expect(result.extraFiles).toHaveLength(0);
    });
  });
});