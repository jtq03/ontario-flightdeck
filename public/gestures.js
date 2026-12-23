// One touch controller for the deck: horizontal drags change airport, a downward drag at the top refreshes.
const still=()=>document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT='cubic-bezier(.23,1,.32,1)';
export function deckGestures({deck,pull,canSwipe,onSwipe,onRefresh}){
 let start=null,axis=null,dx=0,dy=0,busy=false;
 const slides=()=>[...deck.querySelectorAll('.view:not([hidden]) .slide')];
 const paintPull=d=>{pull.style.opacity=String(Math.min(1,d/46));pull.style.transform=`translateY(${d}px)`;pull.firstElementChild.style.transform=`rotate(${Math.min(1,d/64)*-45+20}deg)`;};
 const release=()=>{
  pull.style.transition=deck.style.transition=still()?'none':'transform 380ms cubic-bezier(.32,.72,0,1), opacity 200ms ease';
  pull.style.opacity='0';pull.style.transform='';deck.style.transform='';
 };
 deck.addEventListener('touchstart',event=>{
  if(event.touches.length>1){if(start&&axis)cancel();start=null;return;}
  const t=event.touches[0];
  if(busy||document.querySelector('dialog[open]')||t.clientX<18||t.clientX>innerWidth-18)return;
  const scroller=event.target.closest('.hour-scroll,.taf-periods,.chips');
  start={x:t.clientX,y:t.clientY,time:event.timeStamp,scroller,top:scrollY<=0};axis=null;dx=dy=0;
 },{passive:true});
 deck.addEventListener('touchmove',event=>{
  if(!start)return;
  const t=event.touches[0];dx=t.clientX-start.x;dy=t.clientY-start.y;
  if(!axis){
   if(Math.hypot(dx,dy)<9)return;
   if(Math.abs(dx)>Math.abs(dy)*1.25&&!start.scroller&&canSwipe())axis='x';
   else if(start.top&&dy>0&&dy>Math.abs(dx))axis='pull';
   else{start=null;return;}
   pull.style.transition=deck.style.transition='none';
  }
  if(event.cancelable)event.preventDefault();
  if(axis==='x'){
   const edge=!onSwipe(dx<0?1:-1,true),offset=edge?dx*.25:dx;
   for(const s of slides()){s.style.transform=`translateX(${offset}px)`;s.style.opacity=String(1-Math.min(.6,Math.abs(offset)/innerWidth));}
  }else{const d=Math.max(0,dy);const pulled=110*(1-Math.exp(-d/150));start.pulled=pulled;paintPull(pulled);deck.style.transform=`translateY(${pulled*.7}px)`;}
 },{passive:false});
 function cancel(){for(const s of slides()){s.style.transform='';s.style.opacity='';}release();axis=null;}
 async function end(event){
  if(!start)return;
  const s=start,kind=axis;start=null;axis=null;
  if(kind==='pull'){
   if(s.pulled>58&&event.type!=='touchcancel'){
    pull.classList.add('loading');deck.style.transition=pull.style.transition='transform 260ms '+OUT;pull.style.transform='translateY(34px)';pull.style.opacity='1';deck.style.transform='translateY(40px)';
    busy=true;navigator.vibrate?.(8);
    // Keep the indicator up long enough to read as an action, even on a cache hit.
    try{await Promise.all([onRefresh(),new Promise(r=>setTimeout(r,650))]);}finally{busy=false;pull.classList.remove('loading');release();}
   }else release();
   return;
  }
  if(kind!=='x')return;
  const direction=dx<0?1:-1,speed=Math.abs(dx)/Math.max(1,event.timeStamp-s.time);
  const go=event.type!=='touchcancel'&&(Math.abs(dx)>innerWidth*.28||(speed>.35&&Math.abs(dx)>24))&&onSwipe(direction,true);
  if(go){busy=true;await slide(slides(),direction,()=>onSwipe(direction,false));busy=false;}
  else for(const el of slides()){
   const from=el.style.transform;el.style.transform='';const o=el.style.opacity;el.style.opacity='';
   if(!still())el.animate([{transform:from,opacity:o},{transform:'none',opacity:1}],{duration:300,easing:OUT});
  }
 }
 deck.addEventListener('touchend',end);deck.addEventListener('touchcancel',end);
}
export async function slide(elements,direction,change){
 if(still()){change();for(const el of elements){el.style.transform='';el.style.opacity='';}return;}
 const w=Math.min(innerWidth*.4,220);
 await Promise.allSettled(elements.map(el=>el.animate([{transform:el.style.transform||'none',opacity:el.style.opacity||1},{transform:`translateX(${-direction*w}px)`,opacity:0}],{duration:110,easing:'ease-out',fill:'forwards'}).finished.then(a=>{el.style.transform='';el.style.opacity='';a._keep=true;})));
 change();
 for(const el of elements){el.getAnimations().filter(a=>a._keep).forEach(a=>a.cancel());el.animate([{transform:`translateX(${direction*w}px)`,opacity:0},{transform:'none',opacity:1}],{duration:300,easing:OUT});}
}
// Bottom sheets: native <dialog> for focus and Escape, plus drag-to-dismiss on the header.
export function openSheet(dialog){if(!dialog.open){dialog.style.transform='';dialog.showModal();dialog.scrollTop=0;}}
export function setupSheet(dialog){
 let from=null,offset=0,time=0;
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-close]'))return dialog.close();
  if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientY<r.top||event.clientY>r.bottom||event.clientX<r.left||event.clientX>r.right)dialog.close();
 });
 for(const handle of dialog.querySelectorAll('.grab,.modal-top')){
  handle.addEventListener('pointerdown',event=>{
   if(from!==null||event.target.closest('button')||innerWidth>=820)return;
   from=event.clientY;offset=0;time=event.timeStamp;handle.setPointerCapture(event.pointerId);dialog.style.transition='none';
  });
  handle.addEventListener('pointermove',event=>{
   if(from===null)return;const d=event.clientY-from;offset=d>0?d:d*.12;dialog.style.transform=`translateY(${offset}px)`;
  });
  const done=event=>{
   if(from===null)return;const speed=offset/Math.max(1,event.timeStamp-time);from=null;dialog.style.transition='';
   dialog.style.transform='';
   if(event.type==='pointerup'&&(offset>dialog.offsetHeight*.3||(speed>.45&&offset>20)))dialog.close();
  };
  handle.addEventListener('pointerup',done);handle.addEventListener('pointercancel',done);
 }
}
