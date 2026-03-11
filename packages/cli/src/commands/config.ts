import { Command } from "commander";
import inquirer from "inquirer";
import Conf from "conf";
import type { DotcnCliConfig } from "@dotcn/core";
import { DEFAULT_CONFIG } from "@dotcn/core";
import chalk from "chalk";

const config = new Conf<DotcnCliConfig>({ projectName: "dotcn" });

export const configCommand = new Command("config")
  .description("Manage dotcn configuration")
  .command("config")
  .description("Manage CLI configuration")
  .option("-l, --list", "List current configuration")
  .option("--gitlab <url>", "Set GitLab URL")
  .option("--token <token>", "Set GitLab Personal Access Token")
  .option("--project <project>", "Set default project")
  .option("--components-dir <dir>", "Set components directory")
  .option("--reset", "Reset configuration to defaults")
  .action(async (options) => {
    if (options.list) {
      console.log(chalk.bold("\nCurrent configuration:\n"));
      console.log(JSON.stringify(config.store, null, 2));
      return;
    }

    if (options.reset) {
      config.clear();
      console.log(chalk.green("✓ Configuration reset to defaults"));
      return;
    }

    // Interactive configuration
    const answers = await inquirer.prompt([
      {
        type: "input",
        name: "gitlab",
        message: "GitLab URL:",
        default: config.get("gitlab") || DEFAULT_CONFIG.gitlab,
        when: !options.gitlab,
      },
      {
        type: "password",
        name: "token",
        message: "GitLab Personal Access Token:",
        default: config.get("token"),
        when: !options.token,
      },
      {
        type: "input",
        name: "defaultProject",
        message: "Default project (e.g., dotcn/primitives):",
        default: config.get("defaultProject"),
        when: !options.project,
      },
      {
        type: "input",
        name: "componentsDir",
        message: "Components directory:",
        default: config.get("componentsDir") || DEFAULT_CONFIG.componentsDir,
        when: !options.componentsDir,
      },
    ]);

    // Merge options and answers
    const newConfig: Partial<DotcnCliConfig> = {
      gitlab: options.gitlab || answers.gitlab,
      token: options.token || answers.token,
      defaultProject: options.project || answers.defaultProject,
      componentsDir: options.componentsDir || answers.componentsDir,
    };

    // Save configuration
    Object.entries(newConfig).forEach(([key, value]) => {
      if (value !== undefined) {
        config.set(key as keyof DotcnCliConfig, value);
      }
    });

    console.log(chalk.green("\n✓ Configuration saved!\n"));
    console.log("Config file:", chalk.dim(config.path));
  });

// Subcommand: config get
configCommand
  .command("get <key>")
  .description("Get a configuration value")
  .action((key) => {
    const value = config.get(key as keyof DotcnCliConfig);
    console.log(value ?? "(not set)");
  });

// Subcommand: config set
configCommand
  .command("set <key> <value>")
  .description("Set a configuration value")
  .action((key, value) => {
    config.set(key as keyof DotcnCliConfig, value);
    console.log(chalk.green(`✓ Set ${key} = ${value}`));
  });
