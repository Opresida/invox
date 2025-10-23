CREATE TABLE `dailyUsage` (
	`id` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`date` varchar(16) NOT NULL,
	`invoiceCount` varchar(16) NOT NULL DEFAULT '0',
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `dailyUsage_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `plan` enum('basic','standard','premium') DEFAULT 'basic' NOT NULL;