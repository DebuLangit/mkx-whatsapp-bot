import type { LanguageList } from "./language.ts";

export type ActiveData = {
  code: string;
  isHearing: boolean;
  mode: number;
}

export type ChatLog = {
  role: string;
  content: string;
}

export type SettingData = {
  bot: {
    ai_endpoint?: string;
    language: LanguageList;
    system_language: string;
    prefix: string;
    version: string;
  };
};

export const LoggerModeEnums = {
  Debug: "debug",
  Silent: "silent",
  Trace: "trace",
  Warn: "warn",
} as const;

export type LoggerMode = ObjectValues<typeof LoggerModeEnums>

export type SetupConfig = {
  nlpDownload: boolean,
  mode: LoggerMode,
  useTimestamp: boolean,
}
