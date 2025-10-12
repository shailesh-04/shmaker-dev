import { ProjectConfig, ProjectStructure } from '../src/types';

export const mockProjectConfig: ProjectConfig = {
  typescript: true,
  src: true,
  projectName: 'test-project',
  description: 'Test project description',
  author: 'Test Author',
  database: 'mysql' as const,
  socket: true,
  auth: true,
  structure: {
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
    "types": {} as ProjectStructure,
    "utils": {} as ProjectStructure,
    "middlewares": {
      "index": ["auth.ts"]
    },
    "services": {} as ProjectStructure
  }
};

export const mockProjectStructure: ProjectStructure = {
  "index": ["index.ts"],
  "config": {
    "index": ["App.ts", "Server.ts"]
  },
  "controllers": {
    "index": ["Collection.ts"]
  }
};

export const mockAnswers = {
  typescript: true,
  src: true,
  projectName: 'test-project',
  description: 'Test description',
  author: 'Test Author',
  database: 'mysql',
  socket: true,
  auth: true
};