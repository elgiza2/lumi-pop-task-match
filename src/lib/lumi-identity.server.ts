import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { verifyTelegramInitData } from "./telegram-auth.server";
import { initialMiningState, type MiningState } from "./mining";
import { referralId } from "./referrals";
import { equippedCharacter } from './ceyo-benefits.server';
import { miningMultiplier } from './ceyo-benefits';

export async function telegramIdentity(initData: string) {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  if (!token) throw new Error("Telegram is temporarily unavailable.");
  const identity = await verifyTelegramInitData(initData, token);
  await registerPlayer(identity.user.id, [identity.user.first_name, identity.user.last_name].filter(Boolean).join(" "), referralId(identity.startParam), identity.user);
  return identity.user;
}
export async function registerPlayer(id: number, firstName: string, referrer: number | null, profile?: { username?: string | undefined; photo_url?: string | undefined }) {
  let validReferrer: number | null = null;
  if (referrer && referrer !== id) {
    const { data } = await supabaseAdmin
      .from("ceyo_v2_players")
      .select("id")
      .eq("id", referrer)
      .maybeSingle();
    validReferrer = data?.id ?? null;
  }
  const { error } = await supabaseAdmin
    .from("ceyo_v2_players")
    .upsert(
      {
        id,
        first_name: firstName,
        referrer_id: validReferrer,
        state: JSON.parse(JSON.stringify(initialMiningState())),
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
  if (error) throw new Error("Could not save your Telegram account.");
  const { error: updateError } = await supabaseAdmin.from("ceyo_v2_players").update({
    first_name: firstName,
    ...(profile?.username ? { username: profile.username } : {}),
    photo_url: profile?.photo_url ?? `/api/public/telegram/avatar?kind=user&id=${id}`,
  }).eq("id", id);
  if (updateError) throw new Error("Could not update your Telegram profile.");
}
export async function readPlayer(id: number) {
  const { data, error } = await supabaseAdmin
    .from("ceyo_v2_players")
    .select("state,version")
    .eq("id", id)
    .single();
  if (error) throw new Error("Could not load your balance.");
  return {
    state: { ...initialMiningState(), ...(data.state as unknown as Partial<MiningState>), characterMultiplier: miningMultiplier(await equippedCharacter(id)) },
    version: data.version,
  };
}
