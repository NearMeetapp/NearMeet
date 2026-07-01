/**
 * Participant service — join/leave, roles, host controls.
 * Implementation: Step 11 (Meeting Room)
 */

export const participantService = {
  async join(_meetingId: string, _userId: string) {
    throw new Error("Not implemented — Step 11");
  },

  async leave(_meetingId: string, _userId: string) {
    throw new Error("Not implemented — Step 11");
  },

  async remove(_meetingId: string, _participantId: string, _hostWallet: string) {
    throw new Error("Not implemented — Step 11");
  },

  async muteAll(_meetingId: string, _hostWallet: string) {
    throw new Error("Not implemented — Step 11");
  },
};
