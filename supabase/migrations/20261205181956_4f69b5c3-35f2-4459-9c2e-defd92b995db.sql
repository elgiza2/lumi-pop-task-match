DO $clone$
DECLARE r record; f record; target text; def text;
BEGIN
 FOR r IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND ((c.relname LIKE 'lumi_%' OR c.relname LIKE 'ceyo_%') AND c.relname NOT LIKE 'ceyo_v2_%' OR c.relname='user_roles') ORDER BY c.relname LOOP
  target:=CASE WHEN r.relname='user_roles' THEN 'ceyo_v2_user_roles' ELSE regexp_replace(r.relname,'^(lumi_|ceyo_)','ceyo_v2_') END;
  EXECUTE format('CREATE TABLE public.%I (LIKE public.%I INCLUDING ALL)',target,r.relname);
  EXECUTE format('GRANT ALL ON public.%I TO service_role',target);
  IF r.relname IN ('lumi_tasks','ceyo_pass_requirements') THEN EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated',target); END IF;
  IF r.relname='user_roles' THEN EXECUTE format('GRANT SELECT ON public.%I TO authenticated',target); END IF;
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',target);
  EXECUTE format('CREATE POLICY server_only ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',target);
  IF r.relname='lumi_tasks' THEN EXECUTE format('CREATE POLICY public_tasks ON public.%I FOR SELECT TO anon, authenticated USING (true)',target); END IF;
  IF r.relname='ceyo_pass_requirements' THEN EXECUTE format('CREATE POLICY published_requirements ON public.%I FOR SELECT TO anon, authenticated USING (published)',target); END IF;
  IF r.relname='user_roles' THEN EXECUTE format('CREATE POLICY own_roles ON public.%I FOR SELECT TO authenticated USING (user_id=(select auth.uid()))',target); END IF;
  EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now()',target);
 END LOOP;
 FOR r IN SELECT c.relname,co.conname,pg_get_constraintdef(co.oid) AS definition FROM pg_constraint co JOIN pg_class c ON c.oid=co.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND co.contype='f' AND (c.relname LIKE 'lumi_%' OR c.relname LIKE 'ceyo_%' OR c.relname='user_roles') AND c.relname NOT LIKE 'ceyo_v2_%' LOOP
  target:=CASE WHEN r.relname='user_roles' THEN 'ceyo_v2_user_roles' ELSE regexp_replace(r.relname,'^(lumi_|ceyo_)','ceyo_v2_') END;
  def:=replace(regexp_replace(r.definition,'\m(lumi_|ceyo_)','ceyo_v2_','g'),'REFERENCES user_roles','REFERENCES ceyo_v2_user_roles');
  EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I %s',target,'new_'||r.conname,def);
 END LOOP;
 FOR f IN SELECT p.oid,pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND (p.proname LIKE 'lumi_%' OR p.proname LIKE 'ceyo_%') AND p.proname NOT LIKE 'ceyo_v2_%' LOOP
  def:=replace(regexp_replace(f.definition,'\m(lumi_|ceyo_)','ceyo_v2_','g'),'public.user_roles','public.ceyo_v2_user_roles');
  EXECUTE def;
 END LOOP;
 FOR f IN SELECT p.oid::regprocedure AS signature,p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname LIKE 'ceyo_v2_%' LOOP
  EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated',f.signature);
  EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role',f.signature);
  IF f.proname='ceyo_v2_is_admin' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated',f.signature); END IF;
 END LOOP;
 FOR r IN SELECT c.relname,pg_get_triggerdef(t.oid) AS definition FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid WHERE NOT t.tgisinternal AND (c.relname LIKE 'lumi_%' OR c.relname LIKE 'ceyo_%') AND c.relname NOT LIKE 'ceyo_v2_%' LOOP
  EXECUTE regexp_replace(r.definition,'\m(lumi_|ceyo_)','ceyo_v2_','g');
 END LOOP;
 FOR r IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND c.relname LIKE 'ceyo_v2_%' LOOP
  EXECUTE format('CREATE TRIGGER ceyo_v2_updated BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.ceyo_v2_touch_updated()',r.relname);
 END LOOP;
END $clone$;
ALTER TABLE public.ceyo_v2_players ALTER COLUMN character_id SET DEFAULT 'ghost', ADD COLUMN username text, ADD COLUMN photo_url text;
ALTER TABLE public.ceyo_v2_channels ADD COLUMN photo_url text, ADD COLUMN invite_url text, ADD COLUMN welcome_message_id bigint, ADD COLUMN owner_notified_at timestamptz;
INSERT INTO public.ceyo_v2_character_catalog(character_id,mining_percent,daily_spins,rewards_percent,capacity) VALUES ('ghost',0,0,0,NULL),('drop',5,1,2,10000),('flower',10,1,5,7500),('star',20,2,8,5000),('clover',30,2,10,3000),('cloud',45,3,15,2000),('cat',60,3,20,1000),('droid',80,4,25,500),('alien',100,5,35,250),('mech',150,7,50,100);
INSERT INTO public.ceyo_v2_pass_requirements(id,title,kind,url,amount) VALUES ('10100000-0000-4000-8000-000000000001','Pay 0.1 TON','payment','',0.1),('10100000-0000-4000-8000-000000000002','Join CEYO community','channel','https://t.me/ceyomini',1),('10100000-0000-4000-8000-000000000003','Invite one verified friend','referral','',1);
CREATE OR REPLACE FUNCTION public.ceyo_v2_contest_rankings() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO public AS $fn$
SELECT jsonb_build_object('users',coalesce((SELECT jsonb_agg(row_to_json(r)) FROM (SELECT p.first_name AS name,p.username,p.photo_url AS photo,p.character_id AS character,count(f.id)::int AS points,round(coalesce((p.state->>'coins')::numeric,0),2) AS coins FROM public.ceyo_v2_players p LEFT JOIN public.ceyo_v2_players f ON f.referrer_id=p.id GROUP BY p.id ORDER BY count(f.id) DESC,coalesce((p.state->>'coins')::numeric,0) DESC,p.id LIMIT 100) r),'[]'::jsonb),'channels',coalesce((SELECT jsonb_agg(row_to_json(r)) FROM (SELECT c.title AS name,c.username,c.photo_url AS photo,coalesce('https://t.me/'||nullif(c.username,''),c.invite_url) AS url,c.member_count AS members,count(f.player_id)::int AS points FROM public.ceyo_v2_channels c LEFT JOIN public.ceyo_v2_channel_referrals f ON f.channel_id=c.id WHERE c.active GROUP BY c.id ORDER BY count(f.player_id) DESC,c.member_count DESC,c.id LIMIT 100) r),'[]'::jsonb)); $fn$;
REVOKE EXECUTE ON FUNCTION public.ceyo_v2_contest_rankings() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.ceyo_v2_contest_rankings() TO service_role;