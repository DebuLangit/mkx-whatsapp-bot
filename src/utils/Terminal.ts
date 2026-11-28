import chalk from "chalk";
import { LocalData } from "./LocalData";

/**
 * Utility class to printing like console but has been formatted
 */
export const Terminal = {
  /**
   * Printing log
   * @param args anything
   */
  log(...args: any[]): void {
    console.log(
      chalk.whiteBright.bold(
        `[${LocalData._flags.useTimestamp ? new Date().toLocaleString() : "BOT"}]`,
      ),
      ...args,
    );
  },

  /**
   * Printing info
   * @param args anything
   */
  info(...args: any[]): void {
    console.log(
      chalk.greenBright.bold(
        `[${LocalData._flags.useTimestamp ? new Date().toLocaleString() : "BOT"}]`,
      ),
      ...args,
    );
  },

  /**
   * Printing info
   * @param args anything
   */
  print(...args: any[]): void {
    console.log(
      chalk.gray.bold(
        `[${LocalData._flags.useTimestamp ? new Date().toLocaleString() : "BOT"}]`,
      ),
      ...args,
    );
  },

  /**
   * Printing error
   * @param args anything
   */
  error(...args: any[]): void {
    console.log(
      chalk.redBright.bold(
        `[${LocalData._flags.useTimestamp ? new Date().toLocaleString() : "BOT"}]`,
      ),
      ...args,
    );
  },
};
