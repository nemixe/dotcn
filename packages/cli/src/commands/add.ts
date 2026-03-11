import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import ora from "ora";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import Conf from "conf";
import {
  GitLabClient,
  parseComponentId,
  detectPackageManager,
  formatInstallCommand,
  type DotcnCliConfig,
  type DotcnComponent,
} from "@dotcn/core";

const config = new Conf<DotcnCliConfig>({ projectName: "dotcn" });

export const addCommand = new Command("add")
  .description("Add a component from GitLab")
  .argument("[component]", "Component to install (e.g., button or @dotcn/primitives/button)")
  .option("-p, --project <project>", "GitLab project path")
  .option("-o, --overwrite", "Overwrite existing files")
  .option("--no-deps", "Skip installing dependencies")
  .action(async (componentId, options) => {
    // Load config (local first, then global)
    const localConfigPath = path.join(process.cwd(), "dotcn.config.json");
    let cliConfig: DotcnCliConfig;

    if (fs.existsSync(localConfigPath)) {
      cliConfig = JSON.parse(fs.readFileSync(localConfigPath, "utf-8"));
    } else {
      cliConfig = {
        gitlab: config.get("gitlab") || "https://gitlab.dot.co.id",
        token: config.get("token"),
        defaultProject: config.get("defaultProject"),
        componentsDir: config.get("componentsDir") || "src/components/ui",
        installDeps: options.deps !== false,
      };
    }

    // Check for token
    if (!cliConfig.token) {
      console.log(chalk.yellow("\n⚠ No GitLab token configured."));
      console.log("Run", chalk.bold("dotcn config"), "to set your token.\n");
      return;
    }

    // If no component specified, show selection
    if (!componentId) {
      const spinner = ora("Fetching available components...").start();
      const client = new GitLabClient({
        baseUrl: cliConfig.gitlab!,
        token: cliConfig.token,
      });

      try {
        const project = options.project || cliConfig.defaultProject;
        if (!project) {
          spinner.fail("No project specified. Use -p or set a default project.");
          return;
        }

        const components = await client.listComponents(project);
        spinner.stop();

        if (components.length === 0) {
          console.log(chalk.yellow("No components found in this project."));
          return;
        }

        const answer = await inquirer.prompt([
          {
            type: "checkbox",
            name: "selected",
            message: "Select components to install:",
            choices: components.map((c) => ({
              name: `${c.name} ${c.description ? chalk.dim(`- ${c.description}`) : ""}`,
              value: c.name,
            })),
          },
        ]);

        if (answer.selected.length === 0) {
          console.log(chalk.dim("No components selected."));
          return;
        }

        // Install each selected component
        for (const name of answer.selected) {
          await installComponent(client, project, name, cliConfig, options.overwrite);
        }
      } catch (error) {
        spinner.fail(`Error: ${error}`);
      }
    } else {
      // Install specified component
      const { project, name } = parseComponentId(
        componentId,
        options.project || cliConfig.defaultProject
      );

      if (!project) {
        console.log(chalk.red("Error: No project specified."));
        console.log("Use", chalk.bold("dotcn add <component> -p <project>"));
        return;
      }

      const client = new GitLabClient({
        baseUrl: cliConfig.gitlab!,
        token: cliConfig.token,
      });

      await installComponent(client, project, name, cliConfig, options.overwrite);
    }
  });

async function installComponent(
  client: GitLabClient,
  project: string,
  name: string,
  config: DotcnCliConfig,
  overwrite: boolean = false
): Promise<void> {
  const spinner = ora(`Fetching ${chalk.cyan(name)}...`).start();

  try {
    const component = await client.getComponent(project, name);

    if (!component) {
      spinner.fail(`Component "${name}" not found in ${project}`);
      return;
    }

    spinner.text = `Installing ${chalk.cyan(name)}...`;

    // Determine target directory
    const targetDir = path.join(process.cwd(), config.componentsDir || "src/components/ui");

    // Check for existing files
    if (!overwrite) {
      const existingFiles = component.files.filter((f) =>
        fs.existsSync(path.join(targetDir, path.basename(f.path)))
      );

      if (existingFiles.length > 0) {
        spinner.stop();
        const answer = await inquirer.prompt([
          {
            type: "confirm",
            name: "overwrite",
            message: `${existingFiles.length} file(s) already exist. Overwrite?`,
            default: false,
          },
        ]);

        if (!answer.overwrite) {
          console.log(chalk.dim("Skipped."));
          return;
        }
        spinner.start();
      }
    }

    // Write files
    for (const file of component.files) {
      if (!file.content) continue;

      const filePath = path.join(targetDir, path.basename(file.path));
      const dir = path.dirname(filePath);

      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(filePath, file.content);
    }

    spinner.succeed(`Installed ${chalk.cyan(name)}`);

    // Print installed files
    component.files.forEach((f) => {
      console.log(chalk.dim(`  ✓ ${path.join(config.componentsDir!, path.basename(f.path))}`));
    });

    // Install dependencies
    if (config.installDeps && component.dependencies?.length) {
      const pkgManager = detectPackageManager(process.cwd());
      const installCmd = formatInstallCommand(component.dependencies, pkgManager);

      console.log(chalk.dim(`\nInstalling dependencies...`));
      console.log(chalk.dim(`  ${installCmd}`));

      try {
        execSync(installCmd, { stdio: "inherit", cwd: process.cwd() });
        console.log(chalk.green("✓ Dependencies installed"));
      } catch {
        console.log(chalk.yellow("⚠ Could not auto-install dependencies. Run manually:"));
        console.log(chalk.dim(`  ${installCmd}`));
      }
    }

    // Show registry dependencies if any
    if (component.registryDependencies?.length) {
      console.log(chalk.cyan("\nThis component requires:"));
      component.registryDependencies.forEach((dep) => {
        console.log(chalk.dim(`  - ${dep}`));
      });
      console.log(chalk.dim("\nInstall them with: dotcn add <component>"));
    }
  } catch (error) {
    spinner.fail(`Failed to install ${name}: ${error}`);
  }
}
