export interface ProjectConfig {
  typescript: boolean;
  src: boolean;
  projectName: string;
  description: string;
  author: string;
  database: 'mysql' | 'postgresql' | 'mongodb' | 'sqlite' | 'none';
  socket: boolean;
  auth: boolean;
  structure: ProjectStructure;
}

export interface DirectoryStructure {
  index: string[] ;
  [key: string]: string[] | DirectoryStructure;
}

export interface ProjectStructure {
  [key: string]: string[] | DirectoryStructure;
}

export interface GenerateOptions {
  type: 'controller' | 'model' | 'route' | 'middleware' | 'service';
  name: string;
}

export interface TestResult {
  missingFiles: string[];
  extraFiles: string[];
  matches: boolean;
}