CREATE TABLE `beneficiaries` (
	`id` varchar(64) NOT NULL,
	`userId` varchar(64) NOT NULL,
	`type` varchar(20) NOT NULL,
	`name` varchar(255) NOT NULL,
	`address` text,
	`account` varchar(255),
	`swift` varchar(100),
	`bank` varchar(255),
	`bankAddress` text,
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `beneficiaries_id` PRIMARY KEY(`id`)
);
