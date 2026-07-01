import type { PlatformEventType } from "@/types/platform.types";

export const PLATFORM_EVENTS: PlatformEventType[] = [
  "MeetingCreated",
  "MeetingStarted",
  "MeetingEnded",
  "OrganizationCreated",
  "WorkspaceCreated",
  "UserInvited",
  "RecordingFinished",
  "AISummaryGenerated",
  "ActionItemsCreated",
  "InvitationAccepted",
  "WorkflowCompleted",
  "PluginInstalled",
  "WebhookReceived",
];

type EventHandler = (payload: Record<string, unknown>) => Promise<void>;

const handlers = new Map<string, EventHandler[]>();

export const eventBus = {
  on(eventType: string, handler: EventHandler) {
    const list = handlers.get(eventType) ?? [];
    list.push(handler);
    handlers.set(eventType, list);
  },

  async emit(eventType: PlatformEventType | string, payload: Record<string, unknown>) {
    const list = handlers.get(eventType) ?? [];
    for (const handler of list) {
      await handler(payload);
    }
  },

  clear() {
    handlers.clear();
  },
};
