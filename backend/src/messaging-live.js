/**
 * Hibernating per-member message events. Message bodies stay in D1 and are
 * fetched through the existing membership-checked inbox API.
 *
 * Durable Objects are addressable only from the Worker binding, never directly
 * from public HTTP. Browser connections must pass Worker session + Origin checks.
 */
const EVENTS = new Set(["message", "typing", "reaction", "membership", "read"]);
const ACTIONS = new Set(["created", "edited", "deleted", "changed", "started", "stopped"]);

function safeEvent(value) {
  const kind = String(value?.kind || "");
  const action = String(value?.action || "changed");
  const conversationId = Number(value?.conversationId);
  const messageId = Number(value?.messageId || 0);
  if (!EVENTS.has(kind) || !ACTIONS.has(action) ||
    !Number.isSafeInteger(conversationId) || conversationId < 1 ||
    !Number.isSafeInteger(messageId) || messageId < 0) return null;
  return {type:"message-event",kind,action,conversationId,messageId};
}

export class MessageLiveRoom {
  constructor(ctx) {
    this.ctx = ctx;
  }
  async fetch(request) {
    const url = new URL(request.url);
    const route = url.pathname;
    if (route === "/call/connect" && request.method === "GET") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
        return new Response("WebSocket upgrade required.", {status:426});
      const userId = Number(url.searchParams.get("user_id"));
      if (!Number.isSafeInteger(userId) || userId < 1)
        return new Response("Authenticated member required.", {status:401});
      const peers = this.ctx.getWebSockets().map(socket => typeof socket.deserializeAttachment === "function" ? socket.deserializeAttachment() : null)
        .filter(peer => peer?.room === "call" && peer.userId !== userId);
      if (peers.length >= 5)
        return new Response("This call has reached its five-member limit.", {status:429});
      const pair = new WebSocketPair();
      const socket = pair[1];
      this.ctx.acceptWebSocket(socket);
      socket.serializeAttachment({room:"call",userId});
      const uniquePeers = [...new Map(peers.map(peer => [peer.userId,peer])).values()];
      try { socket.send(JSON.stringify({type:"hello",userId,peers:uniquePeers})); } catch {}
      for (const peerSocket of this.ctx.getWebSockets()) {
        if (peerSocket === socket) continue;
        const peer = typeof peerSocket.deserializeAttachment === "function" ? peerSocket.deserializeAttachment() : null;
        if (peer?.room !== "call" || peer.userId === userId) continue;
        try { peerSocket.send(JSON.stringify({type:"peer-joined",peer:{userId}})); } catch {}
      }
      return new Response(null, {status:101, webSocket:pair[0]});
    }
    if (route === "/connect" && request.method === "GET") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
        return new Response("WebSocket upgrade required.", {status:426});
      // Bound concurrent tabs/devices per account without keeping a JS timer alive.
      if (this.ctx.getWebSockets().length >= 12)
        return new Response("Too many live sessions.", {status:429});
      const pair = new WebSocketPair();
      this.ctx.acceptWebSocket(pair[1]);
      return new Response(null, {status:101, webSocket:pair[0]});
    }
    if (route === "/publish" && request.method === "POST") {
      let payload;
      try { payload = safeEvent(await request.json()); } catch { payload = null; }
      if (!payload) return new Response("Invalid event.", {status:400});
      const data = JSON.stringify(payload);
      for (const socket of this.ctx.getWebSockets()) {
        try { socket.send(data); } catch { try { socket.close(1011, "Unavailable"); } catch {} }
      }
      return new Response(null, {status:204});
    }
    return new Response("Not found.", {status:404});
  }
  webSocketMessage(socket, message) {
    const attachment = typeof socket.deserializeAttachment === "function" ? socket.deserializeAttachment() : null;
    if (attachment?.room === "call") {
      let packet;
      try {
        const raw = typeof message === "string" ? message : new TextDecoder().decode(message);
        if (raw.length > 18000) return;
        packet = JSON.parse(raw);
      } catch { return; }
      if (!packet || !["offer","answer","ice","leave"].includes(packet.type)) return;
      if (packet.type === "leave") {
        try { socket.close(1000,"Member left the call"); } catch {}
        return;
      }
      const encoded = JSON.stringify(packet.payload ?? null);
      if (encoded.length > 16000) return;
      if (packet.type === "offer" || packet.type === "answer") {
        const description = packet.payload?.description;
        if (!description || typeof description.sdp !== "string" ||
            description.sdp.length > 14000 ||
            description.type !== packet.type) return;
      }
      if (packet.type === "ice" && (!packet.payload || typeof packet.payload !== "object")) return;
      const relay = JSON.stringify({type:"signal",from:attachment.userId,signal:packet.type,payload:packet.payload});
      for (const other of this.ctx.getWebSockets()) {
        if (other === socket) continue;
        const peer = typeof other.deserializeAttachment === "function" ? other.deserializeAttachment() : null;
        if (peer?.room !== "call" || peer.userId === attachment.userId) continue;
        try { other.send(relay); } catch {}
      }
      return;
    }
    // A member may ping their own message connection. They cannot publish to anyone.
    if (message === "ping") try { socket.send("pong"); } catch {}
  }
  webSocketClose(socket, code, reason) {
    const attachment = socket.deserializeAttachment();
    if (attachment?.room === "call") {
      const notice = JSON.stringify({type:"peer-left",userId:attachment.userId});
      for (const other of this.ctx.getWebSockets()) {
        const peer = other.deserializeAttachment();
        if (peer?.room === "call" && peer.userId !== attachment.userId)
          try { other.send(notice); } catch {}
      }
    }
    try { socket.close(code, reason); } catch {}
  }
  webSocketError(socket) {
    try { socket.close(1011, "Connection interrupted"); } catch {}
  }
}

export async function handleMessageLive(request, env, url, {getUser, json, origin, allowedOrigins, rateLimit}) {
  if (url.pathname === "/api/chaosphere/calls") {
    if (request.method !== "GET") return json({error:"Method not allowed."},405,origin);
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return json({error:"WebSocket upgrade required."},426,origin);
    if (!allowedOrigins.has(request.headers.get("Origin")))
      return json({error:"Origin not allowed."},403,origin);
    const user = await getUser(request,env);
    if (!user) return json({error:"Sign in to join a call."},401,origin);
    if (!env.MESSAGE_LIVE) return json({error:"Chaosphere calling is unavailable."},503,origin);
    const conversationId = Number(url.searchParams.get("conversation_id"));
    if (!Number.isSafeInteger(conversationId) || conversationId < 1)
      return json({error:"A valid conversation is required."},400,origin);
    if (!await rateLimit(env,request,"chaosphere-call-connect",10,60,user.id))
      return json({error:"Too many call connection attempts."},429,origin);
    const member = await env.DB.prepare(
      "SELECT 1 AS ok FROM conversation_members WHERE conversation_id=? AND user_id=?"
    ).bind(conversationId,user.id).first();
    if (!member) return json({error:"Conversation not found."},404,origin);
    const stub = env.MESSAGE_LIVE.getByName("call:"+conversationId);
    return stub.fetch(new Request("https://chaosphere-call.internal/call/connect?user_id="+encodeURIComponent(user.id),{
      method:"GET",headers:{"Upgrade":"websocket"}
    }));
  }
  if (url.pathname !== "/api/messages/live") return null;
  if (request.method !== "GET") return json({error:"Method not allowed."},405,origin);
  if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
    return json({error:"WebSocket upgrade required."},426,origin);
  // WebSocket requests are GETs, so the usual mutating-request CORS guard is
  // insufficient to prevent cross-site WebSocket hijacking.
  if (!allowedOrigins.has(request.headers.get("Origin")))
    return json({error:"Origin not allowed."},403,origin);
  const user = await getUser(request,env);
  if (!user) return json({error:"Sign in to use live messages."},401,origin);
  if (!env.MESSAGE_LIVE) return json({error:"Live messaging is unavailable."},503,origin);
  if (!await rateLimit(env,request,"message-live-connect",30,60,user.id))
    return json({error:"Too many live connections."},429,origin);
  // Do not pass the user's Cookie to the private Durable Object request.
  const stub = env.MESSAGE_LIVE.getByName("member:"+user.id);
  return stub.fetch(new Request("https://message-live.internal/connect",{
    method:"GET",headers:{"Upgrade":"websocket"}
  }));
}

export function publishMessageLive(ctx, env, userIds, rawEvent) {
  if (!env.MESSAGE_LIVE) return;
  const payload = safeEvent(rawEvent);
  if (!payload) return;
  const ids = [...new Set(userIds.map(Number).filter(id=>Number.isSafeInteger(id)&&id>0))].slice(0,100);
  if (!ids.length) return;
  const work = Promise.allSettled(ids.map(async userId=>{
    const stub = env.MESSAGE_LIVE.getByName("member:"+userId);
    const result = await stub.fetch("https://message-live.internal/publish",{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)
    });
    if (!result.ok) throw Error("Message live publish returned "+result.status);
  })).then(results=>{
    const failures=results.filter(item=>item.status==="rejected");
    if (failures.length) console.warn("message_live_publish_failed",failures.length);
  });
  // Delivery is best effort. D1 is the source of truth; HTTP polling is fallback.
  if (typeof ctx?.waitUntil==="function") ctx.waitUntil(work);
  else return work;
}

export function notifyConversationLive(ctx,env,conversationId,kind,messageId=0,action="changed",excludeUserId=0) {
  if (!env.MESSAGE_LIVE) return;
  const task=(async()=>{
    const {results}=await env.DB.prepare(
      "SELECT user_id FROM conversation_members WHERE conversation_id=? AND user_id<>?"
    ).bind(conversationId,Number(excludeUserId)||0).all();
    await publishMessageLive(null,env,(results||[]).map(r=>r.user_id),
      {kind,action,conversationId,messageId});
  })().catch(error=>console.warn("message_live_membership_publish_failed",String(error)));
  if(typeof ctx?.waitUntil==="function")ctx.waitUntil(task);
  else return task;
}


/** Decide whether a conversation read cursor advanced, preferring stable IDs
 * when the additive cursor column is available and retaining timestamp fallback. */
export function readCursorAdvanced({hasReadCursor,readMessageId,previousReadId=0,previousReadAt=null,readThrough}) {
  return hasReadCursor
    ? Number(readMessageId)>Number(previousReadId||0)
    : !previousReadAt||String(previousReadAt)<String(readThrough);
}

/** Renew an active typing lease only when it is absent, expired, or within
 * six seconds of expiry. Stops still clear any stored lease, including stale ones. */
export function typingLeaseNeedsRefresh(previousUntil,typing,now=new Date()) {
  if(typing!==true)return Boolean(previousUntil);
  const currentTime=now instanceof Date?now.getTime():Date.parse(now);
  const expiresAt=previousUntil?Date.parse(previousUntil):NaN;
  return !Number.isFinite(expiresAt)||expiresAt-currentTime<=6000;
}

/** Return a live event only when typing presence changes state.
 * Heartbeats still renew the D1 lease, but do not fan out duplicate events. */
export function typingPresenceTransition(previousUntil,typing,now=new Date()) {
  const currentTime=now instanceof Date?now.getTime():Date.parse(now);
  const wasTyping=Boolean(previousUntil&&Date.parse(previousUntil)>currentTime);
  const isTyping=typing===true;
  if(isTyping)return wasTyping?null:"started";
  // Even an expired lease may still be displayed by a connected peer. A stop
  // request clears that stale indicator, so publish it while a lease exists.
  return previousUntil?"stopped":null;
}
