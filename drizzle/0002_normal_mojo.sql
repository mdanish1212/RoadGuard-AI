CREATE TABLE `incident_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`corridorCode` varchar(40),
	`locationLabel` varchar(180) NOT NULL,
	`latitude` double NOT NULL,
	`longitude` double NOT NULL,
	`category` enum('collision','hazard','closure','congestion','other') NOT NULL,
	`severity` enum('low','moderate','high','critical') NOT NULL DEFAULT 'moderate',
	`status` enum('reported','reviewed','resolved') NOT NULL DEFAULT 'reported',
	`occurredAt` timestamp,
	`summary` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `incident_reports_id` PRIMARY KEY(`id`)
);
