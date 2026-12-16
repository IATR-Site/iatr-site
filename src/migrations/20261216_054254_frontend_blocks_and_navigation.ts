import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_split_intro_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_stats_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_feature_grid_items_icon" AS ENUM('taxi', 'car', 'rideshare', 'bus', 'rail', 'bike', 'accessible', 'robot', 'delivery', 'drone', 'shield', 'scale', 'landmark', 'globe', 'network', 'users', 'handshake', 'lightbulb', 'megaphone', 'file', 'calendar', 'education', 'map', 'building');
  CREATE TYPE "public"."enum_pages_blocks_feature_grid_style" AS ENUM('cards', 'tiles');
  CREATE TYPE "public"."enum_pages_blocks_feature_grid_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_feature_grid_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_event_spotlight_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_latest_updates_sources" AS ENUM('reports', 'posts', 'videos');
  CREATE TYPE "public"."enum_pages_blocks_latest_updates_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_membership_tiers_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_people_grid_group" AS ENUM('leadership', 'advisory-board', 'board');
  CREATE TYPE "public"."enum_pages_blocks_people_grid_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_pages_blocks_committees_list_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_split_intro_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_feature_grid_items_icon" AS ENUM('taxi', 'car', 'rideshare', 'bus', 'rail', 'bike', 'accessible', 'robot', 'delivery', 'drone', 'shield', 'scale', 'landmark', 'globe', 'network', 'users', 'handshake', 'lightbulb', 'megaphone', 'file', 'calendar', 'education', 'map', 'building');
  CREATE TYPE "public"."enum__pages_v_blocks_feature_grid_style" AS ENUM('cards', 'tiles');
  CREATE TYPE "public"."enum__pages_v_blocks_feature_grid_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_feature_grid_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_event_spotlight_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_latest_updates_sources" AS ENUM('reports', 'posts', 'videos');
  CREATE TYPE "public"."enum__pages_v_blocks_latest_updates_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_membership_tiers_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_people_grid_group" AS ENUM('leadership', 'advisory-board', 'board');
  CREATE TYPE "public"."enum__pages_v_blocks_people_grid_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum__pages_v_blocks_committees_list_tone" AS ENUM('white', 'mist', 'navy');
  CREATE TYPE "public"."enum_header_nav_items_children_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_header_utility_links_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_footer_columns_links_link_type" AS ENUM('reference', 'custom');
  CREATE TABLE "pages_blocks_split_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"tone" "enum_pages_blocks_split_intro_tone" DEFAULT 'white',
  	"heading" varchar,
  	"body" jsonb,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"tone" "enum_pages_blocks_stats_tone" DEFAULT 'white',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_feature_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_pages_blocks_feature_grid_items_icon",
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar
  );
  
  CREATE TABLE "pages_blocks_feature_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"style" "enum_pages_blocks_feature_grid_style" DEFAULT 'cards',
  	"columns" "enum_pages_blocks_feature_grid_columns" DEFAULT '3',
  	"tone" "enum_pages_blocks_feature_grid_tone" DEFAULT 'white',
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_event_spotlight" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Save the date',
  	"tone" "enum_pages_blocks_event_spotlight_tone" DEFAULT 'mist',
  	"event_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_latest_updates_sources" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_pages_blocks_latest_updates_sources",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_latest_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"limit" numeric DEFAULT 3,
  	"tone" "enum_pages_blocks_latest_updates_tone" DEFAULT 'white',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_membership_tiers_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_membership_tiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"tone" "enum_pages_blocks_membership_tiers_tone" DEFAULT 'navy',
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_people_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"group" "enum_pages_blocks_people_grid_group" DEFAULT 'leadership',
  	"tone" "enum_pages_blocks_people_grid_tone" DEFAULT 'white',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_committees_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"tone" "enum_pages_blocks_committees_list_tone" DEFAULT 'mist',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_split_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"tone" "enum__pages_v_blocks_split_intro_tone" DEFAULT 'white',
  	"heading" varchar,
  	"body" jsonb,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"tone" "enum__pages_v_blocks_stats_tone" DEFAULT 'white',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feature_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__pages_v_blocks_feature_grid_items_icon",
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feature_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"style" "enum__pages_v_blocks_feature_grid_style" DEFAULT 'cards',
  	"columns" "enum__pages_v_blocks_feature_grid_columns" DEFAULT '3',
  	"tone" "enum__pages_v_blocks_feature_grid_tone" DEFAULT 'white',
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_event_spotlight" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Save the date',
  	"tone" "enum__pages_v_blocks_event_spotlight_tone" DEFAULT 'mist',
  	"event_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_latest_updates_sources" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__pages_v_blocks_latest_updates_sources",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_latest_updates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"limit" numeric DEFAULT 3,
  	"tone" "enum__pages_v_blocks_latest_updates_tone" DEFAULT 'white',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_membership_tiers_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_membership_tiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"tone" "enum__pages_v_blocks_membership_tiers_tone" DEFAULT 'navy',
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"note" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_people_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"group" "enum__pages_v_blocks_people_grid_group" DEFAULT 'leadership',
  	"tone" "enum__pages_v_blocks_people_grid_tone" DEFAULT 'white',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_committees_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"tone" "enum__pages_v_blocks_committees_list_tone" DEFAULT 'mist',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "header_nav_items_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_header_nav_items_children_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar NOT NULL,
  	"description" varchar
  );
  
  CREATE TABLE "header_utility_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_header_utility_links_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar NOT NULL
  );
  
  CREATE TABLE "footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_footer_columns_links_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar NOT NULL
  );
  
  CREATE TABLE "footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL
  );
  
  DROP TABLE "footer_nav_items" CASCADE;
  ALTER TABLE "pages" ADD COLUMN "hero_eyebrow" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_eyebrow" varchar;
  ALTER TABLE "header" ADD COLUMN "cta_label" varchar;
  ALTER TABLE "header" ADD COLUMN "cta_url" varchar;
  ALTER TABLE "footer" ADD COLUMN "blurb" varchar;
  ALTER TABLE "pages_blocks_split_intro" ADD CONSTRAINT "pages_blocks_split_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_items" ADD CONSTRAINT "pages_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats" ADD CONSTRAINT "pages_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD CONSTRAINT "pages_blocks_feature_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_grid" ADD CONSTRAINT "pages_blocks_feature_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_event_spotlight" ADD CONSTRAINT "pages_blocks_event_spotlight_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_event_spotlight" ADD CONSTRAINT "pages_blocks_event_spotlight_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_latest_updates_sources" ADD CONSTRAINT "pages_blocks_latest_updates_sources_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages_blocks_latest_updates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_latest_updates" ADD CONSTRAINT "pages_blocks_latest_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_membership_tiers_benefits" ADD CONSTRAINT "pages_blocks_membership_tiers_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_membership_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_membership_tiers" ADD CONSTRAINT "pages_blocks_membership_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_people_grid" ADD CONSTRAINT "pages_blocks_people_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_committees_list" ADD CONSTRAINT "pages_blocks_committees_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_split_intro" ADD CONSTRAINT "_pages_v_blocks_split_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_items" ADD CONSTRAINT "_pages_v_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats" ADD CONSTRAINT "_pages_v_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD CONSTRAINT "_pages_v_blocks_feature_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD CONSTRAINT "_pages_v_blocks_feature_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_event_spotlight" ADD CONSTRAINT "_pages_v_blocks_event_spotlight_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_event_spotlight" ADD CONSTRAINT "_pages_v_blocks_event_spotlight_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_latest_updates_sources" ADD CONSTRAINT "_pages_v_blocks_latest_updates_sources_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v_blocks_latest_updates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_latest_updates" ADD CONSTRAINT "_pages_v_blocks_latest_updates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_membership_tiers_benefits" ADD CONSTRAINT "_pages_v_blocks_membership_tiers_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_membership_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_membership_tiers" ADD CONSTRAINT "_pages_v_blocks_membership_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_grid" ADD CONSTRAINT "_pages_v_blocks_people_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_committees_list" ADD CONSTRAINT "_pages_v_blocks_committees_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_items_children" ADD CONSTRAINT "header_nav_items_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_nav_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_utility_links" ADD CONSTRAINT "header_utility_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_split_intro_order_idx" ON "pages_blocks_split_intro" USING btree ("_order");
  CREATE INDEX "pages_blocks_split_intro_parent_id_idx" ON "pages_blocks_split_intro" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_split_intro_path_idx" ON "pages_blocks_split_intro" USING btree ("_path");
  CREATE INDEX "pages_blocks_stats_items_order_idx" ON "pages_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_items_parent_id_idx" ON "pages_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_order_idx" ON "pages_blocks_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_parent_id_idx" ON "pages_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_path_idx" ON "pages_blocks_stats" USING btree ("_path");
  CREATE INDEX "pages_blocks_feature_grid_items_order_idx" ON "pages_blocks_feature_grid_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_grid_items_parent_id_idx" ON "pages_blocks_feature_grid_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_grid_order_idx" ON "pages_blocks_feature_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_grid_parent_id_idx" ON "pages_blocks_feature_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_grid_path_idx" ON "pages_blocks_feature_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_event_spotlight_order_idx" ON "pages_blocks_event_spotlight" USING btree ("_order");
  CREATE INDEX "pages_blocks_event_spotlight_parent_id_idx" ON "pages_blocks_event_spotlight" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_event_spotlight_path_idx" ON "pages_blocks_event_spotlight" USING btree ("_path");
  CREATE INDEX "pages_blocks_event_spotlight_event_idx" ON "pages_blocks_event_spotlight" USING btree ("event_id");
  CREATE INDEX "pages_blocks_latest_updates_sources_order_idx" ON "pages_blocks_latest_updates_sources" USING btree ("order");
  CREATE INDEX "pages_blocks_latest_updates_sources_parent_idx" ON "pages_blocks_latest_updates_sources" USING btree ("parent_id");
  CREATE INDEX "pages_blocks_latest_updates_order_idx" ON "pages_blocks_latest_updates" USING btree ("_order");
  CREATE INDEX "pages_blocks_latest_updates_parent_id_idx" ON "pages_blocks_latest_updates" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_latest_updates_path_idx" ON "pages_blocks_latest_updates" USING btree ("_path");
  CREATE INDEX "pages_blocks_membership_tiers_benefits_order_idx" ON "pages_blocks_membership_tiers_benefits" USING btree ("_order");
  CREATE INDEX "pages_blocks_membership_tiers_benefits_parent_id_idx" ON "pages_blocks_membership_tiers_benefits" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_membership_tiers_order_idx" ON "pages_blocks_membership_tiers" USING btree ("_order");
  CREATE INDEX "pages_blocks_membership_tiers_parent_id_idx" ON "pages_blocks_membership_tiers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_membership_tiers_path_idx" ON "pages_blocks_membership_tiers" USING btree ("_path");
  CREATE INDEX "pages_blocks_people_grid_order_idx" ON "pages_blocks_people_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_grid_parent_id_idx" ON "pages_blocks_people_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_grid_path_idx" ON "pages_blocks_people_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_committees_list_order_idx" ON "pages_blocks_committees_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_committees_list_parent_id_idx" ON "pages_blocks_committees_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_committees_list_path_idx" ON "pages_blocks_committees_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_split_intro_order_idx" ON "_pages_v_blocks_split_intro" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_split_intro_parent_id_idx" ON "_pages_v_blocks_split_intro" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_split_intro_path_idx" ON "_pages_v_blocks_split_intro" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_stats_items_order_idx" ON "_pages_v_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_items_parent_id_idx" ON "_pages_v_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_order_idx" ON "_pages_v_blocks_stats" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_parent_id_idx" ON "_pages_v_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_path_idx" ON "_pages_v_blocks_stats" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_feature_grid_items_order_idx" ON "_pages_v_blocks_feature_grid_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_grid_items_parent_id_idx" ON "_pages_v_blocks_feature_grid_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_grid_order_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_grid_parent_id_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_grid_path_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_event_spotlight_order_idx" ON "_pages_v_blocks_event_spotlight" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_event_spotlight_parent_id_idx" ON "_pages_v_blocks_event_spotlight" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_event_spotlight_path_idx" ON "_pages_v_blocks_event_spotlight" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_event_spotlight_event_idx" ON "_pages_v_blocks_event_spotlight" USING btree ("event_id");
  CREATE INDEX "_pages_v_blocks_latest_updates_sources_order_idx" ON "_pages_v_blocks_latest_updates_sources" USING btree ("order");
  CREATE INDEX "_pages_v_blocks_latest_updates_sources_parent_idx" ON "_pages_v_blocks_latest_updates_sources" USING btree ("parent_id");
  CREATE INDEX "_pages_v_blocks_latest_updates_order_idx" ON "_pages_v_blocks_latest_updates" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_latest_updates_parent_id_idx" ON "_pages_v_blocks_latest_updates" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_updates_path_idx" ON "_pages_v_blocks_latest_updates" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_membership_tiers_benefits_order_idx" ON "_pages_v_blocks_membership_tiers_benefits" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_membership_tiers_benefits_parent_id_idx" ON "_pages_v_blocks_membership_tiers_benefits" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_membership_tiers_order_idx" ON "_pages_v_blocks_membership_tiers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_membership_tiers_parent_id_idx" ON "_pages_v_blocks_membership_tiers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_membership_tiers_path_idx" ON "_pages_v_blocks_membership_tiers" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_people_grid_order_idx" ON "_pages_v_blocks_people_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_grid_parent_id_idx" ON "_pages_v_blocks_people_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_grid_path_idx" ON "_pages_v_blocks_people_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_committees_list_order_idx" ON "_pages_v_blocks_committees_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_committees_list_parent_id_idx" ON "_pages_v_blocks_committees_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_committees_list_path_idx" ON "_pages_v_blocks_committees_list" USING btree ("_path");
  CREATE INDEX "header_nav_items_children_order_idx" ON "header_nav_items_children" USING btree ("_order");
  CREATE INDEX "header_nav_items_children_parent_id_idx" ON "header_nav_items_children" USING btree ("_parent_id");
  CREATE INDEX "header_utility_links_order_idx" ON "header_utility_links" USING btree ("_order");
  CREATE INDEX "header_utility_links_parent_id_idx" ON "header_utility_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "footer_columns" USING btree ("_parent_id");
  DROP TYPE "public"."enum_footer_nav_items_link_type";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_footer_nav_items_link_type" AS ENUM('reference', 'custom');
  CREATE TABLE "footer_nav_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_footer_nav_items_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar NOT NULL
  );
  
  DROP TABLE "pages_blocks_split_intro" CASCADE;
  DROP TABLE "pages_blocks_stats_items" CASCADE;
  DROP TABLE "pages_blocks_stats" CASCADE;
  DROP TABLE "pages_blocks_feature_grid_items" CASCADE;
  DROP TABLE "pages_blocks_feature_grid" CASCADE;
  DROP TABLE "pages_blocks_event_spotlight" CASCADE;
  DROP TABLE "pages_blocks_latest_updates_sources" CASCADE;
  DROP TABLE "pages_blocks_latest_updates" CASCADE;
  DROP TABLE "pages_blocks_membership_tiers_benefits" CASCADE;
  DROP TABLE "pages_blocks_membership_tiers" CASCADE;
  DROP TABLE "pages_blocks_people_grid" CASCADE;
  DROP TABLE "pages_blocks_committees_list" CASCADE;
  DROP TABLE "_pages_v_blocks_split_intro" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_items" CASCADE;
  DROP TABLE "_pages_v_blocks_stats" CASCADE;
  DROP TABLE "_pages_v_blocks_feature_grid_items" CASCADE;
  DROP TABLE "_pages_v_blocks_feature_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_event_spotlight" CASCADE;
  DROP TABLE "_pages_v_blocks_latest_updates_sources" CASCADE;
  DROP TABLE "_pages_v_blocks_latest_updates" CASCADE;
  DROP TABLE "_pages_v_blocks_membership_tiers_benefits" CASCADE;
  DROP TABLE "_pages_v_blocks_membership_tiers" CASCADE;
  DROP TABLE "_pages_v_blocks_people_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_committees_list" CASCADE;
  DROP TABLE "header_nav_items_children" CASCADE;
  DROP TABLE "header_utility_links" CASCADE;
  DROP TABLE "footer_columns_links" CASCADE;
  DROP TABLE "footer_columns" CASCADE;
  ALTER TABLE "footer_nav_items" ADD CONSTRAINT "footer_nav_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "footer_nav_items_order_idx" ON "footer_nav_items" USING btree ("_order");
  CREATE INDEX "footer_nav_items_parent_id_idx" ON "footer_nav_items" USING btree ("_parent_id");
  ALTER TABLE "pages" DROP COLUMN "hero_eyebrow";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_eyebrow";
  ALTER TABLE "header" DROP COLUMN "cta_label";
  ALTER TABLE "header" DROP COLUMN "cta_url";
  ALTER TABLE "footer" DROP COLUMN "blurb";
  DROP TYPE "public"."enum_pages_blocks_split_intro_tone";
  DROP TYPE "public"."enum_pages_blocks_stats_tone";
  DROP TYPE "public"."enum_pages_blocks_feature_grid_items_icon";
  DROP TYPE "public"."enum_pages_blocks_feature_grid_style";
  DROP TYPE "public"."enum_pages_blocks_feature_grid_columns";
  DROP TYPE "public"."enum_pages_blocks_feature_grid_tone";
  DROP TYPE "public"."enum_pages_blocks_event_spotlight_tone";
  DROP TYPE "public"."enum_pages_blocks_latest_updates_sources";
  DROP TYPE "public"."enum_pages_blocks_latest_updates_tone";
  DROP TYPE "public"."enum_pages_blocks_membership_tiers_tone";
  DROP TYPE "public"."enum_pages_blocks_people_grid_group";
  DROP TYPE "public"."enum_pages_blocks_people_grid_tone";
  DROP TYPE "public"."enum_pages_blocks_committees_list_tone";
  DROP TYPE "public"."enum__pages_v_blocks_split_intro_tone";
  DROP TYPE "public"."enum__pages_v_blocks_stats_tone";
  DROP TYPE "public"."enum__pages_v_blocks_feature_grid_items_icon";
  DROP TYPE "public"."enum__pages_v_blocks_feature_grid_style";
  DROP TYPE "public"."enum__pages_v_blocks_feature_grid_columns";
  DROP TYPE "public"."enum__pages_v_blocks_feature_grid_tone";
  DROP TYPE "public"."enum__pages_v_blocks_event_spotlight_tone";
  DROP TYPE "public"."enum__pages_v_blocks_latest_updates_sources";
  DROP TYPE "public"."enum__pages_v_blocks_latest_updates_tone";
  DROP TYPE "public"."enum__pages_v_blocks_membership_tiers_tone";
  DROP TYPE "public"."enum__pages_v_blocks_people_grid_group";
  DROP TYPE "public"."enum__pages_v_blocks_people_grid_tone";
  DROP TYPE "public"."enum__pages_v_blocks_committees_list_tone";
  DROP TYPE "public"."enum_header_nav_items_children_link_type";
  DROP TYPE "public"."enum_header_utility_links_link_type";
  DROP TYPE "public"."enum_footer_columns_links_link_type";`)
}
