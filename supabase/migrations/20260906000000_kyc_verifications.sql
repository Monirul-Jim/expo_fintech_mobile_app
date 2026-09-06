-- Private bucket for KYC document/selfie uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kyc-documents', 'kyc-documents', false, 10485760, array['image/jpeg'])
on conflict (id) do nothing;

-- KYC submissions: one row per user, storing paths to the documents they
-- uploaded to the private `kyc-documents` storage bucket.
create table if not exists public.kyc_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  document_path text not null,
  face_center_path text not null,
  face_left_path text not null,
  face_right_path text not null,
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'rejected')),
  submitted_at timestamptz not null default now()
);

alter table public.kyc_verifications enable row level security;

create policy "Users can insert their own KYC submission"
  on public.kyc_verifications for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can view their own KYC submission"
  on public.kyc_verifications for select
  to authenticated
  using (auth.uid() = user_id);

-- Storage: each user may only read/write objects under a folder named after
-- their own user id, e.g. `${auth.uid()}/document.jpg`.
create policy "Users can upload their own KYC files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can view their own KYC files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
