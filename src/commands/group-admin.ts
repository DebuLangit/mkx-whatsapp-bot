import type { CommandParams } from "../types/command.ts";
import { Commands } from "../utils/Commands.ts";
import { Formatter } from "../utils/Formatter.ts";
import { Language } from "../utils/Language.ts";

Commands.add(
  {
    name: "creategroup",
    alias: ["crtgc"],
    description: "command.group.create",
    category: "group",
    args: ["name"],
  },
  async ({ sock, key, args }: CommandParams): Promise<void> => {
    if (args.length < 1) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.subject.missing"),
      });
      return;
    }

    const subject = args.join(" ");

    const group = await sock.groupCreate(subject, [key.participant!]);
    sock.groupParticipantsUpdate(group.id, [key.participant!], "promote");

    sock.sendMessage(group.id, { text: Language.get("group.create.greet") });
  },
);

Commands.add(
  {
    name: "setsubject",
    alias: [],
    description: "command.group.subject",
    category: "group",
    args: ["new-name"],
    isAdmin: true,
  },
  async ({ sock, key, text }: CommandParams): Promise<void> => {
    const newName = Formatter.getQuote(text)[0];
    const old = await sock.groupMetadata(key.remoteJid!);

    if (
      !old.participants.some(
        (e) =>
          e.id === key.participant &&
          (e.admin === "admin" || e.admin === "superadmin"),
      )
    ) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.not.admin"),
      });
      return;
    }

    if (!newName) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("input.invalid"),
      });

      return;
    }

    await sock.groupUpdateSubject(key.remoteJid!, newName);

    sock.sendMessage(key.remoteJid!, {
      text: Language.get("group.subject.change")
        .replace("%old", old.subject)
        .replace("%new", newName),
    });
  },
);

Commands.add(
  {
    name: "setdescription",
    alias: [],
    description: "command.group.description",
    category: "group",
    args: ["new-description"],
    isAdmin: true,
  },
  async ({ sock, key, text }: CommandParams): Promise<void> => {
    const group = await sock.groupMetadata(key.remoteJid!);

    if (
      !group.participants.some(
        (e) =>
          e.id === key.participant &&
          (e.admin === "admin" || e.admin === "superadmin"),
      )
    ) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.not.admin"),
      });
      return;
    }

    const description = Formatter.getQuote(text)[0];

    await sock.groupUpdateDescription(key.remoteJid!, description);

    sock.sendMessage(key.remoteJid!, {
      text: Language.get("group.description.change"),
    });
  },
);

Commands.add(
  {
    name: "promote",
    alias: [],
    description: "command.group.promote",
    category: "group",
    args: ["mentions"],
    isAdmin: true,
  },
  async ({ sock, key, content, message }: CommandParams): Promise<void> => {
    const group = await sock.groupMetadata(key.remoteJid!);

    if (
      !group.participants.some(
        (e) =>
          e.id === key.participant &&
          (e.admin === "admin" || e.admin === "superadmin"),
      )
    ) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.not.admin"),
      });
      return;
    }

    const mentions = ("contextInfo" in content
      ? content.contextInfo?.mentionedJid
      : undefined) ?? [];
    if (mentions.length < 1) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.promote.noMentions"),
      });
      return;
    }

    await sock.groupParticipantsUpdate(key.remoteJid!, mentions, "promote");

    sock.sendMessage(key.remoteJid!, {
      text: Language.get("group.promote.success"),
      mentions,
    });
  },
);

Commands.add(
  {
    name: "demote",
    alias: [],
    description: "command.group.demote",
    category: "group",
    args: ["mentions"],
    isAdmin: true,
  },
  async ({ sock, key, content }: CommandParams): Promise<void> => {
    const group = await sock.groupMetadata(key.remoteJid!);

    if (
      !group.participants.some(
        (e) =>
          e.id === key.participant &&
          (e.admin === "admin" || e.admin === "superadmin"),
      )
    ) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.not.admin"),
      });
      return;
    }

    const mentions = ("contextInfo" in content
      ? content.contextInfo?.mentionedJid
      : undefined) ?? [];
    if (mentions.length < 1) {
      sock.sendMessage(key.remoteJid!, {
        text: Language.get("group.demote.noMentions"),
      });
      return;
    }

    await sock.groupParticipantsUpdate(key.remoteJid!, mentions, "demote");

    sock.sendMessage(key.remoteJid!, {
      text: Language.get("group.demote.success"),
      mentions,
    });
  },
);
