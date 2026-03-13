#!/usr/bin/env node
import { Command } from "commander";
import { ConfigManager } from "./config/configManager";
import { ApiClient } from "./api/apiClient";
import { QuestionRepository } from "./api/questionRepository";
import { StackOverflowService } from "./core/stackOverflowService";
import { setupCommands } from "./cli/commands";

async function bootstrap() {
  const program = new Command();
  program
    .name("stackoverflow")
    .description(
      "CLI tool for searching StackOverflow without leaving your terminal",
    )
    .version("1.0.0");

  // 1. 의존성 주입 (Dependency Injection) 조립
  const configManager = new ConfigManager();
  const config = configManager.loadConfig(); // 저장된 환경설정 로드

  const apiClient = new ApiClient(config); // App Key가 있다면 여기서 주입됨
  const repository = new QuestionRepository(apiClient);
  const service = new StackOverflowService(repository);

  // 2. 명령어 등록
  setupCommands(program, service, configManager);

  // 3. CLI 실행
  program.parse(process.argv);
}

// 프로세스 실행
bootstrap().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
