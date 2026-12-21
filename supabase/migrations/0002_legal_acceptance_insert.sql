-- Allow authenticated users to record their current Terms/Privacy acknowledgement.
-- Signup-triggered acceptance records are inserted by the database trigger.
create policy "users record own legal acceptance"
  on public.legal_acceptances for insert
  with check (user_id = auth.uid());
