CREATE TABLE `supportReplies` (
	`id` varchar(64) NOT NULL,
	`ticketId` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`message` text NOT NULL,
	`isAdmin` varchar(5) NOT NULL DEFAULT 'false',
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `supportReplies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `supportTickets` (
	`id` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`status` enum('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
	`priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
	`createdAt` timestamp DEFAULT (now()),
	`updatedAt` timestamp DEFAULT (now()),
	CONSTRAINT `supportTickets_id` PRIMARY KEY(`id`)
);
