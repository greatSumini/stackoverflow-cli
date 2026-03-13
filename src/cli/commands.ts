import { Command } from "commander";
import { ConfigManager } from "../config/configManager";
import { CLIFormatter } from "./formatters";
import { StackOverflowService } from "../core/stackOverflowService";

export function setupCommands(
  program: Command,
  service: StackOverflowService,
  configManager: ConfigManager,
) {
  program
    .command("logo")
    .description("Display the StackOverflow CLI logo")
    .action(() => {
      CLIFormatter.printLogo();
    });

  // 1. 초기 설정 커맨드 (init)
  program
    .command("init")
    .description("Initialize or update the App Key to increase Rate Limits.")
    .requiredOption("-k, --key <appKey>", "Your Stack Exchange App Key")
    .action((options) => {
      try {
        configManager.saveConfig({ appKey: options.key });
        console.log("\n✅ [Success] App Key has been saved successfully.");
        console.log("You now have 10,000 API requests per day.\n");
      } catch (error) {
        CLIFormatter.printError(error);
        process.exit(1);
      }
    });

  // 2. 검색 커맨드 (search)
  program
    .command("search")
    .description("Search StackOverflow questions")
    .argument(
      "<query>",
      "Search query (supports StackOverflow syntax like [python] is:question)",
    )
    .option("--json", "Output results in JSON format (for AI Agents)")
    .option("-l, --limit <number>", "Number of results to fetch", "5")
    .action(async (query, options) => {
      try {
        const results = await service.searchQuestions(
          query,
          parseInt(options.limit, 10),
        );

        if (options.json) {
          console.log(JSON.stringify(results, null, 2));
        } else {
          CLIFormatter.printSearchResults(results);
        }
      } catch (error) {
        if (options.json) {
          console.error(
            JSON.stringify({
              error: error instanceof Error ? error.message : String(error),
            }),
          );
        } else {
          CLIFormatter.printError(error);
        }
        process.exit(1);
      }
    });

  // 3. 상세 조회 커맨드 (get_question)
  program
    .command("get_question")
    .alias("get")
    .description("Get question details and answers by ID")
    .argument("<id>", "Question ID")
    .option("--json", "Output results in JSON format")
    .option("--max-answers <number>", "Maximum number of answers to fetch", "3")
    .action(async (id, options) => {
      try {
        const questionId = parseInt(id, 10);
        const detail = await service.getQuestionDetails(
          questionId,
          parseInt(options.maxAnswers, 10),
        );

        if (options.json) {
          console.log(JSON.stringify(detail, null, 2));
        } else {
          CLIFormatter.printQuestionDetail(detail);
        }
      } catch (error) {
        if (options.json) {
          console.error(
            JSON.stringify({
              error: error instanceof Error ? error.message : String(error),
            }),
          );
        } else {
          CLIFormatter.printError(error);
        }
        process.exit(1);
      }
    });
}
