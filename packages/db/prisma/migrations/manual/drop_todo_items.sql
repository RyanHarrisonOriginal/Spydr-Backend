-- Remove the Today / todo-item membership feature.

DROP TABLE IF EXISTS public.spydr_todo_items;
DROP TYPE IF EXISTS public.spydr_todo_item_source;

-- Stop the leftover stale-todo cron if pg-boss already created it.
DO $$
BEGIN
  IF to_regclass('pgboss.schedule') IS NOT NULL THEN
    DELETE FROM pgboss.schedule WHERE name = 'todo-stale';
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('pgboss.queue') IS NOT NULL THEN
    DELETE FROM pgboss.queue WHERE name = 'todo-stale';
  END IF;
EXCEPTION
  WHEN foreign_key_violation THEN
    NULL;
END $$;
