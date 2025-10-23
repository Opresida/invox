ALTER TABLE `appSettings` MODIFY COLUMN `primaryColor` varchar(7) DEFAULT '#000000';--> statement-breakpoint
ALTER TABLE `appSettings` MODIFY COLUMN `secondaryColor` varchar(7) DEFAULT '#666666';--> statement-breakpoint
ALTER TABLE `appSettings` MODIFY COLUMN `accentColor` varchar(7) DEFAULT '#333333';--> statement-breakpoint
ALTER TABLE `appSettings` ADD `invoiceCost` int DEFAULT 2;--> statement-breakpoint
ALTER TABLE `appSettings` ADD `createdAt` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `appSettings` DROP COLUMN `updatedBy`;