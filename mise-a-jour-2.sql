alter table missions add column if not exists remuneration numeric not null default 0,add column if not exists paye_le timestamptz;
create table messages(id bigserial primary key,livreur_id uuid references livreurs on delete cascade,de_admin boolean not null default false,categorie text,texte text not null check(length(texte)<=1000),le timestamptz default now());
create table refus(mission_id uuid references missions on delete cascade,livreur_id uuid references livreurs on delete cascade,motif text,primary key(mission_id,livreur_id));
alter table messages enable row level security;alter table refus enable row level security;
-- livreur_id vide = annonce à tous
create policy lire on messages for select using(exists(select 1 from livreurs where id=auth.uid() and actif) and (livreur_id=auth.uid() or livreur_id is null));
create policy ecrire on messages for insert with check(livreur_id=auth.uid() and not de_admin and exists(select 1 from livreurs where id=auth.uid() and actif));
create or replace function refuser(m uuid,pourquoi text) returns void language sql security definer set search_path=public as
$$insert into refus select m,id,pourquoi from livreurs where id=auth.uid() and actif on conflict do nothing$$;
create or replace function offres() returns table(id uuid,order_ref text,zone text,frais numeric,nb int) language sql security definer set search_path=public as
$$select m.id,m.order_ref,m.zone,m.frais,coalesce(jsonb_array_length(m.articles),0) from missions m join livreurs l on l.id=auth.uid()
 where l.actif and l.disponible and m.livreur_id is null and m.statut='nouvelle' and m.zone=any(l.zones)
 and not exists(select 1 from refus r where r.mission_id=m.id and r.livreur_id=l.id) order by m.cree_le$$;
grant select,insert on messages to authenticated;
grant all on messages,refus to service_role;
grant usage on sequence messages_id_seq to authenticated,service_role;
grant execute on function refuser(uuid,text) to authenticated;
