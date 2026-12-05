import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { telegramCall } from "./lumi-bot.server";
import { channelCode, channelInviteLink, canPublishChannel } from "./community";
import { registerPlayer } from "./lumi-identity.server";
import { MINI_APP_URL } from "./bot";

export interface RankedUser { name: string; username: string | null; photo: string | null; character: string | null; points: number; coins: number }
export interface RankedChannel { name: string; username: string; photo: string | null; url: string | null; members: number; points: number }

export async function readRankings() {
  const { data, error } = await supabaseAdmin.rpc("ceyo_v2_contest_rankings");
  if (error) throw new Error("Could not load rankings.");
  const value = (data ?? {}) as { users?: RankedUser[]; channels?: RankedChannel[] };
  return { users: value.users ?? [], channels: value.channels ?? [] };
}

export async function readOwnChannel(ownerId: number) {
  const { data, error } = await supabaseAdmin.from("ceyo_v2_channels")
    .select("id,title,username,member_count,referral_code,photo_url,invite_url")
    .eq("owner_id", ownerId).eq("active", true).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error("Could not load your channel.");
  if (!data) return null;
  const { count, error: countError } = await supabaseAdmin.from("ceyo_v2_channel_referrals")
    .select("player_id", { count: "exact", head: true }).eq("channel_id", data.id);
  if (countError) throw new Error("Could not load channel referrals.");
  return { title: data.title, username: data.username, photo: data.photo_url, url: data.username ? `https://t.me/${data.username}` : data.invite_url, members: data.member_count, code: data.referral_code, joined: count ?? 0 };
}

/** Always re-check the bot and actor with Telegram, including signed webhook promotions. */
export async function registerChannel(ownerId: number, username: string | number) {
  const chatId = typeof username === "number" ? username : `@${username}`;
  const chat = await telegramCall("getChat", { chat_id: chatId }) as { id: number; type: string; title?: string; username?: string; invite_link?: string; photo?: { small_file_id: string } };
  if (chat.type !== "channel") throw new Error("This is not a channel.");
  const me = await telegramCall("getMe", {}) as { id: number };
  const [bot, owner, members] = await Promise.all([
    telegramCall("getChatMember", { chat_id: chat.id, user_id: me.id }) as Promise<{ status: string; can_post_messages?: boolean }>,
    telegramCall("getChatMember", { chat_id: chat.id, user_id: ownerId }) as Promise<{ status: string; user?: { first_name: string; last_name?: string; username?: string } }>,
    telegramCall("getChatMemberCount", { chat_id: chat.id }),
  ]);
  if (!canPublishChannel(bot)) throw new Error("Give the bot administrator access with Post messages enabled so it can send welcome messages.");
  if (!["creator", "administrator"].includes(owner.status)) throw new Error("Only an admin of this channel can add it.");
  const { data: existing, error: lookupError } = await supabaseAdmin.from("ceyo_v2_channels").select("owner_id,welcome_message_id,owner_notified_at,referral_code").eq("id", chat.id).maybeSingle();
  if (lookupError) throw new Error("Could not check channel registration.");
  if (existing && existing.owner_id !== ownerId) throw new Error("This channel is already registered by another admin.");
  await registerPlayer(ownerId, [owner.user?.first_name ?? "Channel admin", owner.user?.last_name].filter(Boolean).join(" "), null, owner.user);
  const { error } = await supabaseAdmin.from("ceyo_v2_channels").upsert({
    id: chat.id, owner_id: ownerId, title: chat.title ?? chat.username ?? "Channel", username: chat.username ?? "",
    member_count: Number(members) || 0, active: true, verified_at: new Date().toISOString(),
    photo_url: chat.photo ? `/api/public/telegram/avatar?kind=channel&id=${chat.id}` : null,
    invite_url: chat.invite_link ?? `https://t.me/c/${String(Math.abs(chat.id)).replace(/^100/, "")}/1`,
  }, { onConflict: "id" });
  if (error) throw new Error("Could not save the channel.");
  const { data: saved } = await supabaseAdmin.from("ceyo_v2_channels").select("referral_code,welcome_message_id,owner_notified_at").eq("id", chat.id).single();
  if (!saved) throw new Error("Could not read registered channel.");
  const link = channelInviteLink(saved.referral_code);
  if (!saved.welcome_message_id) {
    const sent = await telegramCall("sendMessage", { chat_id: chat.id, text: "Welcome to CEYO! Mine, meet your companion and join the community competition.", reply_markup: { inline_keyboard: [[{ text: "Join CEYO", url: link }]] } }) as { message_id: number };
    const { error: deliveryError } = await supabaseAdmin.from("ceyo_v2_channels").update({ welcome_message_id: sent.message_id }).eq("id", chat.id);
    if (deliveryError) throw new Error("Could not record the welcome message.");
  }
  if (!saved.owner_notified_at) {
    try {
      await telegramCall("sendMessage", { chat_id: ownerId, text: `Your channel ${chat.title ?? ""} has been added to the CEYO leaderboard.\nYour channel invitation link:\n${link}`, reply_markup: { inline_keyboard: [[{ text: "Open leaderboard", url: `${MINI_APP_URL}/ranks` }]] } });
      await supabaseAdmin.from("ceyo_v2_channels").update({ owner_notified_at: new Date().toISOString() }).eq("id", chat.id);
    } catch {
      // Telegram cannot DM an administrator who has never started the bot.
      await telegramCall("sendMessage", { chat_id: chat.id, text: "Channel registration is complete. The administrator can open the bot to receive their confirmation and invitation link.", reply_markup: { inline_keyboard: [[{ text: "Open CEYO bot", url: channelInviteLink(saved.referral_code).split("?")[0] }]] } });
    }
  }
  return readOwnChannel(ownerId);
}

export async function handleChannelMembership(update: { chat: { id: number; type: string }; from: { id: number }; new_chat_member: { status: string; can_post_messages?: boolean | undefined } }) {
  if (update.chat.type !== "channel") return;
  if (!canPublishChannel({ status: update.new_chat_member.status, can_post_messages: update.new_chat_member.can_post_messages === true })) {
    const { error } = await supabaseAdmin.from("ceyo_v2_channels").update({ active: false }).eq("id", update.chat.id);
    if (error) throw new Error("Could not deactivate channel.");
    if (update.new_chat_member.status === "administrator") {
      await telegramCall("sendMessage", { chat_id: update.from.id, text: "Enable Post messages in the bot's channel administrator permissions. CEYO needs it to send welcome messages and register your channel." }).catch(() => null);
    }
    return;
  }
  await registerChannel(update.from.id, update.chat.id);
}

export async function bindChannelReferral(playerId: number, payload: string) {
  const code = channelCode(payload);
  if (!code) return;
  const { data: player } = await supabaseAdmin.from("ceyo_v2_players").select("created_at").eq("id", playerId).maybeSingle();
  if (!player || Date.now() - new Date(player.created_at).getTime() > 10 * 60_000) return;
  const { data: channel } = await supabaseAdmin.from("ceyo_v2_channels").select("id").eq("referral_code", code).eq("active", true).maybeSingle();
  if (!channel) return;
  const { error } = await supabaseAdmin.from("ceyo_v2_channel_referrals").upsert({ player_id: playerId, channel_id: channel.id }, { onConflict: "player_id", ignoreDuplicates: true });
  if (error) throw new Error("Could not save channel invitation.");
}
