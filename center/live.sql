-- Apply together with migration.sql, in a single D1 batch, following backup.
-- No data from a test database is ever selected or imported.
CREATE TABLE IF NOT EXISTS cc_live_v33(id INTEGER PRIMARY KEY CHECK(id=1), instance TEXT NOT NULL, verified INTEGER NOT NULL CHECK(verified=1));
INSERT INTO cc_live_v33(id,instance,verified) SELECT 1,lower(hex(randomblob(16))),NOT EXISTS(SELECT 1 FROM sqlite_master WHERE name='cc_isolated_stage_v1') AND (EXISTS(SELECT 1 FROM cc_live_v33 WHERE id=1) OR NOT EXISTS(SELECT 1 FROM sqlite_master WHERE name GLOB 'cc_*' AND name<>'cc_live_v33')) WHERE 1 ON CONFLICT(id) DO UPDATE SET verified=excluded.verified;
SELECT id,code_hash,duration_days,max_uses,uses,active,created_at,expires_at,note FROM promo_codes LIMIT 0;
SELECT id,promo_id,activated_at,expires_at,active FROM subscriptions LIMIT 0;
SELECT token_hash,subscription_id,created_at,expires_at FROM sessions LIMIT 0;
SELECT id,subscription_id,model,input_tokens,output_tokens,created_at FROM usage_logs LIMIT 0;
SELECT key,bucket,hits,expires_at FROM rate_limits LIMIT 0;
