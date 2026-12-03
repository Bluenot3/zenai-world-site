CREATE TABLE `compute_inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`reference` text NOT NULL,
	`client_key` text NOT NULL,
	`challenge_id` text NOT NULL,
	`payload_hash` text NOT NULL,
	`created_at` text NOT NULL,
	`source_page` text NOT NULL,
	`category` text NOT NULL,
	`full_name` text NOT NULL,
	`email` text NOT NULL,
	`company` text NOT NULL,
	`payload_json` text NOT NULL,
	`consent_version` text NOT NULL,
	`status` text NOT NULL,
	`priority` text NOT NULL,
	`priority_reason` text NOT NULL,
	`follow_up_status` text NOT NULL,
	`arsenal_sync_status` text NOT NULL,
	`notification_status` text NOT NULL,
	`is_test` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `compute_reference_unique` ON `compute_inquiries` (`reference`);--> statement-breakpoint
CREATE UNIQUE INDEX `compute_client_unique` ON `compute_inquiries` (`client_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `compute_challenge_unique` ON `compute_inquiries` (`challenge_id`);--> statement-breakpoint
CREATE INDEX `compute_created_idx` ON `compute_inquiries` (`created_at`);--> statement-breakpoint
CREATE INDEX `compute_payload_idx` ON `compute_inquiries` (`payload_hash`);--> statement-breakpoint
CREATE TABLE `compute_intake_challenges` (
	`id` text PRIMARY KEY NOT NULL,
	`visitor_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `compute_notification_outbox` (
	`id` text PRIMARY KEY NOT NULL,
	`inquiry_id` text,
	`channel` text NOT NULL,
	`status` text NOT NULL,
	`attempts` integer NOT NULL,
	`provider_id` text,
	`last_error` text,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`inquiry_id`) REFERENCES `compute_inquiries`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `compute_rate_buckets` (
	`id` text PRIMARY KEY NOT NULL,
	`attempts` integer NOT NULL,
	`expires_at` integer NOT NULL
);
