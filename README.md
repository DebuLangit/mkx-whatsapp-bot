# MKx WhatsApp Bot

MKx is a WhatsApp bot built with [Bun](https://bun.sh/) and [Baileys](https://github.com/WhiskeySockets/Baileys). It uses NLP to recognize commands, manage WhatsApp groups, create stickers from images, and connect to a compatible chat API.

## Features

- NLP-based command recognition with Indonesian and English training examples
- Configurable bot prefix
- Help and menu output grouped by command category
- Group management: create groups, update subjects and descriptions, promote, and demote members
- Sticker creation from image messages
- Chat mode with an OpenAI-compatible API
- Local WhatsApp session storage in `auth_info/`
- Hot reload support for development

## Requirements

- [Bun](https://bun.sh/) 1.x
- An active WhatsApp account
- FFmpeg is optional and only required by media features that use it

## Installation

1. Clone the repository:

```bash
git clone https://github.com/CrzxaExe/mkx-whatsapp-bot.git
cd mkx-whatsapp-bot
```

2. Install dependencies:

```bash
bun install
```

3. Start the bot:

```bash
bun start
```

For development with automatic restarts:

```bash
bun dev
```

On the first run, scan the QR code displayed in the terminal through **WhatsApp > Linked Devices > Link a Device**. The session is stored in `auth_info/`, so you usually only need to authenticate once.

## Configuration

The main configuration is stored in `settings.json`:

```json
{
  "bot": {
    "language": "en_US",
    "system_language": "en",
    "prefix": "mkx",
    "version": "0.1.9"
  }
}
```

| Key | Description |
| --- | --- |
| `bot.language` | Language used for bot response text. Currently, `en_US` is available. |
| `bot.system_language` | Language used by the NLP processor. Use `en` for the current model configuration. |
| `bot.prefix` | Prefix used to invoke commands, for example `mkx`. |
| `bot.version` | Version displayed in the menu and help output. |
| `bot.ai_endpoint` | Optional host for an OpenAI-compatible chat API, for example `127.0.0.1:11434`. |

Example configuration with chat mode enabled:

```json
{
  "bot": {
    "language": "en_US",
    "system_language": "en",
    "prefix": "mkx",
    "version": "0.1.9",
    "ai_endpoint": "127.0.0.1:11434"
  }
}
```

The chat endpoint must provide `POST /v1/chat/completions` and return a chat completions response.

## Usage

Use the prefix to invoke a command:

```text
mkx help
mkx menu
```

If the bot receives only the prefix, it enters listening mode for the next command:

```text
mkx
```

You can also use natural-language phrases that have been included in the NLP training data:

```text
please help me
open menu
create a new group with name MKx Team
create a sticker
```

Use `mkx chatmode` to enable chat mode. Send `/command` in chat mode to return to command mode.

> Some group commands require the bot account or message sender to have administrator privileges in the WhatsApp group.

## Commands

| Command | Description |
| --- | --- |
| `help [command]` | Shows general help or details for a specific command. |
| `menu` | Shows all commands grouped by category. |
| `sticker` / `stiker` / `sc` | Creates a sticker from the image that was sent. |
| `creategroup <name>` | Creates a new group. |
| `setsubject <new-name>` | Changes the group name. |
| `setdescription <description>` | Changes the group description. |
| `promote` | Promotes mentioned members. |
| `demote` | Demotes mentioned members. |
| `chatmode` | Enables chat mode. |

## Project Structure

```text
.
├── index.ts                 # Application entry point and WhatsApp connection
├── settings.json            # Runtime bot configuration
├── settings/
│   └── nlp.json             # NLP intent training data
├── src/
│   ├── commands/            # Command registration and implementations
│   ├── handler/             # WhatsApp message handlers
│   ├── languages/           # Localized response text
│   ├── nlp/                 # NLP setup and processing
│   ├── types/               # TypeScript type declarations
│   └── utils/               # Session, connection, formatter, and other utilities
└── auth_info/               # Local WhatsApp session (do not share)
```

## NLP Training

The bot trains a model if `settings/mkx-model.nlp` does not exist. Training data is loaded from `settings/nlp.json`. After training, the model is saved for subsequent runs.

To update intents or add more phrase variations:

1. Update `settings/nlp.json` or find it on [MKx NLP](https://github.com/Zxra-Create/MKx-NLP).
2. Delete `settings/mkx-model.nlp` to force model retraining.
3. Run `bun start`.

## Security

- Never commit `auth_info/` or `creds.json`; these files contain WhatsApp session credentials.
- Never commit API endpoints, tokens, or credentials to `settings.json` or source code.
- Use the bot only with WhatsApp accounts you own or are authorized to manage.
- Restrict administrator access because bot commands can modify group configuration and members.

## Deployment

The repository includes a `Procfile` for platforms that support worker processes:

```text
worker: bun start
```

Make sure the runtime provides Bun and that `auth_info/` persists across restarts, or use persistent storage. After deployment, open the application logs to scan the QR code.

## License

This project is licensed under the [Apache License 2.0](LICENSE). Copyright (c) 2026 CrzxaExe.
