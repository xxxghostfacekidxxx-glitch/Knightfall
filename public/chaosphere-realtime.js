(()=>{"use strict";
let conversationId=0,button=null;
const $=s=>document.querySelector(s);
function mount(){const head=$("#chat-head");if(!head)return;const tools=head.querySelector(".chat-tools");if(!tools)return;if(!button){button=document.createElement("button");button.type="button";button.id="cs-realtime-call";button.className="cs-realtime-call";button.hidden=true;button.textContent="◉ Voice / video";button.addEventListener("click",startCall);tools.insertBefore(button,tools.firstChild);}}
function sync(id){conversationId=Number(id)||0;mount();if(!button)return;button.hidden=!conversationId;button.disabled=!conversationId;button.textContent="◉ Start / join call";button.title="Private peer-to-peer voice and video for this conversation";}
function startCall(){if(!conversationId)return;location.href="/chaosphere-call.html?conversation_id="+encodeURIComponent(conversationId);}
window.addEventListener("kf:chaosphere-conversation",event=>sync(event.detail?.conversationId));
document.addEventListener("DOMContentLoaded",mount);
})();