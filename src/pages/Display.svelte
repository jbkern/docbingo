<script>
  import { onMount, onDestroy } from 'svelte';
  import { t } from '../lib/i18n.js';
  import { api } from '../lib/api.js';
  import { createChannel } from '../lib/sync.js';
  import Projection from '../components/Projection.svelte';
  import Qr from '../components/Qr.svelte';
  import Slide from '../components/Slide.svelte';
  import { play as playSound } from '../lib/sound.js';

  export let sessionId;
  export let settings = { sounds: true, animations: true };

  let s = null;
  let st = null;             // {idx, phase, secondsLeft, paused, winners, announceCode}
  let connected = false;
  let confetti = [];
  let channel = null;

  $: effectsOn = (s?.params?.animations ?? settings.animations);
  $: soundsOn = (s?.params?.sounds ?? settings.sounds);

  /* Deux sources d'état : le canal local (console sur le même ordinateur) et le flux serveur
     (console sur un AUTRE ordinateur, même compte). La dernière arrivée gagne. */
  let remoteAbort = null; let tickId = null;
  function listenRemote() {
    remoteAbort = new AbortController(); const tk = localStorage.getItem('docbingo_token');
    let first = true;
    (async () => {
      while (!remoteAbort.signal.aborted) {
        try {
          const res = await fetch(`/api/sessions/${sessionId}/display-events`, { headers: tk ? { 'X-DocBingo-Token': tk } : {}, signal: remoteAbort.signal });
          if (res.status === 401 || res.status === 403) return;
          const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
          while (true) {
            const { value, done } = await reader.read(); if (done) break;
            buf += dec.decode(value, { stream: true });
            let i;
            while ((i = buf.indexOf('\n\n')) >= 0) {
              const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
              if (!chunk.includes('event: state')) continue;
              const dl = chunk.split('\n').find(l => l.startsWith('data: '));
              if (!dl) continue;
              try {
                const p = JSON.parse(dl.slice(6));
                if (p?.st && Object.keys(p.st).length) onMessage({ type: 'state', st: p.st }, (p.replay || first) ? null : p.event);
                first = false;
              } catch {}
            }
          }
        } catch {}
        if (!remoteAbort.signal.aborted) await new Promise(r => setTimeout(r, 2500));
      }
    })();
  }
  onMount(async () => {
    s = await api.get('/api/sessions/' + sessionId);
    channel = createChannel(sessionId, onMessage);
    channel.send({ type: 'hello' });
    listenRemote();
    // compte à rebours local pour l'état reçu du serveur (il porte `deadline`, pas un tic par seconde)
    tickId = setInterval(() => {
      if (st && st.phase === 'question' && !st.paused && st.deadline) {
        const left = Math.max(0, Math.ceil((st.deadline - Date.now()) / 1000));
        if (left !== st.secondsLeft) st = { ...st, secondsLeft: left };
      }
    }, 400);
    window.addEventListener('beforeunload', () => channel?.send({ type: 'display-closed' }));
  });
  onDestroy(() => { channel?.send({ type: 'display-closed' }); channel?.close(); remoteAbort?.abort(); clearInterval(tickId); });

  function onMessage(msg, evOverride) {
    if (msg.type !== 'state') return;
    connected = true;
    st = msg.st;
    const ev = evOverride !== undefined ? evOverride : msg.event;
    const amb = s?.params?.ambiance || settings.ambiance || 'classic';
    if (ev === 'reveal' && soundsOn) playSound(amb, 'reveal');
    if (ev === 'bingo' || ev === 'finish') {
      if (effectsOn) blastConfetti();
      if (soundsOn) playSound(amb, ev === 'bingo' ? 'bingo' : 'end');
    }
  }

  function blastConfetti() {
    confetti = Array.from({ length: 110 }, (_, i) => ({
      id: Math.random(), x: Math.random() * 100, delay: Math.random() * .8,
      color: ['var(--proj-accent)', '#2a9d8f', '#e9b949', '#457b9d', '#e63946'][i % 5],
      size: 6 + Math.random() * 8, dur: 2.4 + Math.random() * 1.6
    }));
    setTimeout(() => (confetti = []), 4600);
  }
</script>

{#if effectsOn && settings?.theme === 'noel'}
  <div class="snow" aria-hidden="true">{#each Array(28) as _, i}<i style="left:{(i * 37) % 100}%; animation-duration:{9 + (i % 7) * 1.7}s; animation-delay:{-(i * 1.3) % 12}s; font-size:{10 + (i % 4) * 4}px">❄</i>{/each}</div>
{/if}
{#if !s || !st || !connected}
  <div class="waitbg">
    <div style="text-align:center">
      <div style="font-size:30px; font-weight:800; color:var(--proj-accent); margin-bottom:14px">DocBingo</div>
      <div style="color:var(--proj-dim)">{$t('display.waiting')}</div>
    </div>
  </div>
{:else if st.phase === 'done'}
  <div class="waitbg">
    <div style="text-align:center">
      <div style="font-size:46px; margin-bottom:12px">🎉</div>
      <div style="font-size:34px; font-weight:800; text-transform:var(--title-transform)">{$t('play.done')}</div>
      {#if st.winners?.length}
        <div style="margin-top:18px; font-size:21px">
          {#each st.winners as w}
            <div style="margin:5px 0">🏆 {#if w.name}<b>{w.name}</b> · {/if}{$t('play.gridword')} <b style="color:var(--proj-accent)">{w.code}</b> — {$t('play.bingoat')} {w.atQuestion}</div>
          {/each}
        </div>
      {:else}
        <div style="color:var(--proj-dim); margin-top:16px; font-size:16px">{$t('play.nowinner')}</div>
      {/if}
      {#if st.leaderboard?.length}
        <div class="podium">
          {#each st.leaderboard.slice(0, 3) as p, i}
            <div class="step s{i}"><div style="font-size:34px">{['🥇', '🥈', '🥉'][i]}</div><div style="font-weight:800; font-size:22px">{p.name}</div><div style="color:var(--proj-dim)">{p.score} pts</div></div>
          {/each}
        </div>
        {#if st.leaderboard.length > 3}
          <div style="color:var(--proj-dim); font-size:15px; margin-top:10px; max-width:80%; line-height:1.7">{st.leaderboard.slice(3).map((p, i) => (i + 4) + '. ' + p.name + ' (' + p.score + ')').join(' · ')}</div>
        {/if}
      {/if}
    </div>
  </div>
{:else if st.slide}
  <Slide slide={st.slide} sessionName={s.name} />
{:else}
  <div class="dispwrap">
    <Projection {s} idx={st.idx} phase={st.phase} secondsLeft={st.secondsLeft} paused={st.paused} {effectsOn} dist={st.dist} participants={st.participants} joinCode={st.joinCode} bonus={st.bonus} lobbyNames={st.lobbyNames} />
  </div>
{/if}

{#if st?.announceCode}
  <div class="announce" class:animate={effectsOn}>
    <div>🎉 BINGO ! 🎉</div>
    <div class="a-code">{#if st.announceName}{st.announceName} · {/if}{$t('play.gridword')} {st.announceCode}</div>
  </div>
{/if}

{#if confetti.length}
  <div class="confetti-layer">
    {#each confetti as c (c.id)}
      <span class="confetto" style="left:{c.x}%; width:{c.size}px; height:{c.size}px; background:{c.color}; animation-duration:{c.dur}s; animation-delay:{c.delay}s"></span>
    {/each}
  </div>
{/if}

<style>
  .podium { display: flex; justify-content: center; align-items: flex-end; gap: 16px; margin-top: 26px; }
  .step { background: color-mix(in srgb, var(--proj-panel) 80%, var(--proj-bg)); border-radius: 12px 12px 4px 4px; padding: 16px 22px 12px; min-width: 170px; }
  .step.s0 { order: 2; padding-top: 30px; border-top: 4px solid #e9b949; } .step.s1 { order: 1; border-top: 4px solid #b8c0cc; } .step.s2 { order: 3; border-top: 4px solid #c9803a; }
  .waitbg { min-height: 100vh; background: var(--proj-bg); color: var(--proj-ink); display: flex; align-items: center; justify-content: center; }
  .dispwrap { min-height: 100vh; display: flex; flex-direction: column; background: var(--proj-bg); }
  .announce {
    position: fixed; inset: 0; z-index: 60; background: color-mix(in srgb, var(--proj-bg) 88%, transparent);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
    font-size: 56px; font-weight: 800; color: var(--proj-ink); text-align: center;
  }
  .announce.animate { animation: fadeUp .35s; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
  .a-code { font-size: 32px; color: var(--proj-accent); }
  .confetti-layer { position: fixed; inset: 0; pointer-events: none; z-index: 70; overflow: hidden; }
  .confetto { position: absolute; top: -20px; border-radius: 2px; animation: fall linear forwards; }
  @keyframes fall { to { transform: translateY(105vh) rotate(720deg); opacity: .7; } }
</style>
