const el=id=>document.getElementById(id), h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=ms=>new Date(ms).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const tag=(t,k='')=>'<span class="pill '+k+'">'+h(t)+'</span>';
const opts=(keys,values)=>keys.map((k,i)=>'<option value="'+k+'">'+values[i]+'</option>').join('');
el('area').innerHTML='<option value="">全部門</option>'+opts(apiAreas,departments);
el('dept').innerHTML=opts(apiAreas,departments);
el('type').innerHTML=opts(Object.keys(labels),Object.values(labels));
let data={items:[]},active,closed=false,busy=false,key='',saved=0,offset=0;
const drafts=new Map(),now=()=>Date.now()+offset;
const invoke=(name,...values)=>new Promise((ok,no)=>RetailOpsPilot[name](...values,(v,event)=>{
  if(event.status)ok(v);
  else no(new Error('保存・取得に失敗しました。権限と更新内容を確認し、再読込してください。'));
},{escape:false,timeout:30000}));
function lock(flag){
  busy=flag;
  document.querySelectorAll('button').forEach(b=>b.disabled=flag);
}
function state(c){
  if(closed)return tag('完了','green');
  if(c.due&&now()>c.due)return tag('期限超過','red');
  if(c.high&&!c.due)return tag('要確認','red');
  if(c.waiting)return tag('引継待ち','yellow');
  return c.high?tag('折り返し','yellow'):tag('通常');
}
const areaName=c=>departments[apiAreas.indexOf(c.area)]||'未分類';
function render(){
  const text=el('query').value.toLowerCase(),area=el('area').value;
  const list=data.items.filter(c=>(!area||area===c.area)&&[c.number,c.owner,c.text].join(' ').toLowerCase().includes(text))
    .sort((a,b)=>closed?b.created-a.created:(a.due||Infinity)-(b.due||Infinity)||a.created-b.created);
  const current=list.find(c=>c.id===active)||list[0];
  active=current?.id;
  el('access').textContent=data.lead?'責任者権限':'担当者権限';
  el('now').textContent=fmt(now())+' JST';
  el('archive').className=closed?'active':'';
  el('current').className=closed?'':'active';
  const stats=[[closed?'完了済み':'対応中',list.length],['高優先度',list.filter(c=>c.high).length],closed?['苦情',list.filter(c=>c.cat==='Complaint').length]:['期限超過',list.filter(c=>c.due&&now()>c.due).length],closed?['自分の担当',list.filter(c=>c.mine).length]:['引継待ち',list.filter(c=>c.waiting).length]];
  el('stats').innerHTML=stats.map(([label,n])=>'<div class="stat">'+label+'<strong>'+n+'</strong></div>').join('');
  el('cases').innerHTML=list.map(c=>'<button class="case '+(c===current?'sel':'')+'" data-pick="'+h(c.id)+'"><b>'+h(c.text)+'</b>'+state(c)+'<small>#'+h(c.number)+'　'+areaName(c)+' · '+h(c.owner)+'</small><small>'+fmt(c.created)+'</small></button>').join('')||'<p class="pad">該当するケースはありません。</p>';
  el('detail').innerHTML=current?detail(current):'<p class="pad">「＋ 受付を登録」で架空のケースを追加できます。</p>';
  if(current&&el('note')){
    el('note').value=drafts.get(current.id)||'';
    el('note').oninput=()=>drafts.set(current.id,el('note').value);
  }
  if(busy)lock(true);
}
function detail(c){
  const can=c.mine||data.lead,restricted=c.cat==='Complaint'&&!data.lead;
  const button=(op,label,primary='')=>'<button class="'+primary+'" data-action="'+op+'">'+label+'</button>';
  return '<div class="bar"><h2>#'+h(c.number)+'　'+areaName(c)+'</h2>'+state(c)+(c.waiting?tag('引き継ぎ依頼中','yellow'):'')+'</div><div class="pad">'+
    '<div class="pair"><span>'+tag(labels[c.cat]||'その他')+'　'+h(c.owner)+'</span><small>'+fmt(c.created)+' 受付</small></div>'+
    '<p class="quote">'+h(c.text)+'</p>'+
    (!closed&&c.due?'<p class="box">折り返し期限　<b>'+fmt(c.due)+'</b>　'+(now()>c.due?'責任者に報告してください':'残り '+Math.ceil((c.due-now())/60000)+' 分')+'</p>':'')+
    (!closed&&c.cat==='Complaint'?'<p class="alert">責任者による確認と完了操作が必要です。顧客に自動送信しません。</p>':'')+
    (!closed&&(can||c.waiting)?'<textarea id="note" maxlength="500" placeholder="処理結果・引き継ぎ事項を入力（必須）"></textarea><div class="row">'+
      (!c.mine&&(data.lead||c.waiting)?button('take','自分が引き受ける'):'')+
      (can?button('note','メモを保存')+(!c.high?button('raise','高優先度に変更'):'')+(!c.waiting?button('handoff','引き継ぎ依頼'):'')+(!restricted?button('finish','確認して完了','primary'):''):'')+'</div>':'')+
    '<hr/><h3>内部記録</h3><div class="loglist">'+c.history.map(([t,u,msg])=>'<div class="history"><small>'+fmt(t)+'　'+h(u)+'</small><p>'+h(msg)+'</p></div>').join('')+'</div></div>';
}
async function sync(target=closed,operation){
  if(busy)return;
  lock(true);
  let wrote=false;
  el('notice').textContent='';el('issue').textContent='';
  try{
    if(operation){await operation();wrote=true}
    const fresh=JSON.parse(await invoke('board',target));
    data=fresh;closed=target;offset=data.now-Date.now();saved=data.now;
    el('status').textContent='最終取得 '+fmt(saved)+'　•　60秒ごとに更新　•　高優先度は30分以内に折り返し'+(data.items.length>100?'　•　先頭101件のみ表示':'');
    render();
  }catch(err){
    const msg=wrote?'保存済みです。再取得できないため「更新」を押してください。':err.message;
    el(el('create').open?'issue':'notice').textContent=msg;
    el('status').textContent='同期停止中 • 表示は最新でない可能性があります';
  }finally{lock(false)}
}
el('cases').onclick=e=>{const b=e.target.closest('[data-pick]');if(b&&!busy){active=b.dataset.pick;render()}};
el('detail').onclick=e=>{
  const op=e.target.dataset.action,c=data.items.find(v=>v.id===active);
  if(!op||!c||busy)return;
  const note=el('note').value.trim();
  if(!note){el('notice').textContent='処理結果またはメモを入力してください。';return}
  if(op==='finish'&&!confirm('ケースと関連する折り返しを完了にしますか？'))return;
  sync(op==='finish',async()=>{await invoke('changeCase',c.id,c.version,op,note);drafts.delete(c.id)});
};
el('refresh').onclick=()=>sync();
el('current').onclick=()=>sync(false);
el('archive').onclick=()=>sync(true);
el('query').oninput=render;
el('area').onchange=render;
function suggest(){
  const text=el('message').value.trim(),r=classify(text,catalog.map(p=>p[2]));
  el('dept').value=apiAreas[r.dept];el('type').value=r.cat;el('urgent').checked=r.high;
  el('suggest').textContent=text?(r.risk?'安全上の申告 • 責任者へ即時報告':r.answer?'店舗情報は未接続です。実際の台帳を確認してください。':'分類候補 • '+labels[r.cat]+' / '+departments[r.dept]):'事例を選ぶか、架空の内容を入力してください。';
}
function newKey(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')}
el('newcase').onclick=()=>{key=newKey();el('message').value='';el('issue').textContent='';suggest();el('create').showModal()};
el('cancel').onclick=()=>el('create').close();
el('message').oninput=suggest;
['サーモンに異物が入っていたとの申告','りんごの在庫はありますか？','レジで二重請求されたとの申告'].forEach((msg,i)=>el('ex'+(i+1)).onclick=()=>{el('message').value=msg;suggest()});
el('submit').onclick=()=>{
  const msg=el('message').value.trim();
  if(!msg||/@|[0-9０-９][0-9０-９ ー()－-]{8,}[0-9０-９]/.test(msg)){el('issue').textContent='連絡先を含まない架空の事例を入力してください。';return}
  sync(false,async()=>{
    active=await invoke('openCase',key,msg,el('dept').value,el('type').value,el('urgent').checked);
    el('query').value='';el('area').value='';el('create').close();
  });
};
sync();
setInterval(()=>{if(!document.hidden&&!el('create').open&&!busy&&document.activeElement!==el('note'))sync()},60000);
