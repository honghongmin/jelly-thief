// 홍알 실시간 중계 서버: 방장 ↔ 참가자 메시지를 저장 없이 바로 전달
import { DurableObject } from "cloudflare:workers";

export class Room extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url);
    const role = url.searchParams.get("role") === "host" ? "host" : "client";
    const pid = (url.searchParams.get("pid") || "x").slice(0, 40);
    if (role === "host") for (const o of this.ctx.getWebSockets("host")) { try { o.close(4000, "new host"); } catch (e) {} }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [role, "p:" + pid]);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    const tags = this.ctx.getTags(ws);
    if (tags[0] === "host") {
      for (const o of this.ctx.getWebSockets("client")) { try { o.send(msg); } catch (e) {} }
    } else {
      const pid = (tags[1] || "p:x").slice(2);
      const out = typeof msg === "string" ? pid + "|" + msg : msg;
      for (const o of this.ctx.getWebSockets("host")) { try { o.send(out); } catch (e) {} }
    }
  }
  webSocketClose(ws, code, reason) { try { ws.close(code, reason); } catch (e) {} }
  webSocketError(ws) { try { ws.close(1011, "error"); } catch (e) {} }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = { "access-control-allow-origin": "*" };
    if (url.pathname === "/ping") return new Response("ok", { headers: cors });
    const m = url.pathname.match(/^\/room\/([A-Za-z0-9_-]{1,40})$/);
    if (!m) return new Response("not found", { status: 404, headers: cors });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426, headers: cors });
    return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
  },
};
