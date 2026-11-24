import type { ActiveData, ChatLog, SettingData } from "../types/localData.ts";
import { Generator } from "./Generator.ts";
import { Language } from "./Language.ts";
import { Terminal } from "./Terminal.ts";
import { readFileSync } from "fs";

/**
 * Utility class to store bot data
 */
export const LocalData = {
  /**
   * Variable for storing bot settings data
   */
  _data: {
    bot: {
      language: "en_US",
      system_language: 'en',
      prefix: "mkx",
      version: "0.0.0",
    },
  } as SettingData,

  /**
   * Variable for storing active data
   */
  _active: {
    code: Generator.id(),
    isHearing: false,
    mode: 0,
  } as ActiveData,

  /**
   * AI chat logs, max _chatLog[100]
   */
  _chatLog: [
    {
      role: "system",
      content: Language.get("ai.initiator"),
    },
  ] as ChatLog[],

  /**
   * Loading setting from settings.json
   */
  loadSettings(): void {
    Terminal.log("Loading settings");

    const file = readFileSync("settings.json", { encoding: "utf8" });

    const json = JSON.parse(file) as SettingData;
    this._data = json;
  },

  /**
   * Saving settings.json
   */
  async saveSettings(): Promise<void> {
    Terminal.log("Saving settings");
    await Bun.write("settings.json", JSON.stringify(this._data));
  },

  addChatLog(chat: ChatLog): ChatLog[] {
    this._chatLog.push(chat);
    if (this._chatLog.length > 100) this._chatLog.shift();

    return this._chatLog;
  }
}
