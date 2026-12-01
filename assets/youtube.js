(function(){
  const cfg=window.MFL_YOUTUBE_CONFIG||{};
  const key=cfg.apiKey||'';
  const channel=cfg.channelId||'UCzQh9NlWBVFsR0eUZChWWpQ';
  const max=Math.min(10,Math.max(1,Number(cfg.maxResults)||10));
  const validKey=key && key!=='PASTE_NEW_RESTRICTED_API_KEY_HERE';
  const uploadsId=channel.startsWith('UC')?'UU'+channel.slice(2):'';
  const lang=()=>document.documentElement.lang==='en';
  const txt=(de,en)=>lang()?en:de;
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function artistFromTitle(title){
    const parts=String(title||'').split(/\s+[–—-]\s+/);
    if(parts.length>1 && parts[0].length<70) return parts[0].trim();
    return txt('MusicForLifestyle Germany','MusicForLifestyle Germany');
  }
  function message(el,de,en){if(el)el.innerHTML='<p class="youtube-state">'+txt(de,en)+'</p>';}
  function card(v,featured){
    const title=v.snippet.title||'Untitled';
    const thumbs=v.snippet.thumbnails||{};
    const thumb=(thumbs.maxres||thumbs.high||thumbs.medium||thumbs.default||{}).url||'';
    const id=v.id;
    const date=v.snippet.publishedAt?new Date(v.snippet.publishedAt).toLocaleDateString(lang()?'en-GB':'de-DE'):'';
    const artist=artistFromTitle(title);
    return `<article class="youtube-release ${featured?'youtube-featured':''}"><a class="youtube-thumb" href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener noreferrer"><img src="${esc(thumb)}" alt="${esc(title)}" loading="lazy"></a><div class="youtube-copy"><div class="youtube-artist">${esc(artist)}</div><h3>${esc(title)}</h3><div class="youtube-date">${esc(date)}</div><a class="youtube-watch" href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener noreferrer">${txt('Auf YouTube ansehen ↗','Watch on YouTube ↗')}</a></div></article>`;
  }
  function durationSeconds(iso){
    const m=String(iso||'').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
    return m?(Number(m[1]||0)*3600+Number(m[2]||0)*60+Number(m[3]||0)):0;
  }
  async function api(url){
    const response=await fetch(url);
    if(!response.ok){let detail='';try{detail=(await response.json()).error.message||''}catch(_){}throw new Error(detail||`YouTube API error ${response.status}`)}
    return response.json();
  }
  async function load(){
    if(!window.MFLPrivacy || !window.MFLPrivacy.youtubeAllowed()){
      const home=document.getElementById('mfl-latest-video');
      const list=document.getElementById('mfl-release-list');
      const blocked='<p class="youtube-state">'+txt('YouTube-Inhalte sind deaktiviert. Du kannst sie in den Datenschutzeinstellungen erlauben.','YouTube content is disabled. You can allow it in privacy settings.')+' <button type="button" class="youtube-consent-link" data-open-cookie-settings>'+txt('Einstellungen öffnen','Open settings')+'</button></p>';
      if(home)home.innerHTML=blocked;
      if(list)list.innerHTML=blocked;
      return;
    }
    const home=document.getElementById('mfl-latest-video');
    const list=document.getElementById('mfl-release-list');
    if(!home&&!list)return;
    if(!validKey){message(home,'YouTube-Anbindung vorbereitet – bitte neuen API-Schlüssel in assets/youtube-config.js eintragen.','YouTube integration is ready – add a new API key in assets/youtube-config.js.');message(list,'Bitte zuerst den neuen API-Schlüssel in assets/youtube-config.js eintragen.','Please add the new API key in assets/youtube-config.js first.');return;}
    try{
      // Fetch a larger candidate batch so Shorts can be removed while still filling 10 release slots.
      const playlistUrl=`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${encodeURIComponent(uploadsId)}&maxResults=50&key=${encodeURIComponent(key)}`;
      const playlist=await api(playlistUrl);
      const candidates=(playlist.items||[])
        .filter(v=>v.snippet&&v.snippet.resourceId&&v.snippet.resourceId.videoId)
        .map(v=>({id:v.snippet.resourceId.videoId,snippet:v.snippet}));
      if(!candidates.length){message(home,'Noch keine YouTube-Uploads gefunden.','No YouTube uploads found yet.');message(list,'Es wurden keine öffentlichen Uploads gefunden.','No public uploads were found.');return;}
      const ids=candidates.map(v=>v.id).join(',');
      const detailsUrl=`https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${encodeURIComponent(ids)}&key=${encodeURIComponent(key)}`;
      const details=await api(detailsUrl);
      const durations=new Map((details.items||[]).map(v=>[v.id,durationSeconds(v.contentDetails&&v.contentDetails.duration)]));
      // Shorts can be up to 90 seconds. The Data API does not expose a dedicated Shorts flag,
      // so exclude videos of 180 seconds or less as a practical filter.
      const videos=candidates.filter(v=>(durations.get(v.id)||0)>90);
      if(!videos.length){message(home,'Keine passenden Releases gefunden (YouTube Shorts bis 90 Sekunden werden ausgeblendet).','No matching releases found (YouTube Shorts up to 90 seconds are hidden).');message(list,'Es wurden keine passenden Releases gefunden.','No matching releases were found.');return;}
      if(home)home.innerHTML=card(videos[0],true);
      if(list)list.innerHTML=videos.slice(0,max).map(v=>card(v,false)).join('');
    }catch(err){
      console.error('MFL YouTube integration:',err);
      message(home,'YouTube konnte gerade nicht geladen werden. Bitte API-Schlüssel und API-Beschränkungen prüfen.','YouTube could not be loaded. Please check the API key and API restrictions.');
      message(list,'Die Releases konnten nicht geladen werden. Bitte API-Schlüssel und API-Beschränkungen prüfen.','Releases could not be loaded. Please check the API key and API restrictions.');
    }
  }
  window.addEventListener('mfl:youtube-consent',e=>{if(e.detail&&e.detail.allowed)load();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load);else load();
})();