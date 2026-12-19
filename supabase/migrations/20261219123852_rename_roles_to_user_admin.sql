-- Rename application roles while preserving existing assignments.
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles alter column role drop default;
update public.profiles set role = case role when 'mentor' then 'admin' when 'student' then 'user' else role end;
alter table public.profiles alter column role set default 'user';
alter table public.profiles add constraint profiles_role_check check (role in ('user', 'admin'));

create or replace function private.mentors_student(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.mentor_students ms
    join public.profiles p on p.id = ms.mentor_id
    where ms.mentor_id = (select auth.uid()) and ms.student_id = target and p.role = 'admin');
$$;
create or replace function private.is_mentor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
