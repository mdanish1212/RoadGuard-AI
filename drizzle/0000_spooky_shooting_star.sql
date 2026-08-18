CREATE TABLE `escalation_cases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`locationLabel` varchar(180) NOT NULL,
	`latitude` double NOT NULL,
	`longitude` double NOT NULL,
	`priority` enum('watch','elevated','critical') NOT NULL DEFAULT 'watch',
	`status` enum('open','assigned','documented','closed') NOT NULL DEFAULT 'open',
	`summary` text NOT NULL,
	`evidenceSnapshot` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `escalation_cases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `live_context_snapshots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`locationCode` varchar(64) NOT NULL,
	`source` varchar(80) NOT NULL,
	`sourceStatus` enum('live','unavailable') NOT NULL,
	`observedAt` timestamp,
	`fetchedAt` timestamp NOT NULL DEFAULT (now()),
	`temperatureC` double,
	`apparentTemperatureC` double,
	`precipitationMm` double,
	`rainMm` double,
	`weatherCode` int,
	`windSpeedKph` double,
	`sourcePayload` json,
	CONSTRAINT `live_context_snapshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `monitored_locations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32) NOT NULL,
	`name` varchar(160) NOT NULL,
	`province` varchar(120) NOT NULL,
	`countryCode` varchar(2) NOT NULL DEFAULT 'PK',
	`latitude` double NOT NULL,
	`longitude` double NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `monitored_locations_id` PRIMARY KEY(`id`),
	CONSTRAINT `monitored_locations_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
