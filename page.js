import {art} from './images.js';
import {town,street,phone,links,reviews,cars,options,services,captions,order,makeDraft,target} from './studio.js';
export const ready=true;
export const cover=art.m4;
// Details from the original 01, 05, 03, 02, 04, 04 respectively, linked to their full frames.
const details=[
 'cdn/value.f5f9d1de18efbc9581c5e84daa4e7afb6532adc20ae2c96f1c2f5fe2f9872799.webp',
 'cdn/value.d34f638b389b6b801a67dd821612839d474b9810bf098bca106541dbb9163f04.webp',
 'cdn/value.d269654e8570b0051a9b6b11a3d01f5872b110b064e800e5262a2ca2c1a96b9e.webp',
 'cdn/value.3c88fcf36e838f317a843074c170dd7dcb20f17b6ac23cc0ac2c651c6c65ab02.webp',
 'cdn/value.1060ada537ec8bcf7e67830ad34bbfb84f2ef21c8581b7d129c11a15a84598b2.webp',
 'cdn/value.43cd35e84ae465d047c04dfcfe176502efeca18cd914eccd565b9e41ed92aee4.webp'
];
// Approximate line boxes from the actual Cyrillic advances of Manrope / Cormorant.
function lines(v,w,fs,serif=false){
 const chars='абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
 const widths=serif?[42,48,44,37,47,41,41,68,38,51,51,46,45,56,52,48,52,50,42,42,43,65,44,52,43,75,74,47,65,42,45,69,42]:[56,59,54,47,61,59,59,72,51,58,58,51,59,70,60,60,58,60,56,52,54,73,54,63,55,77,77,57,69,55,56,81,56];
 const sp=serif?23:20,limit=(w-3)*100/fs;let used=0,rows=1;
 for(const part of v.split(' ')){
  let n=0;for(const c of part)n+=widths[chars.indexOf(c)]||('.,!:'.includes(c)?28:serif?58:68);
  if(used&&used+sp+n>limit){rows++;used=0}
  while(n>limit){rows++;n-=limit}
  used+=n+(used?sp:0);
 }
 return rows*Math.ceil(fs*(serif?1.22:1.42));
}
const night='#0d0e0f',carbon='#161719',paper='#f6f3ee',accent='#efd1a3',faint='#d3cdc5',hair='#383838';
const pos=(x,y,w,h)=>`position:absolute;left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(w)}px;height:${Math.round(h)}px;`;
const font=(s,f='body',c=paper)=>`font-family:'${art[f]}',sans-serif;font-size:${s}px;line-height:${Math.ceil(s*(f==='title'||f==='script'?1.22:1.42))}px;color:${c};`;
const pic=(key,fit='contain')=>`background-image:url('${art[key]}');background-position:center;background-size:${fit};background-repeat:no-repeat;`;
let viewport,bar,overlay,field,preview,resizeDraft=false,bindings=[],children=[],layer=0,scrollY=0,dirty=true,device='',go='',sections={},showPicker;
let model='',chosen=[false,false,false,false,false],vehicle=0,hero=0,work=1,expanded=0,quote=0;
let modal='',zoom=0,request='',clip='',feedback='',copyIndex=0;
function add(style,text,click,extra){
 const o={style,...extra};if(text!=null)o.text=text;
 if(click){o.press={};o.style+='pointer-events:auto;cursor:pointer;&:active{opacity:0.72;}'}
 const b=mountNode(o);children.push(b);if(click)bindings.push([b,click,layer]);return b;
}
function rect(x,y,w,h=1,c=hair){return add(pos(x,y,w,h)+`background:${c};`)}
function txt(v,x,y,w,h,s=16,f='body',c=paper,css='',fn){return add(pos(x,y,w,h)+font(s,f,c)+css,v,fn)}
function photo(k,x,y,w,h,fn,fit='cover',more=''){return add(pos(x,y,w,h)+pic(k,fit)+more,null,fn)}
function glyph(k,size=20){return {style:`width:${size}px;height:${size}px;flex-shrink:0;`+pic('i'+k)}}
const center='display:flex;justify-content:center;align-items:center;';
function icon(k,x,y,fn,border=false,size=20){add(pos(x,y,48,48)+center+(border?'background:#0c0c0def;border:1px solid #ffffff66;':'')+'&:hover{background:#ffffff14;}',null,fn,{children:[glyph(k,size)]})}
function act(v,x,y,w,h,fn,mode=0,ic='',s=15){
 const primary=mode===1;
 const kids=[{style:font(s,'heavy',primary?night:mode===2?accent:paper),text:v}];
 if(ic)kids.push(glyph(ic,s+4));
 return add(pos(x,y,w,h)+center+`gap:${Math.min(20,w/12)}px;${primary?'background:'+accent+';&:hover{background:#f1dbb9;}':(mode===2?'':'border:1px solid #ffffff43;')+'&:hover{background:#ffffff13;}'}`,null,fn,{children:kids});
}
function jump(k){modal='';go=k;dirty=true}
function close(){modal='';clip='';dirty=true;copyIndex++}
function openPhoto(i){zoom=(i+5)%5;modal='zoom';dirty=true}
function inquiry(){return makeDraft(vehicle,chosen,model)}
function contact(k,formatted=''){if(links[k])return visit(target(k,formatted));modal=k;request=formatted;clip='';feedback='';copyIndex++;dirty=true}
function copyText(v){
 const i=++copyIndex;clip=v;feedback='Выделите текст и скопируйте';dirty=true;
 const done=()=>{if(i===copyIndex){feedback='Скопировано';dirty=true}};
 try{const result=navigator.clipboard.writeText(v);if(result?.then)result.then(done,()=>{});}catch{}
}
function removeViews(){
 if(viewport){scrollY=viewport.scroll.y;removeNode(viewport)}if(bar)removeNode(bar);if(overlay)removeNode(overlay);
 viewport=null;bar=null;overlay=null;field=null;preview=null;bindings=[];children=[];layer=0;
}
export function unmount(){removeViews();close()}
const nav=[['Услуги','services'],['Рассчитать стоимость','form'],['Работы','gallery'],['Отзывы','reviews'],['Контакты','contacts']];
function build(){
 removeViews();dirty=false;
 const W=canvas.width,H=canvas.height,m=W<860,a=Math.round(Math.max((W-1660)*.5,W*(m?.055:.069))),B=W-a*2;
 const [left,top,width,height]=canvas.safeArea,bt=Math.max(0,H-height-top),safeR=Math.max(0,W-left-width);
 const hh=m?66:Math.min(96,Math.round(W*.024+52)),header=top+hh,cy=top+hh*.5;
 const cw=m?Math.min(570,B-Math.max(0,55-a,safeR-a)):B,base=m?a+Math.max(0,(B-cw-38)/2):a;
 const s=m?Math.floor(Math.min(53,cw/7.6)):Math.min(86,Math.floor(W*.048));
 sections={home:0};let y=0;
 const title=(id,n,x,w)=>{sections[id]=Math.max(0,y-(m?24:47));txt(n,x,y,w,s*1.4,s,'title',paper,'white-space:nowrap;');y+=Math.ceil(s*1.24)+(m?16:28)};
 const eyebrow=(v,x,q,w)=>txt(v,x,q,w,28,m?13:14,'heavy',accent,'letter-spacing:1.46px;');
 const stars=(x,q,size=16)=>{for(let i=0;i<5;i++)photo('istar',x+(size+4)*i,q,size,size,null,'contain')};
 const carPhoto=order[hero];
 const rotate=n=>{hero=(hero+n+5)%5;dirty=true};
 function slide(x,q){
  rect(x,q,176,48,'#0c0c0def');
  icon('back',x,q,()=>rotate(-1));icon('right',x+128,q,()=>rotate(1));
  txt('0'+(hero+1),x+46,q+12,32,28,16,'heavy',accent);rect(x+72,q+24,29,1,'#ffffff9c');txt('05',x+108,q+12,30,28,16,'body');
 }
 function mapRating(x,q){
  const sm=m?14:15,wide=m?Math.min(cw,300):365;
  add(pos(x,q,wide,43)+'display:flex;align-items:center;gap:9px;&:hover{opacity:.8;}',null,()=>jump('reviews'),{children:[glyph('star',sm+4),{text:'5.0',style:font(sm+2,'heavy',accent)},{text:'Яндекс Карты',style:font(sm,'heavy')},{text:'·   113 отзывов',style:font(sm,'body',faint)}]});
 }
 if(!m){
  const ph=Math.round(Math.min(W*.554,Math.max(533,H-header-118,W*.409))),big=Math.floor(Math.min(W*.080,ph*.187,160));
  photo('h'+carPhoto,0,0,W,ph,()=>openPhoto(hero),'cover','background-position:68% 50%;');
  const place=Math.max(35,(ph-big*1.81-223)*.445);
  rect(a,place+10,37,1,accent);eyebrow(town.toUpperCase(),a+54,place+1,290);
  const q=place+32;
  txt('Студия',a-4,q,W*.45,big*1.5,big,'title');
  txt('детейлинга',a+W*.033,q+big*.835,W*.51,big*1.45,big,'script',accent);
  const desc=q+big*2.17;
  txt('Оклейка, полировка и химчистка авто',a,desc,W*.45,50,Math.min(23,Math.round(W*.009+7)),'body','#e5e2df');
  const ax=Math.round(Math.min(315,Math.max(225,W*.185)));
  act('Рассчитать стоимость',a,desc+58,ax,60,()=>jump('form'),1,'arrow',Math.min(17,Math.floor(ax/15.8)));
  slide(W-a-178,ph-77);
  mapRating(a,ph-77);
  y=ph;
 }else{
  const h=Math.round(Math.min(W*1.35,Math.max(394,H*.641),720));
  rect(0,0,W,h,night);photo('m'+carPhoto,0,0,W,h,()=>openPhoto(hero),'cover','background-position:50% 28%;');
  const ey=Math.floor(h*.526)+18;
  slide(base+cw-176,ey-61);
  rect(a,ey+7,25,1,accent);eyebrow(town.toUpperCase(),a+37,ey-1,cw-27);
  const big=Math.min(95,Math.floor(cw/5.05)),q=ey+19;
  txt('Студия',a-2,q,B,big*1.33,big,'title');
  txt('детейлинга',a+cw*.052,q+big*.84,B-12,big*1.3,big,'script',accent);
  y=q+Math.ceil(big*2.09);
  txt('Оклейка, полировка и химчистка авто',a,y,B,45,Math.min(18,Math.floor(cw/18.7)),'body','#eae5df');y+=40;
  act('Рассчитать стоимость',a,y,Math.min(B,H<760?cw:555),55,()=>jump('form'),1,'arrow');y+=59;
  mapRating(a,y);y+=50;
 }
 const promises=['Фиксированная цена по договору','Контрольный осмотр при выдаче','Гарантия на работы'];
 const band=m?141:108;rect(0,y,W,band,carbon);rect(0,y,W);
 promises.forEach((v,i)=>{
  const x=m?a:a+[0,.365,.735][i]*B,q=m?y+14+i*40:y+band*.5-15;
  rect(x,q+12,16,1,accent);rect(x+8,q+5,1,15,accent);
  txt(v,x+32,q+1,m?B-31:i===2?B*.245:B*.35-30,49,m?Math.min(15,Math.floor(B/19.3)):Math.min(19,Math.floor(B/55)),'body',paper);
 });y+=band;rect(0,y,W);y+=m?38:82;
 // Service index: descriptions and directly linked, selectable treatments.
 const serviceTop=y;
 title('services','Услуги студии',base,cw);
 const ix=m?base:a+B*.445,iw=m?cw:B*.555,serviceY=y;
 function detailPhoto(i,x,q,w,h){
  const num=[1,5,3,2,4,4][i];
  add(pos(x,q,w,h)+`background-image:url('${details[i]}');background-size:cover;background-position:center;`,null,()=>openPhoto(order.indexOf(num)));
 }
 if(!m)y=serviceTop+11;
 services.forEach(([name,body,n],i)=>{
  const on=expanded===i,rh=m?62:Math.max(72,Math.min(89,W*.055)),num=m?31:53;
  rect(ix,y,iw);add(pos(ix,y,iw,rh)+'display:flex;align-items:center;&:hover{background:#ffffff08;}',null,()=>{expanded=on?-1:i;dirty=true},{children:[{text:'0'+(i+1),style:font(m?14:15,'body',accent)+`width:${num}px;`},{text:name,style:font(m?Math.min(19,Math.floor(iw/16.5)):Math.min(27,Math.round(W*.017)),'heavy',on?accent:paper)+`width:${iw-num-33}px;`},glyph(on?'minus':'plus')]});y+=rh;
  if(on){
   if(m){detailPhoto(i,ix,y,iw,iw*.52);y+=iw*.52+14}
   const sw=m?iw:iw-num-14,sz=m?15:17,bh=lines(body,sw,sz),tx=m?ix:ix+num;
   txt(body,tx,y,sw,bh,sz,'body',faint);y+=bh+8;
   txt(i===5?'Уточнить в Telegram   ↗':'Добавить в расчёт   →',tx,y,sw,45,15,'heavy',accent,'line-height:42px;',()=>{if(i===5)contact('Telegram','Здравствуйте! Хочу узнать об услугах: '+body);else{chosen[i]=true;jump('form')}});y+=56;
  }
 });rect(ix,y,iw);
 if(!m){
  const i=Math.max(0,expanded),w=B*.377,h=Math.min(w*.78,y-serviceY-74);
  detailPhoto(i,a,serviceY+6,w,h);
  txt(services[i][0],a,serviceY+h+29,w,56,Math.min(33,w/11),'script',accent);
 }
 y+=m?49:93;
 // Car and treatment choices on the left; the live inquiry reads like a signed letter.
 const qtop=y,formBg=add('');rect(0,y,W);y+=m?22:55;
 title('form','Расчёт стоимости',base,cw);sections.form=qtop;
 const formStart=y,fw=m?cw:Math.floor(B*.457);
 eyebrow('КЛАСС АВТОМОБИЛЯ',base,y,fw);y+=26;
 const cs=Math.floor(Math.min(32,fw/14.9)),rh=Math.max(48,cs*1.68);
 cars.forEach((v,i)=>{
  const on=vehicle===i,x=base+[0,.234,.576][i]*fw,w=fw*[.2,.322,.424][i];
  txt(v,x,y,w,rh,cs,'title',on?accent:paper,`white-space:nowrap;line-height:${rh}px;&:hover{color:${accent};}`,()=>{vehicle=i;dirty=true});
  if(on)rect(x,y+rh-1,cs*[2.56,4.31,5.6][i],2,accent);
 });y+=rh+(m?14:32);
 eyebrow('МОДЕЛЬ',base,y,fw);txt('Необязательно',base+fw-128,y,128,26,13,'body',faint,'text-align:right;');y+=23;
 field=add(pos(base,y,fw,46)+font(17)+'padding:9px 0;border-bottom:1px solid #988970;overflow:hidden;white-space:nowrap;pointer-events:auto;',model,null,{textInput:{}});y+=m?60:78;
 eyebrow('УСЛУГИ',base,y,105);txt('Можно выбрать несколько',base+66,y,fw-66,30,fw<280?12:14,'body',faint,'text-align:right;');y+=31;
 const os=Math.min(23,Math.floor(fw/17.5)),step=m?48:54;
 for(const [j,i] of [0,1,2,4,3].entries()){
  const on=chosen[i],left=j%2===0,ox=base+(left?0:fw*.534),oy=y+Math.floor(j/2)*step,ow=fw*(j===4?1:left?.53:.466);
  add(pos(ox,oy,ow,step)+'display:flex;align-items:center;gap:9px;&:hover{opacity:.82;}',null,()=>{chosen[i]=!on;dirty=true},{children:[glyph(on?'minus':'plus',18),{text:options[i],style:font(os,'body',on?accent:paper)+'white-space:nowrap;'}]});
  if(on)rect(ox+27,oy+step-4,Math.min(ow-28,os*[5.65,6.15,6.5,11.2,5.55][i]),1,accent);
 }
 y+=3*step;
 const tx=m?base:a+B*.565,tw=m?cw:B*.435,ty=m?y+25:formStart;
 if(!m)rect(a+B*.513,formStart,1,y-formStart);
 const ls=Math.min(47,Math.floor(tw/10.2));
 rect(tx,ty,tw-58,1,'#948269');photo('monogram',tx+tw-39,ty-15,39,36,null,'contain');
 txt('Расчёт после осмотра',tx,ty+16,tw,ls*1.31,ls,'script',accent,'white-space:nowrap;');
 const policyY=ty+ls*1.24+23,policy='Стоимость зависит от класса авто и фиксируется в договоре.',fs=m?15:16;
 const labY=policyY+lines(policy,tw,fs)+(m?18:31);
 txt(policy,tx,policyY,tw,labY-policyY,fs,'body',paper);
 eyebrow('ВАШ ЗАПРОС',tx,labY,tw);
 const prevQ=labY+30,ps=m?15:Math.min(18,Math.round(W*.012+1));
 const pvH=lines(inquiry(),tw,ps)+4;
 preview=txt(inquiry(),tx,prevQ,tw,pvH,ps,'body',paper,'overflow-y:scroll;overflow-wrap:anywhere;');preview.scroll={};resizeDraft=false;
 const sendY=prevQ+pvH+16,half=(tw-8)/2;
 act('Telegram',tx,sendY,half,52,()=>contact('Telegram',inquiry()),1,'arrow',m?14:15);
 act('WhatsApp',tx+half+8,sendY,half,52,()=>contact('WhatsApp',inquiry()),0,'upRight',m?14:15);
 act('Скопировать запрос',tx,sendY+61,tw,48,()=>{contact('Запрос',inquiry());copyText(inquiry())},2,'copy');
 y=Math.max(y,sendY+115)+(m?19:52);formBg.style=pos(0,qtop,W,y-qtop)+'background:#171615;';rect(0,y,W);
 // Photographic index, gallery and customer voices
 y+=m?43:89;title('gallery','Работы',base,cw);
 const n=order[work],gwidth=m?B:Math.round(B*.636),gh=m?Math.min(560,B*.97):Math.round(B*.391);
 photo('p'+n,a,y,gwidth,gh,()=>openPhoto(work),'cover','background-position:50% 65%;');
 const gx=m?base:a+B*.695,gw=m?cw:B*.305,gy=m?y+gh+17:y+Math.round(gh*.145);
 eyebrow('0'+(work+1)+'    /    05',gx,gy,gw);
 txt(captions[n-1],gx,gy+30,gw,m?68:135,m?Math.min(27,Math.floor(cw/11)):Math.min(49,Math.floor(gw/8)),'title');
 const stripY=m?gy+89:y+gh-117,thumbW=(gw-24)/5;
 order.forEach((number,i)=>{
  const x=gx+i*(thumbW+6);
  photo('thumb'+number,x,stripY,thumbW,Math.max(49,thumbW*.82),()=>{work=i;dirty=true},'cover','&:hover{opacity:.88;}');
  if(work===i)rect(x,stripY+Math.max(49,thumbW*.82)+5,thumbW,2,accent);
 });
 y=Math.max(y+gh,stripY+Math.max(49,thumbW*.82)+10)+(m?54:97);rect(a,y,B);y+=m?36:78;
 const ry=y;title('reviews','Отзывы',base,cw);mapRating(base,y-12);
 const rx=m?base:a+B*.35,rw=m?cw:B*.65,rs=m?Math.min(28,Math.floor(cw/11.8)):Math.min(48,Math.floor(B*.031));
 if(m)y+=57;else y=ry;
 const [who,words]=reviews[quote];const reviewH=lines(words,rw,rs,true);
 txt(words,rx,y,rw,reviewH,rs,'script');y+=reviewH+17;
 txt(who,rx,y,rw-110,38,17,'heavy');stars(rx,y+31,15);
 icon('back',rx+rw-104,y,()=>{quote=(quote+2)%3;dirty=true},true);icon('right',rx+rw-48,y,()=>{quote=(quote+1)%3;dirty=true},true);
 y+=m?88:127;rect(a,y,B);y+=m?36:75;
 const fy=y;title('contacts','Контакты',base,cw);
 const fs2=m?Math.min(22,cw/13):Math.min(31,B*.026);
 txt(town,base,y,m?cw:B*.51,53,fs2,'heavy');txt(street,base,y+fs2*1.48,m?cw:B*.51,55,fs2,'body',faint);y+=Math.ceil(fs2*3.4);
 txt('Маршрут в Яндекс Картах   ↗',base,y,Math.min(340,cw),46,15,'heavy',accent,'',()=>contact('Яндекс Карты'));y+=70;
 const px=m?base:a+B*.56,pw=m?cw:B*.44,py=m?y:fy+s*1.24+21;
 txt(phone,px,py,pw,68,Math.min(39,pw/9.65),'heavy',paper,'',()=>contact('Телефон'));
 ['Telegram','WhatsApp','VK'].forEach((k,i)=>{const xx=[0,.375,.793][i];txt(k+'  ↗',px+pw*xx,py+76,pw*[.37,.41,.206][i],46,m?14:17,'heavy',accent,'',()=>contact(k))});
 y=Math.max(y,py+142)+25;rect(a,y,B);photo('ambrand',a,y+30,144,30,()=>jump('home'),'contain');

 const content=mountNode({style:`position:relative;flex-shrink:0;width:${W}px;height:${Math.ceil(y)}px;overflow:hidden;`,children});
 viewport=mountNode({style:pos(0,header,W,Math.max(100,H-header))+'background:'+night+';overflow-x:hidden;overflow-y:scroll;',scroll:{},children:[content]});
 if(go){scrollY=sections[go]||0;go=''}viewport.scroll.y=scrollY;
 children=[];
 rect(0,0,W,header,night);rect(0,header-1,W,1,'#ffffff23');
 const lw=m?Math.min(163,Math.floor(W*.407)):Math.min(222,Math.floor(W*.14));
 photo('ambrand',a,cy-lw*.1,lw,lw*.2,()=>jump('home'),'contain');
 if(m){
  icon('phone',W-a-94,cy-24,()=>contact('Телефон'));icon('hamb',W-a-40,cy-24,()=>{modal='menu';dirty=true},false,26);
 }else{
  const f=Math.max(13,Math.min(17,Math.floor(W*.0113)));
  const centerX=.507*W;
  const labs=W<1210?nav.filter(([v,k])=>k!=='form'):nav;
  const lens=labs.map(([v])=>(v.length*.57+2.25)*f),sum=lens.reduce((x,q)=>x+q,0);let x=centerX-sum*.5;
  labs.forEach(([v,k],i)=>{txt(v,x,cy-22,lens[i],44,f,'heavy','#e2dfda',center+'text-align:center;&:hover{color:#e4ca9f;}',()=>jump(k));x+=lens[i]});
  const pf=Math.min(20,Math.max(14,Math.floor(W*.0134)));
  txt(phone,W-a-pf*10,cy-22,pf*10,44,pf,'heavy',paper,'line-height:44px;text-align:right;&:hover{color:#e4ca9f;}',()=>contact('Телефон'));

 }
 bar=mountNode({style:pos(0,0,W,H)+'pointer-events:none;',children});
 if(!modal)return;
 children=[];layer=1;
 add(pos(0,0,W,H)+'background:#040506f7;',null,close);
 if(modal==='menu'){
  photo('ambrand',a,cy-lw*.1,lw,lw*.2,()=>jump('home'),'contain');icon('x',W-a-43,cy-24,close);
  const row=Math.min(79,Math.max(41,(height-hh-40)/6));
  nav.forEach(([v,k],i)=>{const u=header+i*row;rect(a,u,B);txt(v,a,u,B,row,Math.min(row*.62,cw/7.7,34),'title',k==='form'?accent:paper,`line-height:${row}px;`,()=>jump(k))});

 }else if(modal==='zoom'){
  const num=order[zoom];icon('x',W-a-45,cy-24,close);txt('0'+(zoom+1)+'   /   05',a,cy-11,125,42,15,'heavy',accent);
  photo('p'+num,a,header,B,height-hh-117,null,'contain');
  icon('back',a,H-bt-76,()=>openPhoto(zoom-1),true);icon('right',W-a-48,H-bt-76,()=>openPhoto(zoom+1),true);
  txt(captions[num-1],a+56,H-bt-80,B-112,57,m?14:19,'heavy',paper,center+'text-align:center;');
 }else{
  const only=modal==='Запрос',call=modal==='Телефон',address=modal==='Яндекс Карты';
  const link=only?request:target(modal,request),value=clip||link;
  const w=Math.min(540,m?cw+8:B),pad=m?17:31,x=m?base-4:(W-w)*.5,tw=w-2*pad,tx=x+pad;
  const dh=(request?Math.max(107,Math.ceil(request.length*15*.58/tw+1)*22):0)+(request&&!only?306:request?245:273),dy=top+Math.max(0,(height-dh)/2);
  const back=children;children=[];
  add(pos(x,0,w,dh)+'background:'+carbon+';border:1px solid #4b4944;',null,()=>{});
  txt(modal,tx,22,tw-25,52,Math.min(34,tw/7.2),'title');icon('x',x+w-59,15,close);
  let fy=79;
  if(request){txt(request,tx,fy,tw,dh-(only?245:306),15,'body',paper,'overflow-wrap:anywhere;')}
  else{txt(call?phone:address?street:links[modal],tx,fy,tw,58,call?24:Math.min(16,tw/17),'heavy');}
  fy=dh-(request&&!only?215:request?154:158);
  const out=add(pos(tx,fy,tw,41)+font(14)+'padding:10px;background:#08090a;border:1px solid #45433f;white-space:nowrap;overflow:hidden;pointer-events:auto;',value,null,{textInput:{}});
  out.textInput.start=0;out.textInput.end=value.length;
  txt(feedback||(only?'Скопируйте запрос':call?'Скопируйте номер':'Вставьте ссылку в браузере'),tx,fy+49,tw,36,13,'body',accent);
  act(only?'Скопировать запрос':call?'Скопировать номер':'Скопировать ссылку',tx,fy+82,tw,50,()=>copyText(link),1,'arrow',14);
  if(request&&!only)act('Скопировать запрос',tx,fy+142,tw,49,()=>copyText(request),2,'copy',14);
  const panel=mountNode({style:`position:relative;flex-shrink:0;width:${W}px;height:${dh}px;`,children});children=back;
  add(pos(0,dy,W,Math.min(dh,height))+'overflow-y:scroll;',null,null,{scroll:{},children:[panel]});
 }
 overlay=mountNode({style:pos(0,0,W,H),children});
}
let first=true;
export function view(picker,keys){
 showPicker=picker;const id=canvas.width+':'+canvas.height+':'+canvas.safeArea[1];
 if(first){dirty=true;first=false}
 if(field&&field.text!==model){model=Array.from((field.text||'').replace(/[\n\r]/g,' ')).slice(0,54).join('');if(field.text!==model)field.text=model;if(preview)preview.text=inquiry();resizeDraft=true}
 if(resizeDraft&&field&&!field.textInput.focused)dirty=true;
 if(dirty||device!==id){device=id;build();return}
 if(modal==='zoom'&&(keys?.prev.pressed||keys?.next.pressed)){openPhoto(zoom+(keys.prev.pressed?-1:1));return}
 for(const [b,fn,l] of bindings)if(l===(modal?1:0)&&b.press.released){fn();break}
}

// Read by the portfolio contact panel, never stored or sent.
export function displayUrl(){return (modal==='Telegram'||modal==='WhatsApp')?target(modal,request):''}

export function escapePage(){close()}
