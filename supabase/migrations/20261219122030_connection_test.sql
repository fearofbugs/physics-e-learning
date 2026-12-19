-- Temporary public connection test; remove in a later migration after verification.
create table public.todos (
  id bigint generated always as identity primary key,
  title text not null
);
alter table public.todos enable row level security;
grant select on public.todos to anon, authenticated;
create policy "Anyone can read connection test" on public.todos for select to anon, authenticated using (true);
insert into public.todos (title) values ('Supabase connection works');
