CREATE TABLE `topupRequests` (
	`id` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`amount` varchar(16) NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`notes` text,
	`createdAt` timestamp DEFAULT (now()),
	`processedAt` timestamp,
	`processedBy` varchar(64),
	CONSTRAINT `topupRequests_id` PRIMARY KEY(`id`)
);
