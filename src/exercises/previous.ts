/** Practice: the previous question, kept per mode (pure). */
/** The previous-question slot of `mode` (created empty on first use). */
export function previousOf(
  slots: Map<string, { current: unknown }>,
  mode: string,
): { current: unknown } {
  let r = slots.get(mode);
  if (!r) slots.set(mode, (r = { current: null }));
  return r;
}
