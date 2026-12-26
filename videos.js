// Videorunde: 10 kurze Animationen (je 6 Sekunden)
const cv=document.createElement("canvas");cv.width=600;cv.height=300;cv.hidden=true;cv.style.cssText="width:100%;background:#fff;border-radius:20px";
$("info").after(cv);
const g=cv.getContext("2d");
const rund=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const box=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
const txt=(s,x,y,n=60)=>{g.font=n+"px sans-serif";g.textAlign="center";g.fillStyle="#222";g.fillText(s,x,y)};
const figur=(x,hemd)=>{box(x-30,160,60,80,hemd);rund(x,130,35,"#c98e68");rund(x-12,123,5,"#222");rund(x+12,123,5,"#222");box(x-22,240,15,40,"#333");box(x+7,240,15,40,"#333")};
const film=(f,...q)=>Object.assign(q,{film:f});
const VIDEOS=[
film(t=>{figur(120,"#888");box(230,220,200,15,"#964");if(t<3.5){rund(330,185,35,"#ff69b4");rund(330,185,11,"#fff")}else txt("✋",150+t*40,200)},"Welche Farbe hatte der Donut?","Pink","Braun","Blau","Grün"),
film(t=>{for(let i=0;i<7;i++)txt("🎈",60+i*80,340+i*25-t*90)},"Wie viele Ballons sind aufgestiegen?","7","5","6","8"),
film(t=>{const tausch=[[0,1],[1,2],[0,2],[0,1]],pos=[0,1,2],x=[150,300,450];let k=Math.max(0,t-1.5);const n=Math.min(4,k|0),xx=[];
 for(let s=0;s<n;s++){const[a,b]=tausch[s];pos.forEach((p,i)=>pos[i]=p==a?b:p==b?a:p)}
 pos.forEach((p,i)=>{let v=x[p];if(n<4){const[a,b]=tausch[n],z=p==a?b:p==b?a:p;v+=(x[z]-x[p])*(k%1)}xx[i]=v});
 if(t<1.5)rund(150,230,18,"#e33");xx.forEach(v=>box(v-45,t<1.5?90:150,90,100,"#27a"))},"Unter welchem Becher liegt die Kugel am Ende?","Mitte","Links","Rechts","Unter keinem"),
film(t=>figur(-40+t*120,"#2a5"),"Welche Farbe hatte das Hemd?","Grün","Rot","Blau","Lila"),
film(t=>["🐸","🐶","🐷","🐱"].forEach((e,i)=>txt(e,-50+t*200-i*150,200)),"Welches Tier lief als zweites ins Bild?","Hund","Frosch","Schwein","Katze"),
film(t=>{["🍎","🎸","🍕"].forEach((e,i)=>{const y=(t-i*1.7)*130;if(y>0&&y<220)txt(e,300,y)});box(230,220,140,70,"#a73")},"Was ist NICHT in die Kiste gefallen?","Banane","Apfel","Gitarre","Pizza"),
film(t=>[["🔴",75],["🔵",95],["🟡",85]].forEach(([e,v],i)=>{box(540,40,8,240,"#222");txt(e,40+Math.min(t,5.5)*v,100+i*80)}),"Welcher Ball kam am weitesten?","Blau","Rot","Gelb","Alle gleich"),
film(t=>{figur(300,"#e83");if(t>2&&t<3.5){box(240,40,120,60,"#eee");txt("38",300,88,48)}},"Welche Zahl stand auf dem Schild?","38","83","33","88"),
film(t=>{figur(300,"#46c");if(t<2.5)txt("🎩",300,110);else{txt("🎩",300+(t-2.5)*200,110-(t-2.5)*60);txt("🐸",300,Math.min(105,(t-2.5)*80-40))}},"Was landete auf dem Kopf?","Ein Frosch","Ein Vogel","Eine Krone","Ein Fisch"),
film(t=>{const f=["#e33","#27d","#2a5","#fc0"][t|0];if(f&&t%1<.8)rund(300,150,90,f)},"Welche Farbe kam als dritte?","Grün","Rot","Blau","Gelb")];
let lauf=0;
function zeigen(f,ende){cancelAnimationFrame(lauf);cv.hidden=false;const s=performance.now();
 (function b(){const t=(performance.now()-s)/1000;g.clearRect(0,0,600,300);f(Math.min(t,6));if(t<6)lauf=requestAnimationFrame(b);else ende()})()}
if(!room){const frage=ask,zeichne=draw;let timer=0;
 ask=()=>{const d=deck[nr];if(!d?.film){cv.hidden=true;frage();return}
  queue=[];wrong=[];S={phase:"film",round:nr,q:d[0],opts:mix(d.slice(1,5))};draw();
  zeigen(d.film,()=>{cv.hidden=true;S.phase="open";draw()})};
 draw=()=>{zeichne();const a=$("app");
  if(S.phase=="film")a.replaceChildren(el("h2","🎬 Schaut genau hin!"));
  if(S.phase=="done"&&deck[nr].film)a.append(el("button","🎬 Film nochmal zeigen","",()=>zeigen(deck[nr].film,()=>{})));
  if(S.phase=="lobby")a.prepend(el("button","🎬 Videorunde starten","p",()=>{deck=mix([...VIDEOS]);nr=0;Object.values(players).forEach(p=>p.score=0);ask()}));
  if(S.phase=="end")cv.hidden=true};
 draw()}
