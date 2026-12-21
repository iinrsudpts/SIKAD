-- Jalankan sekali pada proyek SIKAD yang sudah memiliki bucket sikad-bukti.
-- Aman dijalankan ulang. Tidak menghapus atau menyalin jurnal lama.
begin;
create table if not exists public.sikad_uji_bendahara (
 book text not null check(book ~ '^20[0-9]{2}$'),
 seq integer not null check(seq>0),
 actor uuid not null,
 recorded_at timestamptz not null default now(),
 payload jsonb not null,
 primary key(actor,book,seq)
);
create unique index if not exists sikad_uji_event on public.sikad_uji_bendahara(actor,book,(payload->>'id'));
alter table public.sikad_uji_bendahara enable row level security;
revoke all on public.sikad_uji_bendahara from public,anon,authenticated,service_role;
grant select,insert on public.sikad_uji_bendahara to service_role;
notify pgrst,'reload schema';
commit;
