ALTER TABLE `invoices` MODIFY COLUMN `serviceCharges` varchar(20);--> statement-breakpoint
ALTER TABLE `invoices` ADD `vat` varchar(10);--> statement-breakpoint
ALTER TABLE `invoices` ADD `markup` varchar(10);--> statement-breakpoint
ALTER TABLE `invoices` ADD `currency` varchar(10) DEFAULT 'USD';--> statement-breakpoint
ALTER TABLE `invoices` DROP COLUMN `vatPercentage`;--> statement-breakpoint
ALTER TABLE `invoices` DROP COLUMN `markupPercentage`;