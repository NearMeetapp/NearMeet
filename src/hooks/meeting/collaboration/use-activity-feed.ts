"use client";

import { useActivityStore, useNotificationStore } from "@/stores/notification.store";

export function useActivityFeed() {
  const events = useActivityStore((s) => s.events);
  return { events };
}

export function useMeetingNotifications() {
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const addNotification = useNotificationStore((s) => s.addNotification);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  return { notifications, unreadCount, addNotification, markAllRead };
}

export function useCollaborationEvents() {
  const addActivity = useActivityStore((s) => s.addEvent);
  const addNotification = useNotificationStore((s) => s.addNotification);

  const onParticipantJoined = (name: string, identity: string) => {
    const meetingId = "";
    addActivity({
      type: "participant_joined",
      meetingId,
      actorIdentity: identity,
      actorName: name,
      createdAt: new Date().toISOString(),
    });
    addNotification({
      type: "participant_joined",
      title: "Participant joined",
      message: `${name} joined the meeting`,
      createdAt: new Date().toISOString(),
    });
  };

  const onParticipantLeft = (name: string, identity: string) => {
    addActivity({
      type: "participant_left",
      meetingId: "",
      actorIdentity: identity,
      actorName: name,
      createdAt: new Date().toISOString(),
    });
  };

  return { onParticipantJoined, onParticipantLeft };
}
