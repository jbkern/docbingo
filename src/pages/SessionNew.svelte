<script>
  import { onMount } from 'svelte';
  import { t } from '../lib/i18n.js';
  import { api } from '../lib/api.js';
  import { takeSessionSelection, keepSelectionForEdit } from '../lib/selection.js';

  let allTags = [];
  let name = '';
  let mode = 'random';            // 'random' | 'theme' | 'selection' (questions cochées dans la banque)
  let selectionIds = [];          // sélection manuelle transmise par la banque de questions
  let tags = [];
  let tagLogic = 'or';
  let sizing = 'count';           // 'count' | 'duration'
  let questionCount = 30;
  let durationMin = 45;
  let secondsPerQuestion = 60;
  let participants = 20;
  let marking = 'correct';
  let afterBingoDefault = 'continue';
  let ranking = 'podium';       // podium (3 premiers) | full (classement complet) | none (aucun)
  let excludeRecent = false;
  let gridSize = 0;               // 0 = auto (recommended)
  let notes = '';
  let difficultyMode = 'any';
  let spaced = false;
  let participation = 'mixed';   // paper | digital | mixed
  let thematic = false;
  let thematicTags = [];
  let sounds = true;
  let animations = true;
  let plan = null;
  let planning = false;
  let creating = false;
  let error = '';

  onMount(async () => {
    const sel = takeSessionSelection();
    if (sel) { selectionIds = sel; mode = 'selection'; }
    allTags = await api.get('/api/tags'); refreshPlan();
  });
  function setMode(m) {
    // une difficulté fixe filtrerait la sélection manuelle : sans objet dans ce mode
    if (m === 'selection' && ['1', '2', '3'].includes(difficultyMode)) difficultyMode = 'any';
    mode = m; refreshPlan();
  }

  function toggleTag(n) {
    tags = tags.includes(n) ? tags.filter(x => x !== n) : [...tags, n];
    refreshPlan();
  }

  let planTimer;
  function refreshPlan() {
    clearTimeout(planTimer);
    planTimer = setTimeout(async () => {
      planning = true;
      try {
        plan = await api.post('/api/sessions/plan', {
          tags: mode === 'theme' ? tags : [],
          logic: tagLogic,
          questionIds: mode === 'selection' ? selectionIds : null,
          count: sizing === 'count' ? questionCount : null,
          durationMin: sizing === 'duration' ? durationMin : null,
          secondsPerQuestion, marking, excludeRecent: mode === 'selection' ? false : excludeRecent, participants, difficultyMode,
          thematicTags: thematic ? thematicTags : []
        });
      } catch (e) { plan = null; }
      planning = false;
    }, 350);
  }

  $: effectiveGrid = gridSize || plan?.recommended || 4;
  // une grille k×k a besoin d'au moins k² questions (sinon ses lignes seraient incomplètes)
  $: gridTooBig = !!plan && plan.questionCount < effectiveGrid * effectiveGrid;
  $: alertsBlocking = plan?.alerts?.some(a => a.type === 'not_enough_questions') || gridTooBig || (thematic && thematicTags.length !== effectiveGrid);

  async function create() {
    error = '';
    creating = true;
    try {
      const s = await api.post('/api/sessions', {
        name,
        params: {
          mode, tags: mode === 'theme' ? tags : [], tagLogic,
          ...(mode === 'selection' ? { questionIds: selectionIds } : {}),
          questionCount: plan.questionCount, secondsPerQuestion,
          participants, gridSize: effectiveGrid, marking, afterBingoDefault, ranking,
          excludeRecent: mode === 'selection' ? false : excludeRecent, reservePct: 10, notes: notes.trim() || null, sounds, animations, difficultyMode,
          spaced, thematic: thematic && thematicTags.length === effectiveGrid, thematicTags: thematic ? thematicTags : [], participation
        }
      });
      location.hash = '#/session/' + s.id;
    } catch (e) { error = e.message; }
    creating = false;
  }

  function toggleThematicTag(n) {
    thematicTags = thematicTags.includes(n) ? thematicTags.filter(x => x !== n) : (thematicTags.length < effectiveGrid ? [...thematicTags, n] : thematicTags);
    refreshPlan();
  }
  function alertText(a) {
    if (a.type === 'thematic_tag_short') return $t('snew.alert.thematic', { t: a.tag, n: a.available });
    if (a.type === 'not_enough_questions') return $t('snew.alert.notenough', { a: a.available, n: a.needed });
    if (a.type === 'incomplete_questions') return $t('snew.alert.incomplete', { n: a.ids.length });
    if (a.type === 'few_questions_for_grid') return $t('snew.alert.fewq', { k: a.gridSize });
    if (a.type === 'case_excluded') return $t(a.manual ? 'snew.alert.casepartial' : 'snew.alert.caseexcluded', { t: a.title, m: a.matched, n: a.total });
    if (a.type === 'selection_unavailable') return $t('snew.alert.selunavailable', { n: a.n });
    if (a.type === 'thematic_cases') return $t('snew.alert.themcases');
    return JSON.stringify(a);
  }
</script>

<div class="row" style="margin-bottom:16px">
  <a href="#/sessions" class="muted" style="text-decoration:none">← {$t('sessions.title')}</a>
</div>
<h1 style="margin-bottom:16px">{$t('sessions.new')}</h1>

{#if error}<div class="alert error" style="margin-bottom:14px">⚠️ {error}</div>{/if}

<div style="display:grid; grid-template-columns: 1.4fr 1fr; gap:16px; align-items:start">
  <div class="card" style="display:flex; flex-direction:column; gap:18px">
    <div>
      <label for="nm">{$t('snew.name')} *</label>
      <input id="nm" bind:value={name} placeholder={$t('snew.nameph')} />
    </div>

    <div>
      <label>{$t('snew.selection')}</label>
      <div class="row" style="gap:8px">
        {#if selectionIds.length}
          <button class="btn small" class:secondary={mode !== 'selection'} on:click={() => setMode('selection')}>🎯 {$t('snew.manual')} ({selectionIds.length})</button>
        {/if}
        <button class="btn small" class:secondary={mode !== 'random'} on:click={() => setMode('random')}>🎲 {$t('snew.random')}</button>
        <button class="btn small" class:secondary={mode !== 'theme'} on:click={() => setMode('theme')}># {$t('snew.bytheme')}</button>
        {#if mode !== 'selection'}
          <label class="row" style="gap:6px; margin:0; text-transform:none; font-size:13px; width:auto">
            <input type="checkbox" bind:checked={excludeRecent} on:change={refreshPlan} style="width:auto" /> {$t('snew.excluderecent')}
          </label>
        {/if}
      </div>
      {#if mode === 'selection'}
        <div class="muted" style="margin-top:8px; line-height:1.5">{$t('snew.manualdesc', { n: selectionIds.length })}
          <a href="#/questions" on:click={() => keepSelectionForEdit(selectionIds)}>{$t('snew.manualedit')}</a></div>
      {/if}
      {#if mode === 'theme'}
        <div class="row" style="gap:6px; margin-top:10px">
          {#each allTags as tag}
            <button class="tag" style="border:none;cursor:pointer" style:outline={tags.includes(tag.name) ? '2.5px solid var(--accent-2)' : 'none'}
              on:click={() => toggleTag(tag.name)}>#{tag.name} <span style="font-size:11px">{tag.count}</span></button>
          {/each}
          {#if !allTags.length}<span class="muted">{$t('snew.notags')}</span>{/if}
        </div>
        {#if tags.length > 1}
          <select bind:value={tagLogic} on:change={refreshPlan} style="width:auto; margin-top:8px">
            <option value="or">{$t('logic.or')}</option>
            <option value="and">{$t('logic.and')}</option>
          </select>
        {/if}
      {/if}
    </div>

    <div>
      <label>{$t('snew.sizing')}</label>
      {#if mode !== 'selection'}
        <div class="row" style="gap:8px; margin-bottom:10px">
          <button class="btn small" class:secondary={sizing !== 'count'} on:click={() => { sizing = 'count'; refreshPlan(); }}>{$t('snew.bycount')}</button>
          <button class="btn small" class:secondary={sizing !== 'duration'} on:click={() => { sizing = 'duration'; refreshPlan(); }}>{$t('snew.byduration')}</button>
        </div>
      {/if}
      <div class="row">
        {#if mode === 'selection'}
          <div><label for="qm" style="text-transform:none">{$t('snew.qcount')}</label>
            <input id="qm" type="number" value={plan?.questionCount ?? selectionIds.length} disabled style="width:100px" /></div>
        {:else if sizing === 'count'}
          <div><label for="qc" style="text-transform:none">{$t('snew.qcount')}</label>
            <input id="qc" type="number" min="5" max="200" bind:value={questionCount} on:input={refreshPlan} style="width:100px" /></div>
        {:else}
          <div><label for="dm" style="text-transform:none">{$t('snew.duration')}</label>
            <input id="dm" type="number" min="10" max="240" bind:value={durationMin} on:input={refreshPlan} style="width:100px" /></div>
        {/if}
        <div><label for="spq" style="text-transform:none">{$t('snew.timeperq')}</label>
          <input id="spq" type="number" min="10" max="600" step="5" bind:value={secondsPerQuestion} on:input={refreshPlan} style="width:100px" /></div>
        <div><label for="pp" style="text-transform:none">{$t('snew.participants')}</label>
          <input id="pp" type="number" min="1" max="500" bind:value={participants} on:input={refreshPlan} style="width:100px" /></div>
      </div>
    </div>

    <div>
      <label>{$t('snew.difficulty')}</label>
      <div class="row" style="gap:6px">
        {#each (mode === 'selection' ? ['any', 'balanced', 'progressive'] : ['any', 'balanced', 'progressive', '1', '2', '3']) as m}
          <button class="btn small" class:secondary={difficultyMode !== m} on:click={() => { difficultyMode = m; refreshPlan(); }}>{$t('diffmode.' + m)}</button>
        {/each}
      </div>
      {#if plan?.byDifficulty}
        <div class="muted" style="margin-top:6px">{$t('diff.1')} : {plan.byDifficulty[1]} · {$t('diff.2')} : {plan.byDifficulty[2]} · {$t('diff.3')} : {plan.byDifficulty[3]} — {$t('snew.caseshint')}</div>
      {/if}
    </div>

    <div>
      <label>{$t('snew.participation')}</label>
      <div class="row" style="gap:8px">
        <button class="btn small" class:secondary={participation !== 'mixed'} on:click={() => (participation = 'mixed')}>🖨️📱 {$t('part.mixed')}</button>
        <button class="btn small" class:secondary={participation !== 'paper'} on:click={() => (participation = 'paper')}>🖨️ {$t('part.paper')}</button>
        <button class="btn small" class:secondary={participation !== 'digital'} on:click={() => (participation = 'digital')}>📱 {$t('part.digital')}</button>
      </div>
      <div class="muted" style="margin-top:6px">{$t('part.' + participation + '.desc')}</div>
    </div>

    <div>
      <label>{$t('snew.marking')}</label>
      <div class="row" style="gap:8px">
        <button class="btn small" class:secondary={marking !== 'correct'} on:click={() => { marking = 'correct'; refreshPlan(); }}>🎓 {$t('mark.correct')}</button>
        <button class="btn small" class:secondary={marking !== 'luck'} on:click={() => { marking = 'luck'; refreshPlan(); }}>🍀 {$t('mark.luck')}</button>
      </div>
      <div class="muted" style="margin-top:6px">
        {marking === 'correct' ? $t('snew.markcorrectdesc') : $t('snew.markluckdesc')}
      </div>
    </div>

    <div>
      <label>{$t('snew.afterbingo')}</label>
      <div class="row" style="gap:8px">
        <button class="btn small" class:secondary={afterBingoDefault !== 'continue'} on:click={() => (afterBingoDefault = 'continue')}>{$t('snew.continue')}</button>
        <button class="btn small" class:secondary={afterBingoDefault !== 'stop'} on:click={() => (afterBingoDefault = 'stop')}>{$t('snew.stop')}</button>
      </div>
    </div>

    {#if participation !== 'paper'}
      <div>
        <label>{$t('snew.ranking')}</label>
        <div class="row" style="gap:8px; flex-wrap:wrap">
          <button class="btn small" class:secondary={ranking !== 'podium'} on:click={() => (ranking = 'podium')}>🥇 {$t('rank.podium')}</button>
          <button class="btn small" class:secondary={ranking !== 'full'} on:click={() => (ranking = 'full')}>📋 {$t('rank.full')}</button>
          <button class="btn small" class:secondary={ranking !== 'none'} on:click={() => (ranking = 'none')}>🚫 {$t('rank.none')}</button>
        </div>
        <div class="muted" style="margin-top:6px">{$t('rank.' + ranking + '.desc')}</div>
      </div>
    {/if}

    <div>
      <label>{$t('snew.gridsize')}</label>
      <div class="row" style="gap:8px">
        <button class="btn small" class:secondary={gridSize !== 0} on:click={() => (gridSize = 0)}>{$t('snew.auto')}{plan?.recommended ? ` (${plan.recommended}×${plan.recommended})` : ''}</button>
        {#each [3, 4, 5] as k}
          <button class="btn small" class:secondary={gridSize !== k} on:click={() => (gridSize = k)}>{k}×{k}</button>
        {/each}
      </div>
    </div>

    <div>
      <label class="row" style="gap:8px; text-transform:none; font-size:14px; width:auto; margin:0 0 6px">
        <input type="checkbox" bind:checked={spaced} style="width:auto" /> 🔁 {$t('snew.spaced')}
      </label>
      <div class="muted">{$t('snew.spacedhint')}</div>
    </div>

    <div>
      <label class="row" style="gap:8px; text-transform:none; font-size:14px; width:auto; margin:0 0 6px">
        <input type="checkbox" bind:checked={thematic} on:change={refreshPlan} style="width:auto" /> 🎨 {$t('snew.thematic')}
      </label>
      <div class="muted">{$t('snew.thematichint', { k: effectiveGrid })}</div>
      {#if thematic}
        <div class="row" style="gap:6px; margin-top:8px">
          {#each allTags as tag}
            <button class="tag" style="border:none;cursor:pointer" style:outline={thematicTags.includes(tag.name) ? '2.5px solid var(--accent-2)' : 'none'}
              on:click={() => toggleThematicTag(tag.name)}>{thematicTags.indexOf(tag.name) >= 0 ? (thematicTags.indexOf(tag.name) + 1) + '. ' : ''}#{tag.name} <span style="font-size:11px">{tag.count}</span></button>
          {/each}
        </div>
        <div class="muted" style="margin-top:6px">{thematicTags.length} / {effectiveGrid} — {$t('snew.thematicorder')}</div>
      {/if}
    </div>

    <div class="row" style="gap:26px">
      <label class="row" style="gap:8px; text-transform:none; font-size:14px; width:auto; margin:0">
        <input type="checkbox" bind:checked={sounds} style="width:auto" /> {$t('snew.sounds')}
      </label>
      <label class="row" style="gap:8px; text-transform:none; font-size:14px; width:auto; margin:0">
        <input type="checkbox" bind:checked={animations} style="width:auto" /> {$t('snew.animations')}
      </label>
    </div>

    <div>
      <label for="nt">{$t('snew.notes')}</label>
      <textarea id="nt" rows="2" bind:value={notes} placeholder={$t('snew.notesph')}></textarea>
    </div>
  </div>

  <div style="display:flex; flex-direction:column; gap:12px">
    <div class="card">
      <h2 style="margin-bottom:12px">{$t('snew.preview')}</h2>
      {#if planning || !plan}
        <div class="muted">{$t('snew.calc')}</div>
      {:else}
        <div class="preview-lines">
          <div><b>{plan.questionCount}</b> {$t('sessions.qword')} · <b>{plan.available}</b> {$t('snew.available')}</div>
          <div>{$t('snew.estduration')} : <b>≈ {plan.estimatedMinutes} min</b></div>
          <div>{$t('snew.grid')} : <b>{effectiveGrid}×{effectiveGrid}</b> {#if !gridSize}<span class="muted">{$t('snew.recommended')}</span>{/if}</div>
          <div>{$t('snew.gridsgen')} : <b>{participants + Math.max(2, Math.ceil(participants * 0.1))}</b> <span class="muted">{$t('snew.reserve')}</span></div>
          {#if plan.simulations?.[effectiveGrid]?.median}
            <div>{$t('snew.firstbingo')} <b>{plan.simulations[effectiveGrid].median}</b> / {plan.questionCount}</div>
          {/if}
        </div>
      {/if}
    </div>

    {#if gridTooBig}
      <div class="alert error">⚠️ {$t('snew.alert.gridtoobig', { k: effectiveGrid, n: effectiveGrid * effectiveGrid, a: plan.questionCount })}</div>
    {/if}
    {#if plan?.alerts?.length}
      {#each plan.alerts as a}
        <div class="alert {a.type === 'not_enough_questions' ? 'error' : 'warn'}">⚠️ {alertText(a)}</div>
      {/each}
    {:else if plan && !gridTooBig}
      <div class="alert ok">✓ {$t('snew.allgreen')}</div>
    {/if}

    <button class="btn" style="width:100%; justify-content:center; padding:14px"
      disabled={!name.trim() || alertsBlocking || creating || !plan} on:click={create}>
      {creating ? $t('snew.creating') : $t('snew.create')}
    </button>
  </div>
</div>

<style>
  .preview-lines { display: flex; flex-direction: column; gap: 8px; font-size: 14.5px; }
  @media (max-width: 860px) { div[style*="grid-template-columns"] { display: flex !important; flex-direction: column; } }
</style>
