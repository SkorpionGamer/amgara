import {view,escapePage} from './page.js';
window.canvas={get width(){return innerWidth},get height(){return innerHeight},get safeArea(){return [0,0,innerWidth,innerHeight]}};
window.removeNode=obj=>obj.el.remove();
window.visit=(value)=>{
 const href=value.startsWith('+')?'tel:'+value:value;
 if(/^(https:\/\/|tel:)/.test(href)) location.assign(href);
};
function tick(key=''){
 view(null,{prev:{pressed:key==='ArrowLeft'},next:{pressed:key==='ArrowRight'}})
}
function render(){tick();tick()}
function build(o){
 if(o.el)return o;
 const input=o.textInput;
 const el=document.createElement(input?'input':'div');
 const obj={el,press:o.press,
 get text(){return input?el.value:el.textContent},
 set text(s){if(input)el.value=s;else el.textContent=s},
 set style(css){el.style.cssText=css.replace(/&:[^{]+\{[^}]*\}/g,'').replace(/overflow-y:scroll/g,'overflow-y:auto')}
 };
 obj.style=o.style||'';
 if(o.text!=null)obj.text=o.text;
 if(o.scroll){
  obj.scroll={get y(){return el.scrollTop},set y(v){el.scrollTop=v}};
  el.addEventListener('scroll',()=>requestAnimationFrame(tick.bind(null,'')),{passive:true});
 }
 if(input){
  obj.textInput={get focused(){return document.activeElement===el},set start(n){el.selectionStart=n},set end(n){el.selectionEnd=n}};
  el.setAttribute('aria-label','Текст');el.oninput=()=>tick();el.onblur=()=>requestAnimationFrame(render);
 }
 for(const v of o.children||[])el.append(build(v).el);
 if(o.press){
  el.setAttribute('role','button');el.tabIndex=0;
  el.onclick=e=>{e.stopPropagation();o.press.released=true;tick();o.press.released=false;render()};
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}};
 }
 return obj
}
window.mountNode=o=>{const obj=build(o);document.body.append(obj.el);return obj};
addEventListener('resize',render);
addEventListener('keydown',e=>{if(e.key==='Escape'){escapePage();render()}else if(e.key.startsWith('Arrow')&&e.target.tagName!=='INPUT'){tick(e.key);render()}});
render();
document.fonts.ready.then(()=>{for(const e of document.querySelectorAll('div'))if(!e.children.length&&e.innerText&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>20)e.style.fontSize=Math.max(11,parseFloat(getComputedStyle(e).fontSize)*e.clientWidth/e.scrollWidth)+'px'});


