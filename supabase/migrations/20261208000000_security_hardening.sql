-- Users could rewrite their own profile's email, id and created_at. The app only ever changes these three
-- (role stays guarded by guard_profile_role).
revoke update on public.profiles from anon, authenticated;
grant update (full_name, region, role) on public.profiles to authenticated;

-- Event-trigger helper: nothing should call it through the API. The trigger itself does not need this grant.
do $$ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
