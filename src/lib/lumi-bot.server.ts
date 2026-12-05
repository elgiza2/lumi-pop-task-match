import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { postForDay, firstPost } from "./bot-messages";
import { COMMUNITY_CHAT } from "./bot";
import { sendTelegramPhoto } from "./telegram-photo.server";

export async function telegramCall(
  method: string,
  payload: Record<string, unknown>,
  token = process.env["TELEGRAM_BOT_TOKEN"],
) {
  if (!token) throw new Error("Bot token is not configured.");
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = (await response.json()) as { ok: boolean; result?: unknown; description?: string };
  if (!response.ok || !body.ok)
    throw new Error(
      `Telegram [${response.status}]: ${(body.description ?? "Request failed").replaceAll(token, "[redacted]")}`,
    );
  return body.result;
}

/** UTC hour slots: morning post from 09:00, evening post from 18:00. */
export const dueSlot = (date: Date): 0 | 1 | null =>
  date.getUTCHours() >= 18 ? 1 : date.getUTCHours() >= 9 ? 0 : null;

/**
 * Sends a slot's post to the community, every active registered channel and optionally
 * bot subscribers. Each (day, slot, chat) is reserved once, so retries never double-post.
 */
export async function sendDailyPosts(launch = false, slot: 0 | 1 = 0, subscribers = true) {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  if (!token) throw new Error("Bot token is not configured.");
  const date = new Date();
  const day = date.toISOString().slice(0, 10);
  const post = launch ? firstPost() : postForDay(date, slot);
  const community = (await telegramCall("getChat", { chat_id: COMMUNITY_CHAT })) as { id: number };
  let sent = 0,
    failed = 0;
  const send = async (chatId: number) => {
    const { error: reserved } = await supabaseAdmin
      .from("ceyo_v2_post_deliveries")
      .insert({ day, slot, chat_id: chatId });
    if (reserved?.code === "23505") return;
    if (reserved) throw new Error("Could not record post delivery.");
    try {
      await sendTelegramPhoto(token, chatId, post.photo, post.caption, post.keyboard);
      await supabaseAdmin.from("ceyo_v2_post_deliveries").update({ status: "sent" })
        .eq("day", day).eq("slot", slot).eq("chat_id", chatId);
      sent++;
    } catch (error) {
      failed++;
      await supabaseAdmin.from("ceyo_v2_post_deliveries").delete()
        .eq("day", day).eq("slot", slot).eq("chat_id", chatId);
      if (chatId > 0 && String(error).includes("[403]"))
        await supabaseAdmin.from("ceyo_v2_players").update({ subscribed: false }).eq("id", chatId);
      console.error("Daily Telegram delivery failed", String(error));
    }
  };
  await send(community.id);
  const { data: channels, error: channelError } = await supabaseAdmin
    .from("ceyo_v2_channels").select("id").eq("active", true);
  if (channelError) throw new Error("Could not load registered channels.");
  for (const row of channels ?? []) if (row.id !== community.id) await send(row.id);
  if (subscribers)
    for (let offset = 0; ; offset += 100) {
      const { data, error } = await supabaseAdmin.from("ceyo_v2_players").select("id")
        .eq("subscribed", true).order("id").range(offset, offset + 99);
      if (error) throw new Error("Could not load bot subscribers.");
      const rows = data ?? [];
      for (let i = 0; i < rows.length; i += 5)
        await Promise.all(rows.slice(i, i + 5).map((row) => send(row.id)));
      if (rows.length < 100) break;
    }
  return { sent, failed };
}

/** Called on bot traffic: posts the due slot to the community and channels once. */
export async function postIfDue(now = new Date()) {
  const slot = dueSlot(now);
  if (slot == null) return;
  const { count } = await supabaseAdmin.from("ceyo_v2_post_deliveries")
    .select("chat_id", { count: "exact", head: true })
    .eq("day", now.toISOString().slice(0, 10)).eq("slot", slot);
  if ((count ?? 0) > 0) return;
  await sendDailyPosts(false, slot, false);
}
