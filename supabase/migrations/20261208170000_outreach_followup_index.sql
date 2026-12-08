-- Covering index for outreach_drafts_followup_fk (Supabase advisor: unindexed foreign key).
create index if not exists outreach_drafts_followup_idx on public.outreach_drafts (followup_of, workspace_id);
