import type { CommandParams } from "../types/command.ts";
import { Commands } from "../utils/Commands.ts";
import { Formatter } from "../utils/Formatter.ts";
import { Language } from "../utils/Language.ts";
import { LocalData } from "../utils/LocalData.ts";

Commands.add(
  {
    name: "help",
    alias: [],
    description: "command.help",
    category: "helper",
    args: [],
    read: true,
  },
  async ({ sock, key, args, text }: CommandParams): Promise<void> => {
    const filters = Formatter.getQuote(text);

    if (filters.length > 0) {
      filters.forEach((word) => {
        const command = Commands.get(word, args.slice(1));

        if (!command) {
          sock.sendMessage(key.remoteJid!, {
            text: `There is no command with that ${word}, you can use 'mkx menu'`,
          });
          return;
        }

        sock.sendMessage(key.remoteJid!, {
          text: Language.get("help.detail")
            .replace("%cmd", Formatter.capitalWord(command.config.name))
            .replace("%description", Language.get(command.config.description))
            .replace(
              "%alias",
              command.config.alias.length > 0
                ? command.config.alias.join(", ")
                : "None",
            )
            .replace(
              "%usage",
              `mkx ${command.config.name}` +
                command.config.args.map((e) => "<" + e + ">").join(" "),
            ),
        });
      });
        return;
    }

    sock.sendMessage(key.remoteJid!, {
      text: Language.get("help.all")
        .replace(/%version/g, LocalData._data.bot.version)
        .replace(/%prefix/g, LocalData._data.bot.prefix)
        .replace(/%language/g, LocalData._data.bot.language),
    });
  },
);
