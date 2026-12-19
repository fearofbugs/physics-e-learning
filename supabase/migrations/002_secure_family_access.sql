-- Harden the existing family-only deployment. Create accounts and profiles using
-- trusted administrative access; never grant clients permission to create roles.
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Restrict mentor visibility to explicitly linked students.
create table public.mentor_students (
  mentor_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  primary key (mentor_id, student_id),
  check (mentor_id <> student_id)
);
alter table public.mentor_students enable row level security;
create policy "Users can see their own links" on public.mentor_students for select
  to authenticated using (auth.uid() = mentor_id or auth.uid() = student_id);

create function public.mentors_student(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.mentor_students ms
    join public.profiles p on p.id = ms.mentor_id
    where ms.mentor_id = (select auth.uid()) and ms.student_id = target and p.role = 'mentor');
$$;
revoke all on function public.mentors_student(uuid) from public;
grant execute on function public.mentors_student(uuid) to authenticated;

-- Existing helper must not depend on an attacker-controlled search path.
alter function public.is_mentor() set search_path = '';

drop policy "Users can view own profile" on public.profiles;
create policy "View own or linked profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.mentors_student(id));
drop policy "Students manage own progress; mentors can read" on public.lesson_progress;
create policy "View own or linked progress" on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()) or public.mentors_student(user_id));
drop policy "Students view own attempts; mentors view all" on public.exercise_attempts;
create policy "View own or linked attempts" on public.exercise_attempts for select to authenticated
  using (user_id = (select auth.uid()) or public.mentors_student(user_id));
drop policy "Students view own essays; mentors view all" on public.essay_submissions;
create policy "View own or linked essays" on public.essay_submissions for select to authenticated
  using (user_id = (select auth.uid()) or public.mentors_student(user_id));
drop policy "Students update own essay text or mentors add feedback" on public.essay_submissions;
create policy "Update own or linked essays" on public.essay_submissions for update to authenticated
  using (user_id = (select auth.uid()) or public.mentors_student(user_id))
  with check (user_id = (select auth.uid()) or public.mentors_student(user_id));
drop policy "Students view assigned tasks; mentors view all" on public.assignments;
create policy "View own or linked assignments" on public.assignments for select to authenticated
  using (student_id = (select auth.uid()) or (mentor_id = (select auth.uid()) and public.mentors_student(student_id)));
drop policy "Only mentors can create assignments" on public.assignments;
create policy "Create linked assignments" on public.assignments for insert to authenticated
  with check (mentor_id = (select auth.uid()) and public.mentors_student(student_id) and status = 'pending');
drop policy "Mentors can update assignments; students can mark submitted" on public.assignments;
create policy "Update own or linked assignments" on public.assignments for update to authenticated
  using (student_id = (select auth.uid()) or (mentor_id = (select auth.uid()) and public.mentors_student(student_id)))
  with check (student_id = (select auth.uid()) or (mentor_id = (select auth.uid()) and public.mentors_student(student_id)));

-- Enforce field ownership even when a client sends a crafted API request.
create function public.guard_family_changes() returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_table_name = 'essay_submissions' then
    if tg_op = 'INSERT' then
      if new.mentor_feedback is not null or new.mentor_score is not null then raise exception 'Mentor feedback is restricted'; end if;
    elsif auth.uid() = old.user_id then
      if new.id is distinct from old.id or new.user_id is distinct from old.user_id or new.lesson_id is distinct from old.lesson_id or new.exercise_id is distinct from old.exercise_id or new.mentor_feedback is distinct from old.mentor_feedback or new.mentor_score is distinct from old.mentor_score then raise exception 'Restricted essay fields'; end if;
    else
      if new.id is distinct from old.id or new.user_id is distinct from old.user_id or new.lesson_id is distinct from old.lesson_id or new.exercise_id is distinct from old.exercise_id or new.answer_text is distinct from old.answer_text or new.ai_evaluation is distinct from old.ai_evaluation or new.updated_at is distinct from old.updated_at then raise exception 'Restricted essay fields'; end if;
    end if;
  elsif tg_table_name = 'assignments' then
    if new.id is distinct from old.id or new.student_id is distinct from old.student_id or new.mentor_id is distinct from old.mentor_id or new.created_at is distinct from old.created_at then raise exception 'Restricted assignment fields'; end if;
    if auth.uid() = old.student_id then
      if new.lesson_id is distinct from old.lesson_id or new.title is distinct from old.title or new.note is distinct from old.note or new.due_date is distinct from old.due_date or not (old.status = 'pending' and new.status = 'submitted') then raise exception 'Student may only submit pending assignments'; end if;
    elsif not (old.status = 'submitted' and new.status = 'reviewed') then
      raise exception 'Mentor may only review submitted assignments';
    end if;
  end if;
  return new;
end;
$$;
create trigger guard_essay_changes before insert or update on public.essay_submissions for each row execute function public.guard_family_changes();
create trigger guard_assignment_changes before update on public.assignments for each row execute function public.guard_family_changes();
