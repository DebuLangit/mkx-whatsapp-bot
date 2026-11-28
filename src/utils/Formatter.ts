/**
 * Utility class to formating object
 */
export const Formatter = {
  /**
   * Caplitalize first letter of text
   * @param text text want to format
   * @returns formated text
   */
  capitalWord(text: string, everyWord: boolean = false): string {
    return everyWord ?
      text.split(" ").map(e => e.charAt(0).toUpperCase() + text.slice(1)).join(" ") :
      text.charAt(0).toUpperCase() + text.slice(1);
  },

  /**
   * Get text only been quoted
   * @param text input text
   * @returns quoted texts
   */
  getQuote(text: string): string[] {
    return [...text.matchAll(/"([^"]*)"/g)].map((e) => e[1]!);
  },
}
