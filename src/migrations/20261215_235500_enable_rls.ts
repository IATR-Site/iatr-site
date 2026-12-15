import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Turn on Postgres row-level security (RLS) for every table in the `public` schema.
 *
 * Why: Supabase automatically exposes the `public` schema through its own Data API
 * (PostgREST) using the public "anon" key. RLS with no policies makes every table
 * unreadable through that API, so member records, applications and staff accounts
 * can only be reached through Payload. Payload itself connects as the table owner
 * (`postgres`, which bypasses RLS), so the website and admin are unaffected.
 *
 * The event trigger does the same for any table created by future migrations, so
 * nobody has to remember to add RLS by hand.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$
    DECLARE t record;
    BEGIN
      FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
      END LOOP;
    END $$;

    CREATE OR REPLACE FUNCTION public.iatr_enable_rls_on_new_tables()
    RETURNS event_trigger
    LANGUAGE plpgsql
    AS $fn$
    DECLARE obj record;
    BEGIN
      FOR obj IN
        SELECT * FROM pg_event_trigger_ddl_commands()
        WHERE object_type = 'table' AND schema_name = 'public'
      LOOP
        EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', obj.object_identity);
      END LOOP;
    END
    $fn$;

    REVOKE ALL ON FUNCTION public.iatr_enable_rls_on_new_tables() FROM PUBLIC, anon, authenticated;

    DROP EVENT TRIGGER IF EXISTS iatr_enable_rls;
    CREATE EVENT TRIGGER iatr_enable_rls
      ON ddl_command_end
      WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      EXECUTE FUNCTION public.iatr_enable_rls_on_new_tables();
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP EVENT TRIGGER IF EXISTS iatr_enable_rls;
    DROP FUNCTION IF EXISTS public.iatr_enable_rls_on_new_tables();

    DO $$
    DECLARE t record;
    BEGIN
      FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
        EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t.tablename);
      END LOOP;
    END $$;
  `)
}
