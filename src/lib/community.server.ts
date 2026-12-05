import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { telegramCall } from "./lumi-bot.server";
import { channelCode } from "./community";

export interface RankedUser { name: string; character: string | null; points: number; coins: number }
export interface RankedChannel { name: string; username: string; members: number; points: number }

export async function readRankings() {
  const { data, error } = await supabaseAdmin.rpc("lumi_contest_rankings");
  if (error) throw new Error("Could not load rankings.");
  const value = (data ?? {}) as { users?: RankedUser[]; channels?: RankedChannel[] };
  return { users: value.users ?? [], channels: value.channels ?? [] };
}

export async function readOwnChannel(ownerId: number) {
  const { data } = await supabaseAdmin
    .from("lumi_channels")
    .select("id,title,username,member_count,referral_code")
    .eq("owner_id", ownerId)
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  const { count } = await supabaseAdmin
    .from("lumi_channel_referrals")
    .select("player_id", { count: "exact", head: true })
    .eq("channel_id", data.id);
  return { title: data.title, username: data.username, members: data.member_count, code: data.referral_code, joined: count ?? 0 };
}

const ADMIN = new Set(["creator", "administrator"]);

/** Registers a public channel after Telegram confirms the caller owns or administers it and the bot is an admin. */
export async function registerChannel(ownerId: number, username: string) {
  const chatId = `@${username}`;
  let chat: { id: number; type: string; title?: string };
  try {
    chat = (await telegramCall("getChat", { chat_id: chatId })) as typeof chat;
  } catch {
    throw new Error("Channel not found. Check the username and make sure it is public.");
  }
  if (chat.type !== "channel") throw new Error("This username is not a channel.");
  const me = (await telegramCall("getMe", {})) as { id: number };
  const bot = (await telegramCall("getChatMember", { chat_id: chat.id, user_id: me.id }).catch(() => null)) as { status: string } | null;
  if (!bot || bot.status !== "administrator") throw new Error("Add the bot to your channel as an admin first.");
  const owner = (await telegramCall("getChatMember", { chat_id: chat.id, user_id: ownerId }).catch(() => null)) as { status: string } | null;
  if (!owner || !ADMIN.has(owner.status)) throw new Error("Only an admin of this channel can add it.");
  const members = Number(await telegramCall("getChatMemberCount", { chat_id: chat.id }).catch(() => 0)) || 0;
  const { data: existing } = await supabaseAdmin.from("lumi_channels").select("owner_id").eq("id", chat.id).maybeSingle();
  if (existing && existing.owner_id !== ownerId) throw new Error("This channel is already registered by another admin.");
  const { error } = await supabaseAdmin.from("lumi_channels").upsert(
    { id: chat.id, owner_id: ownerId, title: chat.title ?? username, username, member_count: members, active: true, verified_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { onConflict: "id" },
  );
  if (error) throw new Error("Could not save the channel.");
  return readOwnChannel(ownerId);
}

/** Credits a brand-new player to the channel whose invite link they opened. Existing players are never re-bound. */
export async function bindChannelReferral(playerId: number, payload: string) {
  const code = channelCode(payload);
  if (!code) return;
  const { data: player } = await supabaseAdmin.from("lumi_players").select("created_at").eq("id", playerId).maybeSingle();
  if (!player || Date.now() - new Date(player.created_at).getTime() > 10 * 60_000) return;
  const { data: channel } = await supabaseAdmin.from("lumi_channels").select("id").eq("referral_code", code).eq("active", true).maybeSingle();
  if (!channel) return;
  await supabaseAdmin.from("lumi_channel_referrals").upsert({ player_id: playerId, channel_id: channel.id }, { onConflict: "player_id", ignoreDuplicates: true });
}
