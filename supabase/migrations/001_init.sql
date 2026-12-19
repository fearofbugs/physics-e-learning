-- Migration 001: Initial schema for Khoa học tự nhiên 9 (Vật lí)
-- Supports 2 roles: 'student' (em trai) and 'mentor' (người anh)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null check (role in ('student', 'mentor')) default 'student',
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id integer not null,
  completed boolean not null default false,
  completed_at timestamptz,
  unique (user_id, lesson_id)
);

create table if not exists public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id integer not null,
  exercise_id text not null,
  answer_raw text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.essay_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id integer not null,
  exercise_id text not null,
  answer_text text not null,
  ai_evaluation jsonb,
  mentor_feedback text,
  mentor_score numeric,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id, exercise_id)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  mentor_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id integer not null,
  title text not null,
  note text,
  due_date date,
  status text not null check (status in ('pending', 'submitted', 'reviewed')) default 'pending',
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.essay_submissions enable row level security;
alter table public.assignments enable row level security;

-- Helper function: check if current user is a mentor
create or replace function public.is_mentor()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'mentor'
  );
$$;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_mentor());

create policy "Users can update own display_name"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Lesson progress policies
create policy "Students manage own progress; mentors can read"
  on public.lesson_progress for select
  using (auth.uid() = user_id or public.is_mentor());

create policy "Students insert own progress"
  on public.lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Students update own progress"
  on public.lesson_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Exercise attempts policies
create policy "Students view own attempts; mentors view all"
  on public.exercise_attempts for select
  using (auth.uid() = user_id or public.is_mentor());

create policy "Students insert own attempts"
  on public.exercise_attempts for insert
  with check (auth.uid() = user_id);

-- Essay submissions policies
create policy "Students view own essays; mentors view all"
  on public.essay_submissions for select
  using (auth.uid() = user_id or public.is_mentor());

create policy "Students insert own essays"
  on public.essay_submissions for insert
  with check (auth.uid() = user_id);

create policy "Students update own essay text or mentors add feedback"
  on public.essay_submissions for update
  using (auth.uid() = user_id or public.is_mentor());

-- Assignments policies
create policy "Students view assigned tasks; mentors view all"
  on public.assignments for select
  using (auth.uid() = student_id or public.is_mentor());

create policy "Only mentors can create assignments"
  on public.assignments for insert
  with check (public.is_mentor() and auth.uid() = mentor_id);

create policy "Mentors can update assignments; students can mark submitted"
  on public.assignments for update
  using (public.is_mentor() or auth.uid() = student_id);
