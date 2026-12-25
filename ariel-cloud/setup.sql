create table public.fireworks_items (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  price text not null,
  image_url text not null default ''
);
alter table public.fireworks_items enable row level security;
grant all on public.fireworks_items to service_role;
insert into storage.buckets (id, name, public) values ('fireworks', 'fireworks', true);
