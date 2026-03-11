#!/usr/bin/env node

import { program } from "commander";
import { initCommand } from "./commands/init.js";
import { addCommand } from "./commands/add.js";
import { listCommand } from "./commands/list.js";
import { configCommand } from "./commands/config.js";

const VERSION = "0.0.1";

program
  .name("dotcn")
  .description("Install UI components from self-hosted GitLab")
  .version(VERSION);

// Register commands
program.addCommand(initCommand);
program.addCommand(addCommand);
program.addCommand(listCommand);
program.addCommand(configCommand);

program.parse();
