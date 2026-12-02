import { writeFile, readFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { downloadMediaMessage, proto } from "@whiskeysockets/baileys";
import type { CommandParams } from "../types/command.ts";
import { Commands } from "../utils/Commands.ts";
import { Language } from "../utils/Language.ts";
import { createSticker } from "../utils/sticker.ts";

function wrapMemeText(text: string, maxChars = 20): string {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if (!currentLine) {
      currentLine = word;
    } else if (currentLine.length + 1 + word.length <= maxChars) {
      currentLine += ` ${word}`;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.join("\n");
}

function escapeDrawtext(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\u2019") // Ganti apostrof agar tidak memutus single-quote filter FFmpeg
    .replace(/:/g, "\\:")
    .replace(/%/g, "\\%");
}

async function renderMemeImage(
  imageBuffer: Buffer,
  topText: string,
  bottomText: string,
): Promise<Buffer> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inputPath = join(tmpdir(), `mkx-smeme-in-${id}.img`);
  const outputPath = join(tmpdir(), `mkx-smeme-out-${id}.png`);

  try {
    await writeFile(inputPath, imageBuffer);

    const filters: string[] = [];

    if (topText) {
      const escapedTop = escapeDrawtext(wrapMemeText(topText.toUpperCase()));
      filters.push(
        `drawtext=text='${escapedTop}':fontcolor=white:borderw=4:bordercolor=black:fontsize=max(24\\,h/11):x=(w-text_w)/2:y=h*0.04`,
      );
    }

    if (bottomText) {
      const escapedBottom = escapeDrawtext(
        wrapMemeText(bottomText.toUpperCase()),
      );
      filters.push(
        `drawtext=text='${escapedBottom}':fontcolor=white:borderw=4:bordercolor=black:fontsize=max(24\\,h/11):x=(w-text_w)/2:y=h-text_h-(h*0.05)`,
      );
    }

    const proc = Bun.spawn(
      [
        "ffmpeg",
        "-y",
        "-i",
        inputPath,
        "-vf",
        filters.join(","),
        "-frames:v",
        "1",
        outputPath,
      ],
      { stdout: "ignore", stderr: "pipe" },
    );

    const exitCode = await proc.exited;
    if (exitCode !== 0) {
      const errMsg = await new Response(proc.stderr).text();
      throw new Error(`FFmpeg exited with code ${exitCode}: ${errMsg}`);
    }

    return await readFile(outputPath);
  } finally {
    await Promise.allSettled([unlink(inputPath), unlink(outputPath)]);
  }
}

Commands.add(
  {
    name: "smeme",
    alias: ["stickermeme", "memesticker"],
    description: "command.smeme",
    category: "utility",
    args: ["<top>|<bottom>"],
    prevWord: ["create", "bikin", "gawe", "gawekna"],
    read: true,
    withImage: true,
  },
  async ({ sock, key, content, args, message }: CommandParams): Promise<void> => {
    const jid = key.remoteJid!;

    if (!(content instanceof proto.Message.ImageMessage)) return;

    const cleanedArgs =
      args.length > 0 &&
      ["smeme", "stickermeme", "memesticker"].includes(args[0]!.toLowerCase())
        ? args.slice(1)
        : args;

    const rawText = cleanedArgs.join(" ").trim();

    if (!rawText) {
      await sock.sendMessage(jid, {
        text:
          Language.get("smeme.missing.text") !== "smeme.missing.text"
            ? Language.get("smeme.missing.text")
            : "Masukkan teks meme pada caption gambar!\nContoh:\n• `mkx smeme 0 SANITY | DOCTOR MOMENT`\n• `mkx smeme KAPAN ENDFIELD RILIS`",
      });
      return;
    }

    if (!Bun.which("ffmpeg")) {
      await sock.sendMessage(jid, {
        text: "Fitur `smeme` membutuhkan *FFmpeg* terpasang di server/komputer host.",
      });
      return;
    }

    let topText = "";
    let bottomText = "";

    if (rawText.includes("|")) {
      const [topPart, ...rest] = rawText.split("|");
      topText = (topPart ?? "").trim();
      bottomText = rest.join("|").trim();
    } else {
      bottomText = rawText;
    }

    if (!topText && !bottomText) {
      await sock.sendMessage(jid, {
        text: "Teks atas atau bawah tidak boleh kosong. Contoh: `mkx smeme ATAS | BAWAH`",
      });
      return;
    }

    await sock.sendMessage(jid, {
      react: { text: "🎨", key },
    });
    await sock.sendPresenceUpdate("composing", jid);

    try {
      const mediaBuffer = (await downloadMediaMessage(message, "buffer", {
        options: {},
      })) as Buffer;

      const memeImageBuffer = await renderMemeImage(
        mediaBuffer,
        topText,
        bottomText,
      );

      const pack = "MKx from Zxra";
      const author = "Khyro";
      const stickerBuf = await createSticker(memeImageBuffer, pack, author);

      await sock.sendMessage(jid, {
        sticker: stickerBuf,
      });
    } catch (error) {
      console.error("[smeme error]:", error);
      await sock.sendMessage(jid, {
        text: "Gagal memproses stiker meme. Pastikan format gambar valid (JPG/PNG/WebP).",
      });
    } finally {
      await sock.sendPresenceUpdate("available", jid);
    }
  },
);
