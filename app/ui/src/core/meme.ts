// GIF do Gekko no centro da tela. Quem transmite ou quem assiste aciona (atalho global, botão ou G no player) e ele
// aparece para todo mundo da transmissão: por cima do vídeo de quem assiste e, para quem transmite, por cima do jogo,
// numa janela que a captura não pega (senão quem assiste veria dois).
import { T, log, toast } from "./util";
import { conn } from "./conn";
import { get, set, useApp } from "./store";
import { S } from "./settings";

export const MEME_KEY = "Ctrl+Alt+G";
export const memeKey = (s: any = S()): string => s.memeKey ?? MEME_KEY;   // "" = sem atalho
export const canMeme = () => !!conn.me?.features?.includes?.("meme");

// A sua transmissão; senão, a tela ampliada ou a primeira que você está assistindo
function target() {
  const { live, watch } = get();
  return live?.liveId || watch?.solo?.split(":")[0] || watch?.lives[0]?.liveId || null;
}
export async function sendMeme(name = "gekko") {
  const liveId = target(); if (!liveId) return;
  if (!canMeme()) return toast("Para o Gekko aparecer, quem criou o servidor precisa atualizar o Transmit.", 5000, "error");
  try { await conn.req("meme", { liveId, name }); } catch (e: any) { toast(e.message, 4000, "error"); }
}

let n = 0;
conn.on("meme", ({ liveId, name, nick }: any) => {
  if (name !== "gekko") return;   // GIF de uma versão mais nova
  log("gif", name, "de", nick);
  const { live, watch } = get();
  if (live?.liveId === liveId) { if (S().memeOnScreen !== false) T.memeShow(name, live!.sources[0]?.id); }
  if (!watch?.lives.some(l => l.liveId === liveId)) return;
  const me = ++n;
  set({ meme: { liveId, name, n: me } });
  // o vídeo pode nem estar na tela (player minimizado): sem isto o GIF ficaria guardado e apareceria atrasado
  setTimeout(() => { if (get().meme?.n === me) set({ meme: null }); }, 3900);
});

// O atalho global só fica ligado durante uma transmissão (sua ou que você assiste): fora dela, a combinação é dos
// outros programas
let registered: string | null = null;
export async function syncMemeKey(force = false) {
  const want = get().live || get().watch ? memeKey() || null : null;
  if (want === registered && !force) return;
  registered = want;
  const r = await T.setShortcut(want, "meme");
  if (want && !r.ok) log("atalho do gif em uso por outro programa:", want);
}
useApp.subscribe(() => { syncMemeKey(); });
// Configurações: a combinação está livre? (registra por um instante e volta ao normal)
export async function memeKeyFree() {
  const key = memeKey(); if (!key) return true;
  const r = await T.setShortcut(key, "meme");
  await syncMemeKey(true);
  return !!r.ok;
}
