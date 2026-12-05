CREATE OR REPLACE FUNCTION public.lumi_contest_rankings()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT jsonb_build_object(
 'users',coalesce((SELECT jsonb_agg(row_to_json(r)) FROM (
   SELECT p.first_name AS name, p.character_id AS character, count(f.id)::int AS points,
     round(coalesce((p.state->>'coins')::numeric,0),2) AS coins
   FROM public.lumi_players p LEFT JOIN public.lumi_players f ON f.referrer_id=p.id
   GROUP BY p.id
   HAVING count(f.id)>0 OR coalesce((p.state->>'coins')::numeric,0)>0
   ORDER BY count(f.id) DESC, coalesce((p.state->>'coins')::numeric,0) DESC, p.id LIMIT 100) r),'[]'::jsonb),
 'channels',coalesce((SELECT jsonb_agg(row_to_json(r)) FROM (
   SELECT c.title AS name,c.username,c.member_count AS members,count(f.player_id)::int AS points
   FROM public.lumi_channels c LEFT JOIN public.lumi_channel_referrals f ON f.channel_id=c.id
   WHERE c.active GROUP BY c.id ORDER BY count(f.player_id) DESC,c.member_count DESC,c.id LIMIT 100) r),'[]'::jsonb)); $$;
REVOKE ALL ON FUNCTION public.lumi_contest_rankings() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.lumi_contest_rankings() TO service_role;