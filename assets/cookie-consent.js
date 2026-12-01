(function(){
  const STORAGE='mfl-privacy-consent-v1';
  const lang=()=>document.documentElement.lang==='en';
  const t=(de,en)=>lang()?en:de;
  function read(){try{return JSON.parse(localStorage.getItem(STORAGE)||'null')}catch(e){return null}}
  function save(value){try{localStorage.setItem(STORAGE,JSON.stringify({...value,updatedAt:new Date().toISOString()}));}catch(e){}}
  function youtubeAllowed(){const c=read();return !!(c&&c.youtube===true)}
  // Publish the consent API immediately so youtube.js can read the saved choice
  // even when its DOMContentLoaded handler runs before this script's init().
  window.MFLPrivacy={youtubeAllowed,openSettings,read};
  function openSettings(){
    const panel=document.getElementById('mfl-cookie-settings');
    if(panel){panel.hidden=false;panel.querySelector('[data-youtube-consent]').checked=youtubeAllowed();document.body.classList.add('mfl-consent-open');}
  }
  function closeSettings(){
    const panel=document.getElementById('mfl-cookie-settings');
    if(panel){panel.hidden=true;document.body.classList.remove('mfl-consent-open');}
  }
  function apply(value){
    const wasAllowed=youtubeAllowed();
    save({necessary:true,youtube:!!value});
    const banner=document.getElementById('mfl-cookie-banner');
    if(banner)banner.hidden=true;
    closeSettings();
    if(value&&!wasAllowed)window.dispatchEvent(new CustomEvent('mfl:youtube-consent',{detail:{allowed:true}}));
    if(!value&&wasAllowed)window.location.reload();
  }
  function build(){
    if(document.getElementById('mfl-cookie-banner'))return;
    const c=read();
    const banner=document.createElement('section');
    banner.id='mfl-cookie-banner';banner.className='mfl-cookie-banner';banner.setAttribute('role','dialog');banner.setAttribute('aria-modal','false');banner.setAttribute('aria-labelledby','mfl-cookie-title');
    banner.hidden=!!c;
    banner.innerHTML=`<div class="mfl-cookie-copy"><p class="mfl-cookie-kicker">${t('DATENSCHUTZ','PRIVACY')}</p><h2 id="mfl-cookie-title">${t('Deine Privatsphäre ist uns wichtig','Your privacy matters to us')}</h2><p>${t('Wir verwenden keine Analyse- oder Werbe-Cookies. Deine Sprach- und Hintergrundauswahl werden lokal im Browser gespeichert. Für den automatischen Release-Bereich können Daten und Vorschaubilder von YouTube/Google geladen werden. Das geschieht erst, wenn du YouTube erlaubst.','We do not use analytics or advertising cookies. Your language and background preferences are stored locally in your browser. The automatic releases section can load data and thumbnails from YouTube/Google, but only after you allow YouTube.')}</p><p class="mfl-cookie-links"><a href="datenschutz.html">${t('Datenschutzerklärung','Privacy policy')}</a></p></div><div class="mfl-cookie-actions"><button type="button" class="mfl-cookie-secondary" data-cookie-reject>${t('Nur notwendige','Necessary only')}</button><button type="button" class="mfl-cookie-secondary" data-cookie-settings>${t('Einstellungen','Settings')}</button><button type="button" class="mfl-cookie-primary" data-cookie-accept>${t('YouTube erlauben','Allow YouTube')}</button></div>`;
    document.body.appendChild(banner);
    const settings=document.createElement('div');
    settings.id='mfl-cookie-settings';settings.className='mfl-cookie-settings';settings.hidden=true;settings.setAttribute('role','dialog');settings.setAttribute('aria-modal','true');settings.setAttribute('aria-labelledby','mfl-cookie-settings-title');
    settings.innerHTML=`<div class="mfl-cookie-settings-panel"><button type="button" class="mfl-cookie-x" data-cookie-close aria-label="${t('Schließen','Close')}">×</button><p class="mfl-cookie-kicker">${t('DATENSCHUTZ','PRIVACY')}</p><h2 id="mfl-cookie-settings-title">${t('Datenschutzeinstellungen','Privacy settings')}</h2><div class="mfl-consent-row"><div><strong>${t('Notwendige Einstellungen','Necessary preferences')}</strong><p>${t('Speichern deine Auswahl für Sprache, Hintergrund und diese Datenschutzeinstellung. Diese Funktionen sind für die von dir gewählten Website-Einstellungen erforderlich.','Remember your language, background and this privacy choice. These functions are needed for the website preferences you select.')}</p></div><span class="mfl-consent-fixed">${t('Immer aktiv','Always active')}</span></div><label class="mfl-consent-row mfl-consent-toggle"><span><strong>${t('YouTube-Inhalte','YouTube content')}</strong><p>${t('Erlaubt Anfragen an Google/YouTube für aktuelle Releases und das Laden von YouTube-Vorschaubildern. Dabei wird unter anderem deine IP-Adresse an Google übermittelt.','Allows requests to Google/YouTube for latest releases and YouTube thumbnails. Your IP address and technical request data may be transmitted to Google.')}</p></span><input type="checkbox" data-youtube-consent></label><div class="mfl-cookie-actions mfl-settings-actions"><button type="button" class="mfl-cookie-secondary" data-cookie-reject>${t('Alles ablehnen','Reject all')}</button><button type="button" class="mfl-cookie-primary" data-cookie-save>${t('Auswahl speichern','Save selection')}</button></div><p class="mfl-cookie-small"><a href="datenschutz.html">${t('Mehr in der Datenschutzerklärung','More in the privacy policy')}</a></p></div></div>`;
    document.body.appendChild(settings);
    banner.querySelector('[data-cookie-reject]').addEventListener('click',()=>apply(false));
    banner.querySelector('[data-cookie-accept]').addEventListener('click',()=>apply(true));
    banner.querySelector('[data-cookie-settings]').addEventListener('click',openSettings);
    settings.querySelector('[data-cookie-reject]').addEventListener('click',()=>apply(false));
    settings.querySelector('[data-cookie-save]').addEventListener('click',()=>apply(settings.querySelector('[data-youtube-consent]').checked));
    settings.querySelector('[data-cookie-close]').addEventListener('click',closeSettings);
    settings.addEventListener('click',e=>{if(e.target===settings)closeSettings()});
  }
  function init(){
    build();
    document.addEventListener('click',e=>{if(e.target.closest('[data-open-cookie-settings]'))openSettings();});
    // If consent was already stored, notify any integration that waited for init.
    if(youtubeAllowed())window.dispatchEvent(new CustomEvent('mfl:youtube-consent',{detail:{allowed:true}}));
    if(!read()){const banner=document.getElementById('mfl-cookie-banner');if(banner)banner.hidden=false;}
    window.MFLPrivacy={youtubeAllowed,openSettings,read};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();