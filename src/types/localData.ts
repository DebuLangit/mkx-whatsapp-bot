import type { LanguageList } from "./language.ts";

export type SettingData = {
  bot: {
    ai_endpoint?: string;
    language: LanguageList;
    system_language: string;
    prefix: string;
    version: string;
  };
};

export type ChatLog = {
  role: string;
  content: string;
}

export type ActiveData = {
  code: string;
  isHearing: boolean;
  mode: number;
}
