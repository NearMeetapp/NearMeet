import { globalQueue } from "@/infrastructure/queue/provider";

export type WorkerHandler = (payload: Record<string, unknown>) => Promise<void>;

export interface WorkerDefinition {
  name: string;
  queue: string;
  handler: WorkerHandler;
  concurrency?: number;
}

const registry = new Map<string, WorkerDefinition>();

export function registerWorker(def: WorkerDefinition) {
  registry.set(def.name, def);
  globalQueue.register(def.queue as Parameters<typeof globalQueue.register>[0], async (job) => {
    await def.handler(job.data);
  });
}

export function listWorkers(): WorkerDefinition[] {
  return [...registry.values()];
}

export function getWorker(name: string) {
  return registry.get(name);
}
