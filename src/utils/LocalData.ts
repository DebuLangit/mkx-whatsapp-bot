import { CONFIG } from "../constant/config.ts";
import type { ActiveData, ChatLog, SettingData, SetupConfig } from "../types/localData.ts";
import { Generator } from "./Generator.ts";
import { Language } from "./Language.ts";
import { Terminal } from "./Terminal.ts";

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
      ai_endpoint: undefined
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
   * Flag features data
   */
  _flags: {} as SetupConfig,
  /**
   * Loading setting from settings.json
   */
  async loadSettings(): Promise<void> {
    Terminal.log("Loading settings");
    let file = Bun.file(CONFIG.SETTINGS_PATH);
    if (!(await file.exists())) {
      Terminal.info("Settings file cannot be found on /settings, use default settings file");
      file = Bun.file(CONFIG.DEFAULT_SETTINGS_PATH);
    }

    const json = (await file.json()) as SettingData;
    this._data = json;
  },

  /**
   * Saving settings.json
   */
  async saveSettings(): Promise<number> {
    Terminal.log("Saving settings");
    const proc = await Bun.write(CONFIG.SETTINGS_PATH, JSON.stringify(this._data));

    return proc;
  },

  /**
   * Adding new chat log and return the new one
   *
   * @param chat new chat data
   * @returns array of chat log
   */
  addChatLog(chat: ChatLog): ChatLog[] {
    this._chatLog.push(chat);
    if (this._chatLog.length > 100) this._chatLog.shift();

    return this._chatLog;
  },

  /**
   * Setup config flag features
   *
   * @param config flag features config
   */
  setupFlag(config: SetupConfig): void {
    this._flags = config;
  }
}
