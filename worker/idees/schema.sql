CREATE TABLE IF NOT EXISTS idees (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, cat TEXT NOT NULL CHECK (cat IN ('idee','erreur','ennui')), district TEXT, texte TEXT NOT NULL CHECK (length(texte) <= 300));
CREATE INDEX IF NOT EXISTS idees_date ON idees(date);
