import { App } from "./src/App";
import { FlagHandler } from "./src/handler/flagHandler";
import { LocalData } from "./src/utils/LocalData";
import { Terminal } from "./src/utils/Terminal";

process.stdout.write("\x1Bc");

const config = FlagHandler.setup();
LocalData.setupFlag(config);
App.setup(config);

process.title = "MKx Wa Bot";

// Before Exit
process.on("SIGINT", async () => {
	Terminal.log("\nStopping Whatsapp Bot");
	Terminal.log("Config saved", await LocalData.saveSettings());

	setTimeout(() => process.exit(0), 100);
});
