-- Questions are saved before inference; a null answer indicates an incomplete request.
create table public.chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question text not null check (char_length(question) between 1 and 2000),
  answer text check (char_length(answer) <= 12000),
  created_at timestamptz not null default now()
);
create index chat_history_user_created_idx on public.chat_history (user_id, created_at desc, id desc);
alter table public.chat_history enable row level security;
revoke all on public.chat_history from anon, authenticated;
grant select, insert on public.chat_history to authenticated;
grant update (answer) on public.chat_history to authenticated;
create policy "Users and linked admins read chat history" on public.chat_history for select to authenticated
  using (user_id = (select auth.uid()) or private.mentors_student(user_id));
create policy "Users insert their own questions" on public.chat_history for insert to authenticated
  with check (user_id = (select auth.uid()) and answer is null);
create policy "Users update answers to their own questions" on public.chat_history for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
