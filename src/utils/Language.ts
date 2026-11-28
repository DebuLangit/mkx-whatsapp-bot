import type { LanguageList } from "../types/language.ts";
import { Reader } from "./Reader.ts";
import { Terminal } from "./Terminal.ts";

/**
 * Utility class to handler translation text
 */
class Language {
  /**
   * Language data map
   */
  static _data: Record<string, string> = {};

  /**
   * Load language file
   * @param language locale language
   */
  static load(language: LanguageList): void {
    this._data = {}

    Terminal.log("Loading language, now use", language);

    const data = Reader.file("/src/languages/" + language + ".lang");
    this._data = data;
  }

  /**
   * Get translated text by translate key
   * @param key translate key
   * @param defaultValue default value if, translate key cannot be found (default follow key)
   * @returns translated text
   */
  static get(key: string, defaultValue: string = key): string {
    return this._data[key] ?? defaultValue;
  }
}

export { Language };
