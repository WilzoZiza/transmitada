// Tela inicial: primeiro só o apelido e o caminho (rede local ou internet). Cada caminho abre a sua própria tela,
// com "Entrar" e "Criar servidor" separados.
import * as React from "react";
import { ArrowLeft, CaretRight, CircleNotch, GearSix, Globe, HardDrives, Lock, Network, SignIn, User, Warning, WifiHigh } from "@phosphor-icons/react";
import { useApp, set, type RoomStatus } from "@/core/store";
import { doLogin, doHost } from "@/core/session";
import { hostOf, isIp, isLanServer, onMyNetwork, watchLan, type LocalIp } from "@/core/lan";
import { T } from "@/core/util";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VersionNotes } from "./Notes";
import { LoginLan, LoginRooms } from "./Rooms";
import { IconBtn } from "./bits";
import { cn } from "@/lib/utils";

type Path = "lan" | "net";

export function Login() {
  const saved = useApp(s => s.settings.nick), busy = useApp(s => s.loginBusy), error = useApp(s => s.loginError);
  const found = useApp(s => s.lanRooms.length);
  const [path, setPath] = React.useState<Path | null>(null);
  const [room, setRoom] = React.useState<RoomStatus | null>(null);   // sala escolhida que ainda precisa da senha
  const [nick, setNick] = React.useState(saved || "");
  const nickRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => watchLan(), []);

  const hasNick = () => {
    if (nick.trim()) return true;
    nickRef.current?.focus(); set({ loginError: "Escolha um apelido primeiro." });
    return false;
  };
  const go = (to: Path | null, r: RoomStatus | null = null) => {
    if (to && !hasNick()) return;
    set({ loginError: "" }); setRoom(r); setPath(to);
  };
  // Sala já usada: com a senha salva entra direto; senão abre a tela dela pedindo só a senha
  const pickRoom = (r: RoomStatus) => {
    if (!r.password || r.needPass) return go(isLanServer(r.server) ? "lan" : "net", r);
    if (hasNick()) doLogin(r.server, r.password, nick, true);
  };

  return (
    <div className="app-bg grid h-full place-items-center overflow-y-auto p-6">
      <div className="chamfer glass flex w-[420px] flex-col gap-5 rounded-xl border p-7 shadow-2xl" data-slot="login" data-path={path || "home"}>
        {path ? <>
          <div className="flex items-center gap-3">
            <IconBtn icon={ArrowLeft} label="Voltar" disabled={!!busy} className="-ml-1.5" onClick={() => go(null)} />
            <PathIcon path={path} />
            <div className="min-w-0 flex-1">
              <div className="text-lg font-bold leading-tight">{path === "lan" ? "Rede local" : "Internet"}</div>
              <div className="truncate text-xs text-muted-foreground">Você entra como <b className="text-foreground">{nick.trim()}</b></div>
            </div>
          </div>
          {path === "lan" ? <LanScreen nick={nick} room={room} /> : <NetScreen nick={nick} room={room} />}
        </> : <>
          <div className="flex items-center gap-3">
            <img src="logo-lucy.png" className="chamfer-sm size-11 rounded-lg object-cover shadow-[0_0_18px_color-mix(in_srgb,var(--primary)_60%,transparent)]" />
            <div className="flex-1">
              <div className="flex items-baseline gap-2 text-xl font-bold leading-tight">Transmit <VersionNotes className="font-normal" /></div>
              <div className="text-xs text-muted-foreground">Entre na sala dos amigos ou crie a sua</div>
            </div>
            {/* configurações gerais (ícone, sons, aparência, atalho...) já antes de entrar numa sala */}
            <IconBtn icon={GearSix} label="Configurações" className="self-start" onClick={() => set({ settingsOpen: true })} />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="nk" className="text-muted-foreground"><User size={14} /> Seu apelido</Label>
            <Input id="nk" ref={nickRef} value={nick} maxLength={24} onChange={e => setNick(e.target.value)} />
          </div>

          <LoginRooms onPick={pickRoom} />

          <div className="flex flex-col gap-2.5">
            <div className="text-xs font-semibold text-muted-foreground">Onde estão os seus amigos?</div>
            <PathCard path="lan" title="Rede local" text="Na mesma casa ou no mesmo Wi-Fi que você" disabled={!!busy} onClick={() => go("lan")}
              badge={found ? `${found} ${found > 1 ? "salas abertas" : "sala aberta"}` : undefined} />
            <PathCard path="net" title="Internet" text="Em qualquer outro lugar" disabled={!!busy} onClick={() => go("net")} />
          </div>
          {busy && <p className="flex items-center gap-2 text-sm text-muted-foreground"><CircleNotch className="animate-spin" /> {busy === "login" ? "Entrando…" : HOSTING}</p>}
        </>}
        {error && <p className="text-sm text-destructive" data-slot="login-error">{error}</p>}
      </div>
    </div>
  );
}

const HOSTING = "Ligando o servidor… o Windows pode pedir permissão.";

function PathIcon({ path, big }: { path: Path; big?: boolean }) {
  const I = path === "lan" ? WifiHigh : Globe;
  return <span className={cn("chamfer-sm grid shrink-0 place-items-center rounded-lg bg-primary/15 text-primary", big ? "size-11" : "size-9")}><I size={big ? 24 : 20} weight="bold" /></span>;
}

function PathCard({ path, title, text, badge, disabled, onClick }: { path: Path; title: string; text: string; badge?: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" data-slot={`go-${path}`} disabled={disabled} onClick={onClick}
      className="chamfer-sm group/path flex items-center gap-3.5 rounded-lg border bg-card/40 p-3.5 text-left transition-colors outline-none hover:border-primary/60 hover:bg-card/80 focus-visible:border-primary disabled:pointer-events-none disabled:opacity-60">
      <PathIcon path={path} big />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-semibold">{title}
          {badge && <span className="rounded bg-success/15 px-1.5 py-px text-[11px] font-semibold text-success">{badge}</span>}</span>
        <span className="block text-xs text-muted-foreground">{text}</span>
      </span>
      <CaretRight size={16} className="text-muted-foreground transition-transform group-hover/path:translate-x-0.5 group-hover/path:text-foreground" />
    </button>
  );
}

// As duas abas, iguais nos dois caminhos
function JoinOrCreate({ join, create }: { join: React.ReactNode; create: React.ReactNode }) {
  const busy = useApp(s => s.loginBusy);
  return (
    <Tabs defaultValue="join" className="gap-4" onValueChange={() => set({ loginError: "" })}>
      <TabsList className="chamfer-sm w-full">
        <TabsTrigger value="join" disabled={!!busy}><SignIn /> Entrar</TabsTrigger>
        <TabsTrigger value="create" disabled={!!busy}><HardDrives /> Criar servidor</TabsTrigger>
      </TabsList>
      <TabsContent value="join">{join}</TabsContent>
      <TabsContent value="create">{create}</TabsContent>
    </Tabs>
  );
}

function LanScreen({ nick, room }: { nick: string; room: RoomStatus | null }) {
  const [ips, setIps] = React.useState<LocalIp[] | null>(null);   // null = ainda procurando
  React.useEffect(() => { T.lanIps().then(setIps, () => setIps([])); }, []);
  return <JoinOrCreate join={<Join path="lan" nick={nick} room={room} ips={ips || []} />} create={<CreateLan nick={nick} ips={ips} />} />;
}

function NetScreen({ nick, room }: { nick: string; room: RoomStatus | null }) {
  const busy = useApp(s => s.loginBusy);
  return <JoinOrCreate join={<Join path="net" nick={nick} room={room} ips={[]} />} create={
    <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); doHost(nick); }}>
      <ul className="flex list-disc flex-col gap-1.5 pl-4 text-sm leading-snug text-muted-foreground marker:text-primary">
        <li>O app abre as portas no seu roteador e descobre o seu IP público sozinho.</li>
        <li>No fim você copia um convite, com endereço e senha, e manda para os amigos.</li>
        <li>A sala fica de pé enquanto o Transmit estiver aberto neste PC.</li>
      </ul>
      <CreateButton busy={busy === "host"} disabled={!!busy} slot="host-net" />
    </form>} />;
}

function CreateButton({ busy, disabled, slot }: { busy: boolean; disabled: boolean; slot: string }) {
  return <>
    <Button type="submit" size="lg" data-slot={slot} className="chamfer-sm gradient-primary glow font-semibold" disabled={disabled}>
      {busy ? <CircleNotch className="animate-spin" /> : <HardDrives weight="bold" />} {busy ? "Ligando…" : "Criar servidor"}
    </Button>
    {busy && <p className="text-xs text-muted-foreground">{HOSTING}</p>}
  </>;
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="flex items-start gap-1.5 text-xs leading-snug text-warning"><Warning size={14} className="mt-px shrink-0" weight="fill" /> <span>{children}</span></p>;
}

function Join({ path, nick, room, ips }: { path: Path; nick: string; room: RoomStatus | null; ips: LocalIp[] }) {
  const settings = useApp(s => s.settings), appInfo = useApp(s => s.appInfo), busy = useApp(s => s.loginBusy);
  const lan = path === "lan", last = isLanServer(settings.server || "") === lan;   // o último servidor aparece só no caminho dele
  const [server, setServer] = React.useState(room?.server || (last && settings.server) || appInfo.autotestServer || "");
  const [pass, setPass] = React.useState(room ? "" : (last && settings.password) || appInfo.autotestPassword || "");
  const [remember, setRemember] = React.useState(true);
  const passRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => { if (room) passRef.current?.focus(); }, [room]);

  const pickRoom = (r: RoomStatus) => {
    setServer(r.server);
    if (!r.password || r.needPass) { setPass(""); passRef.current?.focus(); return; }
    setPass(r.password);
    doLogin(r.server, r.password, nick, remember);
  };
  // Colar um convite no campo preenche servidor e senha
  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const t = e.clipboardData.getData("text");
    const s = t.match(/Servidor:\s*(\S+)/i), p = t.match(/Senha:\s*(\S+)/i);
    if (s) { e.preventDefault(); setServer(s[1]); if (p) setPass(p[1]); else passRef.current?.focus(); }
  };
  const ip = hostOf(server);
  const otherNet = lan && ips.length > 0 && isIp(ip) && isLanServer(ip) && !onMyNetwork(ip, ips);
  const mine = ips.find(i => i.best) || ips[0];

  return (
    <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); doLogin(server, pass, nick, remember); }}>
      {lan && <LoginLan onPick={pickRoom} />}
      <div className="grid gap-1.5">
        <Label htmlFor="srv" className="text-muted-foreground">{lan ? <Network size={14} /> : <Globe size={14} />} {lan ? "IP de quem criou o servidor" : "Servidor"}</Label>
        <Input id="srv" value={server} onChange={e => setServer(e.target.value)} onPaste={onPaste} spellCheck={false}
          placeholder={lan ? `ex.: ${(mine?.ip || "192.168.0.1").replace(/\d+$/, "10")} (ou cole o convite)` : "ex.: 123.45.67.89:7000 (ou cole o convite)"} />
        {otherNet && <Hint>Esse IP é de outra rede (o seu é {mine.ip}), então não deve conectar. Peça para quem criou o servidor escolher o IP que começa igual ao seu, ou entrar no mesmo Wi-Fi.</Hint>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="pw" className="text-muted-foreground"><Lock size={14} /> Senha</Label>
        <Input id="pw" ref={passRef} type="password" value={pass} onChange={e => setPass(e.target.value)} />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox checked={remember} onCheckedChange={v => setRemember(!!v)} /> Lembrar e entrar automaticamente
      </label>
      <Button type="submit" size="lg" className="chamfer-sm gradient-primary glow font-semibold" disabled={!!busy || !server.trim()}>
        {busy === "login" ? <CircleNotch className="animate-spin" /> : <SignIn weight="bold" />} {busy === "login" ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}

// Criar servidor na rede local: a pessoa escolhe o IP que os amigos vão usar; o app sugere os deste PC
function CreateLan({ nick, ips }: { nick: string; ips: LocalIp[] | null }) {
  const busy = useApp(s => s.loginBusy), last = useApp(s => s.settings.hostLanIp);
  const [typed, setTyped] = React.useState<string | null>(null);   // null = ainda não mexeu: vale a sugestão
  const list = ips || [];
  const ip = typed ?? (list.find(i => i.ip === last) || list[0])?.ip ?? "";
  const ok = isIp(ip.trim()), own = list.some(i => i.ip === ip.trim());
  const real = list.filter(i => !i.virtual).length;
  return (
    <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); if (ok) doHost(nick, true, ip.trim()); }}>
      <div className="grid gap-1.5">
        <Label htmlFor="hostip" className="text-muted-foreground"><Network size={14} /> IP do servidor</Label>
        <Input id="hostip" value={ip} onChange={e => setTyped(e.target.value)} spellCheck={false} placeholder="ex.: 192.168.0.10" className="font-mono" />
        {ip.trim() && !ok && <Hint>Use só números e pontos, como 192.168.0.10.</Hint>}
        {ok && ips && !own && <Hint>Esse IP não é deste PC. Use só se você souber que ele chega até aqui.</Hint>}
      </div>
      <div className="flex flex-col gap-1.5" data-slot="ip-suggestions">
        <div className="text-xs font-semibold text-muted-foreground">Sugestões</div>
        {ips === null && <p className="flex items-center gap-2 text-xs text-muted-foreground"><CircleNotch className="animate-spin" /> Procurando os IPs deste PC…</p>}
        {ips?.length === 0 && <Hint>Este PC não está em nenhuma rede. Ligue o cabo ou o Wi-Fi e abra esta tela de novo.</Hint>}
        <div className="-mr-1 flex max-h-[178px] flex-col gap-1.5 overflow-y-auto pr-1">
          {list.map(i => {
            const I = /wi-?fi|wlan|wireless|sem fio/i.test(i.name) ? WifiHigh : Network, on = i.ip === ip.trim();
            return (
              <button key={i.ip} type="button" aria-pressed={on} onClick={() => setTyped(i.ip)}
                className={cn("chamfer-sm flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors outline-none focus-visible:border-primary",
                  on ? "border-primary/60 bg-primary/10" : "bg-card/40 hover:border-primary/60 hover:bg-card/80")}>
                <I size={16} className={on ? "text-primary" : "text-muted-foreground"} />
                <span className="font-mono text-sm">{i.ip}</span>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{i.name}</span>
                {i.best && <span className="shrink-0 rounded bg-success/15 px-1.5 py-px text-[11px] font-semibold text-success">recomendado</span>}
                {i.virtual && <span className="shrink-0 rounded bg-muted px-1.5 py-px text-[11px] text-muted-foreground">virtual</span>}
              </button>
            );
          })}
        </div>
        {real > 1 && <p className="text-xs leading-snug text-muted-foreground">Este PC está em mais de uma rede: escolha o IP que começa igual ao dos seus amigos.</p>}
      </div>
      <CreateButton busy={busy === "hostlan"} disabled={!!busy || !ok} slot="host-lan" />
    </form>
  );
}
