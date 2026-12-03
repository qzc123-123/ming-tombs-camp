CREATE TABLE room_scene_state (
  room TEXT NOT NULL,
  kind TEXT NOT NULL,
  slot INTEGER NOT NULL,
  level INTEGER NOT NULL,
  changed INTEGER NOT NULL,
  PRIMARY KEY (room, kind, slot)
);
--> statement-breakpoint
CREATE INDEX room_scene_state_changed ON room_scene_state(changed);
--> statement-breakpoint
CREATE TRIGGER room_event_water
AFTER INSERT ON room_event
WHEN json_extract(NEW.payload, '$.kind') = 'water'
BEGIN
  INSERT INTO room_scene_state (room, kind, slot, level, changed)
    VALUES (NEW.room, 'plant', json_extract(NEW.payload, '$.plant'), 1, NEW.created)
  ON CONFLICT(room, kind, slot) DO UPDATE SET
    level = CASE
      WHEN NEW.created - changed >= 120000 THEN 1
      ELSE min(3, level + 1)
    END,
    changed = NEW.created;
END;
--> statement-breakpoint
CREATE TRIGGER room_event_film
AFTER INSERT ON room_event
WHEN json_extract(NEW.payload, '$.kind') = 'film'
BEGIN
  INSERT INTO room_scene_state (room, kind, slot, level, changed)
    VALUES (NEW.room, 'film', 0, 1, NEW.created)
  ON CONFLICT(room, kind, slot) DO UPDATE SET
    changed = NEW.created
  WHERE NEW.created - changed >= 17000;
END;
