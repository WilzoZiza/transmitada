# Transmit

*(até a versão 1.3 se chamava Transmitada)*

**⬇ [Baixar o Transmit para Windows](https://github.com/WilzoZiza/transmitada/releases/latest/download/Transmit-Setup.exe)**: depois de instalado, o app se atualiza sozinho.

Transmita a tela do seu PC para os amigos, em alta qualidade, sem depender do Discord.

## O que ele faz
- **Imagem boa de verdade**: na resolução do seu monitor e a até **120 fps**, usando a placa de vídeo.
- **Modo leve** (vem ligado): a tela vai direto da placa de vídeo para o servidor e o app usa bem menos processador,
  sobrando mais para o jogo. Vale quando você transmite a tela inteira num servidor do seu PC ou da sua rede; se não
  der, o app volta sozinho para o modo normal. *(Era o Rustmit, que virou esta opção.)*
- **Até 4 telas ou janelas** na mesma transmissão.
- **Som só dos apps que você escolher**: o Discord fica de fora e cada app tem o próprio volume. Não usa microfone.
- **Mixer de quem assiste**: cada um ajusta o volume de cada app que você está transmitindo (o jogo mais alto, a
  música do navegador mais baixa…), só para si, pela setinha ao lado do volume.
- **Assistir várias pessoas ao mesmo tempo**, com divisórias que dá para arrastar entre as telas.
- **Lista de quem está ao vivo**: abriu, clicou, assistiu.
- **Salas ativas**: os servidores em que você já entrou aparecem na tela inicial (só os que estão no ar, com quem está
  lá), e dá para trocar de sala pela barra lateral.
- **Modo LAN**: crie um servidor só para quem está na mesma rede. Não mexe no roteador, funciona até sem internet, o app
  sugere o IP e a sala aparece sozinha para os amigos.
- **Fica na bandeja do Windows** (os ícones perto do relógio): fechar a janela não derruba a transmissão.
- **Atualiza sozinho** e mostra as novidades de cada versão no menu, sem atrapalhar. Tem temas de cores.

## Como usar
1. Uma pessoa do grupo **hospeda**: escolhe um apelido, clica em *Internet* e, na aba *Criar servidor*, em *Criar
   servidor*. O PC dela vira o "ponto de encontro" do grupo, e o app gera um **convite** (endereço + senha).
2. Ela manda o convite no Discord ou no WhatsApp. Os outros escolhem um apelido, clicam em *Internet*, colam o convite
   no campo *Servidor* e clicam em *Entrar*.
3. Pronto: clique em *Transmitir minha tela* ou em quem está ao vivo para assistir.

Só **uma pessoa** precisa hospedar. Todo o resto só entra.

### Todo mundo na mesma rede (LAN)
1. Quem hospeda clica em *Rede local* e abre a aba *Criar servidor*. O app sugere os IPs do PC; se houver mais de um,
   escolha o que começa igual ao dos amigos (por exemplo, todos com `192.168.0.`). O cartão *Seu servidor* mostra o
   endereço e uma senha de 6 números.
2. Os outros clicam em *Rede local*: a sala aparece em *Na sua rede*. É só clicar nela e digitar a senha.

Se a sala não aparecer, digite o IP do cartão. Se o app avisar que o IP é de outra rede, os dois PCs estão em roteadores
diferentes: ligue os dois no mesmo. Wi-Fi de visitantes e alguns roteadores não
deixam um aparelho falar com o outro: nesse caso, use a rede principal ou o cabo.

### Os amigos não conseguem entrar?
O app tenta abrir as portas no roteador sozinho (UPnP). Se o cartão *Seu servidor* na barra lateral avisar que não
conseguiu, abra no roteador a porta **TCP 7000** e as portas **TCP e UDP 40000** para o seu PC. Se mesmo assim ninguém
entrar, a sua internet pode ter **CGNAT** (a operadora coloca vários clientes atrás do mesmo endereço): aí deixe outra
pessoa do grupo hospedar, ou use um servidor 24h (abaixo).

## Servidor 24h
Também dá para deixar um servidor sempre no ar numa VPS (um computador alugado na internet), sem depender do PC de
ninguém: veja o [GUIA-SERVIDOR.md](GUIA-SERVIDOR.md).

## Histórico de versões
| Versão | O que mudou |
|---|---|
| **1.8.0** | Atualização para todo mundo da sala, inclusive quem cria o servidor. |
| 1.7.0 | Tela inicial nova, com *Rede local* e *Internet* separadas; ao criar o servidor na rede local, você escolhe o IP entre as sugestões. |
| 1.6.0 | Modo LAN: hospedar só para quem está na mesma rede, sem mexer no roteador; a sala aparece sozinha para os amigos. |
| 1.5.0 | Modo leve (era o Rustmit): a tela vai direto da placa de vídeo e o app usa bem menos processador. Mouse separado no Jogar junto (beta). |
| 1.4.0 | Novo nome: Transmit. Mixer de quem assiste (volume de cada app), sons de aviso começando em 5% e pacote de sons opcional. |
| 1.3.0 | Novidades de cada versão no menu, seletor de salas ativas e cursor de jogo só no que está sendo transmitido. Modo Bapo removido. |
| 1.2.2 | Aviso de atualização pronta com o app na bandeja. |
| 1.2.1 | Some a seta parada no meio do jogo e cada um escolhe o próprio ícone. |
| 1.2.0 | Modos Will e Bapo na tela inicial (o Bapo saiu na 1.3.0). |
| 1.1.2 | Bandeja do Windows, divisórias arrastáveis entre as telas e assistir várias pessoas ao mesmo tempo. |
| 1.1.1 | Corrige nomes repetidos na lista e o volume do player; tema Claro removido. |
| 1.1.0 | Visual novo do app inteiro. |
| 1.0.8 | Várias telas na mesma transmissão, editor de temas e ícone novo. |
| 1.0.7 | Versão na barra lateral e aviso depois de atualizar. |
| 1.0.6 | Primeira versão pública. |

## Para quem vai mexer no código
| Pasta | O que é |
|---|---|
| `app/` | O app (Electron + React) |
| `engine/` | Helper em Rust: som de cada app, modo leve, controles e mouse/teclado do Jogar junto |
| `audio-helper/` | O helper antigo em C# (até a 1.4.5; fica só de referência) |
| `server/` | O servidor que repassa o vídeo para todo mundo (Node + mediasoup) |

```powershell
# helper (Rust; precisa do cargo)
cd app; npm run build:engine
# app
cd app; npm install; npm start
# instalador
cd app; npm run dist
```
Requer Windows 10 2004 ou mais novo.

O GIF do Gekko veio do Tenor; o personagem é do VALORANT, da Riot Games, que não tem ligação com este projeto.
