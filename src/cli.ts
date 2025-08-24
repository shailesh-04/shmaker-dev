#!/usr/bin/env node
import { program } from "commander";
import { createProject } from "./commands/createProject";
import { buildProject } from "./commands/buildProject";

program
  .name("shmaker-dev")
  .description("CLI tool for shmaker development")
  .version("1.0.0");

program
  .command("create <name>")
  .description("Create a new shmaker project")
  .action((name:string) => {
    createProject(name);
  });

program
  .command("build")
  .description("Build the shmaker project")
  .action(() => {
    buildProject();
  });

program.parse(process.argv);
