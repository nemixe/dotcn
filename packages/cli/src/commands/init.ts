import { Command } from "commander";
import inquirer from "inquirer";
import fs from "fs";
import path from "path";
import chalk from "chalk";
import ora from "ora";
import Conf from "conf";
import type { DotcnCliConfig } from "@dotcn/core";
import { DEFAULT_CONFIG } from "@dotcn/core";

const config = new Conf<DotcnCliConfig>({ projectName: "dotcn" });

export const initCommand = new Command("init")
  .description("Initialize dotcn in your project")
  .option("-y, --yes", "Skip prompts and use defaults")
  .action(async (options) => {
    console.log(chalk.bold.cyan("\n🚀 Initialize dotcn\n"));

    let answers: Partial<DotcnCliConfig>;

    if (options.yes) {
      answers = {
        gitlab: config.get("gitlab") || DEFAULT_CONFIG.gitlab!,
        componentsDir: DEFAULT_CONFIG.componentsDir!,
      };
    } else {
      answers = await inquirer.prompt([
        {
          type: "input",
          name: "gitlab",
          message: "GitLab URL:",
          default: config.get("gitlab") || DEFAULT_CONFIG.gitlab,
        },
        {
          type: "password",
          name: "token",
          message: "GitLab Personal Access Token (optional, set later):",
        },
        {
          type: "input",
          name: "componentsDir",
          message: "Where should components be installed?",
          default: DEFAULT_CONFIG.componentsDir,
        },
      ]);
    }

    // Create local config file
    const localConfigPath = path.join(process.cwd(), "dotcn.config.json");
    const localConfig: DotcnCliConfig = {
      gitlab: answers.gitlab!,
      token: answers.token || config.get("token"),
      componentsDir: answers.componentsDir || DEFAULT_CONFIG.componentsDir!,
      installDeps: true,
    };

    // Write config
    fs.writeFileSync(
      localConfigPath,
      JSON.stringify(localConfig, null, 2)
    );

    // Create components directory
    const componentsDir = path.join(process.cwd(), localConfig.componentsDir!);
    if (!fs.existsSync(componentsDir)) {
      fs.mkdirSync(componentsDir, { recursive: true });
    }

    // Create .gitignore entry for token
    const gitignorePath = path.join(process.cwd(), ".gitignore");
    if (fs.existsSync(gitignorePath)) {
      const gitignore = fs.readFileSync(gitignorePath, "utf-8");
      if (!gitignore.includes("dotcn.config.json")) {
        fs.appendFileSync(
          gitignorePath,
          "\n# dotcn config (contains token)\ndotcn.config.json\n"
        );
      }
    }

    console.log(chalk.green("\n✓ Initialized dotcn!\n"));
    console.log("Created:");
    console.log(chalk.dim(`  - ${localConfigPath}`));
    console.log(chalk.dim(`  - ${componentsDir}/`));
    console.log(
      chalk.dim(`  - Added dotcn.config.json to .gitignore (if token set)`)
    );
    console.log(
      chalk.cyan("\nNext steps:"),
      "\n  Run",
      chalk.bold("dotcn add <component>"),
      "to install a component"
    );
  });
