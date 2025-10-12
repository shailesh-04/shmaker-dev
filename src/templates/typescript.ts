export  class TypeScriptTemplates {


  getMiddlewareTemplate(name: string): string {
    return `import { Request, Response, NextFunction } from 'express';
  
  export const ${name.toLowerCase()}Middleware = (req: Request, res: Response, next: NextFunction): void => {
    // Add your middleware logic here
    console.log('${name} middleware executed');
    next();
  };
  `;

  }
  getServiceTemplate(name: string): string {

    return `export class ${name}Service {
    public async processData(data: any): Promise<any> {
      // Add your service logic here
      return { processed: true, data };
    }
  
    public async validateInput(input: any): Promise<boolean> {
      // Add validation logic here
      return true;
    }
  
    public async calculateSomething(value: number): Promise<number> {
      // Add calculation logic here
      return value * 2;
    }
  }
  `;
  }


  getIndexTemplate(): string {

    return `import { App } from './config/App';
import { Server } from './config/Server';

const app = new App();
const server = new Server(app);

server.start();
`;

  }

  getAppTemplate(projectName: string): string {

    return `import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from '../routers/_index';

export class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
  }

  private initializeMiddlewares(): void {
    this.app.use(cors());
    this.app.use(helmet());
    this.app.use(morgan('combined'));
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private initializeRoutes(): void {
    this.app.use('/api', routes);
    
    this.app.get('/', (req: Request, res: Response) => {
      res.json({ 
        message: 'Welcome to ${projectName}',
        timestamp: new Date().toISOString()
      });
    });

    // 404 handler
    this.app.use('*', (req: Request, res: Response) => {
      res.status(404).json({ error: 'Route not found' });
    });
  }

  public getInstance(): Application {
    return this.app;
  }
}
`;
  }

  getServerTemplate(): string {

    return `import { App } from './App';

export class Server {
  constructor(private app: App) {}

  public start(): void {
    const port = process.env.PORT || 3000;
    const environment = process.env.NODE_ENV || 'development';
    
    this.app.getInstance().listen(port, () => {
      console.log(\`🚀 Server running in \${environment} mode on port \${port}\`);
      console.log(\`📊 Health check: http://localhost:\${port}/health\`);
    });
  }

  public stop(): void {
    console.log('🛑 Server stopped');
  }
}
`;
  }

  getControllerTemplate(name: string): string {
    const controllerName = `${name}Controller`;


    return `import { Request, Response } from 'express';

export class ${controllerName} {
  public async getAll(req: Request, res: Response): Promise<void> {
    try {
      res.status(200).json({ 
        success: true,
        message: 'Get all ${name.toLowerCase()}s',
        data: []
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error'
      });
    }
  }

  public async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      res.status(200).json({ 
        success: true,
        message: 'Get ${name.toLowerCase()} by id: ' + id,
        data: {}
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error'
      });
    }
  }

  public async create(req: Request, res: Response): Promise<void> {
    try {
      res.status(201).json({ 
        success: true,
        message: '${name} created successfully',
        data: req.body
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error'
      });
    }
  }

  public async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      res.status(200).json({ 
        success: true,
        message: '${name} updated successfully: ' + id,
        data: { ...req.body, id }
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error'
      });
    }
  }

  public async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      res.status(200).json({ 
        success: true,
        message: '${name} deleted successfully: ' + id
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error'
      });
    }
  }
}
`;
  }

  getModelTemplate(name: string): string {
    const modelName = `${name}Model`;


    return `export interface ${name} {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class ${modelName} {
  private data: ${name}[] = [];

  public async findAll(): Promise<${name}[]> {
    return this.data;
  }

  public async findById(id: number): Promise<${name} | null> {
    return this.data.find(item => item.id === id) || null;
  }

  public async create(data: Omit<${name}, 'id' | 'createdAt' | 'updatedAt'>): Promise<${name}> {
    const newItem: ${name} = {
      id: this.data.length + 1,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.data.push(newItem);
    return newItem;
  }

  public async update(id: number, data: Partial<${name}>): Promise<${name} | null> {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return null;

    this.data[index] = {
      ...this.data[index],
      ...data,
      updatedAt: new Date()
    };
    return this.data[index];
  }

  public async delete(id: number): Promise<boolean> {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return false;

    this.data.splice(index, 1);
    return true;
  }

  public async count(): Promise<number> {
    return this.data.length;
  }
}
`;
  }

  getRouteTemplate(name: string): string {
    const controllerName = `${name}Controller`;
    const routeName = name.toLowerCase();


    return `import { Router } from 'express';
import { ${controllerName} } from '../controllers/${name}';

const router = Router();
const controller = new ${controllerName}();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
`;

  }

  getRouterIndexTemplate(): string {

    return `import { Router } from 'express';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Import and use your routers here
// import todoRouter from './Todo';
// router.use('/todos', todoRouter);

export default router;
`;

  }

  getDatabaseTemplate(dbType: string): string {
    const dbName = dbType.charAt(0).toUpperCase() + dbType.slice(1);
    return `import { Pool } from '${dbType}';

export class ${dbName}Config {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      database: process.env.DB_NAME || '${dbType}_db',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
    });
  }

  public getPool(): Pool {
    return this.pool;
  }

  public async testConnection(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      console.log('✅ ${dbName} connected successfully');
      client.release();
      return true;
    } catch (error) {
      console.error('❌ ${dbName} connection failed:', error);
      return false;
    }
  }
}
`;

  }
}