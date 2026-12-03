CREATE TABLE room_player (
  room TEXT NOT NULL,
  id TEXT NOT NULL,
  seen INTEGER NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY (room, id)
);
--> statement-breakpoint
CREATE INDEX room_player_seen ON room_player(seen);
--> statement-breakpoint
CREATE TABLE room_event (
  rowid INTEGER PRIMARY KEY AUTOINCREMENT,
  room TEXT NOT NULL,
  player TEXT NOT NULL,
  number INTEGER NOT NULL,
  created INTEGER NOT NULL,
  payload TEXT NOT NULL,
  UNIQUE(room, player, number)
);
--> statement-breakpoint
CREATE INDEX room_event_lookup ON room_event(room, rowid);
--> statement-breakpoint
CREATE INDEX room_event_created ON room_event(created);
