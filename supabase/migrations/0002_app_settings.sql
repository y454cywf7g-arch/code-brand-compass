-- Ajustes de la app editables desde el Studio (por ejemplo, abrir o cerrar el diagnóstico).
create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table app_settings enable row level security; -- sin políticas públicas: solo el servidor (service role)
insert into app_settings (key, value) values ('diagnostic', '{"open": true}') on conflict (key) do nothing;
