-- Adds a comment column if it doesn't already exist
alter table reviews
  add column if not exists comment text;
