ALTER TABLE `users` MODIFY COLUMN `role` varchar(50) NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `credits` int NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `credits` int NOT NULL DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `status` varchar(50) DEFAULT 'active' NOT NULL;