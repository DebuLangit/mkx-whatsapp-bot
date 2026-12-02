/**
 * All config about loader (not recommended to be update)
 */
export const CONFIG = {

  /**
   * Default url to downlaod nlp file
   */
  DEFAULT_NLP_URL: "https://raw.githubusercontent.com/Zxra-Create/MKx-NLP/refs/heads/main/lyra/lyra-mk-wa-nlp.json",
  /**
   * Default settings path.
   *
   * This file will be loaded if there is no settings/settings.json (SETTINGS_PATH)
   */
  DEFAULT_SETTINGS_PATH: './settings.json',

  /**
   * Bot mode enums
   */
  MODE_ENUMS: ['command', 'chat'],

	/**
	 * Model file directory
	 *
	 * If this file not exist, program will need /settings/nlp.json for training the model.
	 */
	MODEL_PATH: "./settings/mkx-model.nlp",

  /**
   * Settings path
   *
   * If doesn't exists, load DEFAULT_SETTINGS_PATH
   */
  SETTINGS_PATH: "./settings/settings.json",

	/**
	 * Training file directory
	 */
  TRAINING_PATH: "./settings/lyra-mk-wa-nlp.json",

};
