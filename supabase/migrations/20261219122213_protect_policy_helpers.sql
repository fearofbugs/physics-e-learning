-- Keep policy helpers out of the exposed public API schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.is_mentor() set schema private;
alter function public.mentors_student(uuid) set schema private;
revoke all on function private.is_mentor() from public, anon, authenticated;
revoke all on function private.mentors_student(uuid) from public, anon;
grant execute on function private.mentors_student(uuid) to authenticated;
