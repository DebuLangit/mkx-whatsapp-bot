import type { CommandParams } from "../types/command.ts";
import { Commands } from "../utils/Commands.ts";

interface OperatorQuote {
  operator: string;
  universe: "Arknights" | "Arknights: Endfield";
  faction: string;
  quote: string;
}

const QUOTES: OperatorQuote[] = [
  {
    operator: "Kal'tsit",
    universe: "Arknights",
    faction: "Rhodes Island",
    quote:
      "Doctor, history is not a gentle river. Every step forward demands that someone bears the weight of the past.",
  },
  {
    operator: "Amiya",
    universe: "Arknights",
    faction: "Rhodes Island",
    quote:
      "Even if the road ahead is covered in Originium dust, as long as we stand together, Rhodes Island will never lose its way.",
  },
  {
    operator: "Doctor",
    universe: "Arknights",
    faction: "Rhodes Island",
    quote:
      "Sanity: 0 / 135. Boiling instant noodles in my mouth at 3 AM is a valid tactical decision.",
  },
  {
    operator: "W",
    universe: "Arknights",
    faction: "Babel / Rhodes Island",
    quote:
      "Surprise! Did you really think a plan survives intact after meeting me? Let's make some fireworks, Doctor.",
  },
  {
    operator: "Texas",
    universe: "Arknights",
    faction: "Penguin Logistics",
    quote:
      "I don't talk much. Point me at the target, hand over the Pocky, and consider the delivery done.",
  },
  {
    operator: "Lappland",
    universe: "Arknights",
    faction: "Siracusa",
    quote:
      "Hahahaha! Show me what you're really hiding beneath that calm face, Texas!",
  },
  {
    operator: "Exusiai",
    universe: "Arknights",
    faction: "Penguin Logistics",
    quote:
      "Apple pie! Lock and load, Leader—tell me where to aim and I'll clear the lane in seconds!",
  },
  {
    operator: "Patriot",
    universe: "Arknights",
    faction: "Reunion Movement",
    quote:
      "I will not kneel. Not to fate, not to calamity, and certainly not to a world that abandons the Infected.",
  },
  {
    operator: "SilverAsh",
    universe: "Arknights",
    faction: "Karlan Trade",
    quote:
      "On a chessboard, hesitation is fatal. Fortunately for you, my friend, our interests align.",
  },
  {
    operator: "Endministrator",
    universe: "Arknights: Endfield",
    faction: "Endfield Industries",
    quote:
      "Talos-II is harsh and uncharted, yet every AIC outpost we build pushes back the frontier a little further.",
  },
  {
    operator: "Perlica",
    universe: "Arknights: Endfield",
    faction: "Endfield Industries",
    quote:
      "Supervisor, all Protocol-Originium telemetry on Talos-II is nominal. Endfield Industries awaits your next directive.",
  },
  {
    operator: "Chen Qianyu",
    universe: "Arknights: Endfield",
    faction: "Endfield Industries",
    quote:
      "Leave the vanguard to me! No matter how tough their Aggeloi armor is, my blade will break their stance!",
  },
  {
    operator: "Wulfgard",
    universe: "Arknights: Endfield",
    faction: "Landbreakers / Endfield",
    quote:
      "Out here in the wastelands of Talos-II, trust isn't given freely—it's earned in the middle of a firefight.",
  },
  {
    operator: "Ember",
    universe: "Arknights: Endfield",
    faction: "Order of Steel Oath",
    quote:
      "Stand behind my shield. As long as I still draw breath, not a single scratch will reach the squad.",
  },
];

Commands.add(
  {
    name: "quote",
    alias: ["prts", "akquote"],
    description: "command.quote",
    category: "utility",
    args: ["[operator | list]"],
  },
  async ({ sock, key, args }: CommandParams): Promise<void> => {
    const jid = key.remoteJid!;

    await sock.sendMessage(jid, {
      react: { text: "📡", key },
    });

    // Antisipasi apakah args[0] masih berisi nama command atau langsung argumen
    const cleanedArgs =
      args.length > 0 &&
      ["quote", "prts", "akquote"].includes(args[0]!.toLowerCase())
        ? args.slice(1)
        : args;

    const query = cleanedArgs.join(" ").trim().toLowerCase();

    if (query === "list") {
      const operatorList = QUOTES.map(
        (item, idx) => `${idx + 1}. *${item.operator}* (${item.universe})`,
      ).join("\n");

      await sock.sendMessage(jid, {
        text: [
          "*┌─[ PRTS ARCHIVE // REGISTERED OPERATORS ]*",
          "*│* Use `mkx prts <name>` to retrieve voice log",
          "*└───────────────────────────────────────*",
          "",
          operatorList,
        ].join("\n"),
      });
      return;
    }

    const pool = query
      ? QUOTES.filter(
          (item) =>
            item.operator.toLowerCase().includes(query) ||
            item.faction.toLowerCase().includes(query) ||
            item.universe.toLowerCase().includes(query),
        )
      : QUOTES;

    if (pool.length === 0) {
      await sock.sendMessage(jid, {
        text: `*[PRTS TERMINAL]* Data untuk *"${cleanedArgs.join(" ")}"* tidak ditemukan.\nKetik \`mkx prts list\` untuk melihat daftar operator yang tersedia.`,
      });
      return;
    }

    const selected = pool[Math.floor(Math.random() * pool.length)]!;

    const reply = [
      "*┌─[ PRTS // VOICE LOG ARCHIVE ]*",
      `*│ Operator :* ${selected.operator}`,
      `*│ Division :* ${selected.faction}`,
      `*│ Universe :* ${selected.universe}`,
      "*└────────────────────────────*",
      "",
      `_"${selected.quote}"_`,
    ].join("\n");

    await sock.sendMessage(jid, { text: reply });
  },
);
