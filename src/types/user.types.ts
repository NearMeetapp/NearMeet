export interface User {
  id: string;
  walletAddress: string;
  displayName: string | null;
  profileImage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  totalMeetings: number;
  hoursInMeeting: number;
  participantsHosted: number;
}

export interface UpdateUserInput {
  displayName?: string;
  profileImage?: string;
}
