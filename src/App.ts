import makeWASocket from "@whiskeysockets/baileys";
import { Connection } from "./utils/Connection.ts";
import { Commands } from "./utils/Commands.ts";
import pino from "pino";
import { LocalData } from "./utils/LocalData.ts";
import { Terminal } from "./utils/Terminal.ts";
import { Language } from "./utils/Language.ts";
import { useMultiFileAuthState } from "./utils/AuthState.ts";
import { Manager } from "./nlp/Manager.ts";
import { MessageHandler } from "./handler/messageHandler.ts";
import type { SetupConfig } from "./types/localData.ts";
import { DownloadNLPModel } from "./service/NLP-downloader.ts";


/**
 * Application Processes
 */
class App {
  /**
   * Main function
   */
  static async setup(config: SetupConfig) {
    Terminal.log("Started app");
    if (config.nlpDownload) await DownloadNLPModel();

    const { state, saveCreds } = await useMultiFileAuthState("auth_info");

    const sock = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      logger: pino({ level: config.mode }),
      browser: ["Windows", "Edge", "20.0.04"],
      shouldSyncHistoryMessage: () => false,
      syncFullHistory: false,
      maxMsgRetryCount: 2,
    });

    sock.ev.on("connection.update", async (event) => {
      Connection.startEvent(event, App.setup, config);
    });

    sock.ev.on("creds.update", saveCreds);

    await Commands.loadCommands(async () => {
      await Manager.setup();
    });
    await LocalData.loadSettings();
    Language.load(LocalData._data.bot.language);
    Terminal.info("Owner execute code:", LocalData._active.code);

    sock.ev.on("messages.upsert", async ({ messages }) => {
      MessageHandler.upsert(messages, sock);
    });
  }
}

export { App };
