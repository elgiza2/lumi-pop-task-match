import { supabaseAdmin as db } from '@/integrations/supabase/client.server';
import { ownedCharacter } from './ceyo-benefits';
export async function equippedCharacter(playerId: number) {
  const [player, owned] = await Promise.all([
    db.from('ceyo_v2_players').select('character_id').eq('id',playerId).single(),
    db.from('ceyo_v2_character_ownership').select('character_id').eq('player_id',playerId),
  ]);
  if (player.error || owned.error) throw new Error('Unable to verify character benefits');
  return ownedCharacter(player.data.character_id,(owned.data ?? []).map(x=>x.character_id));
}