/**
 * Chat service — persist meeting chat messages.
 * Implementation: Step 11 (Meeting Room)
 */

export const chatService = {
  async sendMessage(_meetingId: string, _userId: string, _content: string) {
    throw new Error("Not implemented — Step 11");
  },

  async getMessages(_meetingId: string, _limit?: number) {
    throw new Error("Not implemented — Step 11");
  },
};
