const $=id=>document.getElementById(id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const pill=(s,k='')=>'<span class="pill '+k+'">'+esc(s)+'</span>';
const sample=['サーモンの在庫はありますか？','サーモンに異物が入っていました','レジで二重請求された','牛乳の産地を教えてください','苹果有货吗'];
let app,s,active,tab,filter;
function reset(){
  app=store();s=app.s;tab=0;filter='すべて';
  app.add('営業時間は何時まで？');
  const first=app.add('卵が割れていました。返品したい');
  app.add('まぐろの在庫はありますか？');
  app.advance(19);app.finish(first,'売場で対応内容を確認し、ご案内しました。');
  app.add('りんごの入荷予定を至急教えてください');
  app.advance(21);app.add(sample[2]);app.add(sample[0]);
  app.advance(10);app.add('牛乳の産地を教えてください');
  app.advance(10);active=app.add(sample[1]);draw();
}
function status(c){
  if(c.answer)return pill('自動回答','green');
  if(c.done)return pill('対応済','green');
  if(c.alert)return pill('期限超過','red');
  if(c.risk)return pill('責任者対応','red');
  return c.high?pill('折り返し','yellow'):pill('確認中');
}
function draw(){
  const pending=app.open(),late=pending.filter(c=>c.alert),auto=s.cases.filter(c=>c.answer);
  $('stamp').textContent=clock(s.time);
  $('shift').textContent=s.time>=1380?'閉店':s.time<900?'早番':'遅番';
  $('handover').disabled=s.time>=900;
  $('tick').disabled=$('create').disabled=s.time>=1380;
  Array.from($('nav').children).forEach((b,i)=>{b.className=i===tab?'on':'';b.onclick=()=>{tab=i;draw()}});
  $('stats').innerHTML=[['受付総数',s.cases.length],['対応中',pending.length],['期限超過中',late.length],['自動回答',auto.length]].map(([l,n])=>'<div class="stat"><span>'+l+'</span><strong>'+n+'</strong></div>').join('');
  if(tab===1)return analytics();
  if(tab===2)return team();
  if(tab===3)return inventory();
  const groups={'すべて':s.cases,'対応中':pending,'期限超過':late,'自動回答':auto,'対応済':s.cases.filter(c=>c.done&&!c.answer)};
  const list=groups[filter];
  if(!list.includes(active))active=list[0];
  $('view').innerHTML='<div class="grid"><section class="card"><div class="bar"><h2>お問い合わせ</h2><small>'+list.length+' 件</small><select aria-label="絞り込み" class="push" id="filter">'+Object.keys(groups).map(k=>'<option>'+k+'</option>').join('')+'</select></div><div class="queue">'+(list.map(c=>'<button class="case '+(active===c?'sel':'')+'" data-id="'+c.id+'"><b>'+esc(c.raw)+'</b>'+status(c)+'<small>'+c.id+'　'+clock(c.start)+'　'+departments[c.dept]+' / '+labels[c.cat]+'</small><small>'+ (c.done?clock(c.done)+' 完了':c.due?clock(c.due)+' 期限':c.owner)+'</small></button>').join('')||'<p class="pad">該当する受付はありません。</p>')+'</div></section><section class="card" id="detail"></section></div>';
  $('filter').value=filter;$('filter').onchange=e=>{filter=e.target.value;draw()};
  document.querySelectorAll('.case').forEach(b=>b.onclick=()=>{active=list.find(c=>c.id===b.dataset.id);document.querySelectorAll('.case').forEach(x=>x.classList.toggle('sel',x===b));detail()});
  detail();
}
function detail(){
  const c=active;
  if(!c){$('detail').innerHTML='<p class="pad">別の絞り込みを選択してください。</p>';return}
  const closed=c.done, role=c.owner?departments[c.dept]+"　"+c.owner:"店舗案内";
  const demo='対象 '+c.id+' の優先度・分類・売場だけを使い、テスト用ケースを作成して取り消します。';
  $('detail').innerHTML='<div class="bar"><h2>'+c.id+'　'+role+'</h2>'+status(c)+'</div><div class="pad"><div class="row">'+pill(labels[c.cat])+pill(c.high?'優先度 高':'優先度 通常',c.high?'yellow':'')+(c.due?'<b class="push '+(c.alert?'hot':'')+'">期限 '+clock(c.due)+'</b>':'')+'</div><p class="quote">'+esc(c.raw)+'</p><small>'+c.reason+'</small><div class="box"><h3>'+(c.answer?'回答内容 • '+esc(c.source):c.done?'完了メモ':'次の対応')+'</h3><p>'+esc(c.answer||c.note||(c.risk?'自動回答を保留。責任者が内容を確認し、対応を記録してください。':c.high?'売場に確認し、お客様への折り返し結果を記録してください。':'担当者が内容を確認します。急ぎの場合は折り返しを登録できます。'))+'</p></div>'+
  (closed?'':(c.risk&&!c.review?'<button class="primary" id="review">責任者の確認を記録（デモ）</button>':'<textarea id="note" maxlength="240" placeholder="対応結果を入力"></textarea><div class="row">'+(!c.due?'<button id="up">高優先度に変更</button>':'')+'<button id="finish" disabled class="push primary">対応を完了</button></div>'))+
  '<h3 style="margin:20px 0 6px">対応履歴</h3>'+c.history.map(([t,m])=>'<div class="log"><time>'+clock(t)+'</time><span>'+esc(m)+'</span></div>').join('')+
  (typeof RetailOpsBridge!=='undefined'?'<button id="probe">Salesforce Flow を検証</button><p class="muted" id="hint">'+demo+'</p>':'')+'</div>';
  if($('review'))$('review').onclick=()=>{app.review(c);draw()};
  if($('up'))$('up').onclick=()=>{app.escalate(c);draw()};
  if($('note')){
    $('note').oninput=()=>$('finish').disabled=!$('note').value.trim();
    $('finish').onclick=()=>{app.finish(c,$('note').value);draw()};
  }
  if($('probe'))$('probe').onclick=()=>{
    const hint=$('hint'),btn=$('probe'),expected=c.high?1:0;
    btn.disabled=true;hint.textContent='実行中…';
    RetailOpsBridge.probe(c.high?'High':'Medium',c.cat,apiAreas[c.dept],(count,e)=>{
      btn.disabled=false;
      hint.textContent=e.status&&count>=0?'新規ケースの ToDo '+count+' 件 / 期待 '+expected+' 件 • '+(count===expected?'一致':'不一致')+' • ロールバック済み':'検証できません。開発組織と権限を確認してください。';
    });
  };
}
function panels(a,b){$('view').innerHTML='<div class="two">'+[a,b].map(x=>'<section class="card pad">'+x+'</section>').join('')+'</div>'}
function bars(keys,counts){return keys.map((k,i)=>'<div class="pair"><span>'+k+'</span><b>'+counts[i]+' 件</b></div><div class="track"><div style="width:'+100*counts[i]/Math.max(1,...counts)+'%"></div></div>').join('')}
function analytics(){
  const callbacks=s.cases.filter(c=>c.due&&c.done),on=callbacks.filter(c=>c.done<=c.due).length;
  panels('<h2>売場別の受付</h2><p class="muted">全受付 • 自動回答を含む</p><br/>'+bars(departments,departments.map((d,i)=>s.cases.filter(c=>c.dept===i).length))+'<div class="box">担当交代　'+s.moves+' 件</div>',
  '<h2>お問い合わせの内訳</h2><p class="muted">受付時の分類</p><br/>'+bars(Object.values(labels),Object.keys(labels).map(k=>s.cases.filter(c=>c.cat===k).length))+'<div class="box">完了した折り返しの期限内対応　'+on+' / '+callbacks.length+' 件'+(callbacks.length?'（'+Math.round(100*on/callbacks.length)+'%）':'')+'</div><p class="muted">高優先度になってから30分以内を期限内とします。</p>');
}
function team(){
  panels(...[0,1].map(i=>'<div class="pair"><h2>'+(i?'遅番　15:00 – 23:00':'早番　07:00 – 15:00')+'</h2>'+(s.time<1380&&Number(s.time>=900)===i?pill('勤務中','green'):'')+'</div><br/>'+staff.filter(p=>p.shift===i).map(p=>{
    const owned=app.open().filter(c=>p.d===5?(c.alert||c.risk)&&app.manager()===p.id:c.owner===p.id);
    return '<div class="row staff"><b>'+p.id+'</b>'+ (departments[p.d]||'責任者')+'<small class="push">'+(owned.map(c=>c.id).join(' · ')||'—')+'</small>'+pill(owned.length+' 件',owned.length?'yellow':'green')+'</div>';
  }).join('')));
}
function inventory(){
  panels('<h2>棚在庫　／　デモ</h2><br/>'+catalog.map(([name,d],i)=>'<div class="row staff">'+name+'<small>'+departments[d]+'</small><b class="push">'+s.stock[i]+' 点</b></div>').join(''),
  '<h2>在庫データを更新</h2><p class="box">JSON ファイルから6商品を一括更新します。更新後の受付にのみ反映します。店頭の実在庫とは連動していません。</p><input id="upload" type="file" accept=".json"/><p id="result" aria-live="polite"></p><details><summary>形式の例</summary><p>'+esc(JSON.stringify(catalog.map(([name],i)=>({name,qty:s.stock[i]})),null,2))+'</p></details>');
  $('upload').onchange=async e=>{
    const f=e.target.files[0],result=$('result'),target=app;
    if(!f)return;
    try{if(f.size>10000)throw Error();target.inventory(JSON.parse(await f.text()));if(app===target&&tab===3){inventory();$('result').textContent='6 商品を更新しました。'}}
    catch{result.textContent='更新できません。商品名と数量を確認してください。'}
  };
}
function preview(){
  const msg=$('message').value.trim(),c=classify(msg,s.stock);
  $('submit').disabled=!msg;
  $('preview').textContent=msg?[labels[c.cat],departments[c.dept],c.high?'優先度 高':'優先度 通常',c.answer||c.reason].join('  /  '):'例を選ぶか、お問い合わせを入力してください。';
}
$('examples').innerHTML=sample.map((x,i)=>'<button>'+['在庫','品質異常','会計','商品','中文'][i]+'</button>').join('');
Array.from($('examples').children).forEach((b,i)=>b.onclick=()=>{$('message').value=sample[i];preview()});
$('message').oninput=preview;
$('create').onclick=()=>{$('message').value='';preview();$('dialog').showModal();$('message').focus()};
$('cancel').onclick=()=>$('dialog').close();
$('submit').onclick=()=>{active=app.add($('message').value);filter='すべて';tab=0;$('dialog').close();draw()};
$('tick').onclick=()=>{app.advance(15);draw()};
$('handover').onclick=()=>{app.advance(900-s.time);draw()};
$('reset').onclick=()=>{if(confirm('デモの入力を消去して初期状態に戻しますか？'))reset()};
reset();
