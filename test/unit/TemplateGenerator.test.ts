import { TemplateGenerator } from '../../src/templates';

describe('TemplateGenerator', () => {
  describe('getIndexTemplate', () => {
    it('should generate TypeScript index template', () => {
      const template = TemplateGenerator.getIndexTemplate(true, 'Test Project');
      
      expect(template).toContain("import { App } from './config/App'");
      expect(template).toContain("import { Server } from './config/Server'");
      expect(template).toContain('const app = new App()');
    });

    it('should generate JavaScript index template', () => {
      const template = TemplateGenerator.getIndexTemplate(false, 'Test Project');
      
      expect(template).toContain("const { App } = require('./config/App')");
      expect(template).toContain("const { Server } = require('./config/Server')");
      expect(template).not.toContain('import');
    });
  });

  describe('getAppTemplate', () => {
    it('should generate TypeScript App template', () => {
      const template = TemplateGenerator.getAppTemplate(true, 'Test Project');
      
      expect(template).toContain('export class App');
      expect(template).toContain('public app: Application');
      expect(template).toContain('private initializeMiddlewares(): void');
      expect(template).toContain('Welcome to Test Project');
    });

    it('should generate JavaScript App template', () => {
      const template = TemplateGenerator.getAppTemplate(false, 'Test Project');
      
      expect(template).toContain('class App');
      expect(template).toContain('this.app = express()');
      expect(template).toContain('initializeMiddlewares()');
      expect(template).not.toContain('export class');
    });
  });

  describe('getControllerTemplate', () => {
    it('should generate TypeScript controller template', () => {
      const template = TemplateGenerator.getControllerTemplate('User', true);
      
      expect(template).toContain('export class UserController');
      expect(template).toContain('getAll(req: Request, res: Response): Promise<void>');
      expect(template).toContain('Get all users');
    });

    it('should generate JavaScript controller template', () => {
      const template = TemplateGenerator.getControllerTemplate('User', false);
      
      expect(template).toContain('class UserController');
      expect(template).toContain('async getAll(req, res)');
      expect(template).not.toContain('export class');
    });
  });

  describe('getModelTemplate', () => {
    it('should generate TypeScript model template', () => {
      const template = TemplateGenerator.getModelTemplate('Product', true);
      
      expect(template).toContain('export interface Product');
      expect(template).toContain('export class ProductModel');
      expect(template).toContain('findAll(): Promise<Product[]>');
    });

    it('should generate JavaScript model template', () => {
      const template = TemplateGenerator.getModelTemplate('Product', false);
      
      expect(template).toContain('class ProductModel');
      expect(template).toContain('async findAll()');
      expect(template).not.toContain('export interface');
    });
  });

  describe('getRouteTemplate', () => {
    it('should generate TypeScript route template', () => {
      const template = TemplateGenerator.getRouteTemplate('Todo', true);
      
      expect(template).toContain("import { TodoController } from '../controllers/Todo'");
      expect(template).toContain('const controller = new TodoController()');
      expect(template).toContain("router.get('/', controller.getAll)");
    });

    it('should generate JavaScript route template', () => {
      const template = TemplateGenerator.getRouteTemplate('Todo', false);
      
      expect(template).toContain("const { TodoController } = require('../controllers/Todo')");
      expect(template).toContain('const controller = new TodoController()');
      expect(template).not.toContain('import');
    });
  });

  describe('getDatabaseTemplate', () => {
    it('should generate TypeScript database template', () => {
      const template = TemplateGenerator.getDatabaseTemplate('mysql2', true);
      
      expect(template).toContain('export class MysqlConfig');
      expect(template).toContain('private pool: Pool');
      expect(template).toContain('testConnection(): Promise<boolean>');
    });

    it('should generate JavaScript database template', () => {
      const template = TemplateGenerator.getDatabaseTemplate('mysql2', false);
      
      expect(template).toContain('class MysqlConfig');
      expect(template).toContain('this.pool = new Pool(');
      expect(template).not.toContain('export class');
    });
  });
});