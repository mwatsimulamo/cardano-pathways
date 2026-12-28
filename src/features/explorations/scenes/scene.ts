export interface SceneProps {
  text: Record<string, string>;
  /** Called once the reader has seen what the scene shows. Safe to call again. */
  onDone: () => void;
}

export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}
