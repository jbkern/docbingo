<script>
  import { onMount } from 'svelte';
  import { t } from '../lib/i18n.js';
  import { api, resizeImage } from '../lib/api.js';
  import { zoomable } from '../lib/zoom.js';

  export let id; // 'new' or question id

  let q = { statement: '', options: ['', '', '', ''], correct: [], image: null, images: [], optionImages: [null, null, null, null], explanationImages: [], explanation: '', tags: [], difficulty: 2, caseId: null, caseOrder: 0 };
  let allTags = [];
  let cases = [];
  let me = { role: 'admin' };
  let saveAs = null; // 'draft' | 'proposed' | 'published' 
  let preview = false; let previewRevealed = false;
  $: pOptions = q.options.map((o, i) => ({ text: o, img: q.optionImages?.[i] || null, i })).filter(x => x.text.trim() || x.img);
  let newCaseTitle = '';
  async function createCase() {
    if (!newCaseTitle.trim()) return;
    const c = await api.post('/api/cases', { title: newCaseTitle });
    cases = [...cases, c]; q.caseId = c.id; newCaseTitle = '';
  }
  let tagInput = '';
  let error = '';
  let duplicates = [];
  let saving = false;
  let isNew = true;

  onMount(async () => {
    [allTags, cases, me] = await Promise.all([api.get('/api/tags'), api.get('/api/cases'), api.get('/api/me')]);
    if (id && id !== 'new') {
      isNew = false;
      q = await api.get('/api/questions/' + id);
    }
  });

  function toggleCorrect(i) {
    q.correct = q.correct.includes(i) ? q.correct.filter(x => x !== i) : [...q.correct, i].sort();
  }
  function addOption() { if (q.options.length < 5) { q.options = [...q.options, '']; q.optionImages = [...(q.optionImages || []), null]; } }
  function removeOption(i) {
    q.options = q.options.filter((_, x) => x !== i);
    q.optionImages = (q.optionImages || []).filter((_, x) => x !== i);
    q.correct = q.correct.filter(c => c !== i).map(c => (c > i ? c - 1 : c));
  }
  let optFileInput; let optTarget = -1;
  function pickOptImage(i) { optTarget = i; optFileInput?.click(); }
  async function onOptImage(e) {
    const file = e.target.files?.[0];
    if (!file || optTarget < 0) return;
    const resized = await resizeImage(file);
    const { filename } = await api.upload(resized);
    const oi = [...(q.optionImages || [])]; while (oi.length < q.options.length) oi.push(null);
    oi[optTarget] = filename; q.optionImages = oi; optTarget = -1; e.target.value = '';
  }
  function removeOptImage(i) { const oi = [...(q.optionImages || [])]; oi[i] = null; q.optionImages = oi; }
  async function onExplImage(e) {
    const files = [...(e.target.files || [])].slice(0, MAX_IMAGES - (q.explanationImages?.length || 0));
    for (const file of files) {
      const resized = await resizeImage(file);
      const { filename } = await api.upload(resized);
      q.explanationImages = [...(q.explanationImages || []), filename];
    }
    e.target.value = '';
  }
  function removeExplImage(i) { q.explanationImages = q.explanationImages.filter((_, k) => k !== i); }
  function addTag(name) {
    const clean = (name || tagInput).trim().replace(/^#/, '').toLowerCase();
    if (clean && !q.tags.includes(clean)) q.tags = [...q.tags, clean];
    tagInput = '';
  }
  function removeTag(tg) { q.tags = q.tags.filter(x => x !== tg); }

  $: suggestions = tagInput
    ? allTags.filter(tg => tg.name.startsWith(tagInput.toLowerCase().replace(/^#/, '')) && !q.tags.includes(tg.name)).slice(0, 6)
    : [];

  let dupTimer;
  function checkDuplicates() {
    clearTimeout(dupTimer);
    dupTimer = setTimeout(async () => {
      if (q.statement.trim().length > 15) {
        duplicates = await api.post('/api/questions/check-duplicate', { statement: q.statement, excludeId: isNew ? null : Number(id) });
      } else duplicates = [];
    }, 400);
  }

  const MAX_IMAGES = 3;
  async function onImage(e) {
    // plusieurs fichiers possibles (jusqu'à 3 illustrations par question)
    const files = [...(e.target.files || [])].slice(0, MAX_IMAGES - (q.images?.length || 0));
    for (const file of files) {
      const resized = await resizeImage(file);
      const { filename } = await api.upload(resized);
      q.images = [...(q.images || []), filename];
    }
    q.image = q.images[0] || null;
    e.target.value = '';
  }
  function removeImage(i) { q.images = q.images.filter((_, k) => k !== i); q.image = q.images[0] || null; }

  async function save() {
    error = '';
    saving = true;
    try {
      // une proposition est conservée si elle a un texte OU une image
      const kept = q.options.map((o, i) => (o.trim() || q.optionImages?.[i]) ? i : null).filter(i => i !== null);
      const trimmed = { ...q, options: kept.map(i => q.options[i].trim()), optionImages: kept.map(i => q.optionImages?.[i] || null), status: saveAs || (me.role === 'admin' ? 'published' : 'proposed') };
      trimmed.correct = q.correct.filter(c => kept.includes(c)).map(c => kept.indexOf(c));
      if (isNew) await api.post('/api/questions', trimmed);
      else await api.put('/api/questions/' + id, trimmed);
      location.hash = '#/questions';
    } catch (e) { error = e.message; }
    saving = false;
  }
</script>

<div class="row" style="margin-bottom:16px">
  <a href="#/questions" class="muted" style="text-decoration:none">← {$t('questions.title')}</a>
</div>
<h1 style="margin-bottom:6px">{isNew ? $t('questions.new') : $t('common.edit')}</h1>
{#if !isNew && (q.authorName || q.source === 'ai')}
  <div class="muted" style="margin-bottom:10px; font-size:13px">{$t('q.author')} : <b>{q.authorName || '—'}</b>{#if q.source === 'ai'} · <span title={$t('q.aihint')}>🤖 {$t('q.source.ai')}</span>{/if}{#if q.createdAt} · {q.createdAt.slice(0, 10)}{/if}</div>
{/if}
<div class="alert info" style="margin-bottom:14px; font-size:12.5px; line-height:1.45">📜 {$t('charter.reminder')} <a href="#/charter">{$t('charter.link')}</a></div>

{#if error}<div class="alert error" style="margin-bottom:14px">⚠️ {error}</div>{/if}
{#if duplicates.length}
  <div class="alert warn" style="margin-bottom:14px">
    <span>⚠️</span>
    <span>{$t('q.dupwarn')}
      {#each duplicates as d}<br>· <a href={'#/question/' + d.id}>{d.statement.slice(0, 90)}</a> ({Math.round(d.score * 100)} %){/each}
    </span>
  </div>
{/if}

<div class="card" style="display:flex; flex-direction:column; gap:18px">
  <div>
    <label for="st">{$t('q.statement')} *</label>
    <textarea id="st" rows="3" bind:value={q.statement} on:input={checkDuplicates}
      placeholder={$t('q.statementph')}></textarea>
  </div>

  <div>
    <label>{$t('q.options')} *</label>
    <div style="display:flex; flex-direction:column; gap:8px">
      {#each q.options as opt, i}
        <div class="row" style="gap:8px; flex-wrap:nowrap">
          <button class="correct-toggle" class:on={q.correct.includes(i)} title="Bonne réponse"
            on:click={() => toggleCorrect(i)}>{'ABCDE'[i]}</button>
          <div class="grow">
            <input bind:value={q.options[i]} placeholder={$t('q.propph') + ' ' + 'ABCDE'[i] + (q.optionImages?.[i] ? ' — ' + $t('q.optimgtxt') : '')} />
            {#if q.optionImages?.[i]}
              <div class="row" style="gap:8px; margin-top:6px; align-items:center">
                <img src={'/images/' + q.optionImages[i]} alt="" style="height:64px; min-width:48px; max-width:160px; object-fit:contain; background:var(--soft); border-radius:6px; border:1px solid var(--border)" />
                <button class="btn small secondary" on:click={() => removeOptImage(i)}>✕ {$t('q.removeimage')}</button>
              </div>
            {/if}
          </div>
          <button class="btn small secondary" title={$t('q.optimg')} on:click={() => pickOptImage(i)}>🖼️</button>
          {#if q.options.length > 2}
            <button class="btn small secondary" on:click={() => removeOption(i)}>✕</button>
          {/if}
        </div>
      {/each}
      <input type="file" accept="image/*" bind:this={optFileInput} on:change={onOptImage} style="display:none" />
      <div class="muted" style="font-size:12px">{$t('q.optimghint')}</div>
    </div>
    <div class="row" style="margin-top:10px; justify-content:space-between">
      {#if q.options.length < 5}
        <button class="btn small secondary" on:click={addOption}>＋ {$t('q.addoption')}</button>
      {:else}<span></span>{/if}
      {#if q.correct.length > 1}
        <span class="tag" style="background:var(--accent-2); color:var(--accent-2-ink)">{$t('q.multi')} : {q.correct.map(i => 'ABCDE'[i]).join(' + ')}</span>
      {/if}
    </div>
  </div>

  <div class="row" style="align-items:flex-start">
    <div class="grow">
      <label for="img">{$t('q.image')} <span class="muted" style="text-transform:none; font-weight:400">({(q.images || []).length}/{MAX_IMAGES})</span></label>
      {#if q.images?.length}
        <div class="row" style="gap:10px; flex-wrap:wrap; margin-bottom:8px">
          {#each q.images as im, i (im)}
            <div style="position:relative">
              <img src={'/images/' + im} alt="" style="height:110px; min-width:80px; max-width:220px; object-fit:contain; background:var(--soft); border-radius:8px; border:1px solid var(--border)" />
              <button class="btn small secondary" title={$t('q.removeimage')} on:click={() => removeImage(i)}
                style="position:absolute; top:4px; right:4px; padding:2px 7px; line-height:1">✕</button>
            </div>
          {/each}
        </div>
      {/if}
      {#if (q.images?.length || 0) < MAX_IMAGES}
        <input id="img" type="file" accept="image/*" multiple on:change={onImage} />
        <div class="muted" style="margin-top:4px">{$t('q.imagehint')}</div>
      {/if}
    </div>
  </div>

  <div>
    <label for="ex">{$t('q.explanation')}</label>
    <textarea id="ex" rows="2" bind:value={q.explanation}
      placeholder={$t('q.explph')}></textarea>
    <div style="margin-top:8px">
      <label for="eximg" style="font-size:11px">{$t('q.explimages')} <span class="muted" style="text-transform:none; font-weight:400">({(q.explanationImages || []).length}/{MAX_IMAGES})</span></label>
      {#if q.explanationImages?.length}
        <div class="row" style="gap:10px; flex-wrap:wrap; margin-bottom:6px">
          {#each q.explanationImages as im, i (im)}
            <div style="position:relative">
              <img src={'/images/' + im} alt="" style="height:84px; min-width:64px; max-width:180px; object-fit:contain; background:var(--soft); border-radius:8px; border:1px solid var(--border)" />
              <button class="btn small secondary" title={$t('q.removeimage')} on:click={() => removeExplImage(i)} style="position:absolute; top:4px; right:4px; padding:2px 7px; line-height:1">✕</button>
            </div>
          {/each}
        </div>
      {/if}
      {#if (q.explanationImages?.length || 0) < MAX_IMAGES}
        <input id="eximg" type="file" accept="image/*" multiple on:change={onExplImage} />
        <div class="muted" style="margin-top:4px; font-size:12px">{$t('q.explimghint')}</div>
      {/if}
    </div>
  </div>

  <div class="row" style="align-items:flex-start; gap:24px">
    <div>
      <label>{$t('q.difficulty')}</label>
      <div class="row" style="gap:6px">
        {#each [1, 2, 3] as d}
          <button class="btn small" class:secondary={q.difficulty !== d} on:click={() => (q.difficulty = d)}>{$t('diff.' + d)}</button>
        {/each}
      </div>
    </div>
    <div class="grow">
      <label for="cs">{$t('q.case')}</label>
      <div class="row" style="gap:8px">
        <select id="cs" bind:value={q.caseId} style="max-width:320px">
          <option value={null}>— {$t('q.nocase')} —</option>
          {#each cases as c}<option value={c.id}>{c.title}</option>{/each}
        </select>
        {#if q.caseId}
          <label style="margin:0; text-transform:none; width:auto">{$t('q.caseorder')}</label>
          <input type="number" min="1" max="20" value={q.caseOrder || 1} on:input={(e) => (q.caseOrder = Number(e.target.value))} style="width:70px" />
        {/if}
      </div>
      <div class="row" style="gap:6px; margin-top:6px">
        <input placeholder={$t('q.newcaseph')} bind:value={newCaseTitle} style="max-width:320px"
          on:keydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); createCase(); } }} />
        <button class="btn small secondary" on:click={createCase} disabled={!newCaseTitle.trim()}>＋ {$t('q.newcase')}</button>
      </div>
      <div class="muted" style="margin-top:4px">{$t('q.casehint')}</div>
    </div>
  </div>

  <div>
    <label for="tg">{$t('q.tags')}</label>
    <div class="row" style="gap:6px; margin-bottom:8px">
      {#each q.tags as tg}
        <span class="tag">#{tg} <button style="border:none;background:none;cursor:pointer;color:inherit;font-weight:800" on:click={() => removeTag(tg)}>✕</button></span>
      {/each}
    </div>
    <input id="tg" bind:value={tagInput} placeholder={$t('q.tagph')}
      on:keydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} style="max-width:300px" />
    {#if suggestions.length}
      <div class="row" style="gap:6px; margin-top:7px">
        {#each suggestions as s}
          <button class="tag" style="border:none;cursor:pointer" on:click={() => addTag(s.name)}>#{s.name}</button>
        {/each}
      </div>
    {/if}
  </div>

  {#if q.reviewNote && q.status === 'draft'}
    <div class="alert warn">↩ {$t('review.returned')} : « {q.reviewNote} »</div>
  {/if}
  <div class="row" style="justify-content:flex-end; gap:10px">
    <button class="btn secondary" on:click={() => { preview = true; previewRevealed = false; }} disabled={!q.statement.trim()}>👁 {$t('q.preview')}</button>
    <a class="btn secondary" href="#/questions">{$t('common.cancel')}</a>
    <button class="btn secondary" on:click={() => { saveAs = 'draft'; save(); }} disabled={saving}>💾 {$t('status.draftsave')}</button>
    {#if me.role === 'admin'}
      <button class="btn" on:click={() => { saveAs = 'published'; save(); }} disabled={saving}>✓ {$t('status.publish')}</button>
    {:else}
      <button class="btn" on:click={() => { saveAs = 'proposed'; save(); }} disabled={saving}>📨 {$t('status.propose')}</button>
    {/if}
  </div>
</div>

{#if preview}
  <div class="pv-bg" on:click|self={() => (preview = false)}>
    <div class="pv">
      <div class="pv-head"><span>👁 {$t('q.preview')} — {$t('q.previewhint')}</span><button class="btn small secondary" on:click={() => (preview = false)}>✕ {$t('common.close')}</button></div>
      <div class="pv-screen">
        <div class="pv-statement">{q.statement}</div>
        {#if q.images?.length}<div class="pv-imgs">{#each q.images as im (im)}<img use:zoomable src={'/images/' + im} alt="" />{/each}</div>{/if}
        <div class="pv-props">
          {#each pOptions as o}
            <div class="pv-prop" class:pv-good={previewRevealed && q.correct.includes(o.i)} class:pv-bad={previewRevealed && !q.correct.includes(o.i)}>
              <span class="pv-letter">{'ABCDE'[o.i]}</span>
              <span style="flex:1">
                {#if o.img}<img class="pv-optimg" use:zoomable src={'/images/' + o.img} alt="" />{/if}
                {#if o.text.trim()}<span style="display:block">{o.text}</span>{/if}
              </span>
            </div>
          {/each}
        </div>
        {#if previewRevealed}
          <div class="pv-explain">
            <b>{$t('play.answer')} : {q.correct.filter(c => pOptions.some(o => o.i === c)).map(c => 'ABCDE'[c]).join(' + ') || '—'}.</b>
            {#if q.explanation}&nbsp;{q.explanation}{/if}
            {#if q.explanationImages?.length}<div class="pv-imgs" style="margin-top:8px">{#each q.explanationImages as im (im)}<img use:zoomable src={'/images/' + im} alt="" />{/each}</div>{/if}
          </div>
        {/if}
      </div>
      <div class="row" style="gap:8px; margin-top:10px; justify-content:center">
        <button class="btn" on:click={() => (previewRevealed = !previewRevealed)}>{previewRevealed ? '🙈 ' + $t('q.previewquestion') : '👁 ' + $t('q.previewreveal')}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .pv-bg { position: fixed; inset: 0; background: rgba(10,20,35,.6); z-index: 950; display: flex; align-items: center; justify-content: center; padding: 14px; }
  .pv { background: var(--bg); border-radius: 14px; max-width: 860px; width: 100%; max-height: 94vh; display: flex; flex-direction: column; padding: 14px 16px; box-shadow: 0 20px 60px rgba(0,0,0,.4); }
  .pv-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; font-weight: 700; font-size: 13.5px; color: var(--ink-dim); }
  .pv-screen { background: var(--proj-bg); color: var(--proj-ink); border-radius: 12px; padding: 22px 26px; overflow: auto; }
  .pv-statement { font-size: 21px; font-weight: 800; line-height: 1.35; margin-bottom: 14px; }
  .pv-imgs { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
  .pv-imgs img { max-height: 140px; max-width: 46%; border-radius: 8px; background: #fff; }
  .pv-props { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
  .pv-prop { display: flex; gap: 10px; align-items: center; background: var(--proj-panel); border: 2px solid transparent; border-radius: 10px; padding: 10px 12px; font-size: 15px; }
  .pv-letter { width: 28px; height: 28px; border-radius: 8px; background: var(--proj-chip); color: var(--proj-chip-ink); display: inline-flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0; }
  .pv-prop.pv-good { border-color: var(--ok); } .pv-prop.pv-good .pv-letter { background: var(--ok); color: var(--ok-ink); }
  .pv-prop.pv-bad { opacity: .45; }
  .pv-optimg { display: block; max-height: 110px; max-width: 100%; border-radius: 8px; background: #fff; margin-bottom: 4px; }
  .pv-explain { margin-top: 14px; background: var(--proj-chip); border-left: 4px solid var(--proj-accent); border-radius: 8px; padding: 10px 14px; line-height: 1.5; font-size: 14.5px; }
  @media (max-width: 640px) { .pv-props { grid-template-columns: 1fr; } }

  .correct-toggle {
    width: 42px; height: 42px; flex-shrink: 0; border-radius: calc(var(--radius) - 3px);
    border: 2px solid var(--border); background: var(--panel); color: var(--ink-dim);
    font-weight: 800; font-size: 15px;
  }
  .correct-toggle.on { background: var(--ok); border-color: var(--ok); color: var(--ok-ink); }
</style>
