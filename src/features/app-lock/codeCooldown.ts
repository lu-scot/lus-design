export const secondsLeft = (deadline: number) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

/** Keep old native replies from undoing a later code check or reset. */
export function createCodeCooldown(read: () => number, write: (deadline: number) => void) {
  let issued = 0;
  let applied = 0;
  return {
    async track<T extends { wait: number }>(request: Promise<T>): Promise<T> {
      const id = ++issued;
      const result = await request;
      if (id < applied) return { ...result, wait: secondsLeft(read()) };
      applied = id;
      write(result.wait ? Date.now() + result.wait * 1000 : 0);
      return result;
    },
    reset() {
      applied = ++issued;
      write(0);
    }
  };
}
