-- Create application profiles for new email-based Auth users.
-- Authorization roles always default to user; admins are provisioned separately.
create function private.create_user_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is not null then
    insert into public.profiles (id, email, display_name, role)
    values (new.id, new.email, '', 'user')
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function private.create_user_profile() from public, anon, authenticated;
create trigger create_profile_after_auth_signup
  after insert on auth.users for each row execute function private.create_user_profile();

-- Backfill only the missing email profiles; existing roles are unchanged.
insert into public.profiles (id, email, display_name, role)
select u.id, u.email, '', 'user' from auth.users u
where u.email is not null and not exists (select 1 from public.profiles p where p.id = u.id);

-- Admin-to-user links are provisioned separately for each environment.
