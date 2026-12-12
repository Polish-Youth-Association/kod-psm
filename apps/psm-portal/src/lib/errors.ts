/** Text of a caught value. `catch` gives `unknown`: usually an Error, but anything can be thrown. */
export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
