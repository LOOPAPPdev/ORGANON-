CREATE TABLE `client_members` (
	`client_id` text NOT NULL,
	`email` text NOT NULL,
	`role` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`added_by` text NOT NULL,
	`added_at` text NOT NULL,
	`revoked_by` text,
	`revoked_at` text,
	PRIMARY KEY(`client_id`, `email`),
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `client_projects` (
	`project_id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`linked_by` text NOT NULL,
	`linked_at` text NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `client_projects_client_idx` ON `client_projects` (`client_id`);--> statement-breakpoint
CREATE TABLE `clients` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `deliverable_versions` (
	`project_id` text NOT NULL,
	`deliverable_id` text NOT NULL,
	`version` integer NOT NULL,
	`status` text NOT NULL,
	`content_json` text NOT NULL,
	`sources_json` text NOT NULL,
	`source_key` text NOT NULL,
	`run_id` text,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	`reviewed_by` text,
	`reviewed_at` text,
	PRIMARY KEY(`project_id`, `deliverable_id`, `version`),
	FOREIGN KEY (`project_id`,`deliverable_id`) REFERENCES `deliverables`(`project_id`,`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `deliverable_versions_source_idx` ON `deliverable_versions` (`project_id`,`source_key`);--> statement-breakpoint
CREATE TABLE `deliverables` (
	`project_id` text NOT NULL,
	`id` text NOT NULL,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`project_id`, `id`),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `run_approvals` (
	`id` text PRIMARY KEY NOT NULL,
	`run_id` text NOT NULL,
	`project_id` text NOT NULL,
	`step_id` text NOT NULL,
	`summary` text NOT NULL,
	`status` text NOT NULL,
	`requested_at` text NOT NULL,
	`decided_by` text,
	`decided_at` text,
	`note` text,
	FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `run_approvals_step_idx` ON `run_approvals` (`run_id`,`step_id`);--> statement-breakpoint
CREATE INDEX `run_approvals_project_idx` ON `run_approvals` (`project_id`);--> statement-breakpoint
CREATE TABLE `run_checkpoints` (
	`run_id` text NOT NULL,
	`sequence` integer NOT NULL,
	`project_id` text NOT NULL,
	`state_json` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`run_id`, `sequence`),
	FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `run_checkpoints_project_idx` ON `run_checkpoints` (`project_id`);--> statement-breakpoint
CREATE TABLE `run_events` (
	`run_id` text NOT NULL,
	`sequence` integer NOT NULL,
	`event_id` text NOT NULL,
	`project_id` text NOT NULL,
	`client_id` text NOT NULL,
	`type` text NOT NULL,
	`step_id` text,
	`actor_id` text,
	`payload_json` text NOT NULL,
	`occurred_at` text NOT NULL,
	PRIMARY KEY(`run_id`, `sequence`),
	FOREIGN KEY (`run_id`) REFERENCES `runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `run_events_event_id_unique` ON `run_events` (`event_id`);--> statement-breakpoint
CREATE INDEX `run_events_project_idx` ON `run_events` (`project_id`);--> statement-breakpoint
CREATE TABLE `runs` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`client_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`workflow_id` text NOT NULL,
	`workflow_version` integer NOT NULL,
	`status` text NOT NULL,
	`current_step` text,
	`input_json` text NOT NULL,
	`last_sequence` integer NOT NULL,
	`lease_token` text,
	`lease_until` text,
	`idempotency_key` text NOT NULL,
	`request_hash` text NOT NULL,
	`error_code` text,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`finished_at` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `runs_idempotency_idx` ON `runs` (`project_id`,`idempotency_key`);--> statement-breakpoint
CREATE INDEX `runs_project_idx` ON `runs` (`project_id`,`created_at`);