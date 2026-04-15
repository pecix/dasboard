-- Struktura tabeli dla modułu To-Do
-- Zaimportuj ten plik w phpMyAdmin dla swojej bazy danych

CREATE TABLE IF NOT EXISTS `tasks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_completed` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Przykładowe dane
INSERT INTO `tasks` (`title`, `is_completed`) VALUES
('Skonfigurować powiązanie z bazą MySQL', 0),
('Sprawdzić design', 1);
