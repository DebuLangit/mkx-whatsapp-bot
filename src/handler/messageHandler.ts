import makeWASocket, { proto, type WAMessage } from "@whiskeysockets/baileys";
import { LocalData } from "../utils/LocalData";
import { Language } from "../utils/Language";
import { Manager } from "../nlp/Manager";
import { Terminal } from "../utils/Terminal";
import { Commands } from "../utils/Commands";
import { CONFIG } from "../constant/config";

/**
 * Handler for message events
 */
export const MessageHandler = {
  /**
   * Handling message upsert event
   * @param messages all message recieved by WA socket
   * @param sock WA connection
   */
  async upsert(messages: WAMessage[], sock: ReturnType<typeof makeWASocket>) {
    messages.forEach(async (message) => {
      const { message: chat, key } = message;

      const prefix = LocalData._data.bot.prefix;
      const content = chat?.extendedTextMessage ?? chat?.imageMessage ?? chat,
        fromMe = key.fromMe ?? true;

      // if (fromMe) return;
      if (!content || !key.remoteJid) return;

      const text =
        content instanceof proto.Message.ImageMessage
          ? content.caption
          : content instanceof proto.Message.ExtendedTextMessage
            ? content.text
            : chat?.conversation
              ? chat.conversation
              : undefined;

      if (LocalData._active.mode === 1) {
        await this.chatMode(message, text, sock);
        return;
      }

      if (!text || (!LocalData._active.isHearing && !text.includes(prefix)))
        return;

      if (text === prefix) {
        LocalData._active.isHearing = true;

        await sock.sendMessage(
          key.remoteJid,
          { text: Language.get("hearing.start", "?") },
          { quoted: message },
        );
        await sock.readMessages([key]);

        return;
      }

      LocalData._active.isHearing = false;

      const result = await Manager.process(
        LocalData._data.bot.system_language,
        text,
      );
      const intent: string = result.intent as string;

      if ((result.score as number) < 0.5) return;
      const splited = intent.split(".");

      Terminal.print(splited, "->", key.remoteJid);
      switch (splited[0]) {
        case "command":

          const [_intent, intentKey, ..._] = splited;
          const args = text.split(" ").filter((e) => e !== prefix);

          if (!intentKey) return;
          await Commands.handle(intentKey, {
            args,
            content,
            sock,
            key,
            message,
            code: LocalData._active.code,
            text,
          });
          break;
      }
    });
  },

  /**
   * Handling chat mode the applications
   * @param message message data
   * @param text text content
   * @param sock WA connection
   */
  async chatMode(
    message: WAMessage,
    text: string | null | undefined,
    sock: ReturnType<typeof makeWASocket>,
  ) {
    const { key } = message;
    if (!key.remoteJid) return;

    if (!text) return;

    sock.readMessages([key]);

    if (text === "/command") {
      await sock.sendMessage(key.remoteJid, {
        text: Language.get("mode.change").replace(
          /%mode/g,
          CONFIG.MODE_ENUMS[1] ?? "unknown",
        ),
      });

      LocalData._active.mode = 0;
      return;
    }

    try {
      if (!LocalData._data.bot.ai_endpoint) {
        return;
      }

      await sock.sendPresenceUpdate("composing", key.remoteJid);

      const response = await fetch(
        `http://${LocalData._data.bot.ai_endpoint}/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages:
              LocalData.addChatLog(
                { role: "user", content: text },
              ),
            temperature: 0.7,
          }),
        },
      );

      const json = await response.json();

      if (!json.choices?.[0]?.message.content) throw new Error("Error response endpoint");

      sock.sendMessage(key.remoteJid, { text: json.choices[0].message.content });
      LocalData.addChatLog({ role: json.choices[0].message.role ?? 'assistance', content: json.choices[0].message.content })
    } catch (error: unknown) {
      if (!(error instanceof Error)) return;
      Terminal.error("Error on fetch endpoint:", error.message);
    } finally {
      await sock.sendPresenceUpdate("available", key.remoteJid);
    }
  },
};
