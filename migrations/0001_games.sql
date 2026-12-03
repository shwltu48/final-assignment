CREATE TABLE games (
  book_key TEXT NOT NULL,
  game_id TEXT NOT NULL,
  played_at TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 5),
  discoveries TEXT NOT NULL,
  new_discoveries TEXT NOT NULL,
  PRIMARY KEY (book_key, game_id)
);

CREATE INDEX games_by_book_and_time ON games (book_key, played_at DESC, game_id DESC);
