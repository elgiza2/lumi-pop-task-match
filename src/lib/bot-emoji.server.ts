import { telegramCall } from './lumi-bot.server';
let cached: { expires: number; ids: string[] } | undefined;
/** Retrieve real IDs from the requested Telegram emoji pack, never guessed IDs. */
export async function startEmojiIds() {
  if (cached && cached.expires > Date.now()) return cached.ids;
  try {
    const set = await telegramCall('getStickerSet', { name: 'creatoper' }) as { stickers?: {custom_emoji_id?:string}[] };
    const ids = (set.stickers ?? []).map(x=>x.custom_emoji_id).filter((id):id is string=>typeof id==='string' && /^\d+$/.test(id)).slice(0,4);
    cached = { expires:Date.now()+3600000, ids };
    return ids;
  } catch {
    // A pack unavailable to this bot must not prevent delivery of the requested photo.
    return [];
  }
}