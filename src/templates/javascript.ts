export class JavaScriptTemplates {
  getMiddlewareTemplate(name: string): string {

    return `const ${name.toLowerCase()}Middleware = (req, res, next) => {
    // Add your middleware logic here
    console.log('${name} middleware executed');
    next();
  };
  
  module.exports = { ${name.toLowerCase()}Middleware };
  `;
  }

  getServiceTemplate(name: string): string {
    return `class ${name}Service {
    async processData(data) {
      // Add your service logic here
      return { processed: true, data };
    }
  
    async validateInput(input) {
      // Add validation logic here
      return true;
    }
  
    async calculateSomething(value) {
      // Add calculation logic here
      return value * 2;
    }
  }
  
  module.exports = { ${name}Service };
  `;
  }


  getIndexTemplate(): string {

    return `const { App } = require('./config/App');
const { Server } = require('./config/Server');

const app = new App();
const server = new Server(app);

server.start();
`;
  }

  getAppTemplate(projectName: string): string {

    return `const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('../routers/_index');

class App {
  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
  }

  initializeMiddlewares() {
    this.app.use(cors());
    this.app.use(helmet());
    this.app.use(morgan('combined'));
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  initializeRoutes() {
    this.app.use('/api', routes);
    
    this.app.get('/', (req, res) => {
      res.json({ 
        message: 'Welcome to ${projectName}',
        timestamp: new Date().toISOString()
      });
    });

    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({ error: 'Route not found' });
    });
  }

  getInstance() {
    return this.app;
  }
}

module.exports = { App };
`;
  }

  getServerTemplate(): string {


    return `class Server {
  constructor(app) {
    this.app = app;
  }

  start() {
    const port = process.env.PORT || 3000;
    const environment = process.env.NODE_ENV || 'development';
    
    this.app.getInstance().listen(port, () => {
      console.log(\`🚀 Server running in \${environment} mode on port \${port}\`);
      console.log(\`📊 Health check: http://localhost:\${port}/health\`);
    });
  }

  stop() {
    console.log('🛑 Server stopped');
  }
}

module.exports = { Server };
`;
  }

  getControllerTemplate(name: string): string {
    const controllerName = `${name}Controller`;

    return `class ${controllerName} {
  async getAll(req, res) {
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

  async getById(req, res) {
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

  async create(req, res) {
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

  async update(req, res) {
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

  async delete(req, res) {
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

module.exports = { ${controllerName} };
`;
  }

  getModelTemplate(name: string): string {
    const modelName = `${name}Model`;

    return `class ${modelName} {
  constructor() {
    this.data = [];
  }

  async findAll() {
    return this.data;
  }

  async findById(id) {
    return this.data.find(item => item.id === id) || null;
  }

  async create(data) {
    const newItem = {
      id: this.data.length + 1,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.data.push(newItem);
    return newItem;
  }

  async update(id, data) {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return null;

    this.data[index] = {
      ...this.data[index],
      ...data,
      updatedAt: new Date()
    };
    return this.data[index];
  }

  async delete(id) {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return false;

    this.data.splice(index, 1);
    return true;
  }

  async count() {
    return this.data.length;
  }
}

module.exports = { ${modelName} };
`;
  }

  getRouteTemplate(name: string,): string {
    const controllerName = `${name}Controller`;
    const routeName = name.toLowerCase();


    return `const { Router } = require('express');
const { ${controllerName} } = require('../controllers/${name}');

const router = Router();
const controller = new ${controllerName}();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

module.exports = router;
`;
  }

  getRouterIndexTemplate(): string {

    return `const { Router } = require('express');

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
// const todoRouter = require('./Todo');
// router.use('/todos', todoRouter);

module.exports = router;
`;
  }

  getDatabaseTemplate(dbType: string): string {
    const dbName = dbType.charAt(0).toUpperCase() + dbType.slice(1);


    return `const { Pool } = require('${dbType}');

class ${dbName}Config {
  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      database: process.env.DB_NAME || '${dbType}_db',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
    });
  }

  getPool() {
    return this.pool;
  }

  async testConnection() {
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

module.exports = { ${dbName}Config };
`;
  }
}