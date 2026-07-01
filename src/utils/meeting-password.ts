import { hashString } from "@/utils/crypto";

export async function hashMeetingPassword(password: string): Promise<string> {
  return hashString(`nearmeet:meeting:${password}`);
}

export async function verifyMeetingPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const computed = await hashMeetingPassword(password);
  return computed === hash;
}
