CREATE TABLE `model_runs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`version` varchar(80) NOT NULL,
	`mode` enum('rules_based','validated_ml') NOT NULL,
	`status` enum('pending','completed','failed','retired') NOT NULL DEFAULT 'pending',
	`dataAsOf` timestamp,
	`validatedAt` timestamp,
	`metrics` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `model_runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `monitored_corridors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(40) NOT NULL,
	`name` varchar(220) NOT NULL,
	`city` varchar(120) NOT NULL,
	`province` varchar(120) NOT NULL,
	`roadClass` varchar(80) NOT NULL,
	`latitude` double NOT NULL,
	`longitude` double NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `monitored_corridors_id` PRIMARY KEY(`id`),
	CONSTRAINT `monitored_corridors_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `risk_forecasts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`corridorCode` varchar(40) NOT NULL,
	`modelRunId` int,
	`status` enum('unavailable','rules_based','validated') NOT NULL DEFAULT 'unavailable',
	`riskScore` double,
	`confidence` double,
	`forecastStart` timestamp NOT NULL,
	`forecastEnd` timestamp NOT NULL,
	`sourceContext` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `risk_forecasts_id` PRIMARY KEY(`id`)
);
