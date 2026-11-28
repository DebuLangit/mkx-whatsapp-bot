import { CONFIG } from "../constant/config";
import { Terminal } from "../utils/Terminal";

/**
 * Downloading model from default config
 */
export const DownloadNLPModel = async () => {
  const outputFile = CONFIG.TRAINING_PATH;

  const res = await fetch(CONFIG.DEFAULT_NLP_URL);
  if (!res.ok) throw new Error(`Failed to download model: ${res.status} ${res.statusText}`);

  const data = await res.json();
  await Bun.write(outputFile, JSON.stringify(data, null, 2));
  Terminal.info("Successfully download the model");
}
