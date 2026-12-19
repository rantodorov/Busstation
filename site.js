'use strict';
const byId=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function select(buttons,index){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
}
const times=all('.timeline button'), photos=document.querySelector('.photos');
const scenes=[['Чакаш на спирката.','Още си у дома.'],['Още чакаш.','Тръгваш към спирката.'],['Качвате се в един и същ автобус.','']];
let current=0, manual=false;
function scene(i){
  if(current===i)return;
  current=i;
  select(times,i);
  photos.style.setProperty('--scene','url("assets/story'+i+'.webp")');
  photos.classList.toggle('final',i===2);
  times[0].parentNode.style.setProperty('--progress',i*50+'%');
  all('figcaption').forEach((el,j)=>{
    el.firstElementChild.textContent=times[i].textContent;
    el.lastElementChild.textContent=scenes[i][j];
  });
  if(!reduced.matches)photos.animate([{opacity:.55},{opacity:1}],{duration:380});
}
times.forEach((btn,i)=>btn.onclick=()=>{manual=true;scene(i)});
function scrollStory(){
  if(manual||reduced.matches)return;
  const rect=photos.getBoundingClientRect();
  const t=(innerHeight-rect.top)/(innerHeight+rect.height);
  scene(t<.45?0:t<.64?1:2);
}
window.addEventListener('scroll',scrollStory,{passive:true});
scrollStory();
const backgrounds=all('.options button');
backgrounds.forEach((btn,i)=>btn.onclick=()=>{
  select(backgrounds,i);
  byId('preview').dataset.bg=btn.dataset.bg;
  byId('choice').textContent=btn.getAttribute('aria-label');
});
const modes=all('.switch button');
function city(dark){
  byId('city').classList.toggle('dusk',dark);
  select(modes,Number(dark));
}
modes.forEach((btn,i)=>btn.onclick=()=>city(i===1));
function theme(dark){
  document.body.classList.toggle('night',dark);
  byId('theme').setAttribute('aria-pressed',String(dark));
  city(dark);
}
const hour=new Date().getHours();
theme(hour<6||hour>=20);
byId('theme').onclick=()=>theme(!document.body.classList.contains('night'));

const sliders=all('.plan input'), outputs=all('.plan output'), play=byId('play');
let frame=0, walk, arrival, leave;
const routes=['walk','ride'].map(id=>{
  const path=byId(id);
  return {path,length:path.getTotalLength()};
});
function place(i,progress){
  const {path,length}=routes[i];
  const pt=path.getPointAtLength(length*Math.max(0,Math.min(progress,1)));
  byId(i?'bus':'person').setAttribute('transform','translate('+pt.x+' '+pt.y+')');
}
function reset(){
  cancelAnimationFrame(frame);
  frame=0;
  place(0,0);place(1,0);
  play.textContent='▶ Виж маршрута';
}
function calculate(){
  reset();
  const [distance,minutes,buffer]=sliders.map(el=>Number(el.value));
  arrival=minutes;
  walk=Math.ceil(distance/75);
  leave=arrival-walk-buffer;
  outputs.forEach((el,i)=>el.textContent=sliders[i].value+(i?' мин':' м'));
  byId('you').textContent='Ти · '+walk+' мин';
  byId('line').textContent='№ 66 · '+arrival+' мин';
  document.querySelector('.result h3').textContent=leave>0?'Тръгни след '+leave+' мин':leave===0?'Тръгни сега':leave===-1?'Не достига 1 мин':'Не достигат '+(-leave)+' мин';
  document.querySelector('.result div').textContent=walk+' мин пеша + '+buffer+' мин резерв';
}
sliders.forEach(el=>el.oninput=calculate);
play.onclick=()=>{
  if(frame){reset();return}
  const start=performance.now();
  play.textContent='■ Спри';
  function move(now){
    const t=reduced.matches?1:Math.min(1,(now-start)/6500);
    place(0,(arrival*t-Math.max(0,leave))/walk);
    place(1,t);
    if(t<1)frame=requestAnimationFrame(move);
    else{frame=-1;play.textContent='↺ В началото'}
  }
  frame=requestAnimationFrame(move);
};
calculate();
