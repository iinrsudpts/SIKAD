-- Jalankan sekali pada proyek Supabase baru khusus SIKAD
begin;
create table public.sikad_journal (
 book text not null check(book ~ '^20[0-9]{2}$'),
 seq integer not null check(seq>0),
 actor uuid not null,
 recorded_at timestamptz not null default now(),
 payload jsonb not null,
 primary key(book,seq)
);
create unique index sikad_event_id on public.sikad_journal(book,(payload->>'id'));
alter table public.sikad_journal enable row level security;
revoke all on public.sikad_journal from public, anon, authenticated, service_role;
grant select,insert on public.sikad_journal to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('sikad-bukti','sikad-bukti',false,5242880,array['application/pdf','image/jpeg','image/png']);
commit;
