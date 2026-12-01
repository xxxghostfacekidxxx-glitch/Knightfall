import sqlite3
from pathlib import Path
db=sqlite3.connect(':memory:')
db.execute('PRAGMA foreign_keys=ON')
db.executescript("""
CREATE TABLE users(id INTEGER PRIMARY KEY);
CREATE TABLE user_wallets(user_id INTEGER PRIMARY KEY,balance INTEGER CHECK(balance>=0),updated_at TEXT);
CREATE TABLE wallet_ledger(user_id INTEGER,amount INTEGER,reason TEXT,created_at TEXT);
CREATE TABLE mascot_pets(id INTEGER PRIMARY KEY,user_id INTEGER,species TEXT,fed_at TEXT,played_at TEXT,groomed_at TEXT,experience INTEGER DEFAULT 0,bond_experience INTEGER DEFAULT 0,pumpkin_essence INTEGER DEFAULT 0);
INSERT INTO users VALUES(1),(2);
INSERT INTO user_wallets VALUES(1,100,''),(2,0,'');
INSERT INTO mascot_pets(id,user_id,species) VALUES(1,1,'pumpkin-bandit'),(2,2,'pippa');
""")
db.executescript((Path(__file__).resolve().parents[1]/'backend/migrations/20261201_mascot_provisions.sql').read_text())
def qty(sku):
 return db.execute('SELECT quantity FROM mascot_provision_stock WHERE user_id=1 AND sku=?',(sku,)).fetchone()[0]
def event(key,sku,kind,pet=None,at='2026-12-01T12:00:00.000Z',owner=1):
 db.execute('INSERT INTO mascot_provision_events VALUES(?,?,?,?,?,?)',(owner,key,sku,kind,pet,at))
def reject(*args,**kwargs):
 try: event(*args,**kwargs)
 except sqlite3.IntegrityError: return
 raise AssertionError('unexpected successful transaction')
db.execute("INSERT INTO mascot_provision_daily VALUES(1,'2026-12-01')")
db.execute("INSERT INTO mascot_provision_daily VALUES(1,'2026-12-01') ON CONFLICT DO NOTHING")
assert qty('pumpkin-pie')==2
event('a','pumpkin-pie','use',1)
assert qty('pumpkin-pie')==1
assert db.execute('SELECT pumpkin_essence FROM mascot_pets WHERE id=1').fetchone()[0]==5
reject('b','pumpkin-pie','use',1)
reject('c','pumpkin-pie','use',2)
assert qty('pumpkin-pie')==1
event('d','whole-pumpkin','buy')
assert qty('whole-pumpkin')==1
assert db.execute('SELECT balance FROM user_wallets WHERE user_id=1').fetchone()[0]==45
reject('d','whole-pumpkin','buy')
reject('e','whole-pumpkin','buy',owner=2)
assert qty('whole-pumpkin')==1
event('f','whole-pumpkin','use',1,'2026-12-01T12:16:00.000Z')
assert qty('whole-pumpkin')==0
assert db.execute('SELECT pumpkin_essence FROM mascot_pets WHERE id=1').fetchone()[0]==15
reject('g','whole-pumpkin','use',1,'2026-12-01T13:00:00.000Z')
event('h','ragdoll-imp','use',1)
event('i','moon-silk-brush','use',1)
assert db.execute('SELECT experience,bond_experience FROM mascot_pets WHERE id=1').fetchone()==(42,22)
assert db.execute('SELECT COUNT(*) FROM wallet_ledger').fetchone()[0]==1
print('provisions: daily deduplication, ownership, stock, purchase, cooldown, essence, replay and rollback passed')
