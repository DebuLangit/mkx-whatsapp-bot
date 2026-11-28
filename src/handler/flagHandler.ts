import * as flags from "flg";
import { LoggerModeEnums, type LoggerMode, type SetupConfig } from "../types/localData";

/**
 * Handler to read flag feature
 */
export const FlagHandler = {

  /**
   * Defining flag features
   */
  define() {
    flags.defineString("mode", "silent", "Logger mode");
    flags.defineBoolean("use-timestamp", false, "Console with timestamp");
    flags.defineBoolean("nlp-download", false, "Download default nlp file training from Zxra-Creation/MKx-NLP");

    flags.parse();
  },

  /**
   * Setuping flag feature
   * @returns setup config aplications
   */
  setup() {
    this.define();

    const flagMode = flags.get("mode") as string;

    const result: SetupConfig = {
      nlpDownload: flags.get("nlp-download") as boolean ?? false,
      mode: ((Object.values(LoggerModeEnums) as string[]).includes(flagMode) ? flagMode : "silent") as LoggerMode,
      useTimestamp: flags.get("use-timestamp") as boolean ?? false
    }

    return result;
  },
};
