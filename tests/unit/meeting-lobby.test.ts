import { describe, expect, it } from "vitest";

import { meetingRequiresLobby } from "@/lib/meetings/lobby";

describe("meeting lobby", () => {
  it("keeps guests out when lobby defaults are on", () => {
    expect(meetingRequiresLobby({ lobbyEnabled: true, waitingRoom: true, hostApproval: false })).toBe(
      true,
    );
  });

  it("keeps guests out when settings were not stored", () => {
    expect(meetingRequiresLobby(null)).toBe(true);
    expect(meetingRequiresLobby({})).toBe(true);
  });

  it("lets guests in only when lobby and waiting room are both off", () => {
    expect(
      meetingRequiresLobby({ lobbyEnabled: false, waitingRoom: false, hostApproval: false }),
    ).toBe(false);
  });

  it("still requires approval when host approval is explicitly on", () => {
    expect(
      meetingRequiresLobby({ lobbyEnabled: false, waitingRoom: false, hostApproval: true }),
    ).toBe(true);
  });
});
