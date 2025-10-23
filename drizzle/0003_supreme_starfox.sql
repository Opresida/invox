CREATE TABLE `transactions` (
	`id` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`type` enum('topup','usage') NOT NULL,
	`amount` varchar(16) NOT NULL,
	`description` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `dailyUsage`;--> statement-breakpoint
ALTER TABLE `users` ADD `credits` varchar(16) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `plan`;