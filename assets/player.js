'use strict';
const [week,music,fx,vol,mute,home,intro,title,details,go,sample,frame,msg]=['week','music','fx','vol','mute','home','intro','title','details','go','sample','frame','msg'].map(id=>document.getElementById(id));
const tracks=['silk','frost','monsoon','salt','steblewo'], sounds=['bell','grain','splash','sand','latch'];
const text=['A flute answers plucked strings. A small bell marks caravan and trade actions.','A quiet plucked pattern accompanies the harvest. Grain rustles as the year turns.','An even pulse accompanies the voyage. Listen for water on departure and a bell when trading.','Interlocking plucked notes follow the caravan. Footsteps mark the beginning of each act.','A bowed drone and soft woodwind evoke the Vistula Delta. Try the wooden latch cue. Week 5 is an audio preview while the game is in design.'];
const bg=new Audio(),hit=new Audio();bg.loop=true;
let i=0,on=false,effects=false,last=-1000;
function level(){bg.volume=vol.value*.005;hit.volume=vol.value*.008}
function labels(){for(const [b,x,s] of [[music,on,'Music'],[fx,effects,'Effects']]){b.textContent=s+(x?' on':' off');b.setAttribute('aria-pressed',String(x))}}
function play(a){msg.textContent='';a.play().catch(e=>{if(e.name==='AbortError')return;if(a===bg)on=false;labels();msg.textContent='Audio paused. Use the audio controls to retry.'})}
function cue(s){if(document.hidden)return;hit.src='assets/audio/'+s+'.mp3';play(hit)}
function select(){i=week.selectedIndex;title.textContent=week.value.slice(5);details.textContent=text[i];go.hidden=i===4;hit.pause();bg.src='assets/audio/'+tracks[i]+'.mp3';if(on)play(bg)}
function leave(){frame.hidden=true;frame.src='about:blank';intro.hidden=false;home.hidden=true;hit.pause()}
function confirmExit(){return frame.hidden||confirm('Leave the current game? Unsaved progress may be lost.')}
week.onchange=()=>{if(!confirmExit()){week.selectedIndex=i;return}leave();select()};
home.onclick=()=>{if(confirmExit())leave()};
music.onclick=()=>{on=!on;labels();if(on)play(bg);else bg.pause()};
fx.onclick=()=>{effects=!effects;labels();if(effects)cue(sounds[i]);else hit.pause()};
mute.onclick=()=>{on=effects=false;bg.pause();hit.pause();labels()};
sample.onclick=()=>cue(sounds[i]);vol.oninput=level;
go.onclick=()=>{if(i>=4)return;intro.hidden=true;home.hidden=false;frame.hidden=false;frame.src='projects/0'+(i+1)+'/index.html';frame.title=title.textContent};
window.addEventListener('message',e=>{if(e.source!==frame.contentWindow||frame.hidden)return;if(e.data==='home'){home.click();return}if(!effects||!['bell','action'].includes(e.data)||performance.now()-last<250)return;last=performance.now();cue(e.data==='bell'?'bell':sounds[i])});
document.addEventListener('visibilitychange',()=>{if(document.hidden){bg.pause();hit.pause()}else if(on)play(bg)});
level();select();
