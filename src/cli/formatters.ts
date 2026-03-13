import chalk from "chalk";
import { QuestionSummary, QuestionDetail } from "../core/types";

export class CLIFormatter {
  static printSearchResults(results: QuestionSummary[]): void {
    if (results.length === 0) {
      console.log(chalk.yellow("No results found for the given query."));
      return;
    }

    console.log(chalk.bold.blue("\n🔍 Search Results:\n"));
    results.forEach((q, index) => {
      const isAnswered = q.isAnswered ? chalk.green("✓") : chalk.gray("-");
      const dateStr = q.creationDate.toISOString().split("T")[0]; // YYYY-MM-DD

      console.log(`${chalk.bold(index + 1)}. ${chalk.cyan(q.title)}`);
      console.log(
        `   ID: ${chalk.yellow(q.id)} | Score: ${q.score} | Answered: ${isAnswered} | Date: ${dateStr}`,
      );
      console.log(`   ${chalk.gray(q.link)}\n`);
    });
  }

  static printQuestionDetail(detail: QuestionDetail): void {
    console.log(
      chalk.bold.bgBlue.white(`\n Question [${detail.id}] `) +
        chalk.bold.cyan(` ${detail.title} \n`),
    );
    console.log(`Score: ${detail.score} | Link: ${chalk.gray(detail.link)}\n`);

    // 본문 내용 (단순 텍스트 출력. 필요하다면 marked/cli-markdown 라이브러리로 변환 가능)
    console.log(detail.bodyMarkdown);
    console.log(chalk.gray("\n" + "=".repeat(50) + "\n"));

    if (detail.answers.length === 0) {
      console.log(chalk.yellow("No answers available yet."));
      return;
    }

    console.log(chalk.bold.green(`📝 Answers (${detail.answers.length}):\n`));
    detail.answers.forEach((ans, idx) => {
      const acceptMark = ans.isAccepted ? chalk.bold.green("[✓ Accepted]") : "";
      console.log(
        chalk.bold.yellow(`Answer #${idx + 1} `) +
          acceptMark +
          ` (Score: ${ans.score})`,
      );
      console.log(chalk.gray("-".repeat(30)));
      console.log(`${ans.bodyMarkdown}\n`);
    });
  }

  static printError(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    console.error(chalk.red(`\n❌ ${message}\n`));
  }

  static printLogo(): void {
    const logo = ` %*++++++++++++++++++++++++++++++++++++*% 
#++++++++++++++++++++++++++++++++++++++++*
++++++++++++++++++++++++++++++++++++++++++
++++++++++++++++++++++++++++++++++++++++++
+++++++++++++++++++-. .=++++++++++++++++++
++++++++++++++++++=.    :+++++++++++++++++
++++++++++++++++++++-.    :+++++++++++++++
+++++++++++++++-.=++++:     -+++++++++++++
++++++++++++++-    .-++=.    .=+++++++++++
++++++++++++++=.       -+=.    .++++++++++
+++++++++++++++++-.      .--  .=++++++++++
++++++++++++::=+++++=.       :++++++++++++
+++++++++++=      .:-===:   -+++++++++++++
+++++++++++:.              -++++++++++++++
++++++++++++++++-:..      .+++++++++++++++
++++++++++++++++++++++==. -+++++++++++++++
++++++++++:               -+++++++++++++++
++++++++++:               =+++++++++++++++
++++++++++++++++++++++++++++++++++++++++++      stackoverflow
++++++++++++++++++++++++++++++++++++++++++
++++++++++++++++++++++++++++++++++++++++++
#++++++++++++++++++++++++++++++++++++++++*
 %++++++++++++++++++++++++++++++++++++++% `;
    console.log(chalk.bold.rgb(255, 136, 0)(logo));
  }
}
