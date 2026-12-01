document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const getNum = (id, fallback = 0) => {
    const v = parseFloat(($( id)?.value || '').replace(',', '.'));
    return isFinite(v) ? v : fallback;
  };
  const fmtN = (n, d = 0) => isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '-';
  const fmtM = (n, d = 2) => isFinite(n) ? '$' + fmtN(n, d) : '-';
  const show = id => { const el = $(id); if (el) el.classList.remove('hidden'); };
  const hide = id => { const el = $(id); if (el) el.classList.add('hidden'); };

  const PLATFORMS = [
    { name: 'Napster',       rate: 0.019,   note: 'Highest average rate' },
    { name: 'Tidal',         rate: 0.013,   note: 'Premium subscriber focus' },
    { name: 'Apple Music',   rate: 0.010,   note: 'No free tier' },
    { name: 'YouTube Music', rate: 0.008,   note: 'Paid tier average' },
    { name: 'Deezer',        rate: 0.0064,  note: '' },
    { name: 'Amazon Music',  rate: 0.004,   note: '' },
    { name: 'Spotify',       rate: 0.004,   note: 'Largest user base' },
    { name: 'SoundCloud',    rate: 0.003,   note: 'Fan-powered royalties' },
  ];

  let mode = 'earnings';

  function run() {
    const cutPct = getNum('str-cut', 85);
    if (cutPct <= 0 || cutPct > 100) { hide('str-result'); return; }
    const cut = cutPct / 100;

    if (mode === 'earnings') {
      const streams = getNum('str-streams');
      if (!streams) { hide('str-result'); return; }
      renderEarningsTable(streams, cut);
    } else {
      const target = getNum('str-target');
      if (!target) { hide('str-result'); return; }
      renderStreamsTable(target, cut);
    }
    show('str-result');
  }

  function renderEarningsTable(streams, cut) {
    const rows = PLATFORMS.map(p => ({ ...p, earnings: streams * p.rate * cut }));
    const best = rows[0];
    const spotify = rows.find(r => r.name === 'Spotify');
    const container = $('str-table-container');

    let html = `<div class="responsive-table"><table>
      <thead><tr>
        <th>Platform</th>
        <th>Rate per 1K streams</th>
        <th>Your earnings</th>
        <th>Annual (×12 months)</th>
      </tr></thead><tbody>`;

    for (const r of rows) {
      const isBest = r.name === best.name;
      html += `<tr${isBest ? ' class="str-row-best"' : ''}>
        <td><strong>${r.name}</strong>${r.note ? ' <span class="str-note">' + r.note + '</span>' : ''}${isBest ? ' ★' : ''}</td>
        <td>$${fmtN(r.rate * 1000, 2)}</td>
        <td>${fmtM(r.earnings)}</td>
        <td>${fmtM(r.earnings * 12)}</td>
      </tr>`;
    }

    html += `</tbody></table></div>`;

    html += `<div class="str-summary">
      <div class="str-sum-card">
        <div class="str-sum-label">Highest payout</div>
        <div class="str-sum-val str-sum-green">${best.name}: ${fmtM(best.earnings)}</div>
      </div>
      <div class="str-sum-card">
        <div class="str-sum-label">On Spotify</div>
        <div class="str-sum-val">${fmtM(spotify.earnings)} (${fmtN(streams)} streams)</div>
      </div>
      <div class="str-sum-card">
        <div class="str-sum-label">Tidal vs. Spotify</div>
        <div class="str-sum-val">${fmtN((PLATFORMS.find(p => p.name === 'Tidal').rate / PLATFORMS.find(p => p.name === 'Spotify').rate), 1)}x more per stream on Tidal</div>
      </div>
    </div>`;

    html += `<p class="str-disclaimer">Rates are industry averages. Actual payouts vary by listener country, subscription tier, and monthly platform revenue pool.</p>`;

    container.innerHTML = html;
  }

  function renderStreamsTable(target, cut) {
    const rows = PLATFORMS.map(p => ({ ...p, streamsNeeded: Math.ceil(target / (p.rate * cut)) }));
    const best = rows[0];
    const spotify = rows.find(r => r.name === 'Spotify');
    const container = $('str-table-container');

    let html = `<div class="responsive-table"><table>
      <thead><tr>
        <th>Platform</th>
        <th>Rate per 1K streams</th>
        <th>Streams needed</th>
        <th>At 10K streams/month</th>
      </tr></thead><tbody>`;

    for (const r of rows) {
      const isBest = r.name === best.name;
      const months = r.streamsNeeded / 10000;
      const monthsText = months < 1 ? '< 1 month' : fmtN(months, 1) + ' months';
      html += `<tr${isBest ? ' class="str-row-best"' : ''}>
        <td><strong>${r.name}</strong>${r.note ? ' <span class="str-note">' + r.note + '</span>' : ''}${isBest ? ' ★' : ''}</td>
        <td>$${fmtN(r.rate * 1000, 2)}</td>
        <td>${fmtN(r.streamsNeeded)}</td>
        <td>${monthsText}</td>
      </tr>`;
    }

    html += `</tbody></table></div>`;

    html += `<div class="str-summary">
      <div class="str-sum-card">
        <div class="str-sum-label">Fewest streams needed</div>
        <div class="str-sum-val str-sum-green">${best.name}: ${fmtN(best.streamsNeeded)}</div>
      </div>
      <div class="str-sum-card">
        <div class="str-sum-label">On Spotify</div>
        <div class="str-sum-val">${fmtN(spotify.streamsNeeded)} streams</div>
      </div>
      <div class="str-sum-card">
        <div class="str-sum-label">Spotify threshold note</div>
        <div class="str-sum-val">1,000 streams/year minimum before Spotify pays</div>
      </div>
    </div>`;

    html += `<p class="str-disclaimer">Rates are industry averages. Actual payouts vary by listener country, subscription tier, and monthly platform revenue pool.</p>`;

    container.innerHTML = html;
  }

  document.querySelectorAll('.str-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.str-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      if (mode === 'earnings') {
        show('str-streams-wrap');
        hide('str-target-wrap');
      } else {
        hide('str-streams-wrap');
        show('str-target-wrap');
      }
      run();
    });
  });

  $('str-streams')?.addEventListener('input', run);
  $('str-target')?.addEventListener('input', run);
  $('str-cut')?.addEventListener('input', run);
});
