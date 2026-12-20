// Modo LAN: salas de quem está hospedando na mesma rede (a busca por broadcast fica no processo principal, lan.js).
import { T, log } from "./util";
import { get, set, type LanRoom } from "./store";

const KEEP = 10000;   // uma resposta perdida (Wi-Fi) não faz a sala piscar na lista
const seen = new Map<string, { room: LanRoom; at: number }>();
let busy = false;

export async function refreshLan() {
  if (busy) return;
  busy = true;
  try {
    const found: LanRoom[] = (await T.lanFind?.()) || [];
    const now = Date.now();
    for (const room of found) {
      if (!seen.has(room.id)) log("sala na rede:", `${room.address}:${room.port}`);
      seen.set(room.id, { room, at: now });
    }
    for (const [id, x] of seen) if (now - x.at > KEEP) seen.delete(id);
    const lanRooms = [...seen.values()].map(x => x.room);
    if (JSON.stringify(lanRooms) !== JSON.stringify(get().lanRooms)) set({ lanRooms });
  } catch (e: any) { log("ERRO procurar salas na rede", e.message); }
  finally { busy = false; }
}

// Procura só enquanto a tela inicial está aberta
export function watchLan() {
  refreshLan();
  const t = setInterval(refreshLan, 3000);
  return () => clearInterval(t);
}
