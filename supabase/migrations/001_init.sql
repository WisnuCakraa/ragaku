create extension if not exists vector;

create table documents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  file_url text not null,
  page_count int default 0,
  created_at timestamp with time zone default now()
);

create table document_chunks (
  id uuid default gen_random_uuid() primary key,
  doc_id uuid references documents(id) on delete cascade,
  content text not null,
  embedding vector(1024),
  page_number int default 1
);

create index on document_chunks
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);

create table quiz_history (
  id uuid default gen_random_uuid() primary key,
  doc_id uuid references documents(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  level text check (level in ('beginner', 'intermediate', 'advanced')),
  score int check (score >= 0 and score <= 100),
  questions jsonb not null,
  created_at timestamp with time zone default now()
);

create table user_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  doc_id uuid references documents(id) on delete cascade,
  current_level text default 'beginner',
  total_quiz int default 0,
  avg_score float default 0,
  streak int default 0,
  last_activity date default current_date,
  unique(user_id, doc_id)
);

-- RLS
alter table documents enable row level security;
alter table document_chunks enable row level security;
alter table quiz_history enable row level security;
alter table user_progress enable row level security;

create policy "own documents" on documents for all using (auth.uid() = user_id);
create policy "own chunks" on document_chunks for all using (
  doc_id in (select id from documents where user_id = auth.uid())
);
create policy "own quiz history" on quiz_history for all using (auth.uid() = user_id);
create policy "own progress" on user_progress for all using (auth.uid() = user_id);

-- pgvector similarity search function
create or replace function match_documents(
  query_embedding vector(1024), 
  match_doc_id uuid,
  match_count int default 5
)
returns table (id uuid, content text, page_number int, similarity float)
language sql stable as $$
  select id, content, page_number,
    1 - (embedding <=> query_embedding) as similarity
  from document_chunks
  where doc_id = match_doc_id
  order by embedding <=> query_embedding
  limit match_count;
$$;

-- Permissions
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to anon, authenticated, service_role;
grant all privileges on all functions in schema public to anon, authenticated, service_role;
grant all privileges on all sequences in schema public to anon, authenticated, service_role;

alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;