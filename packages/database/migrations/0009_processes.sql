CREATE TABLE `process_instances` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`client_id` text NOT NULL,
	`version_id` text NOT NULL,
	`title` text NOT NULL,
	`status` text NOT NULL,
	`engine_id` text,
	`error` text,
	`attempts` integer DEFAULT 0 NOT NULL,
	`next_try_at` text,
	`lease_token` text,
	`lease_until` text,
	`idempotency_key` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`finished_at` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`version_id`) REFERENCES `process_versions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `process_instances_idempotency_idx` ON `process_instances` (`project_id`,`idempotency_key`);--> statement-breakpoint
CREATE INDEX `process_instances_status_idx` ON `process_instances` (`status`);--> statement-breakpoint
CREATE TABLE `process_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`instance_id` text NOT NULL,
	`project_id` text NOT NULL,
	`step_id` text NOT NULL,
	`status` text NOT NULL,
	`answer` text,
	`note` text,
	`decided_by` text,
	`decided_at` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`instance_id`) REFERENCES `process_instances`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `process_tasks_instance_idx` ON `process_tasks` (`instance_id`);--> statement-breakpoint
CREATE INDEX `process_tasks_project_idx` ON `process_tasks` (`project_id`);--> statement-breakpoint
CREATE TABLE `process_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`client_id` text NOT NULL,
	`model_id` text NOT NULL,
	`version` integer NOT NULL,
	`name` text NOT NULL,
	`engine_key` text NOT NULL,
	`steps_json` text NOT NULL,
	`xml` text NOT NULL,
	`status` text NOT NULL,
	`definition_id` text,
	`error` text,
	`attempts` integer DEFAULT 0 NOT NULL,
	`next_try_at` text,
	`published_by` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `process_versions_version_idx` ON `process_versions` (`project_id`,`model_id`,`version`);--> statement-breakpoint
CREATE INDEX `process_versions_status_idx` ON `process_versions` (`status`);