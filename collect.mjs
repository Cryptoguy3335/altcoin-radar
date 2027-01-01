// Meme Radar: collects trending meme coins and projects on Solana, Robinhood Chain, Ethereum, Base and BNB Chain and saves them in data.json.
// GitHub runs this every hour. Holder growth comes from the counts saved by earlier runs.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = 'data.json', TRACK = 'track.json', NOW = Date.now(), MIN = 6e4, HOUR = 36e5, DAY = 864e5, BUDGET = 26 * MIN;
const NET = { sol: 'solana', rh: 'robinhood', eth: 'eth', base: 'base', bsc: 'bsc' }, EVM = { rh: 4663, eth: 1, base: 8453, bsc: 56 }, PERIODS = [1, 6, 24], KEYS = ['h1', 'h6', 'h24'];
const GT = 'https://api.geckoterminal.com/api/v2/networks/';
const LIMIT = { liq: 25e3, creator: 50, top: 80, wallets: 50, coins: 32 };

// Left out of both lists: stablecoins, wrapped and staked coins, coins of other networks, shares.
const SKIP = new Set(('SOL WSOL ETH WETH BTC WBTC CBBTC TBTC LBTC XBTC ZBTC USDC USDT USDG USDS USDE PYUSD USD1 USDD DAI FDUSD EURC EUROC USDY USDC.E SYRUPUSDC JLP JITOSOL MSOL BSOL JUPSOL INF STSOL BNSOL DSOL HSOL CBETH WSTETH RETH WEETH STETH ' +
  'ZEC ARB LINK UNI AAVE HYPE BNB XRP TRX METH CMETH EZETH RSETH FRXETH SFRXETH OSETH WBETH EBTC SOLVBTC PUFETH CRVUSD GHO FRAX FRXUSD SUSDE SUSDS USDTB RLUSD USD0 TUSD LUSD BOLD DOLA GUSD USDP EURCV SYRUPUSDT PAXG XAUT').split(' '));
// Coins of other networks that are traded as a copy on Base and BNB Chain.
const PEG = new Set('ADA AVAX LTC BCH DOT ATOM FIL ETC NEAR SUI TON DOGE SHIB BTCB WBNB SNBNB SLISBNB ASBNB USDBC LISUSD VAI USDF'.split(' '));
const skipped = c => SKIP.has(c.t.toUpperCase()) || (c.ch === 'base' || c.ch === 'bsc') && PEG.has(c.t.toUpperCase());
// Established projects, always read, with their exact address and theme. Without a network it is Solana or Ethereum.
const KNOWN = Object.fromEntries(`JUP Finance JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN
RAY Finance 4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R
JTO Finance jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL
PYTH Infrastructure HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3
ORCA Finance orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE
KMNO Finance KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS
DRIFT Finance DriFtupJYLTosbwoN8koMbEYSx54aFAVLddWsbksjwg7
HNT Infrastructure hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux
RENDER AI rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof
W Infrastructure 85VBFQZC9TZkfaptBWjvUw7YbZjy52A6mjtPGjstQAmQ
MET Finance METvsvVRapdj9cFLzq4Tr43xK4tAjQfwX76z3n6mWQL
PUMP Finance pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn
GRASS AI Grass7B4RdKfBCjTKgSqnXkqjwiGvQyFbuSCUJr3XXjs
IO AI BZLbGTNCSFfoth2GYDtwr7e4imWzpR5jqcUuGEwr646K
VIRTUAL AI 3iQL8BFS2vE7mww4ehAqQHAsbmRNCrPxizWAT2Zfyr9y
NOS AI nosXBVoaCTtYdLvKY6Csb4AC8JCdQKKAaWYtx2ZMoo7
GRIFFAIN AI KENJSUYLASHUMfHyy5o4Hp2FdNqZg1AsUPhfH2kYvEP
HONEY Infrastructure 4vMsoUT2BWatFweudnQM1xedRLfJgJ7hswhcpz4xgBTy
ZEUS Infrastructure ZEUS1aR7aX8DFFJf5QjWj2ftDDdNTroMNGo8YoQm3Gq
CLOUD Finance CLoUDKc4Ane7HeQcPpE3YHnznRxhMimJ4MyaUqyHFzAu
UNI Finance 0x1f9840a85d5af5bf1d1762f925bdaddc4201f984
LINK Infrastructure 0x514910771af9ca656af840dff83e8264ecf986ca
AAVE Finance 0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9
LDO Finance 0x5a98fcbea516cf06857215779fd812ca3bef1b32
ENA Finance 0x57e114b691db790c35207b2e685d4a43181e6061
ONDO Finance 0xfaba6f8e4a5e8ab82f62fe7c39859fa577269be3
PENDLE Finance 0x808507121b80c02388fad14726482e061b8da827
MORPHO Finance 0x58d97b57bb95320f9a05dc918aef65434969c2b2
ETHFI Finance 0xfe0c30065b384f05761f15d0cc899d4f9f9cc0eb
ENS Infrastructure 0xc18360217d8f7ab5e7c516566761ea12ce7f9d72
GRT Infrastructure 0xc944e90c64b2c07662a292be6244bdf05cda44a7
EIGEN Infrastructure 0xec53bf9167f50cdeb3ae105f56099aaab9061f83
WLD AI 0x163f8c2467924be0ae7b5347228cabf260318753
FET AI 0xaea46a60368a7bd060eec7df8cba43b7ef41ad85
RNDR AI 0x6de037ef9ad2725eb40118bb1702ebb27e4aeb24
LPT AI 0x58b6a8a3302369daec383334672404ee733ab239
wTAO AI 0x77e06c9eccf2e797fd462a92b6d7642ef85b0a44
VIRTUAL AI 0x44ff8620b8ca30902395a7bd3f2407e1a091bf73
$PAAL AI 0x14fee680690900ba0cccfc76ad70fd1b95d10e16
AERO Finance 0x940181a94a35a4569e4529a3cdfb74e38fd98631 base
VIRTUAL AI 0x0b3e328455c4059eeb9e3f84b5543f74e24e7e1b base
MORPHO Finance 0xbaa5cc21fd487b8fcc2f632f3f4e8d37262a0842 base
VVV AI 0xacfe6019ed1a7dc6f7b508c02d1b04ec88cc21bf base
ZORA Infrastructure 0x1111111111166b7fe7bd91427724b487980afc69 base
AIXBT AI 0x4f9fd6be4a90f2620860d680c0d4d5fb53d1a825 base
CAKE Finance 0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82 bsc
ASTER Finance 0x000ae314e2a2172a039b26378814c252734f556a bsc
TWT Infrastructure 0x4b0f1812e5df2a09796481ff14017e6005508003 bsc
XVS Finance 0xcf6bb5389c92bdda8a3747ddb454cb7a64626c63 bsc`.split(/\s*\n/).map(l => l.split(' ')).map(([t, th, a, ch]) => [a, { t, th, ch: ch || (a.startsWith('0x') ? 'eth' : 'sol') }]));
const KNOWN_T = { sol: 'JUP RAY JTO PYTH ORCA KMNO DRIFT HNT RENDER MET PUMP'.split(' '), eth: 'LDO ENA ONDO PENDLE MORPHO ETHFI ENS EIGEN WLD FET RNDR WTAO'.split(' '), base: 'VIRTUAL MORPHO VVV ZORA AIXBT'.split(' '), bsc: 'CAKE ASTER TWT XVS'.split(' ') };
const isFake = c => !!KNOWN_T[c.ch]?.includes(c.t.toUpperCase()) && !KNOWN[c.address];

// Meme ("m") or project ("p"): clear meme words first, then signs of a product; without signs it is a meme.
const MEME = /\bmemes?\b|\bmeme ?coins?\b|community[- ](driven|led) (meme|crypto|token|coin)|\bsatire\b|\bmascot\b/i;
const PRODUCT = /\b(protocol|platform|infrastructure|api|sdk|inference|launchpad|router|engine|decentrali[sz]ed|marketplace|devnet|mainnet|compute|neocloud|lending|lender|cdp|exchange|privacy|private payments?|software|developers|payment (network|layer)|oracle|validators?|middleware|open[- ]source|trading (bot|ecosystem|terminal)|web3 ecosystem)\b/i;
const PRODUCT_CAT = /^(ai|artificial intelligence.*|ai agents?|ai applications?|defi|wallet|depin|rwa|real world assets.*|infrastructure|privacy|dex|decentralized .*|lending.*|oracle|storage|gaming|gamefi|payment.*|launchpad)$/i;
const kindOf = c => KNOWN[c.address] || c.t.toUpperCase() === 'TAO' ? 'p'
  : (c.cats || []).some(x => MEME.test(x)) || MEME.test(c.name) || MEME.test(c.desc || '') || /\b(someones thing|inu)\b/i.test((c.cats || []).join(' ')) ? 'm'
  : (c.cats || []).some(x => PRODUCT_CAT.test(x)) || PRODUCT.test(c.desc || '') ? 'p' : 'm';
// On Base, Coinbase sells shares as the ticker with a small c, like NVDAc.
const isShare = c => c.ch === 'base' && /^[A-Z]{2,6}c$/.test(c.t) || /robinhood token|xstock|tokenized (stock|share)|common stock|\bclass [abc]\b|\bETF\b|\b(inc|corp|plc)\.?\b/i.test(c.name);

// Latin mixed with Greek or Cyrillic letters inside one word: a copy that imitates another coin.
const isCopy = c => [c.t, ...c.name.split(/\s+/)].some(w => /[a-z]/i.test(w) && /[\u0370-\u03ff\u0400-\u04ff]/.test(w));
// GeckoTerminal gives older coins this placeholder as their start date.
const noDate = t => t >= Date.UTC(2026, 4, 1) && t < Date.UTC(2026, 4, 1, 0, 15);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const num = v => v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);
const round = (v, d = 1) => v == null ? null : Number(v.toFixed(d));
const clamp = v => Math.max(0, Math.min(100, v));
const text = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n);

// One queue per website, so the free request limits are respected.
const GAP = { 'api.geckoterminal.com': 6200, 'api.gopluslabs.io': 3500, 'api.rugcheck.xyz': 1100 };
const free = {}, stats = {};
async function json(url, check) {
  const host = new URL(url).hostname, s = stats[host] ??= { ok: 0, failed: 0 };
  for (let i = 1; ; i++) {
    const at = Math.max(Date.now(), free[host] || 0);
    free[host] = at + GAP[host];
    await sleep(at - Date.now());
    let e;
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { accept: 'application/json' } });
      if (!r.ok) throw Object.assign(Error('HTTP ' + r.status), { status: r.status });
      const v = await r.json();
      check?.(v);
      s.ok++;
      return v;
    } catch (x) { e = x; }
    if (i >= (e.status === 429 ? 6 : 4) || e.status === 400 || e.status === 404) { s.failed++; throw e; }
    if (e.status === 429) free[host] = Math.max(free[host], Date.now() + 20000 * i);
    else await sleep(2000 * i);
  }
}
const late = () => Date.now() - NOW > BUDGET;
async function attempt(what, read) {
  try { return await read(); } catch (e) { console.log(`${what}: ${e.message}`); return null; }
}

// A missing file starts a new history; a damaged one stops the job instead of being overwritten.
let old = {};
try { old = JSON.parse(await readFile(FILE, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const coins = old.coins || {}, chains = old.chains || {}, hidden = old.hidden || {};

// Reads one GeckoTerminal pool into the figures the radar needs.
function readPool(ch, p) {
  const a = p.attributes, t = a.transactions || {}, address = p.relationships?.base_token?.data?.id?.slice(NET[ch].length + 1);
  if (!address) return null;
  return {
    address, pool: a.address, created: Date.parse(a.pool_created_at) || null, price: num(a.base_token_price_usd),
    mc: num(a.market_cap_usd) || null, fdv: num(a.fdv_usd), liq: num(a.reserve_in_usd) || 0,
    vol: KEYS.map(k => num(a.volume_usd?.[k]) || 0), pc: KEYS.map(k => num(a.price_change_percentage?.[k])),
    by: KEYS.map(k => t[k]?.buyers || 0), se: KEYS.map(k => t[k]?.sellers || 0)
  };
}
// The busiest pool with real liquidity; otherwise the deepest one.
const best = l => l.filter(p => p.liq >= LIMIT.liq).sort((a, b) => b.vol[2] - a.vol[2])[0] || l.sort((a, b) => b.liq - a.liq)[0];

async function find(ch) {
  const base = GT + NET[ch], names = {}, seen = {};
  const add = (r, trending) => {
    for (const t of r?.included || []) if (t.type === 'token') names[t.attributes.address] = t.attributes;
    for (const p of r?.data || []) { const v = readPool(ch, p); if (v) (seen[v.address] ??= []).push({ ...v, trending }); }
  };
  let read = 0;
  for (const q of ['trending_pools?duration=24h&page=1', 'trending_pools?duration=24h&page=2', 'trending_pools?duration=1h&page=1', 'trending_pools?duration=6h&page=1']) {
    const r = await attempt(`${ch} ${q}`, () => json(`${base}/${q}&include=base_token`));
    if (r) { add(r, true); read++; }
  }
  if (!read) return null;
  const known = Object.keys(KNOWN).filter(a => ch === KNOWN[a].ch);
  if (known.length) {
    const r = await attempt(ch + ' established projects', () => json(`${base}/tokens/multi/${known.join(',')}?include=top_pools`));
    const own = p => KNOWN[p.relationships?.base_token?.data?.id?.slice(NET[ch].length + 1)];
    if (r) add({ included: r.data, data: (r.included || []).filter(p => p.type === 'pool' && own(p)) }, true);
  }  // Coins followed earlier are read again, also when they are no longer trending.
  const back = Object.values(coins).filter(c => c.ch === ch && NOW - c.seen < 3 * DAY && !seen[c.address]).sort((a, b) => b.seen - a.seen).slice(0, 90);
  for (let i = 0; i < back.length; i += 30) add(await attempt(ch + ' earlier coins', () => json(`${base}/pools/multi/${back.slice(i, i + 30).map(c => c.pool).join(',')}?include=base_token`)), false);

  const list = [];
  for (const [address, pools] of Object.entries(seen)) {
    const id = ch + '-' + address, was = coins[id], n = names[address] || {}, known = was && pools.find(p => p.pool === was.pool);
    const { trending, created, ...p } = known || best(pools);
    if (was && !known) delete was.pools;
    const c = { ...was, ...p, id, ch, name: text(n.name || was?.name || n.symbol, 40).replace(/^test griffain\.com$/, 'Griffain'), t: text(n.symbol || was?.t, 16), at: NOW };
    c.seen = pools.some(p => p.trending) ? NOW : was?.seen || NOW;
    c.start = Math.min(...[was?.start, ...pools.map(p => p.created)].filter(Boolean));
    if (!Number.isFinite(c.start)) c.start = null;
    if (/^https:\/\/(assets\.geckoterminal\.com|coin-images\.coingecko\.com|assets\.coingecko\.com)\//.test(n.image_url || '')) c.img = n.image_url;
    if (!c.t || !c.price || !KNOWN[address] && (skipped(c) || isShare(c) || /\bwrapped\b|\bstablecoin\b/i.test(c.name) || /\bis an? ([\w-]+ ){0,4}stablecoin/i.test(c.desc || ''))) continue;
    list.push(c);
  }
  return list;
}

// Asked once per coin, 30 coins at a time: all its large pools, for the start of trading and the best pool.
async function pools(ch, list) {
  const todo = list.filter(c => !c.pools);
  for (let i = 0; i < todo.length; i += 30) {
    const part = todo.slice(i, i + 30), r = await attempt(ch + ' pools', () => json(`${GT}${NET[ch]}/tokens/multi/${part.map(c => c.address).join(',')}?include=top_pools`));
    const l = (r?.included || []).filter(x => x.type === 'pool').map(p => readPool(ch, p)).filter(Boolean);
    for (const c of part) {
      const own = l.filter(p => p.address === c.address);
      if (!own.length) continue;
      const { created, ...p } = best(own), start = Math.min(c.start || Infinity, ...own.map(p => p.created).filter(Boolean));
      if (p.liq >= c.liq || c.liq < LIMIT.liq) Object.assign(c, p);
      c.start = Number.isFinite(start) ? start : null;
      c.pools = own.map(p => p.pool.toLowerCase());
    }
  }
}
// Asked once per coin: theme labels, description and links.
async function describe(c) {
  const a = (await attempt(c.t + ' info', () => json(`${GT}${NET[c.ch]}/tokens/${c.address}/info`)))?.data?.attributes;
  if (!a) return;
  c.info = 1;
  c.cats = (a.categories || []).map(x => text(x, 30)).slice(0, 8);
  c.desc = text(a.description, 200) || c.desc;
  if (/^\w{1,15}$/.test(a.twitter_handle || '')) c.x = a.twitter_handle;
  if (/^\w{4,40}$/.test(a.telegram_handle || '')) c.tg = a.telegram_handle;
}
// Once a day: the highest price and the normal daily volume. Extreme single spikes are capped.
async function days(c) {
  const r = await attempt(c.t + ' days', () => json(`${GT}${NET[c.ch]}/pools/${c.pool}/ohlcv/day?limit=180&currency=usd&token=base`));
  const l = r?.data?.attributes?.ohlcv_list;
  if (!l?.length) return;
  c.peak = Math.max(c.peakPool === c.pool && c.peak || 0, ...l.map(([, o, h, , cl]) => Math.min(h, 3 * Math.max(o, cl))));
  const today = Math.floor(NOW / DAY) * 86400, full = l.filter(x => x[0] < today && x[0] >= today - 7 * 86400 && x[0] * 1000 >= (c.start || 0));
  c.avg = full.length ? full.reduce((s, x) => s + x[5], 0) / full.length : null;
  // Closing prices of the last week as [day, price], for the small price line.
  c.wk = l.filter(x => x[0] >= today - 7 * 86400).map(x => [Math.round(x[0] / 86400), Number(x[4].toPrecision(4))]).reverse();
  c.peakPool = c.pool;
  c.dayAt = NOW;
}

async function checkSolana(c) {
  const r = await attempt(c.t + ' RugCheck', () => json(`https://api.rugcheck.xyz/v1/tokens/${c.address}/report`));
  if (!r) return;
  if (r.totalHolders > 0) c.holders = r.totalHolders, c.holdersAt = NOW;
  const known = r.knownAccounts || {}, supply = num(r.token?.supply), skip = o => /AMM|LOCKER|CLOB/i.test(known[o]?.type || '');
  const top = (r.topHolders || []).filter(h => !skip(h.owner) && !skip(h.address)).slice(0, 10);
  const pool = (r.markets || []).find(m => m.pubkey === c.pool);
  const creator = r.creator && supply ? num(r.creatorBalance ?? 0) / supply * 100 : null;
  c.sec = {
    at: NOW, mint: r.token ? +!!r.token.mintAuthority : null, block: r.token ? +!!r.token.freezeAuthority : null,
    lock: num(pool?.lp?.lpLockedPct), top: top.length ? round(top.reduce((s, h) => s + h.pct, 0)) : null,
    creator: creator > 100 ? null : round(creator, 2), rugged: +!!r.rugged
  };
  // The older date counts; when it only says when RugCheck first saw the coin, the real age is higher.
  const first = Date.parse(r.detectedAt);
  if (noDate(c.start)) c.over = 1;
  if (first && first < (c.start || Infinity)) {
    if (!c.start || c.start - first > DAY) c.over = 1;
    c.start = first;
  }
  if (!c.desc && r.fileMeta?.description) c.desc = text(r.fileMeta.description, 200);
}
// All networks except Solana.
async function checkEvm(c) {
  const g = await attempt(c.t + ' GoPlus', () => json(`https://api.gopluslabs.io/api/v1/token_security/${EVM[c.ch]}?contract_addresses=${c.address}`, v => {
    if (!Object.keys(v.result || {}).length) throw Object.assign(Error(v.message || 'no result'), { status: v.code === 4029 ? 429 : 0 });
  }));
  const s = g && Object.values(g.result)[0];
  if (noDate(c.start) || KNOWN[c.address]) c.over = 1;
  if (!s) return;
  if (num(s.holder_count) > 0) c.holders = num(s.holder_count), c.holdersAt = NOW;
  const flag = v => v === '1' ? 1 : v === '0' ? 0 : null;
  // Pools, locks and other contracts are left out of the top 10.
  const top = (s.holders || []).filter(x => !x.is_contract && !x.is_locked && !/^0x0*(dead)?$/i.test(x.address) && !(c.pools || []).includes(x.address.toLowerCase())).slice(0, 10);
  const lock = (s.lp_holders || []).filter(x => x.is_locked === 1).reduce((t, x) => t + Number(x.percent) * 100, 0);
  c.sec = {
    at: NOW, mint: flag(s.is_mintable),
    block: [s.is_honeypot, s.cannot_sell_all].includes('1') || Number(s.sell_tax) > .3 ? 1 : flag(s.is_honeypot),
    pause: flag(s.transfer_pausable), lock: lock || null,
    top: top.length ? round(top.reduce((t, x) => t + Number(x.percent) * 100, 0)) : c.sec?.top ?? null,
    creator: s.creator_percent ? round(Number(s.creator_percent) * 100, 2) : c.sec?.creator ?? null, rugged: 0
  };
}
// Reasons to keep a coin out of the list. Projects may create new tokens or keep many in a treasury: that is a warning there.
function reason(c, kind = c.kind) {
  const s = c.sec || {}, w = c.by[2] + c.se[2], usd = n => '$' + Math.round(n).toLocaleString('en-US');
  if (s.rugged) return 'Marked as a scam by RugCheck';
  if (isCopy(c)) return 'Uses look-alike letters to imitate another coin';
  if (isFake(c)) return 'Uses the ticker of a well-known project';
  if (c.liq > 5e7 && c.liq > c.fdv * .5) return 'The liquidity figure is not believable';
  if (c.liq < LIMIT.liq) return `Only ${usd(c.liq)} of liquidity`;
  if (s.block === 1 && !KNOWN[c.address]) return c.ch === 'sol' ? 'Wallets can be frozen' : 'Selling can be blocked';
  if (c.by[2] >= 50 && c.se[2] < c.by[2] * .04) return 'Almost nobody has been able to sell';
  if (s.creator > LIMIT.creator) return `The creator owns ${Math.round(s.creator)}%`;
  if (kind !== 'p' && s.top > LIMIT.top) return `Top 10 wallets own ${Math.round(s.top)}%`;
  if (kind !== 'p' && s.mint === 1) return 'New tokens can still be created';
  if (c.holders < 50) return `Only ${c.holders} holders`;
  if (w < LIMIT.wallets) return `Only ${w} wallets traded today`;
  return null;
}

const THEMES = [
  ['AI', /\b(ai|a\.i|gpt|llm|agents?|agentic|neural|robots?|bots?|claude|openai|anthropic|chatgpt|grok|gemini|prompt|artificial intelligence)\b/i, /^(ai\b|artificial)/i],
  ['Politics', /\b(trump|maga|biden|president|election|senat\w+|politic\w*|melania|barron|government|vote|congress)\b/i, /politi/i],
  ['Animals', /\b(dogs?|doge|shib\w*|inu|cats?|kitty|kitten|pup\w*|frogs?|pepe|penguins?|ape|monkey|bears?|bulls?|wolf|wolves|goats?|ducks?|birds?|fish|whales?|hamsters?|pigs?|hippo|squirrel|rabbit|bunny|fox|panda|otter|animals?|goose|horse|cow|rats?|mouse|lion|tiger)\b|cat$|dog$|inu$/i, /dog|cat\b|cats|frog|animal/i],
  ['Sports', /\b(football|soccer|nba|nfl|ufc|world cup|sports?|olympics?|goal|basketball|boxing|f1)\b/i, /sport/i],
  ['Food', /\b(food|pizza|burger|banana|bagel|noodles?|soup|coffee|cheese|taco|sushi|bread|cake|cookie|pickle|nuggets?|fries|beer|milk)\b/i, /food/i],
  ['Celebrities', /\b(elon|musk|kanye|celebrity|streamer|livestream|influencer|rapper|singer)\b/i, /celebrit|livestream/i],
  ['Finance', /\b(stocks?|wall street|bank|finance|trading|traders?|hedge|dollar|gold|money|wealth|market maker|rwa|defi|dex|yield|treasury|wallet|swap)\b/i, /defi|finance|rwa|wallet/i],
  ['Games', /\b(games?|gaming|gta|pokemon|minecraft|roblox|arcade|play)\b/i, /gam(e|ing)/i],
  ['Seasonal', /\b(christmas|xmas|santa|new year|2027|halloween|easter|valentine)\b/i, /christmas|season/i]
];
const PROJECTS = [
  ['AI', THEMES[0][1], THEMES[0][2]],
  ['Games', /\b(games?|gaming|arcade|metaverse)\b/i, /gam(e|ing)/i],
  ['Infrastructure', /\b(infrastructure|compute|cloud|storage|oracle|network|bridge|nodes?|devnet|mainnet|validators?|privacy|middleware|wireless|developers)\b/i, /infra|depin|oracle|storage|privacy|layer/i],
  ['Finance', /\b(stocks?|bank|finance|trading|traders?|exchange|rwa|defi|dex|yield|treasury|wallet|swaps?|lending|lender|cdp|launchpad|liquidity|payments?|perps?|assets?)\b/i, /defi|finance|rwa|wallet|dex|lending|launchpad|payment/i]
];
const theme = c => KNOWN[c.address]?.th || themeIn(c, c.kind === 'p' ? PROJECTS : THEMES);
const themeIn = (c, THEMES) => (THEMES.find(([, r]) => r.test(c.name) || r.test(c.t)) || THEMES.find(([, , r]) => (c.cats || []).some(x => r.test(x))) || THEMES.find(([, r]) => r.test(c.desc || '')) || ['Other'])[0];

// Holder count closest to the wanted moment; none when no reading is near enough.
function growth(c, h) {
  const now = c.hist.at(-1);
  if (!now || NOW - now[0] * MIN > HOUR / 2) return null;
  const want = NOW - h * HOUR, slack = Math.max(.55, h * .2) * HOUR, l = c.hist.filter(x => Math.abs(x[0] * MIN - want) <= slack);
  const was = l.sort((a, b) => Math.abs(a[0] * MIN - want) - Math.abs(b[0] * MIN - want))[0];
  return was ? round((now[1] / was[1] - 1) * 100, 2) : null;
}
// Volume against the coin's own normal level for the same length of time.
function speed(c, i) {
  const age = c.start ? (NOW - c.start) / HOUR : 999, p = PERIODS[i];
  if (i < 2) return age < p * 1.5 || !c.vol[2] ? null : round(c.vol[i] / (c.vol[2] / Math.min(24, age) * p), 2);
  return c.avg ? round(c.vol[2] / c.avg, 2) : null;
}
const volumePoints = c => c.vx.map(x => x == null ? null : clamp(35 + 32 * Math.log2(Math.max(x, .01))) * (c.perWallet > 5000 ? .5 : 1));
// Holder growth in 1, 6 and 24 hours that gives full points. Projects grow more slowly than memes.
const GROW = { m: [5, 18, 42], p: [1.5, 5, 12] };
const holderPoints = c => c.g.map((g, i) => g == null ? null : clamp(g / GROW[c.kind][i] * 100));
// Volume 40, holder growth 35, theme 25. A missing part is left out and the rest is scaled up.
function total(parts) {
  const l = parts.map((p, i) => [p, [40, 35, 25][i]]).filter(x => x[0] != null), w = l.reduce((s, x) => s + x[1], 0);
  return Math.round(l.reduce((s, x) => s + x[0] * x[1], 0) / w);
}

// Changes worth a message, kept for two days. The same kind of change counts once a day per coin.
const alerts = (old.alerts || []).filter(a => NOW - a.at < 2 * DAY);
function alert(c, type, what) {
  if (!alerts.some(a => a.id === c.id && a.type === type && NOW - a.at < DAY)) alerts.push({ at: NOW, id: c.id, t: c.t, ch: c.ch, k: c.kind, type, what });
}
const HOT = 60, cash = n => '$' + Math.round(n).toLocaleString('en-US');

const live = {};
async function collect(ch) {
  const found = await find(ch);
  if (!found) return console.log(ch + ': no trending list, the earlier figures stay');
  await pools(ch, found.filter(c => c.vol[2] >= 5e3));
  const points = c => c.vol[2] * (c.seen === NOW ? 1 : .2);
  for (const c of found) c.kind = kindOf(c);
  const bad = found.filter(c => reason(c, 'p')), ok = found.filter(c => !reason(c, 'p')).sort((a, b) => points(b) - points(a));
  let room = LIMIT.coins;
  const good = ok.filter(c => KNOWN[c.address] || room-- > 0);
  await Promise.all(good.map(c => ch === 'sol' ? checkSolana(c) : checkEvm(c)));
  // The busiest coins first; what does not fit in this run follows in the next one.
  for (const c of good) {
    if (reason(c, 'p')) continue;
    if (!late() && !c.info) await describe(c);
    c.kind = kindOf(c);
    if (!late() && !reason(c) && !(NOW - c.dayAt < 20 * HOUR && c.peakPool === c.pool && c.wk)) await days(c);
  }  for (const c of good) {
    c.hist = (c.hist || []).filter(x => NOW - x[0] * MIN < 30 * HOUR);
    if (c.holdersAt === NOW) c.hist.push([Math.round(NOW / MIN), c.holders]);
    c.peak = Math.max(c.peak || 0, c.price);
    c.drop = c.dayAt ? Math.round((1 - c.price / c.peak) * 100) : null;
    c.perWallet = Math.round(c.vol[2] / Math.max(1, c.by[2] + c.se[2]));
    c.vx = PERIODS.map((_, i) => speed(c, i));
    c.g = PERIODS.map(h => growth(c, h));
    c.th = theme(c);
    const was = coins[c.id];
    if (was && !was.hide && was.pool === c.pool && NOW - was.at < 6 * HOUR && c.liq < was.liq * .6) alert(c, 'liq', `Liquidity fell from ${cash(was.liq)} to ${cash(c.liq)}`);
    if (was && c.pc[1] <= -25) alert(c, 'drop', `Price fell ${Math.round(-c.pc[1])}% in 6 hours`);
    coins[c.id] = c;
  }
  live[ch] = good.filter(c => !reason(c));
  hidden[ch] = {};
  for (const k of ['m', 'p']) hidden[ch][k] = [...bad.filter(c => c.vol[2] >= 5e4), ...good.filter(c => reason(c))].filter(c => c.kind === k && (c.info || reason(c, 'p'))).sort((a, b) => b.vol[2] - a.vol[2]).slice(0, 8).map(c => ({ t: c.t, why: reason(c) }));
  // A coin that is out of the list keeps its old figures, but no longer counts as current.
  for (const c of [...bad, ...good.filter(c => reason(c))]) if (coins[c.id]) {
    if (!coins[c.id].hide) alert(c, 'out', reason(c));
    coins[c.id] = { ...coins[c.id], at: NOW, hide: reason(c) };
  }
  for (const c of live[ch]) delete c.hide;
  chains[ch] = { at: NOW, before: chains[ch]?.at || null };
}
await Promise.all(Object.keys(NET).map(collect));
if (!Object.keys(live).length) throw Error('No trending list could be read');

// How strongly volume and holders grow per theme, for memes and projects apart. Small themes are pulled towards the average.
const current = Object.keys(NET).flatMap(ch => Object.values(coins).filter(c => c.ch === ch && c.at === chains[ch]?.at && !c.hide));
const themes = { m: {}, p: {} };
for (const k of ['m', 'p']) PERIODS.forEach((_, i) => {
  const act = c => { const v = volumePoints(c)[i], h = holderPoints(c)[i]; return v == null && h == null ? null : total([v, h, null]); };
  const own = current.filter(c => c.kind === k), all = own.map(act).filter(x => x != null), mean = all.reduce((s, x) => s + x, 0) / (all.length || 1);
  for (const t of new Set(own.map(c => c.th))) {
    const l = own.filter(c => c.th === t).map(act).filter(x => x != null);
    (themes[k][t] ??= [])[i] = Math.round((l.reduce((s, x) => s + x, 0) + 2 * mean) / (l.length + 2));
  }
});
for (const ch of Object.keys(live)) for (const k of ['m', 'p']) {
  const list = live[ch].filter(c => c.kind === k);
  for (const c of list) {
    const v = volumePoints(c), h = holderPoints(c);
    c.parts = PERIODS.map((_, i) => [v[i], h[i], themes[k][c.th][i]].map(x => x == null ? null : Math.round(x)));
    const before = c.score?.[1];
    c.score = c.parts.map(total);
    c.rose = before != null && before < HOT && c.score[1] >= HOT;
    c.line = [...(c.line || []).filter(x => NOW - x[0] * MIN < 25 * HOUR), [Math.round(NOW / MIN), c.score[1]]];
  }
  // Places moved since the previous run, and the time in the top 20 (6-hour list). A coin that changed list starts anew.
  const first = !chains[ch].before, was = new Map(list.map(c => [c.id, c.in === k ? c.rank : null]));
  const moved = new Set(list.filter(c => c.in && c.in !== k));
  for (const c of list) { if (c.in !== k) c.since = c.fresh = null; c.rank = []; c.in = k; }
  PERIODS.forEach((_, i) => [...list].sort((a, b) => b.score[i] - a.score[i] || b.vol[2] - a.vol[2]).forEach((c, n) => { c.rank[i] = n + 1; }));
  for (const c of list) {
    const r = was.get(c.id);
    c.mv = c.rank.map((n, i) => first ? 0 : !r || r[i] > 20 && n <= 20 ? null : r[i] - n);
    if (!first && !moved.has(c) && c.rank[1] <= 20 && !(r?.[1] <= 20)) c.fresh = NOW;
    c.since = c.rank[1] <= 20 ? c.since || NOW : null;
    if (c.rose && c.rank[1] <= 20) alert(c, 'hot', `Score rose to ${c.score[1]}`);
    delete c.rose;
  }
}for (const c of Object.values(coins)) {
  if (NOW - c.seen > 3 * DAY) delete coins[c.id];
  else if (c.at !== NOW && live[c.ch]) c.rank = null, c.since = null;
}

// Did the score say anything? Every coin is noted at most once a day per level (hot, rising, calm), with its price at that moment.
// The price is read again after 24 hours and 7 days, also when the coin is gone from the lists, so losers count too.
let track = { v: 1, since: NOW, list: [] };
try { track = JSON.parse(await readFile(TRACK, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const LATER = { d1: [DAY, 6 * HOUR], d7: [7 * DAY, DAY] };
const due = (x, k) => !(k in x) && NOW - x.at >= LATER[k][0];
for (const x of track.list) for (const k in LATER) if (due(x, k) && NOW - x.at > LATER[k][0] + LATER[k][1]) x[k] = null;
for (const ch of Object.keys(NET)) {
  const open = track.list.filter(x => x.id.startsWith(ch + '-') && Object.keys(LATER).some(k => due(x, k))), list = [...new Set(open.map(x => x.pool))];
  for (let i = 0; i < list.length; i += 30) {
    const r = await attempt(ch + ' results', () => json(`${GT}${NET[ch]}/pools/multi/${list.slice(i, i + 30).join(',')}`));
    for (const p of (r?.data || []).map(p => readPool(ch, p))) for (const x of open) {
      if (!p?.price || x.pool !== p.pool || x.id !== ch + '-' + p.address) continue;
      // With almost no liquidity left the price is only on paper: that counts as a full loss.
      for (const k in LATER) if (due(x, k)) x[k] = p.liq < 1000 ? -100 : round((p.price / x.p - 1) * 100);
    }
  }
}
const level = s => s >= HOT ? 'hot' : s >= 40 ? 'rising' : 'calm';
for (const c of Object.values(live).flat()) {
  const l = level(c.score[1]);
  if (!track.list.some(x => x.id === c.id && x.l === l && NOW - x.at < DAY)) track.list.push({ id: c.id, pool: c.pool, t: c.t, k: c.kind, at: NOW, l, s: c.score[1], p: c.price, pc: c.pc[2] });
}
track.list = track.list.filter(x => NOW - x.at < 60 * DAY);
const middle = l => { l.sort((a, b) => a - b); const n = l.length; return n ? round((l[(n - 1) >> 1] + l[n >> 1]) / 2) : null; };
const results = { since: track.since, levels: {}, hot: track.list.filter(x => x.l === 'hot').slice(-15).reverse().map(({ pool, l, p, ...x }) => x) };
for (const l of ['hot', 'rising', 'calm']) {
  const own = track.list.filter(x => x.l === l);
  results.levels[l] = { before: middle(own.map(x => x.pc).filter(x => x != null)) };
  for (const k in LATER) { const v = own.map(x => x[k]).filter(x => x != null); results.levels[l][k] = { n: v.length, mid: middle(v), up: v.length ? Math.round(v.filter(x => x > 0).length / v.length * 100) : null, gone: own.filter(x => x[k] === null).length }; }
}

await writeFile(TRACK, JSON.stringify(track) + '\n');
await writeFile(FILE, JSON.stringify({ v: 2, updated: NOW, chains, themes, hidden, stats, alerts, results, coins }) + '\n');
for (const ch of Object.keys(live)) for (const k of ['m', 'p']) console.log(ch, k === 'm' ? 'memes' : 'projects', live[ch].filter(c => c.kind === k).length, 'top:', live[ch].filter(c => c.kind === k && c.rank[1] <= 10).sort((a, b) => a.rank[1] - b.rank[1]).map(c => c.t + ' ' + c.score[1]).join(', '));
console.log('Requests', JSON.stringify(stats), 'in', Math.round((Date.now() - NOW) / 1000), 's');
