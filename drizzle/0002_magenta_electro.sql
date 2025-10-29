ALTER TABLE `users` MODIFY COLUMN `role` enum('admin','sales','production','delivery','user') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `department` enum('admin','sales','production','delivery');--> statement-breakpoint
ALTER TABLE `users` ADD `canCreateOrder` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `canEditOrder` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `canDeleteOrder` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `canViewAllData` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` boolean DEFAULT true NOT NULL;