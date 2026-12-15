// Small, inspectable character n-gram classifier. Reply eligibility is independent.
const corpus = {
  Complaint:['商品が傷んでいた','店員の対応に不満です','返品したい','レジで二重請求された','値札と金額が違います','レシートが間違っています','割れていました','投诉服务态度','多收了钱','坏了想退货'],
  'Out of Stock':['棚にありません','売り切れです','再入荷はいつ','欠品している','品切れでした','入荷予定はありますか','什么时候补货','缺货了','卖光了'],
  'Product Inquiry':['在庫ありますか','何個残っていますか','取り扱いがありますか','産地を教えてください','売り場はどこ','商品の価格が知りたい','まだありますか','还有库存吗','产地是哪里','多少钱'],
  Other:['営業時間は何時まで','駐車場を利用したい','落とし物をしました','店舗への行き方','開店時間は何時','ポイントカードについて','几点开门','丢了东西']
};
const departments=['水産','青果','日配','レジ','受付'];
const apiAreas=['Seafood','Produce','Grocery','Checkout','Other'];
const labels={'Product Inquiry':'商品照会','Out of Stock':'欠品',Complaint:'苦情',Other:'その他'};
const catalog=[
 ['サーモン',0,8,'サーモン|三文鱼|鮭'],['まぐろ',0,0,'まぐろ|マグロ|金枪鱼'],
 ['りんご',1,15,'りんご|リンゴ|苹果'],['トマト',1,5,'トマト|西红柿'],
 ['牛乳',2,6,'牛乳|牛奶'],['卵',2,0,'卵|たまご|鸡蛋']
];
function norm(s){return s.normalize('NFKC').toLowerCase().replace(/[\s?？。、!！,.]/g,'')}
function vector(s){
  let v=new Map(),str=norm(s);
  for(let n of [1,2,3])for(let i=0;i<=str.length-n;i++){
    const k=str.slice(i,i+n);
    v.set(k,(v.get(k)||0)+n);
  }
  const mag=Math.hypot(...v.values())||1;
  for(const [k,x] of v)v.set(k,x/mag);
  return v;
}
const training=Object.entries(corpus).flatMap(([cat,rows])=>rows.map(s=>[cat,vector(s)]));
function classify(raw,stock){
  const t=norm(raw), v=vector(t);
  const [guess,score]=training.map(([cat,b])=>[cat,[...b].reduce((a,[k,x])=>a+x*(v.get(k)||0),0)]).sort((a,b)=>b[1]-a[1])[0];
  const risk=/腹痛|お腹|腹が|吐|下痢|発熱|体調|具合が|気分が|気持ち悪|アレル|異物|異臭|変な匂|臭い|食中毒|腐|カビ|かび|怪我|けが|出血|虫が|ガラス|期限切れ|肚子|不舒服|过敏|中毒|发霉|异味|受伤|异物|食べた.*痛|腹泻|拉肚|呕吐|骨が刺|体調不良/.test(t);
  const complaint=risk||/苦情|クレーム|態度|返金|返品|二重|違う|不良|破損|投诉|退款|多收|退货/.test(t);
  const item=catalog.findIndex(p=>new RegExp(p[3]).test(t));
  const dept=/会計|レジ|請求|レシート|收银|多收/.test(t)?3:item>=0?catalog[item][1]:/魚|刺身|寿司/.test(t)?0:/野菜|果物/.test(t)?1:/乳製品|ヨーグルト/.test(t)?2:4;
  let cat=complaint?'Complaint':/売り切|入荷|欠品|品切|缺货|补货/.test(t)?'Out of Stock':score<.19?'Other':guess;
  let answer='',source='',reason=risk?'安全に関する表現を検出。責任者が確認':complaint?'苦情のため担当者が確認':'類似例から分類。担当者が確認';
  if(/^(今日の)?(営業時間(は|を教えてください|は何時まで)?|何時まで営業していますか|几点开门|营业时间)$/.test(t)){
    cat='Other';answer=/几点|营业/.test(t)?'本模拟店营业时间为 7:00–23:00。':'当店の営業時間は7時から23時までです。';source='店舗 FAQ • 営業時間';
  }
  if(item>=0 && (new RegExp("^(今天)?还有("+catalog[item][3]+")吗$").test(t)||new RegExp('^(今日|今天|今天还有|还有)?('+catalog[item][3]+')(の|は|还有|还有没有)?(在庫はありますか|はまだありますか|在庫はまだありますか|在庫ありますか|在庫|ありますか|まだありますか|有货吗|库存吗|还有吗|有库存吗|有吗)$').test(t))){
    const q=stock[item],name=catalog[item][0];
    cat=q?'Product Inquiry':'Out of Stock';
    answer=/吗$/.test(t)?(q?'模拟库存剩余 '+q+' 件，实际数量以卖场为准。':'模拟库存为零，暂无补货日期。'):
      name+(q?'の登録在庫は'+q+'点です。売場の状況により変動します。':'は現在品切れです。次回入荷日は未定です。');
    source='在庫台帳 • '+name+' / '+q;
  }
  if(answer)reason='定型の質問に一致';
  return {cat,dept,risk,high:!answer&&(complaint||cat==='Complaint'||/至急|急ぎ|折り返|紧急|回电/.test(t)),answer,source,reason,item};
}
const pad=n=>String(n).padStart(2,'0'),clock=n=>n>=1440?'翌日 '+pad(Math.floor(n/60)%24)+':'+pad(n%60):pad(Math.floor(n/60))+':'+pad(n%60);
const staff=Array.from({length:20},(_,i)=>({id:'E'+pad(i+1),shift:Math.floor(i/10),d:i%10===0?5:i%10===1?4:Math.floor((i%10-2)/2)}));
function store(){
  const s={time:810,cases:[],stock:catalog.map(p=>p[2]),moves:0};
  const shift=()=>s.time>=900?1:0,manager=()=>shift()?'E11':'E01';
  const open=()=>s.cases.filter(c=>!c.done);
  function event(c,msg){c.history.push([s.time,msg])}
  function assign(c){
    const load=id=>open().filter(x=>x.owner===id).length;
    const total=id=>s.cases.filter(x=>x.owners.includes(id)).length;
    const pool=staff.filter(p=>p.shift===shift()&&p.d===c.dept);
    c.owner=pool.sort((a,b)=>load(a.id)-load(b.id)||total(a.id)-total(b.id))[0].id;
    c.owners.push(c.owner);
  }
  function escalate(c){
    if(c.done||c.due)return;
    c.high=true;c.due=s.time+30;event(c,'折り返しを登録 • 期限 '+clock(c.due));
  }
  function add(raw){
    raw=raw.trim().slice(0,500);
    if(!raw||s.time>=1380)return;
    const c={...classify(raw,s.stock),id:'C'+String(s.cases.length+1).padStart(3,'0'),raw,start:s.time,owners:[],history:[]};
    s.cases.unshift(c);event(c,'受付 • '+labels[c.cat]);
    if(c.answer){c.done=s.time;event(c,'自動回答（デモ） • '+c.source)}
    else {
      assign(c);event(c,departments[c.dept]+'担当 '+c.owner+' に割り当て');
      if(c.high)escalate(c);
      if(c.risk){c.supervisor=manager();event(c,'責任者 '+c.supervisor+' に即時通知（デモ）')}
    }
    return c;
  }
  function finish(c,note){
    if(c.done||!note.trim()||(c.risk&&!c.review))return;
    c.done=s.time;c.note=note.trim().slice(0,240);event(c,'対応完了 • '+c.note);
  }
  function review(c){if(c.risk&&!c.done&&!c.review){c.review=manager();event(c,c.review+' が内容を確認（デモ）')}}
  function advance(minutes){
    for(let n=0;n<minutes&&s.time<1380;n++){
      s.time++;
      for(const c of open()){
        if(s.time===900){
          const old=c.owner;assign(c);s.moves++;
          event(c,'引き継ぎ '+old+' → '+c.owner);
          if(c.risk||c.alert){c.supervisor=manager();event(c,'責任者 '+manager()+' に共有（デモ）')}
        }
        if(c.due&&s.time>c.due&&!c.alert){
          c.alert=manager();event(c,'期限超過 • '+c.alert+' に通知（デモ）');
        }
      }
    }
  }
  function inventory(data){
    if(!Array.isArray(data)||data.length!==catalog.length)throw Error();
    const next=catalog.map(([name])=>data.find(x=>x.name===name)?.qty);
    if(!next.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=99999))throw Error();
    s.stock=next;
  }
  return {s,add,advance,finish,review,escalate,open,inventory,manager};
}
