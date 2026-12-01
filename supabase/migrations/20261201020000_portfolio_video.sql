begin;

alter table public.portfolio_projects
  add column if not exists video_path text;

update storage.buckets
set file_size_limit = 16777216,
    allowed_mime_types = array['image/jpeg', 'video/mp4', 'video/webm']
where id = 'portofoliu';

notify pgrst, 'reload schema';
commit;
