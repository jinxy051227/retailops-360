const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=name=>fs.readFileSync(__dirname+'/../demo/'+name,'utf8');
const {store,staff,clock}=new Function(source('engine.js')+';return {store,staff,clock}')();
const app=store();
assert.equal(staff.length,20);
assert.equal(clock(1380),'23:00');
for(const q of ['苹果有货吗','今天还有三文鱼吗','サーモンの在庫はありますか？','営業時間は何時まで？','卵はまだありますか']){
  assert.ok(app.add(q).answer,q);
}
for(const q of ['サーモンの在庫はありますか？異物が入っていた','三文鱼吃了肚子不舒服','レジで二重請求された','知らない商品はありますか','<img src=x>']){
  assert.equal(app.add(q).answer,'');
}
assert.throws(()=>app.inventory([]));
assert.equal(app.s.stock[0],8);
app.inventory(JSON.parse(source('inventory.json')));
assert.equal(app.add('サーモンの在庫はありますか').cat,'Out of Stock');
const sim=store();
sim.advance(80);
const a=sim.add('サーモンに異物が入っていました'),b=sim.add('サーモンが臭い');
assert.deepEqual([a.owner,b.owner],['E03','E04']);
assert.equal(a.supervisor,'E01');
sim.finish(a,'拒否');assert.ok(!a.done);
sim.advance(10);assert.deepEqual([a.owner,b.owner].sort(),['E13','E14']);assert.equal(a.supervisor,'E11');
sim.escalate(a);assert.equal(a.due,920);
sim.advance(20);assert.ok(!a.alert);
sim.advance(1);assert.equal(a.alert,'E11');
sim.advance(30);assert.equal(a.history.filter(x=>x[1].includes('期限超過')).length,1);
sim.review(a);sim.finish(a,'確認');assert.ok(a.done);
assert.equal(sim.open().length,1);
const front=sim.add('牛乳の産地を教えてください');
assert.ok(!front.due);sim.escalate(front);assert.equal(front.due,sim.s.time+30);
sim.advance(600);assert.equal(sim.s.time,1380);assert.equal(sim.add('closed'),undefined);
console.log('PASS • classification, FAQ, inventory, staffing, safety review, shift, SLA, closure');
