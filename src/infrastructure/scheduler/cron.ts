import { queueService } from "@/services/queue.service";

export function scheduleCron(queue: string, name: string, intervalMs: number, data: Record<string, unknown> = {}) {
  const run = () => {
    queueService.enqueue(queue as Parameters<typeof queueService.enqueue>[0], { name, data });
    setTimeout(run, intervalMs);
  };
  setTimeout(run, intervalMs);
  return { queue, name, intervalMs };
}
