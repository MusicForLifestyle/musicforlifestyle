(()=>{
 const config={original:'background-waves.mp4',purple:'background-purple.mp4',christmas:'season-christmas.mp4',newyear:'season-newyear.mp4'};
 const bg=document.querySelector('.background'); if(!bg)return;
 const video=bg.querySelector('video'); const dialog=document.getElementById('backgroundPicker');
 const colorInput=document.getElementById('solidBackgroundColor'); const pauseButton=document.getElementById('animationToggle');
 let paused=false, seasonal=false;
 const berlinDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 function seasonalMode(){const d=berlinDate();const md=d.slice(5);if(md>='12-01'&&md<='12-27')return 'christmas';if(md>='12-28'&&md<='12-31')return 'newyear';return null;}
 function syncPause(){if(!pauseButton)return;const en=document.documentElement.lang==='en';pauseButton.disabled=bg.dataset.mode==='solid';pauseButton.textContent=paused?(en?'▶ Resume animation':'▶ Animation fortsetzen'):(en?'Ⅱ Pause animation':'Ⅱ Animation pausieren');pauseButton.setAttribute('aria-pressed',String(paused));}
 function playCurrent(){if(video&&!paused&&bg.dataset.mode!=='solid')video.play().catch(()=>{});}
 function setMode(mode,color,save=true){
  if(mode==='solid'){const chosen=color||'#080808';bg.style.backgroundColor=chosen;bg.style.backgroundImage='none';if(video){video.pause();video.style.display='none';}bg.dataset.mode='solid';bg.dataset.color=chosen;}
  else{const selected=config[mode]?mode:'original';bg.style.backgroundColor='#050505';bg.style.backgroundImage='url("assets/background-waves-poster.jpg")';if(video){video.style.display='block';video.muted=true;video.loop=true;video.autoplay=true;video.playsInline=true;video.setAttribute('aria-hidden','true');const src='assets/'+config[selected];let source=video.querySelector('source');if(!source){source=document.createElement('source');source.type='video/mp4';video.appendChild(source);}if(source.getAttribute('src')!==src){source.setAttribute('src',src);video.pause();video.load();}if(!paused){if(video.readyState>=2)playCurrent();else video.addEventListener('canplay',playCurrent,{once:true});}}bg.dataset.mode=selected;delete bg.dataset.color;}
  document.querySelectorAll('.background-option').forEach(b=>b.classList.toggle('active',b.dataset.bg===mode));syncPause();
  if(save&&!seasonal){try{localStorage.setItem('mfl-background',JSON.stringify({mode,color}));}catch(e){}}
 }
 let saved={mode:'original'};try{saved=JSON.parse(localStorage.getItem('mfl-background')||'{"mode":"original"}')}catch(e){}
 const season=seasonalMode();seasonal=!!season;paused=false;setMode(season||saved.mode||'original',saved.color,false);
 document.querySelector('.background-picker-trigger')?.addEventListener('click',()=>{if(dialog)dialog.hidden=false;});
 dialog?.querySelector('.background-picker-close')?.addEventListener('click',()=>dialog.hidden=true);
 dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.hidden=true;});
 dialog?.querySelectorAll('.background-option').forEach(b=>b.addEventListener('click',()=>{paused=false;seasonal=false;setMode(b.dataset.bg);try{localStorage.setItem('mfl-background',JSON.stringify({mode:b.dataset.bg}));}catch(e){}}));
 dialog?.querySelector('.solid-apply')?.addEventListener('click',()=>{const c=colorInput?.value||'#080808';paused=false;seasonal=false;setMode('solid',c);try{localStorage.setItem('mfl-background',JSON.stringify({mode:'solid',color:c}));}catch(e){}});
 pauseButton?.addEventListener('click',()=>{if(!video||bg.dataset.mode==='solid')return;paused=!paused;if(paused)video.pause();else playCurrent();syncPause();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog&&!dialog.hidden)dialog.hidden=true;});
})();