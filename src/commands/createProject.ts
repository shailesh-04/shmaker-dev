import fs from "fs";
import path from "path";

export function createProject(name: string) {
  const projectPath = path.join(process.cwd(), name);

  if (fs.existsSync(projectPath)) {
    console.error("❌ Project already exists!");
    process.exit(1);
  }
  fs.mkdirSync(projectPath);
  fs.writeFileSync(
    path.join(projectPath, "index.js"),
    `console.log("Welcome to ${name} project with shmaker!");`
  );
  console.log(`✅ Project '${name}' created successfully!`);
}
