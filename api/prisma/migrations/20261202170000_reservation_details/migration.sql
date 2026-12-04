ALTER TABLE `reservation`
    ADD COLUMN `nb_personnes` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `demande_speciale` VARCHAR(500) NULL;
