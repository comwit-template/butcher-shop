/** 견본 상점이 이 브라우저에 남기는 값. 저장을 막은 브라우저나 미리보기 창에서는 이 탭이 열려 있는 동안만 기억한다. */
const memory = new Map<string, string>();

export function readText(key: string): string | null {
  try {
    return memory.get(key) ?? localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}
export function writeText(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}
/** 깨진 값이면 빈 상태로 시작한다. */
export function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = readText(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}
export const write = (key: string, value: unknown) =>
  writeText(key, JSON.stringify(value));
