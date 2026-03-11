import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import fs from "fs";
import path from "path";
import Conf from "conf";
import { GitLabClient, generateComponentId, type DotcnCliConfig } from "@dotcn/core";

const config = new Conf<DotcnCliConfig>({ projectName: "dotcn" });

export const listCommand = new Command("list")
  .alias("ls")
  .description("List available components")
  .option("-p, --project <project>", "GitLab project path")
  .option("-j, --json", "Output as JSON")
  .action(async (options) => {
    // Load config
    const localConfigPath = path.join(process.cwd(), "dotcn.config.json");
    let cliConfig: DotcnCliConfig;

    if (fs.existsSync(localConfigPath)) {
      cliConfig = JSON.parse(fs.readFileSync(localConfigPath, "utf-8"));
    } else {
      cliConfig = {
        gitlab: config.get("gitlab") || "https://gitlab.dot.co.id",
        token: config.get("token"),
        defaultProject: config.get("defaultProject"),
      };
    }

    // Check for token
    if (!cliConfig.token) {
      console.log(chalk.yellow("\n⚠ No GitLab token configured."));
      console.log("Run", chalk.bold("dotcn config"), "to set your token.\n");
      return;
    }

    const project = options.project || cliConfig.defaultProject;

    if (!project) {
      console.log(chalk.red("Error: No project specified."));
      console.log("Use", chalk.bold("-p <project>"), "or set a default project.\n");
      return;
    }

    const spinner = ora(`Fetching components from ${chalk.cyan(project)}...`).start();

    try {
      const client = new GitLabClient({
        baseUrl: cliConfig.gitlab!,
        token: cliConfig.token,
      });

      const components = await client.listComponents(project);

      if (components.length === 0) {
        spinner.info("No components found in this project.");
        return;
      }

      spinner.succeed(`Found ${components.length} component(s)\n`);

      if (options.json) {
        console.log(JSON.stringify(components, null, 2));
        return;
      }

      // Group by category
      const byCategory = components.reduce(
        (acc, component) => {
          const category = component.category || "general";
          if (!acc[category]) acc[category] = [];
          acc[category].push(component);
          return acc;
        },
        {} as Record<string, typeof components>
      );

      // Print grouped
      Object.entries(byCategory).forEach(([category, items]) => {
        console.log(chalk.bold.cyan(`\n${category.toUpperCase()}`));
        console.log(chalk.dim("─".repeat(40)));

        items.forEach((component) => {
          const id = generateComponentId(project, component.name);
          console.log(`  ${chalk.green(component.name)}`);
          if (component.description) {
            console.log(chalk.dim(`    ${component.description}`));
          }
          console.log(chalk.dim(`    dotcn add ${id}`));
        });
      });

      console.log(chalk.dim(`\n${components.length} components available`));
    } catch (error) {
      spinner.fail(`Error: ${error}`);
    }
  });
