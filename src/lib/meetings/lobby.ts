export interface LobbySettings {
  lobbyEnabled?: boolean | null;
  waitingRoom?: boolean | null;
  hostApproval?: boolean | null;
}

/**
 * Guests stay out until a host admits them when the lobby, waiting room,
 * or host-approval setting is on. Missing settings stay on so a meeting
 * cannot be joined just because metadata omitted the flag.
 */
export function meetingRequiresLobby(settings?: LobbySettings | null): boolean {
  if (!settings) return true;
  if (settings.hostApproval === true) return true;
  if (settings.lobbyEnabled === false && settings.waitingRoom === false) return false;
  return (settings.lobbyEnabled ?? true) || (settings.waitingRoom ?? true);
}
