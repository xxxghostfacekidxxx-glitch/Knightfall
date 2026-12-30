const CACHE_NAME = "knightfall-shell-v154";
const THEME_ENGINE_ORIGIN = "https://cdn.jsdelivr.net";
const THEME_ENGINE_PREFIX = "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@28003ec7a53d66231ff7afd96f087b36b845facc/src/compat/knightfall-public/";
const THEME_ENGINE_LEGACY_PREFIXES = [
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@5b45677ff8f7eff347b62527858b5cb1c27b4960/src/compat/knightfall-public/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@257a8b751a973b84a96430f5063fc99d93e48840/src/compat/knightfall-public/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@ecbc0a6b108cd0e55197a913a104bef0be056faf/src/compat/knightfall-public/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@481983858bcdb49b7ac4ec8c4418d85a7ae9cdfc/src/compat/knightfall-public/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@ba4bf421d05426b2392db267beb7f64ca72749a4/src/compat/knightfall-public/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@ec89c8caf0fa5939866cb3ac44a4764208813418/src/compat/knightfall-public/"
];
const THEME_ENGINE_INLINE_PREFIXES = [
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@ec89c8caf0fa5939866cb3ac44a4764208813418/src/compat/knightfall-public/inline/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@6ac62865b7219924002405974bd2b436b461f18a/src/compat/knightfall-public/inline/",
  "/gh/xxxghostfacekidxxx-glitch/knightfallthemeengine@7f30a4cf9bb0156256f523d4ae7713e7ff4265b3/src/compat/knightfall-public/inline/"
];
const APP_SHELL = [
  "/",
  "/offline.html",
  "/personal-bots-offline.html",
  "/personal-bots-offline.js",
  "/theme.css","/textract.css","/celestial-theme-presets.css",
  "/library.html",
  "/library.css",
  "/library.js",
  "/grimoire-archives.html",
  "/grimoire-archives.css",
  "/grimoire-archives.js",
  "/force-library.html",
  "/force-library.js",
  "/force-research.js",
  "/force-history.html",
  "/force-encyclopedia.html",
  "/force-advanced-studies.html",
  "/force-practices.html",
  "/design-system.css",
  "/section-directory.css",
  "/visual-refresh.css",
  "/knightfall-section-foundations.css",
  "/knightfall-gothic-chrome.css",
  "/knightfall-illustrated-realms.css",
  "/knightfall-unified-theme.css",
  "/knightfall-requiem.css",
  "/realm-theme-engine.css",
  "/global-design-controls.css",
  "/arcade-repair.js",
  "/monster-mmo.html",
  "/monster-mmo.css",
  "/monster-mmo.js",
  "/monster-mmo-moves.js",
  "/arcade/cinder-sequence.html",
  "/arcade/cinder-sequences.mjs",
  "/card-deck-skins.css",
  "/card-deck-skins.js",
  "/arcade/hosted/hex-and-whisk/index.html",
  "/arcade/hosted/hex-and-whisk/game.css",
  "/arcade/hosted/hex-and-whisk/game.js",
  "/arcade/hosted/hex-and-whisk/engine.mjs",
  "/arcade/hosted/hex-and-whisk/sprites/icons.svg",
  "/arcade/hosted/hex-and-whisk/SOURCE.md",
  "/theme-crew.css",
  "/egyptian-eclipse-theme.css",
  "/knightfall-art-theme-variables.css",
  "/knightfall-art-theme-template.css",
  "/theme-crew-dashboard.css",
  "/theme-crew-runtime.js",
  "/theme-crew.html",
  "/the-veil.html",
  "/veil.css",
  "/sanctum-of-inferno.html",
  "/egyptian-mythology-archive.html",
  "/egyptian-mythology-archive.css",
  "/egyptian-mythology-archive.mjs",
  "/egyptian-mythology-archive.json",
  "/egyptian-hall-of-gods.mjs",
  "/egyptian-civilization.html",
  "/kemet-royal-archives.html",
  "/kemet-house-of-life.html",
  "/kemet-temple-archives.html",
  "/kemet-museum.html",
  "/kemet-research-library.html",
  "/egyptian-civilization.json",
  "/egyptian-civilization.mjs",
  "/kemet.css",
  "/theban-translator.html",
  "/theban-core.mjs",
  "/theban-studio.mjs",
  "/celestial-sanctum.html",
  "/celestial-sanctum.css",
  "/celestial-sanctum.mjs",
  "/celestial-core.mjs",
  "/assets/knightfall/celestial/manifest.json",
  "/assets/knightfall/celestial/minor-0-0.svg",
  "/assets/knightfall/celestial/minor-0-1.svg",
  "/assets/knightfall/celestial/minor-0-2.svg",
  "/assets/knightfall/celestial/minor-0-3.svg",
  "/assets/knightfall/celestial/minor-0-4.svg",
  "/assets/knightfall/celestial/minor-0-5.svg",
  "/assets/knightfall/celestial/minor-0-6.svg",
  "/assets/knightfall/celestial/minor-0-7.svg",
  "/assets/knightfall/celestial/minor-0-8.svg",
  "/assets/knightfall/celestial/minor-0-9.svg",
  "/assets/knightfall/celestial/minor-0-10.svg",
  "/assets/knightfall/celestial/minor-0-11.svg",
  "/assets/knightfall/celestial/minor-0-12.svg",
  "/assets/knightfall/celestial/minor-0-13.svg",
  "/assets/knightfall/celestial/minor-1-0.svg",
  "/assets/knightfall/celestial/minor-1-1.svg",
  "/assets/knightfall/celestial/minor-1-2.svg",
  "/assets/knightfall/celestial/minor-1-3.svg",
  "/assets/knightfall/celestial/minor-1-4.svg",
  "/assets/knightfall/celestial/minor-1-5.svg",
  "/assets/knightfall/celestial/minor-1-6.svg",
  "/assets/knightfall/celestial/minor-1-7.svg",
  "/assets/knightfall/celestial/minor-1-8.svg",
  "/assets/knightfall/celestial/minor-1-9.svg",
  "/assets/knightfall/celestial/minor-1-10.svg",
  "/assets/knightfall/celestial/minor-1-11.svg",
  "/assets/knightfall/celestial/minor-1-12.svg",
  "/assets/knightfall/celestial/minor-1-13.svg",
  "/assets/knightfall/celestial/minor-2-0.svg",
  "/assets/knightfall/celestial/minor-2-1.svg",
  "/assets/knightfall/celestial/minor-2-2.svg",
  "/assets/knightfall/celestial/minor-2-3.svg",
  "/assets/knightfall/celestial/minor-2-4.svg",
  "/assets/knightfall/celestial/minor-2-5.svg",
  "/assets/knightfall/celestial/minor-2-6.svg",
  "/assets/knightfall/celestial/minor-2-7.svg",
  "/assets/knightfall/celestial/minor-2-8.svg",
  "/assets/knightfall/celestial/minor-2-9.svg",
  "/assets/knightfall/celestial/minor-2-10.svg",
  "/assets/knightfall/celestial/minor-2-11.svg",
  "/assets/knightfall/celestial/minor-2-12.svg",
  "/assets/knightfall/celestial/minor-2-13.svg",
  "/assets/knightfall/celestial/minor-3-0.svg",
  "/assets/knightfall/celestial/minor-3-1.svg",
  "/assets/knightfall/celestial/minor-3-2.svg",
  "/assets/knightfall/celestial/minor-3-3.svg",
  "/assets/knightfall/celestial/minor-3-4.svg",
  "/assets/knightfall/celestial/minor-3-5.svg",
  "/assets/knightfall/celestial/minor-3-6.svg",
  "/assets/knightfall/celestial/minor-3-7.svg",
  "/assets/knightfall/celestial/minor-3-8.svg",
  "/assets/knightfall/celestial/minor-3-9.svg",
  "/assets/knightfall/celestial/minor-3-10.svg",
  "/assets/knightfall/celestial/minor-3-11.svg",
  "/assets/knightfall/celestial/minor-3-12.svg",
  "/assets/knightfall/celestial/minor-3-13.svg",
  "/assets/knightfall/celestial/major-0.svg",
  "/assets/knightfall/celestial/major-1.svg",
  "/assets/knightfall/celestial/major-2.svg",
  "/assets/knightfall/celestial/major-3.svg",
  "/assets/knightfall/celestial/major-4.svg",
  "/assets/knightfall/celestial/major-5.svg",
  "/assets/knightfall/celestial/major-6.svg",
  "/assets/knightfall/celestial/major-7.svg",
  "/assets/knightfall/celestial/major-8.svg",
  "/assets/knightfall/celestial/major-9.svg",
  "/assets/knightfall/celestial/major-10.svg",
  "/assets/knightfall/celestial/major-11.svg",
  "/assets/knightfall/celestial/major-12.svg",
  "/assets/knightfall/celestial/major-13.svg",
  "/assets/knightfall/celestial/major-14.svg",
  "/assets/knightfall/celestial/major-15.svg",
  "/assets/knightfall/celestial/major-16.svg",
  "/assets/knightfall/celestial/major-17.svg",
  "/assets/knightfall/celestial/major-18.svg",
  "/assets/knightfall/celestial/major-19.svg",
  "/assets/knightfall/celestial/major-20.svg",
  "/assets/knightfall/celestial/major-21.svg",
  "/assets/knightfall/celestial/deity-osiris.svg",
  "/assets/knightfall/celestial/deity-isis.svg",
  "/assets/knightfall/celestial/deity-horus.svg",
  "/assets/knightfall/celestial/deity-anubis.svg",
  "/assets/knightfall/celestial/deity-ra.svg",
  "/assets/knightfall/celestial/deity-set.svg",
  "/assets/knightfall/celestial/deity-nephthys.svg",
  "/assets/knightfall/celestial/deity-maat.svg",
  "/assets/knightfall/celestial/deity-thoth.svg",
  "/assets/knightfall/celestial/deity-hathor.svg",
  "/assets/knightfall/celestial/deity-sekhmet.svg",
  "/assets/knightfall/celestial/deity-bastet.svg",
  "/assets/knightfall/celestial/deity-ptah.svg",
  "/assets/knightfall/celestial/deity-atum.svg",
  "/assets/knightfall/celestial/deity-amun.svg",
  "/assets/knightfall/celestial/deity-khonsu.svg",
  "/assets/knightfall/celestial/suit-0.svg",
  "/assets/knightfall/celestial/suit-1.svg",
  "/assets/knightfall/celestial/suit-2.svg",
  "/assets/knightfall/celestial/suit-3.svg",
  "/music.html",
  "/chatbots.html",
  "/realm-hubs.css",
  "/music-rhythm-lab.js",
  "/theme-crew-ui.js",
  "/assets/knightfall/black-sun-hero-illustration.webp",
  "/assets/knightfall/black-sun-temple.svg",
  "/assets/knightfall/black-sun-mobile.svg",
  "/assets/knightfall/eye-of-chaos-crest.svg",
  "/assets/knightfall/royal-cartouche.svg",
  "/assets/knightfall/obsidian-cathedral.svg",
  "/assets/knightfall/ceremonial-divider.svg",
  "/assets/knightfall/rose-window.svg",
  "/assets/knightfall/sanctum-stained-glass.svg",
  "/assets/knightfall/vaulted-cathedral.svg",
  "/assets/knightfall/gateway-arcade.svg",
  "/assets/knightfall/gateway-madhouse.svg",
  "/assets/knightfall/gateway-pets.svg",
  "/assets/knightfall/eclipse-cathedral.svg",
  "/assets/knightfall/gothic-chrome-frame.svg",
  "/assets/knightfall/winged-skull-crest.svg",
  "/assets/knightfall/realm-madhouse.svg",
  "/assets/knightfall/realm-arcade.svg",
  "/assets/knightfall/realm-foundry.svg",
  "/assets/knightfall/realm-messages.svg",
  "/assets/knightfall/realm-moon.svg",
  "/assets/knightfall/realm-market.svg",
  "/assets/knightfall/realm-members.svg",
  "/assets/knightfall/realm-god.svg",
  "/assets/knightfall/realm-pets.svg",
  "/assets/knightfall/realm-diary.svg",
  "/nav.js",
  "/install.html",
  "/chaosphere.html",
  "/ruinwire.html",
  "/forge2d-avatar.css",
  "/misfit-avatar.js",
  "/chaosphere.webmanifest",
  "/ruinwire.webmanifest",
  "/icons/chaosphere.svg",
  "/icons/ruinwire.svg",
  "/ruinwire.css",
  "/ruinwire-install.js",
  "/ruinwire-app.js",
  "/install.css",
  "/install.js",
  "/install-health.js",
  "/android-device-check.js",
  "/chaosphere-imp.js",
  "/chaosphere-realm.css",
  "/chaosphere-polish.css",
  "/chaosphere-neon.css",
  "/chaosphere-next.css",
  "/chaosphere-themes.css",
  "/chaosphere-ascendant.css",
  "/chaosphere-palette.css",
  "/assets/knightfall/chaosphere/trouble-qt-atlas.svg",
  "/chaosphere-extras.js",
  "/chat-bubbles.css",
  "/chat-bubbles.js",
  "/arcade-chat.css",
  "/arcade-chat-bridge.js",
  "/message-live.js",
  "/moonology.html",
  "/moonology.css",
  "/celestial-sanctum-theme.css",
  "/moonology.mjs",
  "/date-journal.mjs",
  "/shadow-work.html",
  "/shadow-work.css",
  "/shadow-work.mjs",
  "/shadow-prompts.mjs",
  "/moon-strip.css",
  "/moon-widget.mjs",
  "/lunar-phases.mjs",
  "/vendor/astronomy-engine-2.1.19.min.js",
  "/icons/knightfall-crest-192.png",
  "/icons/knightfall-crest-512.png",
  "/icons/chaos-cartridge.svg",
  "/icons/chaos-cartridge-maskable.svg",
  "/branding/chaos-cartridge-logo.svg"
];

// Precache only what makes an offline launch useful. The rest of APP_SHELL is
// cached on demand during normal browsing, not downloaded in one huge burst.
// iOS WebKit may terminate service workers during memory-heavy installations.
const ESSENTIAL_SHELL = [
  "/",
  "/offline.html",
  "/theme.css",
  "/design-system.css",
  "/homepage.css",
  "/nav.js",
  "/icons/knightfall-crest-192.png",
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      // Fetch in small batches to avoid exhausting mobile network/memory limits.
      let failures = 0;
      for (let i = 0; i < ESSENTIAL_SHELL.length; i += 2) {
        const results = await Promise.allSettled(
          ESSENTIAL_SHELL.slice(i, i + 2).map(resource => cache.add(resource))
        );
        failures += results.filter(result => result.status === "rejected").length;
      }
      if (failures) console.warn("offline_shell_partial_cache", failures);
    } catch (error) {
      // Offline storage can be disabled, full, or evicted on iOS. Do not leave
      // the application unusable just because its optional cache is unavailable.
      console.warn("offline_shell_cache_unavailable", String(error));
    }
  })());
});
self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
  if (event.data?.type === "KF_CLOSE_HANDLED_NOTIFICATIONS") {
    const id=notificationRecordId(event.data.notificationId);
    const conversationId=notificationRecordId(event.data.conversationId);
    const clearAll=event.data.all===true;
    if (!id&&!conversationId&&!clearAll) return;
    // Local OS notification cleanup only. This cannot mark records read on the server.
    event.waitUntil(self.registration.getNotifications().then(notifications=>{
      for(const notice of notifications){
        const data=notice.data||{};
        if(clearAll||
          (id&&notificationRecordId(data.notificationId)===id)||
          (conversationId&&notificationRecordId(data.conversationId)===conversationId))notice.close();
      }
    }).catch(error=>console.warn("notification_cleanup_failed",String(error))));
  }
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => /^(?:knightfall|ashfall)-shell-/.test(key) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

// Web Push works when the site is backgrounded or closed, where the browser supports it.
function safeNotificationPath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /%5c|%2f/i.test(value) || /[\\\\\x00-\x1f]/.test(value)) return "/notifications.html";
  try {
    const parsed = new URL(value, self.location.origin);
    if (parsed.origin !== self.location.origin) return "/notifications.html";
    // Older push payloads sometimes point at the maintenance shell while
    // retaining a valid conversation ID. Recover the intended chat destination.
    if (parsed.pathname === "/maintenance" && parsed.searchParams.has("conversation")) {
      const raw = parsed.searchParams.get("conversation");
      if (!raw || !/^[1-9][0-9]*$/.test(raw) || !Number.isSafeInteger(Number(raw))) {
        return "/notifications.html";
      }
      parsed.pathname = "/messages.html";
    }
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return "/notifications.html";
  }
}


function notificationRecordId(value) {
  const id=Number(value);
  return Number.isSafeInteger(id)&&id>0?id:null;
}

async function acknowledgeNotification(id) {
  if(!id)return;
  try{
    const response=await fetch("https://api.ash-fall.com/api/notifications/"+id,{
      method:"PATCH",credentials:"include",cache:"no-store"
    });
    if(!response.ok)return;
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const client of windows)client.postMessage({type:"KF_NOTIFICATIONS_CHANGED"});
  }catch(error){console.warn("notification_read_ack_unavailable",String(error));}
}

function messageConversationId(path) {
  const safe=safeNotificationPath(path);
  try {
    const url=new URL(safe,self.location.origin);
    if(!["/messages","/messages.html"].includes(url.pathname))return null;
    const raw=url.searchParams.get("conversation");
    if(!raw||!/^[1-9][0-9]*$/.test(raw))return null;
    const id=Number(raw);
    return Number.isSafeInteger(id)?id:null;
  }catch{return null;}
}

self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { title: "Ash-Fall alert", body: "You have a new notification." }; }
  const title = String(payload.title || "Ash-Fall alert").slice(0, 120);
  const body = Array.from(String(payload.body || "You have a new notification.")).slice(0, 240).join("");
  const path = safeNotificationPath(payload.url);
  const conversationId = messageConversationId(path);
  const tag = payload.tag ? String(payload.tag).slice(0, 100) : "ash-fall-alert";
  event.waitUntil((async () => {
    const testId=typeof payload.receipt_token==="string"&&/^[0-9a-f]{40}$/.test(payload.receipt_token)?payload.receipt_token:null;
    let stage="display-requested";
    try {
      // Raster-free notification for Android; message actions gracefully downgrade
      // when the browser cannot display Chromium's inline text reply control.
      const options={body,tag,renotify:false,data:{url:path,conversationId,notificationId:notificationRecordId(payload.notification_id)}};
      if(conversationId){
        try {
          await self.registration.showNotification(title,{
            ...options,actions:[{action:"reply",title:"Reply",type:"text",placeholder:"Write a reply…"}]
          });
        }catch{
          try {
            await self.registration.showNotification(title,{
              ...options,actions:[{action:"reply",title:"Reply"}]
            });
          }catch{
            await self.registration.showNotification(title,options);
          }
        }
      }else await self.registration.showNotification(title,options);
    }catch(error){
      stage="display-failed";
      console.warn("push_show_notification_failed",String(error));
    }
    if(testId){
      // Background acknowledgements work even when no app window is open. The
      // capability token is delivered only in the encrypted push payload.
      for(const step of ["received",stage]){
        try{
          await fetch("https://api.ash-fall.com/api/push/receipt",{
            method:"POST",headers:{"content-type":"application/json"},
            credentials:"omit",body:JSON.stringify({test_id:testId,stage:step})
          });
        }catch(error){console.warn("push_receipt_unavailable",String(error));}
      }
    }
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const client of windows)client.postMessage({type:"KF_PUSH_RECEIVED",tag,stage});
  })());
});
// Android/Chromium can rotate subscriptions while the app is not open.
// A browser-provided replacement is safe to register; a null replacement may
// represent a deliberate opt-out, so never silently subscribe again.
self.addEventListener("pushsubscriptionchange", event => {
  const sub=event.newSubscription;
  if(!sub)return;
  event.waitUntil((async()=>{
    try{
      const data=sub.toJSON();
      if(!data?.endpoint||!data?.keys?.p256dh||!data?.keys?.auth)return;
      const response=await fetch("https://api.ash-fall.com/api/push/subscriptions",{
        method:"POST",credentials:"include",cache:"no-store",
        headers:{"content-type":"application/json"},
        body:JSON.stringify({subscription:data})
      });
      if(!response.ok)console.warn("push_subscription_rotation_not_registered",response.status);
    }catch(error){console.warn("push_subscription_rotation_unavailable",String(error))}
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const path=safeNotificationPath(event.notification.data?.url);
  const conversationId=messageConversationId(path);
  const notificationId=notificationRecordId(event.notification.data?.notificationId);
  const wantsReply=event.action==="reply";
  event.waitUntil((async()=>{
    if(wantsReply&&conversationId&&typeof event.reply==="string"&&event.reply.trim()){
      const body=event.reply.trim().slice(0,4000);
      try{
        const api="https://api.ash-fall.com/api/messages";
        const capabilities=await fetch(api+"/send-capabilities",{credentials:"include",cache:"no-store"}).then(r=>r.ok?r.json():null).catch(()=>null);
        const key=capabilities?.keyed_send===true&&self.crypto?.randomUUID?self.crypto.randomUUID():null;
        const payload=JSON.stringify(key?{body,client_message_id:key}:{body});
        const send=()=>fetch(api+"/conversations/"+conversationId,{
          method:"POST",credentials:"include",cache:"no-store",
          headers:{"content-type":"application/json"},body:payload
        });
        let sent, retried=false;
        try{sent=await send()}catch(error){if(!key)throw error;retried=true;sent=await send()}
        if(key&&!retried&&sent.status>=500)sent=await send();
        const receipt=await sent.json().catch(()=>null);
        if(sent.ok&&receipt&&Number.isSafeInteger(Number(receipt.id))&&Number(receipt.id)>0&&!receipt.error){
          await acknowledgeNotification(notificationId).catch(()=>{});
          return;
        }
        console.warn("notification_reply_rejected",sent.status);
      }catch(error){console.warn("notification_reply_unavailable",String(error));}
      // Do not claim a failed inline reply was sent.
      try{
        await self.registration.showNotification("Reply not sent",{
          body:"Delivery could not be confirmed. Open the conversation and check before retrying.",
          tag:"knightfall-reply-failed-"+conversationId,
          data:{url:"/messages.html?conversation="+conversationId,conversationId},
          actions:[{action:"reply",title:"Open chat"}]
        });
      }catch(error){console.warn("notification_reply_feedback_unavailable",String(error));}
    }
    if(!(wantsReply&&conversationId&&typeof event.reply==="string"&&event.reply.trim()))await acknowledgeNotification(notificationId).catch(()=>{});
    const destination=new URL(path,self.location.origin);
    if(wantsReply&&conversationId)destination.searchParams.set("reply","1");
    const target=destination.href;
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(conversationId){
      const chat=windows.find(client=>{
        try{const url=new URL(client.url);return url.origin===self.location.origin&&["/messages","/messages.html"].includes(url.pathname);}catch{return false;}
      });
      if(chat){
        try{
          if(chat.url!==target&&typeof chat.navigate==="function"){
            const navigated=await chat.navigate(target);
            if(navigated)return navigated.focus();
            // Some browsers refuse navigation of an existing PWA client.
            // Still focus the open chat and ask it to switch threads.
            chat.postMessage({type:"KF_OPEN_CONVERSATION",conversationId,reply:wantsReply});
            return chat.focus();
          }else if(chat.url===target){
            chat.postMessage({type:"KF_OPEN_CONVERSATION",conversationId,reply:wantsReply});
            return chat.focus();
          }
        }catch(error){
          console.warn("notification_chat_navigation_unavailable",String(error));
          try{chat.postMessage({type:"KF_OPEN_CONVERSATION",conversationId,reply:wantsReply});return chat.focus()}catch{}
        }
      }
    }
    const exact=windows.find(client=>client.url===target);
    if(exact)return exact.focus();
    return self.clients.openWindow(target);
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  const themeEngineAsset = url.origin === THEME_ENGINE_ORIGIN && (url.pathname.startsWith(THEME_ENGINE_PREFIX) || THEME_ENGINE_LEGACY_PREFIXES.some(prefix => url.pathname.startsWith(prefix)) || THEME_ENGINE_INLINE_PREFIXES.some(prefix => url.pathname.startsWith(prefix)));
  const sameOrigin = url.origin === self.location.origin;
  if (request.method !== "GET" || (!sameOrigin && !themeEngineAsset) || (sameOrigin && url.pathname.startsWith("/api/"))) return;
  if (themeEngineAsset) {
    // Theme Engine files are immutable and revision-pinned. Cache them on first
    // use so imported CSS remains available to installed/offline Knightfall.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME).catch(() => null);
      const cached = await cache?.match(request).catch(() => null);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok && (response.type === "cors" || response.type === "basic")) {
        await cache?.put(request, response.clone()).catch(() => {});
      }
      return response;
    })());
    return;
  }
  const offlineBotAsset = url.pathname === "/personal-bots-offline.html" || url.pathname === "/personal-bots-offline.js";
  if (!offlineBotAsset && (url.pathname.startsWith("/profile") || url.pathname.startsWith("/miss-chaos") || url.pathname.startsWith("/samantha-chaos") || url.pathname.startsWith("/adult") || url.pathname.startsWith("/dating") || url.pathname.startsWith("/account") || url.pathname.startsWith("/messages") || url.pathname.startsWith("/friends") || url.pathname.startsWith("/notifications") || url.pathname.startsWith("/admin") || url.pathname.startsWith("/ai-handoff") || url.pathname.startsWith("/eye-of-chaos") || url.pathname.startsWith("/eye-of-horus") || url.pathname.startsWith("/mad-court") || url.pathname.startsWith("/alien-eyes") || url.pathname.startsWith("/personal-bots") || url.pathname.startsWith("/vault"))) return;
  if (request.mode === "navigate") {
    // Game HTML can be silently stale on Android/PWA even when all page assets
    // have updated. Always fetch a fresh game *document* while preserving the
    // offline Hex & Whisk fallback. This never touches cloud or local saves.
    const freshEntry=url.pathname==="/"||url.pathname==="/index.html"||url.pathname==="/auth.html";
    const navigation=request.url.includes("/arcade/hosted/")||freshEntry ?
      new Request(request,{cache:"no-store"}) : request;
    event.respondWith(fetch(navigation).catch(async () => {
      // The self-hosted merge kitchen is precached and should open while offline.
      if (url.pathname === "/arcade/hosted/hex-and-whisk/index.html") {
        const kitchen = await caches.match("/arcade/hosted/hex-and-whisk/index.html", { ignoreSearch: true });
        if (kitchen) return kitchen;
      }
      if (url.pathname === "/personal-bots-offline.html") {
        const localPage = await caches.match("/personal-bots-offline.html");
        if (localPage) return localPage;
      }
      if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/homepage" || url.pathname === "/homepage.html") {
        const home = await caches.match("/");
        if (home) return home;
      }
      const cached = await caches.match("/offline.html");
      return cached || new Response("You are offline. Reconnect to load Ash-Fall.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }));
    return;
  }
  // Android can load fresh HTML while reusing stale game modules and styles.
  // Bypass only code caches; keep large game art cacheable and offline kitchen safe.
  if (url.pathname.startsWith("/arcade/hosted/") &&
      (request.destination === "script" || request.destination === "style")) {
    event.respondWith(fetch(new Request(request, { cache: "no-store" })).catch(async error => {
      const offlineAsset = await caches.match(request, { ignoreSearch: true });
      if (offlineAsset) return offlineAsset;
      throw error;
    }));
    return;
  }
  if ((APP_SHELL.includes(url.pathname) || request.destination === "style") && !request.headers.has("Authorization")) {
    // Network-first remains authoritative. Cache maintenance must not delay
    // first paint, and a broken CacheStorage must not block an online response.
    const cacheReady=Promise.resolve().then(()=>caches.open(CACHE_NAME)).catch(()=>null);
    let write=Promise.resolve();
    const responseReady=(async()=>{
      try{
        const response=await fetch(request);
        if(response.ok&&response.type==="basic"){
          const copy=response.clone();
          write=cacheReady.then(cache=>cache?cache.put(request,copy):undefined).catch(()=>{});
        }
        return response;
      }catch(error){
        const cache=await cacheReady;
        const cached=await cache?.match(request,{ignoreSearch:true}).catch(()=>null);
        if(cached)return cached;
        throw error;
      }
    })();
    event.respondWith(responseReady);
    event.waitUntil(responseReady.then(()=>write,()=>{}));
  }
});
