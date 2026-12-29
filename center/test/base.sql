CREATE TABLE promo_codes(id TEXT PRIMARY KEY,code_hash TEXT UNIQUE,duration_days INT,max_uses INT,uses INT,active INT,created_at INT,expires_at INT,note TEXT);
 CREATE TABLE subscriptions(id TEXT PRIMARY KEY,promo_id TEXT,activated_at INT,expires_at INT,active INT);
 CREATE TABLE sessions(token_hash TEXT PRIMARY KEY,subscription_id TEXT,created_at INT,expires_at INT);
 CREATE TABLE usage_logs(id INTEGER PRIMARY KEY,subscription_id TEXT,model TEXT,input_tokens INT,output_tokens INT,created_at INT);
 CREATE TABLE rate_limits(key TEXT,bucket INT,hits INT,expires_at INT,PRIMARY KEY(key,bucket));
