create table livreurs(id uuid primary key references auth.users on delete cascade,nom text not null,telephone text,zones text[] not null default '{}',disponible boolean not null default false,actif boolean not null default true);
create table missions(id uuid primary key default gen_random_uuid(),order_id uuid unique not null,order_ref text,client text,telephone text,zone text,adresse text,repere text,articles jsonb,total numeric,frais numeric,paiement text,paye boolean default false,
 statut text not null default 'nouvelle' check(statut in('nouvelle','acceptee','recuperee','en_route','livree','probleme','annulee')),
 livreur_id uuid references livreurs,recu_par text,photo_url text,motif text,cree_le timestamptz default now(),livre_le timestamptz);
create table codes(mission_id uuid primary key references missions on delete cascade,code text not null,essais int not null default 0);
create table historique(id bigserial primary key,mission_id uuid references missions on delete cascade,statut text,motif text,par uuid,le timestamptz default now());
alter table livreurs enable row level security;alter table missions enable row level security;
alter table codes enable row level security;alter table historique enable row level security;
create policy moi on livreurs for select using(id=auth.uid());
create policy miennes on missions for select using(livreur_id=auth.uid() and exists(select 1 from livreurs where id=auth.uid() and actif));

create function suivi() returns trigger language plpgsql security definer set search_path=public as $$begin
 if tg_op='INSERT' then insert into codes(mission_id,code) values(new.id,lpad(floor(random()*10000)::text,4,'0'));end if;
 insert into historique(mission_id,statut,motif,par) values(new.id,new.statut,new.motif,auth.uid());return new;end$$;
create trigger t_suivi after insert or update of statut on missions for each row execute function suivi();

create function disponibilite(v boolean) returns void language sql security definer set search_path=public as
$$update livreurs set disponible=v where id=auth.uid() and actif$$;
-- avant acceptation : ni nom, ni téléphone, ni adresse du client
create function offres() returns table(id uuid,order_ref text,zone text,frais numeric,nb int) language sql security definer set search_path=public as
$$select m.id,m.order_ref,m.zone,m.frais,coalesce(jsonb_array_length(m.articles),0) from missions m join livreurs l on l.id=auth.uid()
 where l.actif and l.disponible and m.livreur_id is null and m.statut='nouvelle' and m.zone=any(l.zones) order by m.cree_le$$;
create function accepter(m uuid) returns boolean language plpgsql security definer set search_path=public as $$begin
 update missions set livreur_id=auth.uid(),statut='acceptee' where id=m and livreur_id is null and statut='nouvelle'
 and zone=any(select unnest(zones) from livreurs where id=auth.uid() and actif and disponible);return found;end$$;
create function avancer(m uuid,s text,pourquoi text default null) returns boolean language plpgsql security definer set search_path=public as $$begin
 update missions set statut=s,motif=pourquoi where id=m and livreur_id=auth.uid()
 and exists(select 1 from livreurs where id=auth.uid() and actif)
 and ((s='recuperee' and statut='acceptee') or (s='en_route' and statut in('recuperee','probleme'))
  or (s='probleme' and statut in('acceptee','recuperee','en_route') and coalesce(pourquoi,'')<>''));return found;end$$;
create function livrer(m uuid,saisi text,nom text,photo text default null) returns text language plpgsql security definer set search_path=public as $$
declare c codes;begin
 if not exists(select 1 from missions x join livreurs l on l.id=x.livreur_id where x.id=m and l.id=auth.uid() and l.actif and x.statut='en_route') then return 'Action impossible';end if;
 select * into c from codes where mission_id=m for update;
 if c.essais>=5 then return 'Code bloqué : appelez l’administration';end if;
 if c.code<>saisi then update codes set essais=essais+1 where mission_id=m;return 'Code incorrect';end if;
 update missions set statut='livree',recu_par=nom,photo_url=photo,livre_le=now(),motif=null where id=m;return 'ok';end$$;
-- accès à l'API (les règles RLS ci-dessus restent actives)
grant select on livreurs,missions to authenticated;
grant all on livreurs,missions,codes,historique to service_role;
grant usage,select on all sequences in schema public to service_role;
grant execute on function disponibilite(boolean),offres(),accepter(uuid),avancer(uuid,text,text),livrer(uuid,text,text,text) to authenticated;
