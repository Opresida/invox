ALTER TABLE `invoices` ADD `dueDate` varchar(32);--> statement-breakpoint
ALTER TABLE `invoices` ADD `version` varchar(64);--> statement-breakpoint
ALTER TABLE `invoices` ADD `onBehalfOf` varchar(255);--> statement-breakpoint
ALTER TABLE `invoices` ADD `stamp` text;--> statement-breakpoint
ALTER TABLE `invoices` ADD `signatureName` varchar(255);--> statement-breakpoint
ALTER TABLE `invoices` ADD `signature` text;