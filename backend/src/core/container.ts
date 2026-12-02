import { injections, type Constructor } from "@/core/metadata.js";

const instances = new Map<Constructor, unknown>();

export function resolve<T>(cls: Constructor<T>): T {
  if (instances.has(cls)) return instances.get(cls) as T;

  const deps = injections.get(cls) ?? new Map<number, Constructor>();
  const count = deps.size === 0 ? 0 : Math.max(...deps.keys()) + 1;

  const args = Array.from({ length: count }, (_, i) => {
    const token = deps.get(i);
    if (!token) {
      throw new Error(`Missing @Inject() for parameter ${i} of ${cls.name}`);
    }
    return resolve(token);
  });

  const instance = new cls(...args);
  instances.set(cls, instance);
  return instance;
}