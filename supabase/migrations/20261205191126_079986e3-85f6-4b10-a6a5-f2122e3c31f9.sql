alter table public.ceyo_v2_post_deliveries add column if not exists slot smallint not null default 0;
do $$ declare c text; begin
 select conname into c from pg_constraint where conrelid='public.ceyo_v2_post_deliveries'::regclass and contype='p';
 if c is not null then execute format('alter table public.ceyo_v2_post_deliveries drop constraint %I', c); end if;
end $$;
alter table public.ceyo_v2_post_deliveries add primary key (day, slot, chat_id);