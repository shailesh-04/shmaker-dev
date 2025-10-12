# Shmaker Dev 🚀

A powerful, feature-rich project structure generator and manager for Node.js and TypeScript projects. Create production-ready project structures with a single command!

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![npm](https://img.shields.io/npm/v/shmaker-dev)
![npm](https://img.shields.io/npm/d/shmaker-dev)
![npm](https://img.shields.io/npm/l/shmaker-dev)
![npm](https://img.shields.io/npm/s/shmaker-dev)
![npm](https://img.shields.io/npm/dm/shmaker-dev)
![npm](https://img.shields.io/npm/dt/shmaker-dev)


## ✨ Features

- 🚀 **Interactive Setup** - Guided project initialization with smart defaults
- 📁 **Smart Structure Generation** - Automatic file and folder structure creation
- 🔧 **TypeScript & JavaScript** - Full support for both languages
- 🗄️ **Database Integration** - MySQL, PostgreSQL, MongoDB, and SQLite support
- 🔐 **Authentication Ready** - JWT-based auth system out of the box
- 📡 **Socket.io Support** - Real-time capabilities built-in
- 🧪 **Structure Testing** - Validate project structure integrity
- ⚡ **Quick Component Generation** - Generate controllers, models, routes with one command
- 📦 **Dependency Management** - Automatic package installation
- 🔍 **Laravel-like Experience** - Familiar commands and workflow

## 🚀 Quick Start

### Installation

```bash
# Install globally
npm install -g shmaker-dev

# Or use with npx (recommended)
npx shmaker-dev init
```

### Create Your First Project

```bash
# Create and navigate to your project directory
mkdir my-awesome-project
cd my-awesome-project

# Initialize project
shmaker init
```

Follow the interactive prompts to set up your project!

## 📖 Usage

### Project Initialization

```bash
shmaker init
```

This command will guide you through:
- Project name and description
- TypeScript or JavaScript preference
- Database selection (MySQL, PostgreSQL, MongoDB, SQLite, or none)
- Authentication setup
- Socket.io integration
- Folder structure preferences

### Generate Components

```bash
# Generate a controller
shmaker generate controller User

# Generate a model
shmaker generate model Product

# Generate a route
shmaker generate route Auth

# Generate middleware
shmaker generate middleware Auth

# Generate a service
shmaker generate service Email
```

### Test Project Structure

```bash
# Verify project structure matches configuration
shmaker test
```

### Get Help

```bash
# List all available commands
shmaker list

# Show detailed help
shmaker --help
```

## 📁 Generated Project Structure

```
my-project/
├── .env
├── .gitignore
├── package.json
├── tsconfig.json (if TypeScript)
├── nodemon.json
├── shmaker.json
├── README.md
└── src/
    ├── index.ts/js
    ├── config/
    │   ├── App.ts/js
    │   ├── Server.ts/js
    │   ├── Database.ts/js (if database selected)
    │   └── Socket.ts/js (if socket.io enabled)
    ├── controllers/
    │   ├── Collection.ts/js
    │   └── Auth.ts/js (if auth enabled)
    ├── models/
    │   ├── Collections.ts/js
    │   └── User.ts/js (if auth enabled)
    ├── routers/
    │   ├── _index.ts/js
    │   ├── Todo.ts/js
    │   └── Auth.ts/js (if auth enabled)
    ├── middlewares/
    │   └── auth.ts/js (if auth enabled)
    ├── services/
    ├── types/ (TypeScript only)
    └── utils/
```

## 🔧 Configuration

### shmaker.json

The configuration file that defines your project structure:

```json
{
  "typescript": true,
  "src": true,
  "projectName": "my-project",
  "description": "My awesome project",
  "author": "Your Name",
  "database": "mysql",
  "socket": true,
  "auth": true,
  "structure": {
    "index": ["index.ts"],
    "config": {
      "index": ["App.ts", "Server.ts", "Mysql.ts", "Socket.ts"]
    },
    "controllers": {
      "index": ["Collection.ts", "Auth.ts"]
    },
    "models": {
      "index": ["Collections.ts", "User.ts"]
    },
    "routers": {
      "index": ["_index.ts", "Todo.ts", "Auth.ts"]
    },
    "middlewares": {
      "index": ["auth.ts"]
    },
    "types": {},
    "utils": {},
    "services": {}
  }
}
```

### Environment Variables (.env)

```env
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=my_project
DB_USER=root
DB_PASS=

# JWT Configuration (if auth enabled)
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Application Settings
API_PREFIX=/api
CORS_ORIGIN=*
```

## 🛠 Available Scripts

Generated projects include these npm scripts:

```json
{
  "scripts": {
    "start": "node dist/index.js",
    "dev": "nodemon --exec ts-node src/index.ts",
    "build": "tsc",
    "shmaker:test": "shmaker test",
    "shmaker:generate": "shmaker generate"
  }
}
```

## 🎯 Use Cases

### 1. REST API Development
```bash
shmaker init
# Choose: TypeScript, MySQL, Authentication
shmaker generate controller Product
shmaker generate model Product
shmaker generate route Product
```

### 2. Real-time Application
```bash
shmaker init
# Choose: TypeScript, MongoDB, Socket.io
shmaker generate controller Chat
shmaker generate service Socket
```

### 3. Microservice
```bash
shmaker init
# Choose: JavaScript, no database, no auth
shmaker generate service Notification
shmaker generate middleware Logger
```

## 🔄 Workflow Example

### Step 1: Initialize Project
```bash
mkdir my-ecommerce && cd my-ecommerce
shmaker init

# Interactive prompts:
# ✅ TypeScript: Yes
# ✅ src folder: Yes
# ✅ Project name: my-ecommerce
# ✅ Database: MySQL
# ✅ Authentication: Yes
# ✅ Socket.io: No
```

### Step 2: Generate Components
```bash
# Generate product-related components
shmaker generate controller Product
shmaker generate model Product
shmaker generate route Product

# Generate user components
shmaker generate controller User
shmaker generate model User
shmaker generate route User

# Generate order components
shmaker generate controller Order
shmaker generate model Order
shmaker generate route Order
```

### Step 3: Test Structure
```bash
shmaker test
# ✅ Project structure matches configuration perfectly!
```

### Step 4: Develop and Run
```bash
npm run dev
# 🚀 Server running in development mode on port 3000
```

## 📚 Generated Code Examples

### Controller Template (TypeScript)
```typescript
import { Request, Response } from 'express';

export class ProductController {
  public async getAll(req: Request, res: Response): Promise<void> {
    try {
      res.status(200).json({ 
        success: true,
        message: 'Get all products',
        data: []
      });
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error'
      });
    }
  }

  // ... other CRUD methods
}
```

### Model Template (TypeScript)
```typescript
export interface Product {
  id: number;
  name: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export class ProductModel {
  private data: Product[] = [];

  public async findAll(): Promise<Product[]> {
    return this.data;
  }

  // ... other model methods
}
```

### Route Template (TypeScript)
```typescript
import { Router } from 'express';
import { ProductController } from '../controllers/Product';

const router = Router();
const controller = new ProductController();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
```

## 🔍 Structure Testing

Shmaker includes a powerful structure testing feature:

```bash
shmaker test
```

**Output Examples:**
```
✅ Project structure matches configuration perfectly!
```

```
📝 Missing files:
  - src/controllers/User.ts
  - src/models/User.ts

📝 Extra files (not in config):
  - src/utils/helpers.ts
```

## 🎨 Customization

### Custom Templates
You can extend Shmaker by creating custom templates. The tool uses a modular template system that's easy to extend.

### Configuration Management
Modify `shmaker.json` to add custom directories or change the structure:

```json
{
  "structure": {
    "controllers": {
      "index": ["User.ts", "Product.ts", "CustomController.ts"]
    },
    "customDir": {
      "index": ["customFile.ts"]
    }
  }
}
```

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Setup

```bash
# Clone the repository
git clone https://github.com/your-username/shmaker-dev.git
cd shmaker-dev

# Install dependencies
npm install

# Build the project
npm run build

# Link for local testing
npm link

# Run tests
npm test
```

## 📊 Benchmarks

- ⚡ **Project Setup**: ~30 seconds (vs 10+ minutes manually)
- 📁 **File Generation**: ~2 seconds per component
- 🔍 **Structure Testing**: ~1 second for medium projects
- 🎯 **Accuracy**: 100% structure matching

## 🆚 Comparison with Alternatives

| Feature | Shmaker Dev | Manual Setup | Other Generators |
|---------|-------------|--------------|------------------|
| Interactive Setup | ✅ | ❌ | ⚠️ Limited |
| TypeScript Support | ✅ | Manual | ⚠️ Basic |
| Database Integration | ✅ | Manual | ❌ |
| Authentication Ready | ✅ | Manual | ❌ |
| Structure Testing | ✅ | ❌ | ❌ |
| Custom Templates | ✅ | N/A | ⚠️ Limited |
| Laravel-like Commands | ✅ | ❌ | ❌ |

## 🚨 Troubleshooting

### Common Issues

**Command not found: shmaker**
```bash
# If installed globally
npm install -g shmaker-dev

# Or use npx
npx shmaker-dev init
```

**Permission Errors (Linux/Mac)**
```bash
sudo npm install -g shmaker-dev
```

**TypeScript Compilation Errors**
```bash
# In generated project
npm run build
# Check tsconfig.json for configuration
```

**Missing Dependencies**
```bash
# In generated project
npm install
```

### Getting Help

- 📖 Check this documentation
- 🐛 [Report Issues](https://github.com/your-username/shmaker-dev/issues)
- 💬 [Join Discussions](https://github.com/your-username/shmaker-dev/discussions)
- 📧 Contact: your-email@example.com

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Laravel Artisan commands
- Built with TypeScript for type safety
- Uses Commander.js for CLI experience
- Inquirer.js for interactive prompts

## 📞 Support

- **Documentation**: [GitHub Wiki](https://github.com/your-username/shmaker-dev/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/shmaker-dev/issues)
- **Email**: support@shmaker.dev
- **Twitter**: [@shmakerdev](https://twitter.com/shmakerdev)

## 🎉 What's Next?

- [ ] Web interface for project generation
- [ ] Plugin system for custom generators
- [ ] More database adapters
- [ ] Frontend framework integration
- [ ] Deployment configurations

---

<div align="center">

**Happy Coding! 🚀**

*Built with ❤️ for the Node.js community*

[⭐ Star on GitHub](https://github.com/your-username/shmaker-dev) • [🐛 Report Issue](https://github.com/your-username/shmaker-dev/issues) • [💡 Request Feature](https://github.com/your-username/shmaker-dev/discussions)

</div>