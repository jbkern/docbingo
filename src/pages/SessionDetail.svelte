<script>
  import { onMount } from 'svelte';
  import { t, lang } from '../lib/i18n.js';
  import { get } from 'svelte/store';
  import { api } from '../lib/api.js';
  import { generateGridsPdf, generateSummaryPdf, generateJoinPosterPdf } from '../lib/pdf.js';
  import Qr from '../components/Qr.svelte';

  export let id;
  let s = null;
  let pdfBusy = false;
  let editing = false;
  let stats = null;
  let board = [];
  let sumBusy = false;
  async function loadResults() {
    try { [stats, board] = await Promise.all([api.get(`/api/sessions/${id}/stats`), api.get(`/api/sessions/${id}/leaderboard`)]); } catch {}
  }
  async function downloadSummary() {
    sumBusy = true;
    try {
      const bytes = await generateSummaryPdf(s, stats, board, get(lang));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      a.download = `docbingo-synthese-${s.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`; a.click();
    } finally { sumBusy = false; }
  }
  $: perQ = stats ? Object.fromEntries(stats.perQuestion.map(x => [x.q, x])) : {};
  let slideDraft = null;   // {afterIndex, type, title, text}
  let err = '';

  onMount(async () => { s = await api.get('/api/sessions/' + id); loadResults(); });

  $: canEdit = s && s.status === 'ready';

  async function move(i, dir) {
    const order = s.questions.map(q => q.id);
    const j = i + dir; if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    await api.put(`/api/sessions/${id}/order`, { order });
    s = await api.get('/api/sessions/' + id);
  }
  async function shuffleAll() {
    const order = s.questions.map(q => q.id);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    await api.put(`/api/sessions/${id}/order`, { order });
    s = await api.get('/api/sessions/' + id);
  }
  async function replace(q) {
    err = '';
    try { s = await api.post(`/api/sessions/${id}/replace`, { questionId: q.id }); }
    catch (e) { err = e.message; }
  }
  // Remplacement choisi : l'animateur désigne lui-même la question qui prend la place (mêmes numéros de grille)
  // addMode : le même sélecteur sert à AJOUTER une question en fin de session (hors grilles)
  let pickFor = null; let pickList = []; let pickSearch = ''; let pickLoading = false; let pickErr = ''; let addMode = false;
  async function openPicker(q, adding = false) {
    addMode = adding; pickFor = q; pickSearch = ''; pickErr = ''; pickList = []; pickLoading = true;
    try {
      const inSession = new Set(s.questions.map(x => x.id));
      pickList = (await api.get('/api/questions?status=published')).filter(x => !inSession.has(x.id) && (!adding || !x.caseId));
    } catch (e) { pickErr = e.message; }
    pickLoading = false;
  }
  function closePicker() { pickFor = null; addMode = false; }
  /* Actualiser le contenu des questions depuis la banque (les grilles et le code de salle ne changent pas) */
  let infoMsg = '';
  async function refreshFromBank() {
    err = ''; infoMsg = '';
    try {
      const r = await api.post(`/api/sessions/${id}/refresh`, {});
      infoMsg = $t('sdetail.refreshed', { u: r.updated });
      s = await api.get('/api/sessions/' + id);
    } catch (e) { err = e.message; }
  }
  $: pickWord = pickSearch.trim().toLowerCase();
  $: pickShown = !pickWord ? pickList : pickList.filter(c =>
    c.statement.toLowerCase().includes(pickWord) ||
    c.tags.some(tg => ('#' + tg).includes(pickWord)) ||
    c.options.some(o => (o || '').toLowerCase().includes(pickWord)));
  async function pick(c) {
    pickErr = '';
    try {
      if (addMode) {
        s = await api.post(`/api/sessions/${id}/append`, { ids: [c.id] });
        closePicker();
        infoMsg = $t('sdetail.addedmsg', { n: s.questions.length }) + (s.status === 'running' ? ' ' + $t('sdetail.addedrunning') : '');
      } else {
        s = await api.post(`/api/sessions/${id}/replace`, { questionId: pickFor.id, withId: c.id });
        closePicker();
      }
    } catch (e) {
      pickErr = { case_question: $t('sdetail.errcase'), already_in_session: $t('sdetail.erralready'), question_unavailable: $t('sdetail.errunavail') }[e.message] || e.message;
    }
  }
  function newSlide(afterIndex, type = 'title') { slideDraft = { afterIndex, type, title: '', text: '' }; }
  async function saveSlide() {
    const slides = [...(s.slides || []), slideDraft];
    await api.put(`/api/sessions/${id}/slides`, { slides });
    slideDraft = null; s = await api.get('/api/sessions/' + id);
  }
  async function removeSlide(sl) {
    const slides = (s.slides || []).filter(x => x !== sl);
    await api.put(`/api/sessions/${id}/slides`, { slides });
    s = await api.get('/api/sessions/' + id);
  }
  function slidesAfter(i) { return (s.slides || []).filter(sl => sl.afterIndex === i); }
  const slideIcon = { pause: '☕', case: '🩺', title: '🎬' };

  $: joinUrl = s?.joinCode ? location.origin + location.pathname + '#/join/' + s.joinCode : '';
  async function ensureJoinCode() { if (!s.joinCode) { const r = await api.post(`/api/sessions/${id}/join-code`, {}); s = { ...s, joinCode: r.code }; } return s.joinCode; }
  let posterBusy = false;
  async function downloadPoster() {
    posterBusy = true;
    try {
      await ensureJoinCode();
      const url = location.origin + location.pathname + '#/join/' + s.joinCode;
      const bytes = await generateJoinPosterPdf(s, s.joinCode, url, get(lang), document.documentElement.dataset.theme);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      a.download = `docbingo-affiche-${s.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`; a.click(); URL.revokeObjectURL(a.href);
    } finally { posterBusy = false; }
  }
  async function downloadPdf() {
    pdfBusy = true;
    try {
      // en mode mixte/smartphone, chaque grille imprimée porte un QR code qui ouvre la session avec son code de grille
      const withQr = (s.params.participation || 'mixed') !== 'paper';
      if (withQr) await ensureJoinCode();
      const bytes = await generateGridsPdf(s, s.grids, get(lang), { ...(withQr ? { joinUrl: location.origin + location.pathname + '#/join/' + s.joinCode } : {}), theme: document.documentElement.dataset.theme });
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `docbingo-grilles-${s.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(a.href);
    } finally { pdfBusy = false; }
  }

</script>

{#if !s}
  <div class="empty">{$t('common.loading')}</div>
{:else}
  <div class="row" style="margin-bottom:16px">
    <a href="#/sessions" class="muted" style="text-decoration:none">← {$t('sessions.title')}</a>
  </div>
  <div class="row" style="margin-bottom:18px">
    <h1 class="grow">{s.name}</h1>
    {#if s.status !== 'done'}
      <a class="btn" href={'#/play/' + s.id}>▶ {s.status === 'running' ? $t('sdetail.resumeanim') : $t('sdetail.animate')}</a>
      {#if s.status !== 'done'}<a class="btn secondary" href={'#/display/' + s.id} target="_blank" title={$t('sdetail.displayhint')}>🖥️ {$t('sdetail.display')}</a>{/if}
    {/if}
  </div>

  <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:12px; margin-bottom:16px">
    <div class="card">
      <h2 style="margin-bottom:10px">{$t('sdetail.params')}</h2>
      <div class="kv"><span>{$t('sdetail.status')}</span><b>{$t('status.' + s.status)}</b></div>
      <div class="kv"><span>{$t('nav.questions')}</span><b>{s.questionOrder.length}</b></div>
      <div class="kv"><span>{$t('sdetail.timeperq')}</span><b>{s.params.secondsPerQuestion} s</b></div>
      <div class="kv"><span>{$t('sdetail.grid')}</span><b>{s.params.gridSize}×{s.params.gridSize}</b></div>
      <div class="kv"><span>{$t('snew.participation')}</span><b>{$t('part.' + (s.params.participation || 'mixed'))}</b></div>
      <div class="kv"><span>{$t('sdetail.marking')}</span><b>{s.params.marking === 'correct' ? $t('mark.correct') : $t('mark.luck')}</b></div>
      {#if (s.params.participation || 'mixed') !== 'paper'}<div class="kv"><span>{$t('snew.ranking')}</span><b>{$t('rank.' + (s.params.ranking || 'podium'))}</b></div>{/if}
      <div class="kv"><span>{$t('sdetail.selection')}</span><b>{s.params.mode === 'selection' ? $t('snew.manual') : s.params.tags?.length ? s.params.tags.map(x => '#' + x).join(' ') : $t('sessions.random')}</b></div>
      {#if s.state?.winners?.length}
        <div class="kv"><span>{$t('sdetail.winners')}</span><b>🏆 {s.state.winners.map(w => w.code).join(', ')}</b></div>
      {/if}
    </div>
    {#if s.status !== 'ready'}
      <div class="card">
        <h2 style="margin-bottom:10px">📊 {$t('sdetail.results')}</h2>
        {#if stats}
          <div class="kv"><span>{$t('pres.participants')}</span><b>{stats.participants}</b></div>
          <div class="kv"><span>{$t('sdetail.winners')}</span><b>{s.state?.winners?.length ? s.state.winners.map(w => (w.name ? w.name + ' · ' : '') + w.code).join(', ') : '—'}</b></div>
          {#if board.length}
            <div class="kv"><span>{$t('play.report.podium')}</span><b>{board.slice(0, 3).map((p, i) => ['🥇', '🥈', '🥉'][i] + ' ' + p.name + ' (' + p.score + ')').join('  ')}</b></div>
          {/if}
          <button class="btn" style="margin-top:12px" on:click={downloadSummary} disabled={sumBusy}>{sumBusy ? $t('sdetail.generating') : '⬇ ' + $t('sdetail.summary')}</button>
          <div class="muted" style="margin-top:6px">{$t('sdetail.summaryhint')}</div>
        {:else}<div class="muted">{$t('common.loading')}</div>{/if}
      </div>
    {/if}
    <div class="card">
      <h2 style="margin-bottom:10px">{$t('sdetail.gridstitle')} ({s.grids.length})</h2>
      <p class="muted" style="margin-bottom:12px; line-height:1.5">
        {$t('sdetail.gridsinfo', { n: s.grids.length, p: s.params.participants })}
      </p>
      {#if s.params.participation === 'digital'}<div class="alert ok" style="margin-bottom:10px">📱 {$t('part.digital.hint')}</div>{/if}
      {#if (s.params.participation || 'mixed') !== 'paper'}
        <div class="row" style="gap:14px; align-items:center; margin-bottom:12px; padding:10px; border:1px dashed var(--border); border-radius:10px">
          {#if s.joinCode}
            <div style="background:#fff; padding:4px; border-radius:8px"><Qr text={joinUrl} size={96} /></div>
            <div><div class="muted" style="font-size:12px">{$t('sdetail.joinqr')}</div><div style="font-size:24px; font-weight:900; letter-spacing:.15em; color:var(--accent)">{s.joinCode}</div><div class="muted" style="font-size:11.5px; font-family:ui-monospace,monospace">{joinUrl}</div></div>
          {:else}
            <button class="btn small secondary" on:click={ensureJoinCode}>📱 {$t('sdetail.makejoin')}</button><span class="muted" style="font-size:12px">{$t('sdetail.joinqr')}</span>
          {/if}
          <button class="btn small secondary" style="margin-left:auto" on:click={downloadPoster} disabled={posterBusy}>🖨️ {posterBusy ? $t('sdetail.generating') : $t('sdetail.poster')}</button>
        </div>
      {/if}
      <button class="btn" class:secondary={s.params.participation === 'digital'} on:click={downloadPdf} disabled={pdfBusy}>
        {pdfBusy ? $t('sdetail.generating') : '⬇ ' + $t('sdetail.downloadpdf')}
      </button>
      <div class="muted" style="margin-top:10px">{Math.ceil(s.grids.length / 2)} {$t('sdetail.sheets')}</div>
    </div>
  </div>

  <div class="card">
    <div class="row" style="margin-bottom:12px">
      <h2 class="grow">{$t('sdetail.qorder')}</h2>
      {#if s.status !== 'done'}
        <button class="btn small secondary" on:click={refreshFromBank} title={$t('sdetail.refreshhint')}>⟲ {$t('sdetail.refresh')}</button>
        <button class="btn small secondary" on:click={() => openPicker(null, true)} title={$t('sdetail.addhelp')}>➕ {$t('sdetail.addq')}</button>
      {/if}
      {#if canEdit}
        <button class="btn small" class:secondary={!editing} on:click={() => (editing = !editing)}>✎ {editing ? $t('sdetail.editdone') : $t('sdetail.edit')}</button>
        {#if editing}<button class="btn small secondary" on:click={shuffleAll}>🎲 {$t('sdetail.shuffle')}</button>{/if}
      {/if}
    </div>
    {#if err}<div class="alert error" style="margin-bottom:10px">⚠️ {err}</div>{/if}
    {#if infoMsg}<div class="alert ok" style="margin-bottom:10px">✓ {infoMsg}</div>{/if}
    {#if s.params.gridN && s.questions.length > s.params.gridN}
      <div class="muted" style="margin-bottom:10px; font-size:12.5px; line-height:1.5">⭐ {$t('sdetail.offgridnote', { n: s.params.gridN })}</div>
    {/if}
    {#if editing}<div class="muted" style="margin-bottom:10px; line-height:1.5">{$t('sdetail.edithelp')}</div>{/if}
    <div style="display:flex; flex-direction:column; gap:6px">
      {#each slidesAfter(-1) as sl}
        <div class="slide"><span>{slideIcon[sl.type]}</span><b>{sl.title || $t('slide.' + sl.type)}</b><span class="muted grow" style="font-size:12.5px">{sl.text}</span>{#if editing}<button class="btn small secondary" on:click={() => removeSlide(sl)}>✕</button>{/if}</div>
      {/each}
      {#if editing}<button class="addslide" on:click={() => newSlide(-1)}>＋ {$t('sdetail.addslide')}</button>{/if}
      {#each s.questions as q, i}
        <div class="qrow" class:asked={i <= s.currentIndex}>
          <span class="qnum">{i + 1}</span>
          <span class="grow" style="line-height:1.35">{q.statement}
            {#if q.caseId}<span class="tag" style="font-size:11px">🩺</span>{/if}
            {#if s.params.gridN && i + 1 > s.params.gridN}<span class="tag" style="font-size:11px; background:var(--accent-2); color:var(--accent-2-ink)">⭐ {$t('sdetail.offgrid')}</span>{/if}
            <span class="muted" style="font-size:11px">{'●'.repeat(q.difficulty || 2)}</span></span>
          {#if perQ[i]?.answered}<span class="muted" style="font-size:12px; flex-shrink:0" title={$t('stats.rate')}><b style="color:{perQ[i].correct / perQ[i].answered < .5 ? 'var(--danger)' : 'var(--ok)'}">{Math.round(100 * perQ[i].correct / perQ[i].answered)} %</b> ({perQ[i].answered})</span>{/if}
          <span class="tag" style="flex-shrink:0">✓ {q.correct.map(x => 'ABCDE'[x]).join('')}</span>
          {#if editing}
            <span class="row" style="gap:3px; flex-shrink:0">
              <button class="btn small secondary" on:click={() => move(i, -1)} disabled={i === 0} title="↑">↑</button>
              <button class="btn small secondary" on:click={() => move(i, 1)} disabled={i === s.questions.length - 1} title="↓">↓</button>
              <button class="btn small secondary" on:click={() => replace(q)} title={$t('sdetail.replace')}>⟳</button>
              <button class="btn small secondary" on:click={() => openPicker(q)} title={$t('sdetail.pick')}>🔍</button>
            </span>
          {/if}
        </div>
        {#each slidesAfter(i) as sl}
          <div class="slide"><span>{slideIcon[sl.type]}</span><b>{sl.title || $t('slide.' + sl.type)}</b><span class="muted grow" style="font-size:12.5px">{sl.text}</span>{#if editing}<button class="btn small secondary" on:click={() => removeSlide(sl)}>✕</button>{/if}</div>
        {/each}
        {#if editing}<button class="addslide" on:click={() => newSlide(i)}>＋ {$t('sdetail.addslide')}</button>{/if}
      {/each}
    </div>
  </div>

  {#if pickFor || addMode}
    <div class="modal-bg" on:click={closePicker}>
      <div class="modal picker" on:click|stopPropagation>
        {#if addMode}
          <h2 style="margin-bottom:6px">➕ {$t('sdetail.addtitle')}</h2>
          <div class="muted" style="margin-bottom:10px; line-height:1.45">{$t('sdetail.addhelp')}</div>
        {:else}
          <h2 style="margin-bottom:6px">{$t('sdetail.picktitle', { n: s.questions.findIndex(x => x.id === pickFor.id) + 1 })}</h2>
          <div class="muted" style="margin-bottom:10px; line-height:1.45">« {pickFor.statement.slice(0, 140)}{pickFor.statement.length > 140 ? '…' : ''} »</div>
        {/if}
        <input placeholder={$t('sdetail.picksearch')} bind:value={pickSearch} style="margin-bottom:8px" />
        {#if !addMode}<div class="muted" style="font-size:12.5px; margin-bottom:8px; line-height:1.45">{$t('sdetail.pickhelp')}</div>{/if}
        {#if pickErr}<div class="alert error" style="margin-bottom:8px">⚠️ {pickErr}</div>{/if}
        <div class="picklist">
          {#if pickLoading}<div class="muted">{$t('common.loading')}</div>
          {:else if !pickShown.length}<div class="muted">{$t('sdetail.picknone')}</div>
          {:else}
            {#each pickShown as c (c.id)}
              <button class="pickrow" on:click={() => pick(c)}>
                <span class="grow">{c.statement}
                  <span class="pickmeta">{['●'.repeat(c.difficulty || 2), c.caseId ? '🩺' : '', c.tags.map(tg => '#' + tg).join(' '), c.usedCount ? '· ' + c.usedCount + '× ' + $t('questions.used') : ''].filter(Boolean).join(' ')}</span></span>
                <span class="tag" style="flex-shrink:0">✓ {c.correct.map(x => 'ABCDE'[x]).join('')}</span>
              </button>
            {/each}
          {/if}
        </div>
        <div class="row" style="justify-content:flex-end; margin-top:12px">
          <button class="btn secondary" on:click={closePicker}>{$t('common.cancel')}</button>
        </div>
      </div>
    </div>
  {/if}

  {#if slideDraft}
    <div class="modal-bg" on:click={() => (slideDraft = null)}>
      <div class="modal" on:click|stopPropagation>
        <h2 style="margin-bottom:12px">{$t('sdetail.addslide')}</h2>
        <div class="row" style="gap:6px; margin-bottom:10px">
          {#each ['title', 'pause', 'case'] as ty}
            <button class="btn small" class:secondary={slideDraft.type !== ty} on:click={() => (slideDraft.type = ty)}>{slideIcon[ty]} {$t('slide.' + ty)}</button>
          {/each}
        </div>
        <label>{$t('slide.title')}</label>
        <input bind:value={slideDraft.title} placeholder={$t('slide.' + slideDraft.type + 'ph')} style="margin-bottom:10px" />
        <label>{$t('slide.text')}</label>
        <textarea rows="4" bind:value={slideDraft.text} placeholder={$t('slide.textph')}></textarea>
        <div class="row" style="justify-content:flex-end; gap:8px; margin-top:12px">
          <button class="btn secondary" on:click={() => (slideDraft = null)}>{$t('common.cancel')}</button>
          <button class="btn" on:click={saveSlide}>{$t('common.save')}</button>
        </div>
      </div>
    </div>
  {/if}
{/if}

<style>
  .slide { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 8px; border: 1.5px dashed var(--accent); font-size: 13.5px; background: color-mix(in srgb, var(--accent) 5%, var(--panel)); }
  .addslide { border: 1px dashed var(--border); background: none; color: var(--ink-dim); border-radius: 8px; padding: 4px; font-size: 12px; cursor: pointer; }
  .addslide:hover { border-color: var(--accent); color: var(--accent); }
  .modal-bg { position: fixed; inset: 0; z-index: 80; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; padding: 20px; }
  .modal { background: var(--panel); border-radius: 14px; padding: 22px 24px; max-width: 560px; width: 100%; }
  .modal.picker { max-width: 720px; }
  .picklist { display: flex; flex-direction: column; gap: 6px; max-height: 46vh; overflow-y: auto; }
  .pickrow { display: flex; gap: 10px; align-items: flex-start; text-align: left; width: 100%; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--ink); font: inherit; font-size: 14px; line-height: 1.35; cursor: pointer; }
  .pickrow:hover { border-color: var(--accent); }
  .pickmeta { display: block; margin-top: 3px; font-size: 11.5px; color: var(--ink-dim); }
  .kv { display: flex; justify-content: space-between; padding: 5px 0; font-size: 14px; border-bottom: 1px dashed var(--border); }
  .kv:last-child { border-bottom: none; }
  .kv span { color: var(--ink-dim); }
  .qrow { display: flex; gap: 10px; align-items: flex-start; padding: 7px 8px; border-radius: 8px; font-size: 14px; }
  .qrow.asked { background: var(--soft); }
  .qnum {
    flex-shrink: 0; width: 28px; height: 28px; border-radius: 8px; background: var(--accent); color: var(--accent-ink);
    display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 12.5px;
  }
</style>
