CREATE TABLE "dict_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"lemma" text NOT NULL,
	"lower" text NOT NULL,
	"pronunciations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"forms" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "dict_entries_lemma_unique" UNIQUE("lemma")
);
--> statement-breakpoint
CREATE TABLE "dict_forms" (
	"form" text NOT NULL,
	"entry_id" integer NOT NULL,
	CONSTRAINT "dict_forms_form_entry_id_pk" PRIMARY KEY("form","entry_id")
);
--> statement-breakpoint
CREATE TABLE "dict_senses" (
	"id" serial PRIMARY KEY NOT NULL,
	"entry_id" integer NOT NULL,
	"synset_id" text NOT NULL,
	"pos" text NOT NULL,
	"ord" integer NOT NULL,
	"examples" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"antonyms" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dict_synsets" (
	"id" text PRIMARY KEY NOT NULL,
	"pos" text NOT NULL,
	"category" text NOT NULL,
	"definition" text NOT NULL,
	"examples" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"members" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dict_forms" ADD CONSTRAINT "dict_forms_entry_id_dict_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."dict_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dict_senses" ADD CONSTRAINT "dict_senses_entry_id_dict_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."dict_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dict_senses" ADD CONSTRAINT "dict_senses_synset_id_dict_synsets_id_fk" FOREIGN KEY ("synset_id") REFERENCES "public"."dict_synsets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dict_entries_lower" ON "dict_entries" USING btree ("lower" text_pattern_ops);--> statement-breakpoint
CREATE INDEX "dict_entries_trgm" ON "dict_entries" USING gin ("lower" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "dict_senses_entry" ON "dict_senses" USING btree ("entry_id","ord");