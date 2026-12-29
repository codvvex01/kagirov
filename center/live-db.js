// The random identifier is not a credential. It prevents issuing promos into a
// different D1 from the one used for activation, even with two live bindings.
export async function instance(e){
 if(!e.DB||e.STAGE==='test')throw Error('Missing production binding')
 const row=await e.DB.prepare("SELECT instance FROM cc_live_v33 WHERE id=1 AND verified=1 AND NOT EXISTS(SELECT 1 FROM sqlite_master WHERE name='cc_isolated_stage_v1')").first()
 if(!/^[a-f0-9]{32}$/.test(row?.instance))throw Error('Missing production marker')
 return row.instance
}
