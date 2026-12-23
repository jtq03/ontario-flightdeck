// The launch is the app's own sky: runway lights come up, a trainer takes off, and the scene settles into place.
// Weather loads in parallel, any tap skips it, and it only plays on a cold launch.
export function playLaunch(){
 const root=document.documentElement;
 if(!root.classList.contains('launching'))return;
 const plane=document.querySelector('.scene-plane');
 let flight,timer,done=false;
 const arrive=()=>{
  if(done)return;done=true;clearTimeout(timer);
  removeEventListener('pointerdown',skip,true);removeEventListener('keydown',skip,true);
  root.classList.add('arriving');root.classList.remove('launching');
  setTimeout(()=>root.classList.remove('arriving'),1300);
 };
 const skip=event=>{if(event.type==='pointerdown')event.preventDefault();flight?.cancel();if(plane)plane.style.visibility='';arrive();};
 addEventListener('pointerdown',skip,true);addEventListener('keydown',skip,true);
 if(!plane?.animate)return arrive();
 plane.style.visibility='visible';
 const at=(x,y,scale,roll=0)=>`translate(${x}px,${y}px) scale(${scale}) rotate(${roll}deg)`;
 // Scene units: the runway runs from the bottom edge to a vanishing point at (500,690).
 flight=plane.animate([
  {transform:at(500,1090,3),easing:'cubic-bezier(.35,0,.6,.9)'},
  {offset:.44,transform:at(500,792,1.15),easing:'linear'},
  {offset:.58,transform:at(500,704,.86,-1),easing:'linear'},
  {offset:.8,transform:at(516,566,.62,9),easing:'ease-out',opacity:1},
  {transform:at(604,410,.24,16),opacity:0},
 ],{duration:2300,delay:380,fill:'both'});
 flight.finished.then(()=>{plane.style.visibility='';flight.cancel();},()=>{});
 timer=setTimeout(arrive,1780);
}
