import { execSync } from 'child_process';
import * as fs from 'fs-extra';
import * as path from 'path';
import chalk from 'chalk';
import inquirer from 'inquirer';

import { ProjectConfig, ProjectStructure, DirectoryStructure, GenerateOptions, TestResult } from '../types';
import {JavaScriptTemplates,TypeScriptTemplates} from '../templates';

export class Shmaker {
  private config: ProjectConfig | null = null;
  private projectRoot: string = process.cwd();
  private allTemplates: JavaScriptTemplates | TypeScriptTemplates | null = null;

  public async init(): Promise<void> {
    console.log(chalk.blue('🚀 Shmaker Dev - Project Structure Generator\n'));
    const answers = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'typescript',
        message: 'Use TypeScript?',
        default: true
      },
      {
        type: 'confirm',
        name: 'src',
        message: 'Use src folder?',
        default: true
      },
      {
        type: 'input',
        name: 'projectName',
        message: 'Project name:',
        default: path.basename(this.projectRoot),
        validate: (input: string) => input.length > 0 || 'Project name is required'
      },
      {
        type: 'input',
        name: 'description',
        message: 'Project description:',
        default: 'A Node.js project generated with shmaker-dev'
      },
      {
        type: 'input',
        name: 'author',
        message: 'Author:',
        default: 'Unknown'
      },
      {
        type: 'list',
        name: 'database',
        message: 'Database type:',
        choices: ['mysql', 'postgresql', 'mongodb', 'sqlite', 'none'],
        default: 'none'
      },
      {
        type: 'confirm',
        name: 'socket',
        message: 'Include Socket.io?',
        default: false
      },
      {
        type: 'confirm',
        name: 'auth',
        message: 'Include Authentication?',
        default: false
      }
    ]);

    this.config = {
      typescript: answers.typescript,
      src: answers.src,
      projectName: answers.projectName,
      description: answers.description,
      author: answers.author,
      database: answers.database,
      socket: answers.socket,
      auth: answers.auth,
      structure: this.generateStructure(answers)
    };
    this.allTemplates = answers.typescript ? new TypeScriptTemplates() : new JavaScriptTemplates();
    await this.createShmakerConfig();
    await this.generateProjectStructure();
    await this.createAdditionalFiles();
    await this.installDependencies();
    await this.displaySummary();
  }

  private generateStructure(answers: any): ProjectStructure {
    const baseStructure: ProjectStructure = {
      "index": [`index.${answers.typescript ? 'ts' : 'js'}`],
      "config": {
        "index": [
          `App.${answers.typescript ? 'ts' : 'js'}`,
          `Server.${answers.typescript ? 'ts' : 'js'}`
        ],
        "app": {
          "index": [`App.${answers.typescript ? 'ts' : 'js'}`,]
        }
      },
      "controllers": {
        "index": [`Collection.${answers.typescript ? 'ts' : 'js'}`]
      },
      "models": {
        "index": [`Collections.${answers.typescript ? 'ts' : 'js'}`]
      },
      "routers": {
        "index": [
          `_index.${answers.typescript ? 'ts' : 'js'}`,
          `Todo.${answers.typescript ? 'ts' : 'js'}`
        ]
      },
      "types": {
        "index": []
      },
      "utils": {
        "index": []
      },
      "middlewares": {
        "index": []
      },
      "services": {
        "index": []
      }
    };

    // Add database config
    if (answers.database !== 'none') {
      const dbConfig = baseStructure.config as DirectoryStructure;
      if (dbConfig.index) {
        dbConfig.index.push(
          `${answers.database.charAt(0).toUpperCase() + answers.database.slice(1)}.${answers.typescript ? 'ts' : 'js'}`
        );
      }
    }

    // Add socket config
    if (answers.socket) {
      const config = baseStructure.config as DirectoryStructure;
      if (config.index) {
        config.index.push(`Socket.${answers.typescript ? 'ts' : 'js'}`);
      }
    }

    // Add auth components
    if (answers.auth) {
      const controllers = baseStructure.controllers as DirectoryStructure;
      const models = baseStructure.models as DirectoryStructure;
      const routers = baseStructure.routers as DirectoryStructure;

      if (controllers.index) {
        controllers.index.push(`Auth.${answers.typescript ? 'ts' : 'js'}`);
      }
      if (models.index) {
        models.index.push(`User.${answers.typescript ? 'ts' : 'js'}`);
      }
      if (routers.index) {
        routers.index.push(`Auth.${answers.typescript ? 'ts' : 'js'}`);
      }

      baseStructure.middlewares = {
        "index": [`auth.${answers.typescript ? 'ts' : 'js'}`]
      };
    }

    return baseStructure;
  }

  private async createShmakerConfig(): Promise<void> {
    const configPath = path.join(this.projectRoot, 'shmaker.json');
    await fs.writeJson(configPath, this.config, { spaces: 2 });
    console.log(chalk.green('✓ shmaker.json created'));
  }

  private async generateProjectStructure(): Promise<void> {
    const basePath = this.config!.src ? path.join(this.projectRoot, 'src') : this.projectRoot;

    await this.createDirectoryStructure(basePath, this.config!.structure);
    console.log(chalk.green('✓ Project structure generated'));
  }

  private async createDirectoryStructure(
    basePath: string,
    structure: ProjectStructure,
    currentPath: string = ''
  ): Promise<void> {

    for (const [key, value] of Object.entries(structure)) {
      const fullPath = path.join(basePath, currentPath, key);
      if (Array.isArray(value)) {
        await fs.ensureDir(path.dirname(fullPath));
        for (const file of value) {
          const filePath = path.join(basePath, currentPath, file);
          await this.createFile(filePath, key, file);
        }
      } else {
        await fs.ensureDir(fullPath);
        if (value.index) {
          for (const file of value.index) {
            const filePath = path.join(fullPath, file);
            await this.createFile(filePath, key, file);
          }
          value.index.length = 0;
        }
        if (value)
          // Recursively create sub-directories
          await this.createDirectoryStructure(basePath, value, path.join(currentPath, key));
      }
    }
  }

  private async createFile(filePath: string, type: string, fileName: string): Promise<void> {
    const template = this.getTemplate(type, fileName);
    await fs.writeFile(filePath, template);
  }
  private getTemplate(type: string, fileName: string): string {
    const isTS = this.config!.typescript;
    const projectName = this.config!.projectName;
    const ext = isTS ? 'ts' : 'js';
    const templates = this.allTemplates;
    switch (type) {
      case 'index':
        if (fileName === `index.${ext}`)
          return templates?.getIndexTemplate() ?? '';
        break;

      case 'config':
        switch (fileName) {
          case `App.${ext}`:
            return templates?.getAppTemplate(projectName) ?? '';
          case `Server.${ext}`:
            return templates?.getServerTemplate() ?? '';
          case `Mysql.${ext}`:
            return templates?.getDatabaseTemplate('mysql2') ?? '';
          case `Postgresql.${ext}`:
            return templates?.getDatabaseTemplate('pg') ?? '';
          case `Mongodb.${ext}`:
            return templates?.getDatabaseTemplate('mongodb') ?? '';
          case `Sqlite.${ext}`:
            return templates?.getDatabaseTemplate('sqlite3') ?? '';
        }
        break;

      case 'controllers':
        switch (fileName) {
          case `Collection.${ext}`:
            return templates?.getControllerTemplate('Collection') ?? '';
          case `Auth.${ext}`:
            return templates?.getControllerTemplate('Auth') ?? '';
        }
        break;

      case 'models':
        switch (fileName) {
          case `Collections.${ext}`:
            return templates?.getModelTemplate('Collection') ?? '';
          case `User.${ext}`:
            return templates?.getModelTemplate('User') ?? '';
        }
        break;
      case 'routers':
        switch (fileName) {
          case `_index.${ext}`:
            return templates?.getRouterIndexTemplate() ?? '';
          case `Todo.${ext}`:
            return templates?.getRouteTemplate('Todo') ?? '';
          case `Auth.${ext}`:
            return templates?.getRouteTemplate('Auth') ?? '';
        }
        break;
    }

    // Default fallback if no match found
    return `// ${fileName}\nconsole.log('${fileName} loaded');`;
  }
  private async createAdditionalFiles(): Promise<void> {
    await this.createPackageJson();

    if (this.config!.typescript) {
      await this.createTsConfig();
    }

    await this.createEnvFile();
    await this.createGitIgnore();
    await this.createReadme();
    await this.createNodemonConfig();
  }

  private async createPackageJson(): Promise<void> {
    const packageJson = {
      name: this.config!.projectName.toLowerCase().replace(/\s+/g, '-'),
      version: "1.0.0",
      description: this.config!.description,
      main: this.config!.src ?
        `src/index.${this.config!.typescript ? 'ts' : 'js'}` :
        `index.${this.config!.typescript ? 'ts' : 'js'}`,
      scripts: this.getPackageScripts(),
      author: this.config!.author,
      license: "MIT",
      dependencies: this.getDependencies(),
      devDependencies: this.getDevDependencies()
    };

    await fs.writeJson(path.join(this.projectRoot, 'package.json'), packageJson, { spaces: 2 });
    console.log(chalk.green('✓ package.json created'));
  }

  private getPackageScripts(): { [key: string]: string } {
    const baseScripts: { [key: string]: string } = {
      "start": `node ${this.config!.src ? "dist/" : ""}index.js`,
      "dev": `nodemon ${this.config!.src ? "src/" : ""}index.${this.config!.typescript ? 'ts' : 'js'}`,
      "shmaker:test": "shmaker test",
      "shmaker:generate": "shmaker generate"
    };

    if (this.config!.typescript) {
      baseScripts.build = "tsc";
      baseScripts.start = "node dist/index.js";
      baseScripts.dev = "nodemon --exec ts-node src/index.ts";
      baseScripts["dev:watch"] = "tsc --watch";
    }

    return baseScripts;
  }

  private getDependencies(): { [key: string]: string } {
    const deps: { [key: string]: string } = {
      "express": "^4.18.2",
      "cors": "^2.8.5",
      "helmet": "^6.0.1",
      "morgan": "^1.10.0",
      "dotenv": "^16.0.3"
    };

    if (this.config!.database === 'mysql') {
      deps.mysql2 = "^3.2.0";
    } else if (this.config!.database === 'postgresql') {
      deps.pg = "^8.8.0";
    } else if (this.config!.database === 'mongodb') {
      deps.mongodb = "^4.13.0";
    } else if (this.config!.database === 'sqlite') {
      deps.sqlite3 = "^5.1.4";
    }

    if (this.config!.socket) {
      deps["socket.io"] = "^4.5.4";
    }

    if (this.config!.auth) {
      deps.bcryptjs = "^2.4.3";
      deps.jsonwebtoken = "^9.0.0";
    }

    return deps;
  }

  private getDevDependencies(): { [key: string]: string } {
    const devDeps: { [key: string]: string } = {
      "nodemon": "^2.0.20"
    };

    if (this.config!.typescript) {
      devDeps.typescript = "^4.9.4";
      devDeps["@types/node"] = "^18.11.18";
      devDeps["@types/express"] = "^4.17.17";
      devDeps["@types/cors"] = "^2.8.13";
      devDeps["@types/morgan"] = "^1.9.4";
      devDeps["@types/helmet"] = "^4.0.0";
      devDeps["ts-node"] = "^10.9.1";

      if (this.config!.auth) {
        devDeps["@types/bcryptjs"] = "^2.4.2";
        devDeps["@types/jsonwebtoken"] = "^9.0.1";
      }

      if (this.config!.database === 'mysql') {
        devDeps["@types/mysql2"] = "^2.3.0";
      }
    }

    return devDeps;
  }

  private async createTsConfig(): Promise<void> {
    const tsConfig = {
      compilerOptions: {
        "target": "ES2020",
        "module": "CommonJS",
        "lib": ["ES2020"],
        "outDir": "dist",
        "rootDir": "src",
        "strict": true,
        "esModuleInterop": true,
        "skipLibCheck": true,
        "forceConsistentCasingInFileNames": true,
        "resolveJsonModule": true,
        "declaration": false,
        "sourceMap": true
      },
      "include": ["src/**/*"],
      "exclude": ["node_modules", "dist"]
    };

    await fs.writeJson(path.join(this.projectRoot, 'tsconfig.json'), tsConfig, { spaces: 2 });
    console.log(chalk.green('✓ tsconfig.json created'));
  }
  private async createEnvFile(): Promise<void> {
    const envContent = `PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=${this.config!.projectName.toLowerCase()}
DB_USER=root
DB_PASS=

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Application Settings
API_PREFIX=/api
CORS_ORIGIN=*
`;

    await fs.writeFile(path.join(this.projectRoot, '.env'), envContent);
    console.log(chalk.green('✓ .env file created'));
  }

  private async createGitIgnore(): Promise<void> {
    const gitignoreContent = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Production builds
dist/
build/

# Environment variables
.env
.env.local
.env.production

# Logs
*.log
logs/

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db
`;

    await fs.writeFile(path.join(this.projectRoot, '.gitignore'), gitignoreContent);
    console.log(chalk.green('✓ .gitignore created'));
  }

  private async createReadme(): Promise<void> {
    const readmeContent = `# ${this.config!.projectName}

${this.config!.description}

## Project Structure

This project was generated with [shmaker-dev](https://github.com/your-username/shmaker-dev) - A powerful Node.js/TypeScript project structure generator.

## 🚀 Quick Start

### Installation
\`\`\`bash
npm install
\`\`\`

### Development
\`\`\`bash
npm run dev
\`\`\`

### Production
\`\`\`bash
npm run build
npm start
\`\`\`

## 📁 Project Structure

\`\`\`
${this.getStructureTree()}
\`\`\`

## 🛠 Available Shmaker Commands

\`\`\`bash
# Generate new components
npx shmaker generate controller <name>
npx shmaker generate model <name> 
npx shmaker generate route <name>
npx shmaker generate middleware <name>
npx shmaker generate service <name>

# Test project structure
npx shmaker test

# Initialize new project
npx shmaker init
\`\`\`

## 📝 Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm start\` - Start production server
- \`npm run shmaker:test\` - Test project structure
- \`npm run shmaker:generate\` - Generate new components

## 🔧 Configuration

- Edit \`shmaker.json\` to modify project structure
- Update \`.env\` for environment variables
- Modify \`tsconfig.json\` for TypeScript settings

## 📄 License

MIT
`;

    await fs.writeFile(path.join(this.projectRoot, 'README.md'), readmeContent);
    console.log(chalk.green('✓ README.md created'));
  }

  private async createNodemonConfig(): Promise<void> {
    const nodemonConfig = {
      watch: ["src"],
      ext: this.config!.typescript ? "ts,json" : "js,json",
      ignore: ["src/**/*.test.ts", "src/**/*.spec.ts"],
      exec: this.config!.typescript ? "ts-node src/index.ts" : "node src/index.js"
    };

    await fs.writeJson(path.join(this.projectRoot, 'nodemon.json'), nodemonConfig, { spaces: 2 });
    console.log(chalk.green('✓ nodemon.json created'));
  }

  private getStructureTree(): string {
    let tree = '';
    if (this.config!.src) {
      tree += 'src/\n';
    }
    tree += this.generateTreeBranch(this.config!.structure, 0);
    return tree;
  }

  private generateTreeBranch(structure: ProjectStructure, level: number): string {
    let branch = '';
    const indent = '  '.repeat(level);

    for (const [key, value] of Object.entries(structure)) {
      if (Array.isArray(value)) {
        value.forEach(file => {
          branch += `${indent}├── ${file}\n`;
        });
      } else {
        branch += `${indent}├── ${key}/\n`;
        if (value.index) {
          value.index.forEach((file: string) => {
            branch += `${indent}│   ├── ${file}\n`;
          });
        }
        // Recursively generate tree for subdirectories
        const subStructure: ProjectStructure = {};
        Object.entries(value).forEach(([subKey, subValue]) => {
          if (subKey !== 'index') {
            subStructure[subKey] = subValue;
          }
        });
        if (Object.keys(subStructure).length > 0) {
          branch += this.generateTreeBranch(subStructure, level + 1);
        }
      }
    }

    return branch;
  }

  private async installDependencies(): Promise<void> {
    console.log(chalk.blue('📦 Installing dependencies...'));

    try {
      execSync('npm install', { stdio: 'inherit', cwd: this.projectRoot });
      console.log(chalk.green('✓ Dependencies installed successfully'));
    } catch (error) {
      console.log(chalk.yellow('⚠ Dependencies installation failed, please run npm install manually'));
    }
  }

  private async displaySummary(): Promise<void> {
    console.log(chalk.green('\n🎉 Project setup completed!'));
    console.log(chalk.blue('\n📁 Project Structure Created:'));
    console.log(chalk.white(this.getStructureTree()));

    console.log(chalk.blue('\n🚀 Next Steps:'));
    console.log(chalk.white(`cd ${this.config!.projectName}`));
    console.log(chalk.white('npm run dev'));

    console.log(chalk.blue('\n🛠 Available Shmaker Commands:'));
    console.log(chalk.white('npx shmaker generate controller <name>'));
    console.log(chalk.white('npx shmaker generate model <name>'));
    console.log(chalk.white('npx shmaker generate route <name>'));
    console.log(chalk.white('npx shmaker test'));

    console.log(chalk.green('\n💡 Happy coding!'));
  }

  public async testStructure(): Promise<TestResult> {
    console.log(chalk.blue('🔍 Testing project structure...'));

    const configPath = path.join(this.projectRoot, 'shmaker.json');
    if (!await fs.pathExists(configPath)) {
      console.log(chalk.red('❌ shmaker.json not found. Run "shmaker init" first.'));
      return { missingFiles: [], extraFiles: [], matches: false };
    }

    this.config = await fs.readJson(configPath);


    const basePath = this.config!.src ? path.join(this.projectRoot, 'src') : this.projectRoot;

    const { missingFiles, extraFiles } = await this.compareStructure(basePath, this.config!.structure);

    if (missingFiles.length === 0 && extraFiles.length === 0) {
      console.log(chalk.green('✅ Project structure matches configuration perfectly!'));
      return { missingFiles, extraFiles, matches: true };
    } else {
      if (missingFiles.length > 0) {
        console.log(chalk.yellow('\n📝 Missing files:'));
        missingFiles.forEach(file => console.log(chalk.yellow('  - ' + file)));
      }

      if (extraFiles.length > 0) {
        console.log(chalk.blue('\n📝 Extra files (not in config):'));
        extraFiles.forEach(file => console.log(chalk.blue('  - ' + file)));
      }

      return { missingFiles, extraFiles, matches: false };
    }
  }

  private async compareStructure(
    basePath: string,
    structure: ProjectStructure,
    currentPath: string = ''
  ): Promise<{ missingFiles: string[]; extraFiles: string[] }> {
    const missingFiles: string[] = [];
    const extraFiles: string[] = [];

    try {
      const actualFiles = await fs.readdir(path.join(basePath, currentPath));
      const expectedFiles = new Set<string>();

      for (const [key, value] of Object.entries(structure)) {
        if (Array.isArray(value)) {
          // Check files in current directory
          for (const file of value) {
            const filePath = path.join(currentPath, file);
            expectedFiles.add(file);
            if (!actualFiles.includes(file)) {
              missingFiles.push(filePath);
            }
          }
        } else {
          // Check directory
          expectedFiles.add(key);
          if (!actualFiles.includes(key)) {
            missingFiles.push(path.join(currentPath, key) + '/');
          } else {
            // Recursively check subdirectory
            const subResult = await this.compareStructure(basePath, value, path.join(currentPath, key));
            missingFiles.push(...subResult.missingFiles);
            extraFiles.push(...subResult.extraFiles);
          }
        }
      }

      // Find extra files
      for (const actualFile of actualFiles) {
        if (!expectedFiles.has(actualFile) && !actualFile.startsWith('.')) {
          extraFiles.push(path.join(currentPath, actualFile));
        }
      }
    } catch (error) {
      // Directory doesn't exist, all files are missing
      for (const [key, value] of Object.entries(structure)) {
        if (Array.isArray(value)) {
          value.forEach(file => {
            missingFiles.push(path.join(currentPath, file));
          });
        } else {
          missingFiles.push(path.join(currentPath, key) + '/');
        }
      }
    }

    return { missingFiles, extraFiles };
  }

  public async generateComponent(type: GenerateOptions['type'], name: string): Promise<void> {
    console.log(chalk.blue(`🛠 Generating ${type}: ${name}`));

    const configPath = path.join(this.projectRoot, 'shmaker.json');
    if (!await fs.pathExists(configPath)) {
      console.log(chalk.red('❌ shmaker.json not found. Run "shmaker init" first.'));
      return;
    }

    this.config = await fs.readJson(configPath);


    const basePath = this.config!.src ? path.join(this.projectRoot, 'src') : this.projectRoot;

    const fileExt = this.config!.typescript ? 'ts' : 'js';
    const fileName = `${name}.${fileExt}`;

    try {
      switch (type) {
        case 'controller':
          await this.generateController(basePath, name, fileName);
          break;
        case 'model':
          await this.generateModel(basePath, name, fileName);
          break;
        case 'route':
          await this.generateRoute(basePath, name, fileName);
          break;
        case 'middleware':
          await this.generateMiddleware(basePath, name, fileName);
          break;
        case 'service':
          await this.generateService(basePath, name, fileName);
          break;
        default:
          console.log(chalk.red(`❌ Unknown component type: ${type}`));
          return;
      }

      // Update shmaker.json
      await this.updateShmakerConfig(type, fileName);

    } catch (error) {
      console.log(chalk.red(`❌ Failed to generate ${type}: ${error}`));
    }
  }

  private async generateController(basePath: string, name: string, fileName: string): Promise<void> {

    const controllerPath = path.join(basePath, 'controllers', fileName);
    const template = this.allTemplates?.getControllerTemplate(name) ?? '';

    await fs.ensureDir(path.dirname(controllerPath));
    await fs.writeFile(controllerPath, template);
    console.log(chalk.green(`✅ Controller created: controllers/${fileName}`));
  }

  private async generateModel(basePath: string, name: string, fileName: string): Promise<void> {

    const modelPath = path.join(basePath, 'models', fileName);
    const template = this.allTemplates?.getModelTemplate(name) ?? '';

    await fs.ensureDir(path.dirname(modelPath));
    await fs.writeFile(modelPath, template);
    console.log(chalk.green(`✅ Model created: models/${fileName}`));
  }

  private async generateRoute(basePath: string, name: string, fileName: string): Promise<void> {

    const routePath = path.join(basePath, 'routers', fileName);
    const template = this.allTemplates?.getRouteTemplate(name) ?? '';

    await fs.ensureDir(path.dirname(routePath));
    await fs.writeFile(routePath, template);
    console.log(chalk.green(`✅ Route created: routers/${fileName}`));
  }

  private async generateMiddleware(basePath: string, name: string, fileName: string): Promise<void> {

    const middlewarePath = path.join(basePath, 'middlewares', fileName);
    const template = this.allTemplates?.getMiddlewareTemplate(name) ?? '';
    await fs.ensureDir(path.dirname(middlewarePath));
    await fs.writeFile(middlewarePath, template);
    console.log(chalk.green(`✅ Middleware created: middlewares/${fileName}`));
  }

  private async generateService(basePath: string, name: string, fileName: string): Promise<void> {

    const servicePath = path.join(basePath, 'services', fileName);
    const template = this.allTemplates?.getServiceTemplate(name) ?? '';

    await fs.ensureDir(path.dirname(servicePath));
    await fs.writeFile(servicePath, template);
    console.log(chalk.green(`✅ Service created: services/${fileName}`));
  }

  private async updateShmakerConfig(type: string, fileName: string): Promise<void> {
    if (!this.config) return;

    const configPath = path.join(this.projectRoot, 'shmaker.json');

    // Update the structure based on type
    if (type === 'controller') {
      const controllers = this.config.structure.controllers as DirectoryStructure;
      if (controllers.index && !controllers.index.includes(fileName)) {
        controllers.index.push(fileName);
      }
    } else if (type === 'model') {
      const models = this.config.structure.models as DirectoryStructure;
      if (models.index && !models.index.includes(fileName)) {
        models.index.push(fileName);
      }
    } else if (type === 'route') {
      const routers = this.config.structure.routers as DirectoryStructure;
      if (routers.index && !routers.index.includes(fileName)) {
        routers.index.push(fileName);
      }
    } else if (type === 'middleware') {
      let middlewares = this.config.structure.middlewares as DirectoryStructure;
      if (!middlewares.index) {
        middlewares.index = [];
      }
      if (middlewares.index && !middlewares.index.includes(fileName)) {
        middlewares.index.push(fileName);
      }
    } else if (type === 'service') {
      let services = this.config.structure.services as DirectoryStructure;
      if (!services.index) {
        services.index = [];
      }
      if (services.index && !services.index.includes(fileName)) {
        services.index.push(fileName);
      }
    }
    await fs.writeJson(configPath, this.config, { spaces: 2 });
    console.log(chalk.green('✓ shmaker.json updated'));
  }
}