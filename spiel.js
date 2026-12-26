const $=id=>document.getElementById(id);
const el=(t,x,c,f)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;if(f)e.onclick=f;return e};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const room=new URLSearchParams(location.search).get("raum");
const KEYS="qpxmru";
let players={},S={phase:"lobby"},deck=[],nr=0,queue=[],wrong=[];
function send(){for(const[id,p]of Object.entries(players))if(p.conn&&p.conn.open)p.conn.send({...S,score:p.score,name:p.name,
 you:S.phase!="open"?"wait":wrong.includes(id)?"wrong":queue[0]==id?"turn":queue.includes(id)?"queued":"buzz"})}
function start(n){deck=mix([...FRAGEN]).slice(0,n);nr=0;Object.values(players).forEach(p=>p.score=0);ask()}
function ask(){queue=[];wrong=[];if(nr>=deck.length)S={phase:"end"};else S={phase:"open",round:nr,q:deck[nr][0],opts:mix(deck[nr].slice(1))};draw()}
function buzz(id){if(S.phase=="open"&&!queue.includes(id)&&!wrong.includes(id)){queue.push(id);draw()}}
function answer(id,o){if(S.phase!="open"||queue[0]!=id)return;
 if(o==deck[nr][1]){players[id].score++;S.phase="done";S.solution=o;S.winner=players[id].name}else{wrong.push(id);queue.shift()}draw()}
function connect(conn){let id;conn.on("data",d=>{
 if(d.t=="join"){id=String(d.id);players[id]={name:String(d.name).slice(0,20),score:players[id]?.score||0,conn};draw()}
 else if(d.t=="buzz"&&d.round===S.round)buzz(id);else if(d.t=="answer"&&d.round===S.round)answer(id,d.o)})}
function draw(){const a=$("app");a.replaceChildren();$("qr").hidden=S.phase!="lobby";
 const list=Object.entries(players).sort((x,y)=>y[1].score-x[1].score);
 if(S.phase=="lobby"){const i=el("input");i.placeholder="Name für Tastatur-Buzzer";
  const s=el("select");[10,20,50,100].forEach(n=>s.append(new Option(n+" Fragen",n)));
  a.append(i,el("button","Hinzufügen","",()=>{const k=KEYS[list.filter(x=>x[1].key).length];if(k&&i.value.trim()){players["k"+k]={name:i.value.trim()+" ["+k.toUpperCase()+"]",key:k,score:0};draw()}}),el("br"),s,el("button","Quiz starten","p",()=>start(+s.value)))}
 else if(S.phase=="end")a.append(el("h2","🏆 Endstand"),el("button","Neue Runde","p",()=>{S={phase:"lobby"};draw()}));
 else{const f=queue[0];a.append(el("p","Frage "+(nr+1)+" von "+deck.length),el("h2",S.q));
  S.opts.forEach(o=>a.append(el("button",o,"o"+(o==S.solution?" g":""),()=>{if(players[f]?.key)answer(f,o)})));
  if(S.phase=="done")a.append(el("h3",S.winner?"✅ "+S.winner:"Aufgelöst"),el("button","Weiter ➜","p",()=>{nr++;ask()}));
  else{a.append(el("h3",f?"🔔 "+players[f].name+" ist dran!":"Buzzert jetzt!"));
   if(f)a.append(el("button","Überspringen","",()=>{wrong.push(queue.shift());draw()}));
   a.append(el("button","Auflösen","",()=>{S.phase="done";S.solution=deck[nr][1];S.winner="";draw()}))}}
 list.forEach(([,p])=>a.append(el("div",p.name+(S.phase=="lobby"?"":": "+p.score))));send()}
function host(){const q=el("div");q.id="qr";$("info").append(q);
 const peer=new Peer();peer.on("open",id=>{const url=location.href.split("?")[0]+"?raum="+id;new QRCode(q,{text:url,width:220,height:220})});
 peer.on("connection",connect);peer.on("error",e=>$("info").append(el("p","Verbindungsfehler: "+e.type)));
 addEventListener("keydown",e=>{if(!e.repeat&&e.target.tagName!="INPUT"&&players["k"+e.key.toLowerCase()])buzz("k"+e.key.toLowerCase())});draw()}
function join(){const a=$("app"),i=el("input");i.placeholder="Dein Name";i.maxLength=20;
 let id;try{id=localStorage.id||(localStorage.id=Math.random().toString(36).slice(2))}catch{id=Math.random().toString(36).slice(2)}
 a.append(i,el("button","Beitreten","p",()=>{const name=i.value.trim();if(!name)return;a.textContent="Verbinde …";
  const peer=new Peer();peer.on("error",()=>a.textContent="Keine Verbindung. Seite neu laden.");
  peer.on("open",()=>{const c=peer.connect(room);c.on("open",()=>c.send({t:"join",id,name}));c.on("data",d=>show(c,d));c.on("close",()=>a.textContent="Verbindung weg. Seite neu laden.")})}))}
function show(c,d){const a=$("app");a.replaceChildren(el("h2",d.name+" · "+d.score+" Punkte"));
 if(d.you=="buzz")a.append(el("button","BUZZ!","buzz",()=>c.send({t:"buzz",round:d.round})));
 else if(d.you=="turn")d.opts.forEach(o=>a.append(el("button",o,"o",()=>c.send({t:"answer",round:d.round,o}))));
 else a.append(el("p",{wrong:"Leider falsch 🙈",queued:"Gebuzzert – warte, bis du dran bist.",wait:"Warte auf die nächste Frage …"}[d.you]))}
room?join():host();
