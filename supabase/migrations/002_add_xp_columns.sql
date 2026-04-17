-- Add xp_earned column to quiz_history
alter table quiz_history
  add column if not exists xp_earned int default 0;

-- Add xp column to user_progress (used for leveling system)
alter table user_progress
  add column if not exists xp int default 0;
