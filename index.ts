import makeWASocket, { Browsers, proto } from "@whiskeysockets/baileys";
import { Connection } from "./src/utils/Connection.ts";
import { Commands } from "./src/utils/Commands.ts";
import pino from "pino";
import { LocalData } from "./src/utils/LocalData.ts";
import { Terminal } from "./src/utils/Terminal.ts";
import { Language } from "./src/utils/Language.ts";
import { useMultiFileAuthState } from "./src/utils/AuthState.ts";
import { Manager } from "./src/nlp/Manager.ts";
import { MessageHandler } from "./src/handler/messageUpsert.ts";

/**
 * Main function
 */
async function main() {
  Terminal.log("Started app");

  const { state, saveCreds } = await useMultiFileAuthState("auth_info");

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: "debug" }),
    browser: ["Windows", "Edge", "20.0.04"],
    shouldSyncHistoryMessage: () => false,
    syncFullHistory: false,
    maxMsgRetryCount: 2,
  });

  sock.ev.on("connection.update", async (event) => {
    Connection.startEvent(event, main);
  });

  sock.ev.on("creds.update", saveCreds);

  await Commands.loadCommands(async () => {
    await Manager.setup();
  });
  LocalData.loadSettings();
  Language.load(LocalData._data.bot.language);
  Terminal.info("Owner execute code:", LocalData._active.code);

  sock.ev.on("messages.upsert", async ({ messages }) => {
    MessageHandler.upsert(messages, sock);
  });
}

main();
