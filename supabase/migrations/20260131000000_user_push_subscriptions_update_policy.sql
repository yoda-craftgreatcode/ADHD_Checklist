-- Allow users to update their own push subscription (required for upsert on conflict).
create policy "Users can update own push subscriptions"
  on public.user_push_subscriptions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
