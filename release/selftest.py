"""No production connections. In-memory Cloudflare and GitHub release rehearsal."""
import io, contextlib, sqlite3, os, sys, secrets, uuid, unittest, socket
from unittest.mock import patch
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import ship as s

class TestRelease(unittest.TestCase):
    def setUp(self):
        def key():return secrets.token_hex(32)+'aZsT'
        self.env={k:key()[-64:] for k in ('VAULT_KEY','OWNER_KEY','SETUP_KEY','CF_TOKEN','GH_TOKEN')}
        self.env['CF_ACCOUNT_ID']=secrets.token_hex(16)
        self.db,self.v,self.version=[str(uuid.uuid4()) for _ in range(3)]
        self.store=sqlite3.connect(':memory:')
        self.source=sqlite3.connect(':memory:')
        self.source.executescript((s.ROOT/'center/test/base.sql').read_text())
        self.marker=secrets.token_hex()
        self.source.execute("INSERT INTO promo_codes VALUES('1',?,30,2,1,1,10,NULL,'')",(self.marker,))
        self.source.execute("INSERT INTO subscriptions VALUES('2','1',123,456,1)")
        self.script={'type':'application/javascript','body':s.encode(b'export default {}'+b' '*1500)}
        self.script['digests']=[s.sha(s.decode(self.script['body']))]
        self.record={'version':self.version,'script':self.script,'settings':{},'deployment':{'versions':[{'version_id':self.version}]}}
        self.dump='\n'.join(self.source.iterdump()).encode()
        self.events=[]
        self.first=0
        self.applied=False
        self.logs=io.StringIO()
        for ctx in (contextlib.redirect_stdout(self.logs),patch.dict(os.environ,self.env),patch.object(socket,'create_connection',side_effect=AssertionError),
                    patch.object(s,'query',self.query),patch.object(s,'worker_copy',return_value=self.record),
                    patch.object(s,'export',return_value=(self.dump,'bookmark')),patch.object(s,'active',return_value=self.version),
                    patch.object(s,'no_owner'),patch.object(s,'identify',return_value=self.db),
                    patch.object(s,'migrate',self.apply),patch.object(s,'code_ok'),patch.object(s,'probe'),
                    patch.object(s,'upload',lambda name,*a:self.events.append(name)),patch.object(s,'cf',return_value={})):
            ctx.__enter__()
            self.addCleanup(ctx.__exit__,None,None,None)
    def tearDown(self):
        self.store.close()
        self.source.close()
        for item in [*self.env.values(),self.marker,self.db,self.v]:self.assertNotIn(item,self.logs.getvalue())
    def query(self,db,sql,*params):
        self.assertIn(db,(self.db,self.v))
        con=self.store if db==self.v else self.source
        if con==self.source:self.assertTrue(sql.startswith('SELECT'))
        con.row_factory=sqlite3.Row
        return [dict(row) for row in con.execute(sql,params).fetchall()]
    def apply(self,db):
        self.assertEqual(self.store.execute("SELECT COUNT(*) FROM manifest33 WHERE kind='snapshot'").fetchone()[0],2)
        self.source.executescript(s.migration().decode())
        self.events.append('migration')
    def test_backup_gate_and_owner(self):
        s.backup(self.db,self.v)
        self.assertNotIn(self.marker,' '.join(self.store.iterdump()))
        s.deploy(self.db,self.v)
        self.assertEqual(self.events,['migration',s.API,s.OWNER])
        b={'OWNER_KEY':{'type':'secret_text'},'DB':{'database_id':self.db},'SIGNER':{'service':s.API,'entrypoint':'PromoSigner'}}
        with patch.object(s,'binding_map',return_value=({},b)):
            with self.assertRaises(ValueError):s.ready(self.db,self.v)
            self.source.execute("INSERT INTO cc_identity VALUES(1,'x','s','v','t',1,1)")
            with self.assertRaises(ValueError):s.ready(self.db,self.v)
            self.source.execute("INSERT INTO cc_audit VALUES('a',1,'owner','login','a','','','ok')")
            s.ready(self.db,self.v)
            b['SETUP_KEY']={}
            with self.assertRaises(ValueError):s.ready(self.db,self.v)
    def test_no_backup(self):
        with self.assertRaises(sqlite3.OperationalError):s.deploy(self.db,self.v)
        self.assertFalse(self.events)
    def test_broken_key_data_and_context(self):
        s.backup(self.db,self.v)
        with patch.dict(os.environ,VAULT_KEY=secrets.token_hex(32)):
            with self.assertRaises(Exception):s.deploy(self.db,self.v)
        with self.assertRaises(Exception):s.verify(str(uuid.uuid4()),self.v)
        self.store.execute("UPDATE sealed33 SET payload='YWJj'")
        with self.assertRaises(ValueError):s.deploy(self.db,self.v)
        self.assertFalse(self.events)
    def test_foreign_db_or_truncated_sql(self):
        for suffix in (b'CREATE TABLE cc_isolated_stage_v1(x);',b'DROP TABLE sessions;',b'ATTACH DATABASE ":memory:" AS x;',b'BROKEN'):
            with self.assertRaises(Exception):s.restore_test(self.dump+suffix)
    def test_worker_version_changed(self):
        s.backup(self.db,self.v)
        with patch.object(s,'active',return_value=str(uuid.uuid4())):
            with self.assertRaises(ValueError):s.deploy(self.db,self.v)
        self.assertFalse(self.events)
    def test_never_follow_or_send_auth_to_export_url(self):
        for link in ['http://r.r2.cloudflarestorage.com','https://r.r2.cloudflarestorage.com.invalid','https://api.cloudflare.com','https://a@x.r2.cloudflarestorage.com']:
            with self.assertRaises(ValueError):s.signed(link)
        self.assertIsNone(s.NoRedirect().redirect_request(None))
    def test_metadata(self):
        self.assertEqual(len(s.model_ids()),17)
        self.assertIn('secret_text',s.metadata(s.API,self.db,{})['keep_bindings'])
        for name in (s.API,s.OWNER):
            for value in self.env.values():self.assertNotIn(value.encode(),s.bundle(name))
        self.assertNotIn(b'control-stage',s.bundle(s.API))
        self.assertNotIn(b'control-stage',s.bundle(s.OWNER))
    def test_signed_import_and_etag(self):
        with patch.object(s,'migrate',original_import),patch.object(s,'http',return_value=(b'',{'ETag':'0'})),patch.object(s,'cf',return_value={'upload_url':'https://a.r2.cloudflarestorage.com/x'}):
            with self.assertRaises(ValueError):s.migrate(self.db)
    def test_multipart(self):
        with patch.object(s,'upload',original_upload),patch.object(s,'cf') as cf:
            s.upload(s.API,self.db,{})
            _,body,_=cf.call_args.args
            parts=s.modules({'body':s.encode(body),'type':cf.call_args.kwargs['headers']['Content-Type']})
            self.assertEqual(parts['index.js'],s.bundle(s.API))
    def test_prevent_unexpected_main(self):
        with patch.object(s,'refs',return_value='other'),patch.object(s,'git') as git:
            with self.assertRaises(ValueError):s.pages()
            git.assert_not_called()
original_import=s.migrate
original_upload=s.upload
if __name__=='__main__':unittest.main()
