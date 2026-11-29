CREATE TEMP TABLE `reading_library_username_backfill` (
	`username` text NOT NULL UNIQUE
);
--> statement-breakpoint
INSERT INTO `reading_library_username_backfill` (`username`)
SELECT lower(trim(`email`)) FROM `users`;
--> statement-breakpoint
ALTER TABLE `users` ADD `username` text;
--> statement-breakpoint
UPDATE `users` SET `username` = lower(trim(`email`));
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);
--> statement-breakpoint
CREATE TRIGGER `users_username_required_insert`
BEFORE INSERT ON `users`
FOR EACH ROW
WHEN NEW.`username` IS NULL
  OR NEW.`username` = ''
  OR NEW.`username` <> lower(trim(NEW.`username`))
BEGIN
	SELECT RAISE(ABORT, 'username must be normalized and non-empty');
END;
--> statement-breakpoint
CREATE TRIGGER `users_username_required_update`
BEFORE UPDATE OF `username` ON `users`
FOR EACH ROW
WHEN NEW.`username` IS NULL
  OR NEW.`username` = ''
  OR NEW.`username` <> lower(trim(NEW.`username`))
BEGIN
	SELECT RAISE(ABORT, 'username must be normalized and non-empty');
END;
--> statement-breakpoint
DROP TABLE `reading_library_username_backfill`;
--> statement-breakpoint
ALTER TABLE `users` ADD `is_hidden` integer DEFAULT true NOT NULL;
--> statement-breakpoint
ALTER TABLE `books` ADD `annotation` text;
--> statement-breakpoint
ALTER TABLE `books` ADD `page_count` integer;
--> statement-breakpoint
ALTER TABLE `books` ADD `published_year` integer;