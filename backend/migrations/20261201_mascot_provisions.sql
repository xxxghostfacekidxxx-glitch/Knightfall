-- Original Sanctuary provisions: daily supplies, fixed-price shop, atomic item care.
CREATE TABLE IF NOT EXISTS mascot_provision_catalog(
 sku TEXT PRIMARY KEY,name TEXT NOT NULL,action TEXT NOT NULL CHECK(action IN ('feed','play','groom')),
 price INTEGER NOT NULL CHECK(price>0),xp INTEGER NOT NULL CHECK(xp>=0),bond INTEGER NOT NULL CHECK(bond>=0),
 essence INTEGER NOT NULL DEFAULT 0 CHECK(essence>=0),cooldown INTEGER NOT NULL CHECK(cooldown>0)
);
INSERT OR IGNORE INTO mascot_provision_catalog VALUES
 ('pumpkin-pie','Pumpkin Pie','feed',30,12,2,5,900),
 ('pumpkin-seeds','Pumpkin Seeds','feed',12,12,2,1,900),
 ('whole-pumpkin','Whole Pumpkin','feed',55,12,2,10,900),
 ('moonberry-bun','Moonberry Bun','feed',20,12,2,0,900),
 ('ragdoll-imp','Ragdoll Imp','play',25,18,3,0,600),
 ('moon-silk-brush','Moon Silk Brush','groom',35,0,15,0,10800);
CREATE TABLE IF NOT EXISTS mascot_provision_stock(
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 sku TEXT NOT NULL REFERENCES mascot_provision_catalog(sku),quantity INTEGER NOT NULL CHECK(quantity BETWEEN 0 AND 999),
 PRIMARY KEY(user_id,sku)
);
CREATE TABLE IF NOT EXISTS mascot_provision_daily(
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,PRIMARY KEY(user_id,day)
);
CREATE TRIGGER IF NOT EXISTS mascot_provision_daily_award AFTER INSERT ON mascot_provision_daily BEGIN
 INSERT INTO mascot_provision_stock(user_id,sku,quantity) VALUES(NEW.user_id,'pumpkin-pie',2),(NEW.user_id,'moonberry-bun',2),(NEW.user_id,'ragdoll-imp',1),(NEW.user_id,'moon-silk-brush',1)
 ON CONFLICT(user_id,sku) DO UPDATE SET quantity=MIN(999,quantity+excluded.quantity);
END;
CREATE TABLE IF NOT EXISTS mascot_provision_events(
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,request_id TEXT NOT NULL,
 sku TEXT NOT NULL REFERENCES mascot_provision_catalog(sku),kind TEXT NOT NULL CHECK(kind IN ('buy','use')),
 pet_id INTEGER REFERENCES mascot_pets(id) ON DELETE CASCADE,created_at TEXT NOT NULL,
 PRIMARY KEY(user_id,request_id),CHECK((kind='use')=(pet_id IS NOT NULL))
);
CREATE TRIGGER IF NOT EXISTS mascot_provision_buy BEFORE INSERT ON mascot_provision_events WHEN NEW.kind='buy' BEGIN
 SELECT CASE WHEN COALESCE((SELECT balance FROM user_wallets WHERE user_id=NEW.user_id),0)<(SELECT price FROM mascot_provision_catalog WHERE sku=NEW.sku) THEN RAISE(ABORT,'insufficient Cinders') END;
 SELECT CASE WHEN COALESCE((SELECT quantity FROM mascot_provision_stock WHERE user_id=NEW.user_id AND sku=NEW.sku),0)>=999 THEN RAISE(ABORT,'inventory full') END;
 UPDATE user_wallets SET balance=balance-(SELECT price FROM mascot_provision_catalog WHERE sku=NEW.sku),updated_at=NEW.created_at WHERE user_id=NEW.user_id;
 INSERT INTO wallet_ledger(user_id,amount,reason,created_at) VALUES(NEW.user_id,-(SELECT price FROM mascot_provision_catalog WHERE sku=NEW.sku),'mascot provision: '||NEW.sku,NEW.created_at);
 INSERT INTO mascot_provision_stock(user_id,sku,quantity) VALUES(NEW.user_id,NEW.sku,1) ON CONFLICT(user_id,sku) DO UPDATE SET quantity=quantity+1;
END;
CREATE TRIGGER IF NOT EXISTS mascot_provision_use BEFORE INSERT ON mascot_provision_events WHEN NEW.kind='use' BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM mascot_pets WHERE id=NEW.pet_id AND user_id=NEW.user_id) THEN RAISE(ABORT,'not your companion') END;
 SELECT CASE WHEN COALESCE((SELECT quantity FROM mascot_provision_stock WHERE user_id=NEW.user_id AND sku=NEW.sku),0)<1 THEN RAISE(ABORT,'item unavailable') END;
 SELECT CASE WHEN EXISTS(SELECT 1 FROM mascot_pets p JOIN mascot_provision_catalog c ON c.sku=NEW.sku WHERE p.id=NEW.pet_id AND COALESCE(julianday(CASE c.action WHEN 'feed' THEN p.fed_at WHEN 'play' THEN p.played_at ELSE p.groomed_at END),0)>julianday(NEW.created_at)-c.cooldown/86400.0) THEN RAISE(ABORT,'care cooldown') END;
 UPDATE mascot_provision_stock SET quantity=quantity-1 WHERE user_id=NEW.user_id AND sku=NEW.sku;
 UPDATE mascot_pets SET
 fed_at=CASE WHEN (SELECT action FROM mascot_provision_catalog WHERE sku=NEW.sku)='feed' THEN NEW.created_at ELSE fed_at END,
 played_at=CASE WHEN (SELECT action FROM mascot_provision_catalog WHERE sku=NEW.sku)='play' THEN NEW.created_at ELSE played_at END,
 groomed_at=CASE WHEN (SELECT action FROM mascot_provision_catalog WHERE sku=NEW.sku)='groom' THEN NEW.created_at ELSE groomed_at END,
 experience=MIN(500000,experience+(SELECT xp FROM mascot_provision_catalog WHERE sku=NEW.sku)),
 bond_experience=MIN(500000,bond_experience+(SELECT bond FROM mascot_provision_catalog WHERE sku=NEW.sku)),
 pumpkin_essence=MIN(500000,pumpkin_essence+CASE WHEN species='pumpkin-bandit' THEN (SELECT essence FROM mascot_provision_catalog WHERE sku=NEW.sku) ELSE 0 END)
 WHERE id=NEW.pet_id AND user_id=NEW.user_id;
END;
