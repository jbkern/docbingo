<script>
  /* Historique des mises à jour — réservé aux personnes connectées (route du shell). */
  import { t, lang } from '../lib/i18n.js';
  import { CHANGELOG } from '../lib/changelog.js';
  const fmtDate = (d, l) => new Date(d + 'T12:00:00').toLocaleDateString(l === 'en' ? 'en-GB' : l === 'de' ? 'de-CH' : 'fr-CH', { year: 'numeric', month: 'long', day: 'numeric' });
</script>

<div class="row" style="margin-bottom:6px">
  <h1 class="grow">🗒️ {$t('changelog.title')}</h1>
</div>
<p class="muted" style="margin-bottom:16px; line-height:1.5">{$t('changelog.help')}</p>

<div class="timeline">
  {#each CHANGELOG as e, i}
    <div class="entry" class:latest={i === 0}>
      <div class="vhead">
        <span class="vbadge">v{e.v}</span>
        <span class="muted">{fmtDate(e.date, $lang)}</span>
        {#if i === 0}<span class="newtag">{$t('changelog.latest')}</span>{/if}
      </div>
      <ul>
        {#each (e[$lang] || e.fr) as item}<li>{item}</li>{/each}
      </ul>
    </div>
  {/each}
</div>

<style>
  .timeline { max-width: 820px; display: flex; flex-direction: column; gap: 14px; }
  .entry { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 18px; }
  .entry.latest { border-color: var(--accent); box-shadow: var(--shadow); }
  .vhead { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .vbadge { background: var(--accent); color: var(--accent-ink); border-radius: 999px; padding: 3px 12px; font-weight: 800; font-size: 13px; }
  .newtag { background: var(--accent-2); color: var(--accent-2-ink); border-radius: 999px; padding: 2px 9px; font-weight: 800; font-size: 11px; }
  ul { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; }
  li { line-height: 1.5; font-size: 14px; }
</style>
