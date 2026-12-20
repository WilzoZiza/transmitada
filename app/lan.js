// Modo LAN: achar na rede local a sala de quem está hospedando, sem digitar o endereço.
// Quem procura pergunta por broadcast (UDP) e quem hospeda responde direto para ele. É nesse sentido (e não quem
// hospeda anunciando) por causa do firewall do Windows: ele deixa entrar a resposta de um broadcast que o próprio PC
// acabou de mandar, então quem só entra não precisa de regra nem de permissão de administrador.
// A resposta não leva a senha: a sala aparece para quem está na rede, mas só entra quem tem a senha.
const dgram = require("dgram");
const os = require("os");
const crypto = require("crypto");
const { isPrivate } = require("./nat.js");

const PORT = +process.env.TRANSMITADA_LAN_PORT || 47800;   // UDP (a variável é só para teste)
const ASK = "TRANSMIT-LAN?1";
const log = (...a) => console.log("[lan]", ...a);

const toNum = (ip) => ip.split(".").reduce((a, n) => a * 256 + +n, 0);
const toIp = (n) => [24, 16, 8, 0].map(s => (n >>> s) & 255).join(".");
// 192.168.0.10 / 255.255.255.0 → 192.168.0.255
const broadcastOf = (ip, mask) => toIp((toNum(ip) | ~toNum(mask)) >>> 0);

// Quem hospeda: responde às perguntas da rede. Se a porta estiver ocupada, a sala continua funcionando pelo endereço.
function answer({ name, port, version }) {
  const reply = Buffer.from(JSON.stringify({ app: "transmit", id: crypto.randomUUID(), name: String(name || "").slice(0, 24), port, version }));
  const sock = dgram.createSocket("udp4");
  let open = true;
  const close = () => { if (!open) return; open = false; try { sock.close(); } catch {} };
  sock.on("error", (e) => { log("a sala não vai aparecer sozinha na rede:", e.message); close(); });
  sock.on("message", (buf, from) => {
    if (open && buf.toString() === ASK && isPrivate(from.address)) sock.send(reply, from.port, from.address, () => {});
  });
  sock.bind({ port: PORT, address: "0.0.0.0", exclusive: true }, () => log("respondendo a quem procura salas na rede, UDP", PORT));
  return { close };
}

function parse(buf, from) {
  let r; try { r = JSON.parse(buf.toString()); } catch { return null; }
  if (r?.app !== "transmit" || typeof r.id !== "string" || !Number.isInteger(r.port) || r.port < 1 || r.port > 65535) return null;
  return { id: r.id.slice(0, 40), name: String(r.name || "").slice(0, 24), version: String(r.version || "").slice(0, 20), address: from.address, port: r.port };
}

// Quem procura: pergunta em cada placa de rede (duas vezes, porque UDP pode se perder) e junta as respostas
function find(ms = 900) {
  return new Promise((resolve) => {
    const rooms = new Map(), socks = new Set();
    for (const i of Object.values(os.networkInterfaces()).flat()) {
      if (!i || i.family !== "IPv4" || i.internal) continue;
      const sock = dgram.createSocket("udp4");
      const drop = () => { if (socks.delete(sock)) try { sock.close(); } catch {} };
      socks.add(sock);
      sock.on("error", drop);
      sock.on("message", (buf, from) => { const r = isPrivate(from.address) && parse(buf, from); if (r) rooms.set(r.id, r); });
      sock.bind(0, i.address, () => {
        const ask = () => {
          if (!socks.has(sock)) return;
          for (const to of new Set([broadcastOf(i.address, i.netmask), "255.255.255.255"])) sock.send(ASK, PORT, to, () => {});
        };
        try { sock.setBroadcast(true); ask(); setTimeout(ask, ms / 3); } catch { drop(); }
      });
    }
    setTimeout(() => { for (const s of socks) try { s.close(); } catch {} socks.clear(); resolve([...rooms.values()]); }, ms);
  });
}

module.exports = { answer, find, broadcastOf };
