<script>
  /* Démo publique en libre-service (#/essai) : mini-partie solo sur les questions #démonstration.
     Aucun compte, aucune écriture serveur — la grille se coche à chaque bonne réponse. */
  import { onMount } from 'svelte';
  import { t, lang } from '../lib/i18n.js';
  import { zoomable } from '../lib/zoom.js';

  let state = 'loading'; // loading | none | intro | play | end
  let questions = [];
  let k = 3;              // taille de grille (3×3 ou 2×2)
  let cells = [];         // cells[r][c] = numéro de question (1-based)
  let idx = 0;            // question courante
  let answered = null;    // lettre choisie (index) ou null
  let marks = new Set();  // numéros cochés (bonnes réponses)
  let score = 0;
  let bingoAt = null;     // numéro de question du bingo
  let showBingo = false;

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  onMount(async () => {
    try {
      const r = await fetch('/api/demo/try?lang=' + ($lang || 'fr')).then(x => x.json());
      questions = r.questions || [];
      k = r.gridSize || 0;
      if (!k) { state = 'none'; return; }
      const nums = shuffle([...Array(k * k).keys()].map(i => i + 1));
      cells = []; for (let r2 = 0; r2 < k; r2++) cells.push(nums.slice(r2 * k, (r2 + 1) * k));
      state = 'intro';
    } catch { state = 'none'; }
  });

  $: q = questions[idx];

  function hasBingo() {
    const m = cells.map(row => row.map(n => marks.has(n)));
    for (let r = 0; r < k; r++) if (m[r].every(Boolean)) return true;
    for (let c = 0; c < k; c++) if (m.every(row => row[c])) return true;
    if ([...Array(k).keys()].every(i => m[i][i])) return true;
    if ([...Array(k).keys()].every(i => m[i][k - 1 - i])) return true;
    return false;
  }

  function answer(i) {
    if (answered !== null) return;
    answered = i;
    if (q.correct.includes(i)) {
      score++;
      marks.add(idx + 1); marks = marks;
      if (!bingoAt && hasBingo()) { bingoAt = idx + 1; showBingo = true; }
    }
  }
  function next() {
    showBingo = false;
    if (idx + 1 >= questions.length) { state = 'end'; return; }
    idx++; answered = null;
  }
  function replay() { location.reload(); }
</script>

<div class="try">
  <header class="thead">
    <a class="brand" href="#/home">
      <svg width="30" height="30" viewBox="0 0 100 100"><rect x="5" y="5" width="90" height="90" rx="16" fill="var(--panel)" stroke="var(--accent)" stroke-width="6"/><circle cx="50" cy="50" r="17" fill="var(--accent-2)"/><rect x="46" y="39" width="8" height="22" rx="2" fill="var(--accent-2-ink)"/><rect x="39" y="46" width="22" height="8" rx="2" fill="var(--accent-2-ink)"/></svg>
      <b>DocBingo</b>
    </a>
    <span class="muted" style="font-size:13px">🎮 {$t('try.title')}</span>
  </header>

  {#if state === 'loading'}
    <div class="center muted">…</div>
  {:else if state === 'none'}
    <div class="center">
      <div class="card" style="max-width:460px; text-align:center; padding:26px">
        <p style="line-height:1.6">{$t('try.unavailable')}</p>
        <a class="btn secondary" style="margin-top:14px" href="#/home">← docbingo.ch</a>
      </div>
    </div>
  {:else if state === 'intro'}
    <div class="center">
      <div class="card intro">
        <h1 style="margin:0 0 10px">{$t('try.introtitle')}</h1>
        <p class="muted" style="line-height:1.65">{$t('try.intro1', { n: questions.length, k })}</p>
        <p class="muted" style="line-height:1.65; margin-top:8px">{$t('try.intro2')}</p>
        <button class="btn" style="margin-top:18px; font-size:16px" on:click={() => (state = 'play')}>▶ {$t('try.start')}</button>
      </div>
    </div>
  {:else if state === 'play'}
    <div class="playwrap">
      <div class="qcol">
        <div class="muted" style="font-size:13px; font-weight:700; letter-spacing:.08em; text-transform:uppercase">{$t('app.question')} {idx + 1} / {questions.length}</div>
        <h2 class="statement">{q.statement}</h2>
        {#if q.images?.length}<div class="qimgs">{#each q.images as im (im)}<img use:zoomable src={'/images/' + im} alt="" />{/each}</div>{/if}
        <div class="opts">
          {#each q.options as o, i}
            {#if o?.trim() || q.optionImages?.[i]}
              <button class="opt" class:good={answered !== null && q.correct.includes(i)} class:bad={answered === i && !q.correct.includes(i)} class:dim={answered !== null && answered !== i && !q.correct.includes(i)} disabled={answered !== null} on:click={() => answer(i)}>
                <span class="ol">{'ABCDE'[i]}</span>
                <span style="flex:1; text-align:left">
                  {#if q.optionImages?.[i]}<img class="oimg" use:zoomable src={'/images/' + q.optionImages[i]} alt="" />{/if}
                  {o}
                </span>
              </button>
            {/if}
          {/each}
        </div>
        {#if answered !== null}
          <div class="feedback" class:okfb={q.correct.includes(answered)}>
            <b>{q.correct.includes(answered) ? '✓ ' + $t('try.correct') : '✗ ' + $t('try.wrong', { l: 'ABCDE'[q.correct[0]] })}</b>
            {#if q.explanation}<div style="margin-top:6px; line-height:1.55">{q.explanation}</div>{/if}
            {#if q.explanationImages?.length}<div class="qimgs" style="margin-top:8px">{#each q.explanationImages as im (im)}<img use:zoomable src={'/images/' + im} alt="" />{/each}</div>{/if}
          </div>
          <button class="btn" style="margin-top:12px" on:click={next}>{idx + 1 >= questions.length ? '🏁 ' + $t('try.finish') : $t('try.next') + ' →'}</button>
        {/if}
      </div>
      <div class="gcol">
        <div class="muted" style="font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; margin-bottom:8px">{$t('try.yourgrid')}</div>
        <div class="grid" style="grid-template-columns:repeat({k},1fr)">
          {#each cells as row}{#each row as n}
            <div class="cell" class:on={marks.has(n)} class:cur={n === idx + 1 && answered === null}>{marks.has(n) ? '✚' : n}</div>
          {/each}{/each}
        </div>
        <div class="muted" style="font-size:12.5px; margin-top:10px; line-height:1.5">{$t('try.gridhint')}</div>
      </div>
    </div>
    {#if showBingo}
      <div class="bingo-bg" on:click|self={next}>
        <div class="bingo-box">
          <div style="font-size:54px">🎉</div>
          <div style="font-size:40px; font-weight:900; letter-spacing:.04em">BINGO !</div>
          <p class="muted" style="margin-top:10px; line-height:1.6; max-width:380px">{$t('try.bingosub')}</p>
          <button class="btn" style="margin-top:16px" on:click={next}>{idx + 1 >= questions.length ? '🏁 ' + $t('try.finish') : $t('try.next') + ' →'}</button>
        </div>
      </div>
    {/if}
  {:else if state === 'end'}
    <div class="center">
      <div class="card intro" style="text-align:center">
        <div style="font-size:46px">{bingoAt ? '🏆' : '🎓'}</div>
        <h1 style="margin:8px 0 6px">{$t('try.score', { c: score, n: questions.length })}</h1>
        {#if bingoAt}<p class="muted">{$t('try.endbingo', { q: bingoAt })}</p>{:else}<p class="muted">{$t('try.endnobingo')}</p>{/if}
        <div class="cta">
          <b>{$t('try.ctatitle')}</b>
          <p class="muted" style="margin-top:6px; line-height:1.6">{$t('try.ctatext')}</p>
        </div>
        <div class="row" style="gap:10px; justify-content:center; margin-top:16px">
          <button class="btn secondary" on:click={replay}>↻ {$t('try.replay')}</button>
          <a class="btn" href="#/home">{$t('try.backsite')}</a>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .try { max-width: 980px; margin: 0 auto; padding: 14px 16px 50px; }
  .thead { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border); margin-bottom: 18px; }
  .brand { display: flex; align-items: center; gap: 9px; text-decoration: none; color: var(--ink); font-size: 17px; }
  .center { min-height: 60vh; display: flex; align-items: center; justify-content: center; }
  .card { background: var(--panel); border: 1px solid var(--border); border-radius: 16px; box-shadow: var(--shadow); }
  .intro { max-width: 540px; padding: 28px 30px; }
  .playwrap { display: grid; grid-template-columns: 1.6fr 1fr; gap: 26px; align-items: start; }
  .statement { margin: 6px 0 14px; line-height: 1.35; }
  .qimgs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
  .qimgs img { max-height: 150px; border-radius: 10px; border: 1px solid var(--border); background: #fff; }
  .opts { display: flex; flex-direction: column; gap: 9px; }
  .opt { display: flex; align-items: center; gap: 12px; border: 2px solid var(--border); background: var(--panel); border-radius: 12px; padding: 12px 14px; font-size: 15.5px; cursor: pointer; color: var(--ink); text-align: left; }
  .opt:hover:not(:disabled) { border-color: var(--accent); }
  .opt .ol { width: 32px; height: 32px; border-radius: 9px; background: var(--soft); color: var(--soft-ink); font-weight: 800; display: flex; align-items: center; justify-content: center; flex: none; }
  .opt.good { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 12%, var(--panel)); }
  .opt.good .ol { background: var(--ok); color: #fff; }
  .opt.bad { border-color: var(--danger); background: color-mix(in srgb, var(--danger) 10%, var(--panel)); }
  .opt.dim { opacity: .5; }
  .oimg { display: block; max-height: 110px; border-radius: 8px; background: #fff; margin-bottom: 4px; }
  .feedback { margin-top: 14px; border: 2px solid var(--danger); border-radius: 12px; padding: 12px 15px; font-size: 14.5px; background: color-mix(in srgb, var(--danger) 7%, var(--panel)); }
  .feedback.okfb { border-color: var(--ok); background: color-mix(in srgb, var(--ok) 9%, var(--panel)); }
  .gcol { position: sticky; top: 14px; background: var(--panel); border: 1px solid var(--border); border-radius: 16px; padding: 16px; }
  .grid { display: grid; gap: 7px; }
  .cell { aspect-ratio: 1; border: 2px solid var(--border); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px; color: var(--ink-dim); background: var(--bg); }
  .cell.on { background: var(--ok); border-color: var(--ok); color: #fff; }
  .cell.cur { border-color: var(--accent-2); color: var(--ink); }
  .bingo-bg { position: fixed; inset: 0; background: color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter: blur(2px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 16px; }
  .bingo-box { background: var(--panel); border: 2px solid var(--ok); border-radius: 18px; padding: 30px 36px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,.25); animation: pop .3s ease-out; }
  @keyframes pop { from { transform: scale(.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .cta { margin-top: 18px; border: 2px solid var(--accent); border-radius: 12px; padding: 14px 16px; text-align: left; font-size: 14.5px; }
  @media (max-width: 760px) { .playwrap { grid-template-columns: 1fr; } .gcol { position: static; } }
</style>
