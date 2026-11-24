import { CONFIG } from "../constant/config.ts";
import type { CommandParams } from "../types/command.ts";
import { Commands } from "../utils/Commands.ts";
import { Language } from "../utils/Language.ts";
import { LocalData } from "../utils/LocalData.ts";

Commands.add(
  {
    name: "bot",
    alias: [],
    description: "command.bot",
    category: "configuration",
    args: ["sub", "query"],
    useCode: true,
  },
  async ({ sock, key, args }: CommandParams): Promise<void> => {
    const subCommand: { [key: string]: () => Promise<void> } = {
      prefix: async () => {
        console.log("test");
      },
    };

    const filtered = args.slice(
      args.findIndex((e) => Object.keys(subCommand).includes(e)) as number,
    );

    if (!filtered) {
      sock.sendMessage(key.remoteJid!, { text: Language.get("bot.general") });
      return;
    }

    sock.sendMessage(key.remoteJid!, {
      text: "filtered: " + filtered.join(", "),
    });
  },
);

Commands.add(
  {
    name: "chatmode",
    alias: [],
    description: "command.chatmode",
    category: "configuration",
    args: [],
  },
  async ({ sock, key }: CommandParams): Promise<void> => {
    LocalData._active.mode = 1;

    sock.sendMessage(key.remoteJid!, {
      text: Language.get("mode.change").replace(/%mode/g, CONFIG.MODE_ENUMS[0] ?? ""),
    });
  },
);
