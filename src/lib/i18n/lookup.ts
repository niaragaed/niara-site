/** The text for a code that comes from outside (the order service, the database), if there is one. */
export const lookup = (texts: Readonly<Record<string, string>>, code: string): string | undefined =>
  Object.hasOwn(texts, code) ? texts[code] : undefined;
