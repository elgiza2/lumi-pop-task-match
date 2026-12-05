import { BOT_URL } from "./bot";

/** Channel invite payload: "ch" + the channel's referral UUID without dashes (fits Telegram's 64-char start limit). */
export function channelCode(payload: string | undefined): string | null {
  const m = /^ch([0-9a-f]{32})$/i.exec(payload ?? "");
  const hex = m?.[1]?.toLowerCase();
  if (!hex) return null;
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
export const channelInviteLink = (code: string) => `${BOT_URL}?start=ch${code.replaceAll("-", "")}`;

export function canPublishChannel(member: { status: string; can_post_messages?: boolean }) {
  return member.status === "administrator" && member.can_post_messages === true;
}

export const addChannelBotLink = (username: string) => `https://t.me/${username}?startchannel&admin=post_messages`;
