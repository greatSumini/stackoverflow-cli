import fs from "fs";
import path from "path";
import os from "os";
import { AppConfig } from "../core/types";

export class ConfigManager {
  private configDir: string;
  private configPath: string;

  constructor() {
    this.configDir = path.join(os.homedir(), ".config", "stackoverflow-cli");
    this.configPath = path.join(this.configDir, "config.json");
  }

  loadConfig(): AppConfig {
    if (!fs.existsSync(this.configPath)) {
      return {}; // 설정 파일이 없으면 빈 객체 반환 (에러 발생 안 함)
    }

    try {
      const rawData = fs.readFileSync(this.configPath, "utf-8");
      return JSON.parse(rawData) as AppConfig;
    } catch (error) {
      console.warn("Failed to parse config file. Using default settings.");
      return {};
    }
  }

  saveConfig(config: AppConfig): void {
    if (!fs.existsSync(this.configDir)) {
      fs.mkdirSync(this.configDir, { recursive: true });
    }
    fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2), "utf-8");
  }
}
