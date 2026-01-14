-- CreateEnum
CREATE TYPE "public"."event_visibility" AS ENUM ('PRIVATE', 'FRIENDS', 'PUBLIC');

-- CreateEnum
CREATE TYPE "public"."event_status" AS ENUM ('DRAFT', 'UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."invitation_status" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'HOST');

-- CreateEnum
CREATE TYPE "public"."notification_type" AS ENUM ('EVENT_UPDATES', 'PHOTO_PROMPT', 'INVITATIONS');

-- CreateEnum
CREATE TYPE "public"."token_platform" AS ENUM ('IOS', 'ANDROID');

-- CreateEnum
CREATE TYPE "public"."prompt_generation_status" AS ENUM ('DISTRIBUTION_PENDING', 'DISTRIBUTION_COMPLETE', 'GENERATION_COMPLETE', 'SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "language" TEXT,
    "timezone" TEXT,
    "profile_photo_url" TEXT,
    "is_profile_complete" BOOLEAN NOT NULL DEFAULT false,
    "terms_version" TEXT,
    "terms_accepted_at_utc" TIMESTAMP(3),
    "has_accepted_terms" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at_utc" TIMESTAMP(3),
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."verification_codes" (
    "id" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "twilio_sid" TEXT,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at_utc" TIMESTAMP(3),

    CONSTRAINT "verification_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."location_places" (
    "id" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "formatted_address" TEXT,
    "short_formatted_address" TEXT,
    "latitude" DECIMAL(10,8) NOT NULL,
    "longitude" DECIMAL(11,8) NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT NOT NULL,
    "country_code" TEXT NOT NULL,
    "neighborhood" TEXT,
    "place_types" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "primary_type" TEXT,
    "fetched_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "location_places_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "start_date_utc" TIMESTAMP(3) NOT NULL,
    "end_date_utc" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL,
    "location_place_id" TEXT NOT NULL,
    "location_details" TEXT,
    "event_type" TEXT NOT NULL,
    "visibility" "public"."event_visibility" NOT NULL DEFAULT 'PRIVATE',
    "status" "public"."event_status" NOT NULL DEFAULT 'UPCOMING',
    "prompts_generated" BOOLEAN NOT NULL DEFAULT false,
    "creator_id" TEXT NOT NULL,
    "deleted_at_utc" TIMESTAMP(3),
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."invitations" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "invited_user_id" TEXT NOT NULL,
    "inviter_user_id" TEXT NOT NULL,
    "status" "public"."invitation_status" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "last_attempt_sent_at_utc" TIMESTAMP(3) NOT NULL,
    "responded_at_utc" TIMESTAMP(3),
    "revoked_at_utc" TIMESTAMP(3),
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invitations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."photo_prompts" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "perspective" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "scheduled_at_utc" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL,
    "is_shared" BOOLEAN NOT NULL DEFAULT false,
    "shared_with" TEXT[],
    "is_dual_camera" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at_utc" TIMESTAMP(3),
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "photo_prompts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."event_photos" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "photo_prompt_id" TEXT,
    "front_image_url" TEXT,
    "back_image_url" TEXT NOT NULL,
    "front_thumbnail_url" TEXT,
    "back_thumbnail_url" TEXT NOT NULL,
    "is_dual_camera" BOOLEAN NOT NULL DEFAULT false,
    "taken_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "timezone" TEXT NOT NULL,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "event_id" TEXT,
    "type" "public"."notification_type" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "data" JSONB,
    "scheduled_for_utc" TIMESTAMP(3),
    "sent_at_utc" TIMESTAMP(3),
    "read_at_utc" TIMESTAMP(3),
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."push_tokens" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "platform" "public"."token_platform" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "device_id" TEXT,
    "last_used_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "push_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."weather_cache" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "location_place_id" TEXT NOT NULL,
    "event_date_utc" TIMESTAMP(3) NOT NULL,
    "fetched_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data" JSONB NOT NULL,

    CONSTRAINT "weather_cache_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."user_event_removals" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "invitation_id" TEXT,
    "removed_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_event_removals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."blacklisted_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expires_at_utc" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blacklisted_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notification_settings" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "notification_type" "public"."notification_type" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."event_prompt_generations" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "status" "public"."prompt_generation_status" NOT NULL,
    "locale" TEXT NOT NULL,
    "distribution_response" JSONB,
    "generation_response" JSONB,
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "last_attempt_at" TIMESTAMP(3),
    "last_error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_prompt_generations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."waitlist" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "source" TEXT,
    "deleted_at_utc" TIMESTAMP(3),
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "waitlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."short_links" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "destination_url" TEXT NOT NULL,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_utc" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "short_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."short_link_events" (
    "id" TEXT NOT NULL,
    "short_link_id" TEXT NOT NULL,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "referer" TEXT,
    "country" TEXT,
    "city" TEXT,
    "created_at_utc" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "short_link_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_key" ON "public"."users"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "public"."users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "invitations_event_id_invited_user_id_key" ON "public"."invitations"("event_id", "invited_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "push_tokens_user_id_token_key" ON "public"."push_tokens"("user_id", "token");

-- CreateIndex
CREATE INDEX "weather_cache_event_id_fetched_at_utc_idx" ON "public"."weather_cache"("event_id", "fetched_at_utc");

-- CreateIndex
CREATE UNIQUE INDEX "weather_cache_event_id_location_place_id_event_date_utc_fet_key" ON "public"."weather_cache"("event_id", "location_place_id", "event_date_utc", "fetched_at_utc");

-- CreateIndex
CREATE UNIQUE INDEX "user_event_removals_user_id_event_id_key" ON "public"."user_event_removals"("user_id", "event_id");

-- CreateIndex
CREATE UNIQUE INDEX "blacklisted_tokens_token_key" ON "public"."blacklisted_tokens"("token");

-- CreateIndex
CREATE INDEX "blacklisted_tokens_expires_at_utc_idx" ON "public"."blacklisted_tokens"("expires_at_utc");

-- CreateIndex
CREATE UNIQUE INDEX "notification_settings_user_id_notification_type_key" ON "public"."notification_settings"("user_id", "notification_type");

-- CreateIndex
CREATE UNIQUE INDEX "event_prompt_generations_event_id_key" ON "public"."event_prompt_generations"("event_id");

-- CreateIndex
CREATE INDEX "event_prompt_generations_status_idx" ON "public"."event_prompt_generations"("status");

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_email_key" ON "public"."waitlist"("email");

-- CreateIndex
CREATE UNIQUE INDEX "short_links_slug_key" ON "public"."short_links"("slug");

-- CreateIndex
CREATE INDEX "short_links_slug_idx" ON "public"."short_links"("slug");

-- CreateIndex
CREATE INDEX "short_link_events_short_link_id_idx" ON "public"."short_link_events"("short_link_id");

-- CreateIndex
CREATE INDEX "short_link_events_created_at_utc_idx" ON "public"."short_link_events"("created_at_utc");

-- AddForeignKey
ALTER TABLE "public"."events" ADD CONSTRAINT "events_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."events" ADD CONSTRAINT "events_location_place_id_fkey" FOREIGN KEY ("location_place_id") REFERENCES "public"."location_places"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invitations" ADD CONSTRAINT "invitations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invitations" ADD CONSTRAINT "invitations_invited_user_id_fkey" FOREIGN KEY ("invited_user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invitations" ADD CONSTRAINT "invitations_inviter_user_id_fkey" FOREIGN KEY ("inviter_user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."photo_prompts" ADD CONSTRAINT "photo_prompts_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."photo_prompts" ADD CONSTRAINT "photo_prompts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event_photos" ADD CONSTRAINT "event_photos_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event_photos" ADD CONSTRAINT "event_photos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event_photos" ADD CONSTRAINT "event_photos_photo_prompt_id_fkey" FOREIGN KEY ("photo_prompt_id") REFERENCES "public"."photo_prompts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."push_tokens" ADD CONSTRAINT "push_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."weather_cache" ADD CONSTRAINT "weather_cache_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."weather_cache" ADD CONSTRAINT "weather_cache_location_place_id_fkey" FOREIGN KEY ("location_place_id") REFERENCES "public"."location_places"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_event_removals" ADD CONSTRAINT "user_event_removals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_event_removals" ADD CONSTRAINT "user_event_removals_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_event_removals" ADD CONSTRAINT "user_event_removals_invitation_id_fkey" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."blacklisted_tokens" ADD CONSTRAINT "blacklisted_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notification_settings" ADD CONSTRAINT "notification_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event_prompt_generations" ADD CONSTRAINT "event_prompt_generations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."short_link_events" ADD CONSTRAINT "short_link_events_short_link_id_fkey" FOREIGN KEY ("short_link_id") REFERENCES "public"."short_links"("id") ON DELETE CASCADE ON UPDATE CASCADE;
