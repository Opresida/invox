CREATE TABLE `appSettings` (
	`id` varchar(64) NOT NULL DEFAULT 'default',
	`appName` varchar(255) NOT NULL DEFAULT 'Invoice Generator',
	`appLogo` text,
	`primaryColor` varchar(50) NOT NULL DEFAULT '#0f172a',
	`secondaryColor` varchar(50) NOT NULL DEFAULT '#64748b',
	`accentColor` varchar(50) NOT NULL DEFAULT '#1e293b',
	`updatedAt` timestamp DEFAULT (now()),
	`updatedBy` varchar(64),
	CONSTRAINT `appSettings_id` PRIMARY KEY(`id`)
);
