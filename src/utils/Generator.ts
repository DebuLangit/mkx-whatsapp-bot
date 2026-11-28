/**
 * Utility class to generate somethings
 */
export const Generator = {

  /**
   * Generating random string with setted length
   * @param length length of generated string (default: 10)
   * @returns random string
   */
  id(length: number = 10): string {
    let result = "";
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890";

    for (let i = 0; i < length; i++)
      result += chars[Math.floor(Math.random() * chars.length)];

    return result;
  },

  /**
   * Cloning object through stringify and parse
   * @param obj object to cloning
   * @returns cloned object
   */
  cloneObject(obj: object): object {
    return JSON.parse(JSON.stringify(obj));
  }
}
