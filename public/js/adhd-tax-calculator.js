document.addEventListener('DOMContentLoaded', () => {
  const TOP_CURRENCIES = ['USD','EUR','GBP','DKK','NOK','SEK','CHF','JPY','AUD','CAD','NZD','CNY','INR','HKD','SGD','BRL','MXN','KRW','MYR','THB','IDR','ZAR','TRY','PLN','CZK','HUF','ILS','PHP','RON','ISK'];
  const CURRENCY_SYMBOLS = { USD:'$', EUR:'€', GBP:'£', JPY:'¥', AUD:'A$', CAD:'C$', CHF:'Fr', DKK:'DKK', NOK:'NOK', SEK:'SEK', NZD:'NZ$', CNY:'¥', INR:'₹', HKD:'HK$', SGD:'S$', BRL:'R$', MXN:'$', KRW:'₩', MYR:'RM', THB:'฿', IDR:'Rp', ZAR:'R', TRY:'₺', PLN:'zł', CZK:'Kč', HUF:'Ft', ILS:'₪', PHP:'₱', RON:'lei', ISK:'kr' };

  const FX = { USD:1, EUR:0.92, GBP:0.79, DKK:6.9, NOK:10.6, SEK:10.5, CHF:0.9, JPY:150, AUD:1.53, CAD:1.36, NZD:1.67, CNY:7.2, INR:83, HKD:7.8, SGD:1.34, BRL:5.0, MXN:17, KRW:1330, MYR:4.7, THB:35, IDR:15600, ZAR:18.5, TRY:30, PLN:4.0, CZK:22.5, HUF:360, ILS:3.7, PHP:56, RON:4.6, ISK:138 };

  function detectCurrency() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz.startsWith('America/')) return 'USD';
      if (tz === 'Europe/London') return 'GBP';
      if (tz === 'Europe/Copenhagen') return 'DKK';
      if (tz === 'Europe/Oslo') return 'NOK';
      if (tz === 'Europe/Stockholm') return 'SEK';
      if (tz === 'Europe/Zurich' || tz === 'Europe/Bern') return 'CHF';
      if (tz.startsWith('Europe/')) return 'EUR';
      if (tz === 'Asia/Tokyo') return 'JPY';
      if (tz.startsWith('Australia/')) return 'AUD';
      if (tz.startsWith('Pacific/Auckland') || tz === 'Pacific/Chatham') return 'NZD';
      if (tz === 'Asia/Singapore') return 'SGD';
      if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'INR';
      if (tz === 'Asia/Shanghai' || tz === 'Asia/Hong_Kong') return 'CNY';
      if (tz === 'Asia/Seoul') return 'KRW';
      if (tz === 'America/Sao_Paulo' || tz === 'America/Fortaleza') return 'BRL';
      if (tz === 'America/Mexico_City') return 'MXN';
    } catch (e) {}
    return 'USD';
  }

  const categories = [
    { id: 'atx-late-fees',      label: 'Late fees & interest' },
    { id: 'atx-subscriptions',  label: 'Unused subscriptions' },
    { id: 'atx-duplicate',      label: 'Replacing lost items' },
    { id: 'atx-impulse',        label: 'Impulse purchases' },
    { id: 'atx-groceries',      label: 'Food waste' },
    { id: 'atx-appointments',   label: 'Missed appointments' },
    { id: 'atx-shipping',       label: 'Expedited shipping' },
  ];

  const resultEl = document.getElementById('atx-result');
  const currencySelect = document.getElementById('atx-currency');

  const detected = detectCurrency();
  TOP_CURRENCIES.forEach(c => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    if (c === detected) o.selected = true;
    currencySelect.appendChild(o);
  });

  function getSymbol() {
    const rawSym = CURRENCY_SYMBOLS[currencySelect.value] || currencySelect.value;
    return rawSym.length <= 2 ? rawSym : rawSym + ' ';
  }

  function updateSymbols() {
    const sym = getSymbol();
    document.querySelectorAll('.atx-sym').forEach(el => { el.textContent = sym; });
  }

  updateSymbols();

  categories.forEach(cat => {
    const el = document.getElementById(cat.id);
    if (el) {
      el.addEventListener('input', calculate);
      el.addEventListener('change', calculate);
    }
  });

  currencySelect.addEventListener('change', () => {
    updateSymbols();
    calculate();
  });

  function fmt(n) {
    return getSymbol() + Math.round(n).toLocaleString('en-US');
  }

  function comparison(total) {
    const rate = FX[currencySelect.value] || 1;
    const usd = total / rate;
    const lo = fmt(1000 * rate);
    const hi = fmt(3000 * rate);
    if (usd < 500)  return 'below average - most adults with ADHD report ' + lo + '+ per year';
    if (usd < 1000) return 'approaching the typical range for adults with ADHD (' + lo + '-' + hi + '/yr)';
    if (usd < 2000) return 'within the typical range for adults with ADHD (' + lo + '-' + hi + '/yr)';
    if (usd < 3500) return 'above average for adults with ADHD';
    return 'significantly above average - tackle the highest categories first';
  }

  function calculate() {
    const values = categories.map(cat => {
      const el = document.getElementById(cat.id);
      return { label: cat.label, value: parseFloat(el ? el.value : 0) || 0 };
    });

    const total = values.reduce((s, v) => s + v.value, 0);
    if (total <= 0) { resultEl.innerHTML = ''; return; }

    const nonZero = values.filter(v => v.value > 0).sort((a, b) => b.value - a.value);
    const topCat = nonZero[0];

    const breakdown = nonZero.map(v => {
      const pct = Math.round(v.value / total * 100);
      return '<div class="atx-bd-row">' +
        '<span class="atx-bd-label">' + v.label + '</span>' +
        '<span class="atx-bd-right">' +
          '<span class="atx-bd-pct">' + pct + '%</span>' +
          '<span class="atx-bd-val">' + fmt(v.value) + '/yr</span>' +
        '</span>' +
      '</div>';
    }).join('');

    resultEl.innerHTML =
      '<div class="atx-result-main">' +
        '<div class="atx-rl">Your annual ADHD tax</div>' +
        '<div class="atx-rv">' + fmt(total) + '</div>' +
        '<div class="atx-rs">' + comparison(total) + '</div>' +
      '</div>' +
      '<div class="atx-grid">' +
        '<div class="atx-block"><div class="atx-rl">5-year cost</div><div class="atx-rv2">' + fmt(total * 5) + '</div></div>' +
        '<div class="atx-block"><div class="atx-rl">10-year cost</div><div class="atx-rv2">' + fmt(total * 10) + '</div></div>' +
        '<div class="atx-block"><div class="atx-rl">Biggest category</div><div class="atx-rv2 atx-rv2-sm">' + (topCat ? topCat.label : '-') + '</div></div>' +
      '</div>' +
      '<div class="atx-breakdown">' +
        '<div class="atx-bd-title">Cost breakdown</div>' +
        breakdown +
      '</div>';
  }

  calculate();
});
