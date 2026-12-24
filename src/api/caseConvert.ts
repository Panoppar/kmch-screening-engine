// The API speaks snake_case (IOC v1.3.1 §2.2); the apps use camelCase internally.
// Only object keys are converted; string values (option codes such as
// "light_green" or "not_working") are left untouched.

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

const toSnakeKey = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`).replace(/([a-z])(\d)/g, '$1_$2');
const toCamelKey = (k: string) => k.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());

function convert(value: unknown, key: (k: string) => string): unknown {
  if (Array.isArray(value)) return value.map((v) => convert(v, key));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[key(k)] = convert(v, key);
    return out;
  }
  return value;
}

export function toSnake<T = Json>(value: unknown): T {
  return convert(value, toSnakeKey) as T;
}

export function toCamel<T = unknown>(value: unknown): T {
  return convert(value, toCamelKey) as T;
}
