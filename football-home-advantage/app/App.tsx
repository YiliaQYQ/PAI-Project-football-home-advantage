// Do football teams win more often at home when fans are in the stadium?
// Probability for AI final project, by Yiqing Qu.
// All numbers come from football-results.json, which the Python analysis wrote
// from real openfootball match results. The only random numbers on this page
// are the label shuffles in section 5, which the visitor runs.
import {useRef, useState} from 'react';
import results from './football-results.json';
import './football.css';

type Group = {n: number; wins: number; draws: number; losses: number; rate: number; lo: number; hi: number};
type Gap = {gap: number; lo: number; hi: number};
type Row = {name: string; code: string; role: string; fans: Group; empty: Group; gap: Gap};

const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;
const pts = (x: number, d = 1) => `${x >= 0 ? '+' : '−'}${Math.abs(x * 100).toFixed(d)}`;
const fmtInt = (x: number) => x.toLocaleString('en-US');

const BLUE = '#257de0';
const ORANGE = '#e0601c';
const NAVY = '#1f2a44';
const MUTED = '#4a5568';

const train = results.train as {fans: Group; empty: Group; gap: Gap};
const test = results.test as {fans: Group; empty: Group; gap: Gap};
const leagues = results.leagues as Row[];
const MY_GUESS = 20; // percentage points, written before any data was downloaded

const rows: Row[] = [
  ...leagues.filter(l => l.role === 'train'),
  {name: '4 training leagues', code: 'train', role: 'train-all', ...train},
  ...leagues.filter(l => l.role === 'test').map(l => ({...l, name: 'Ligue 1 (locked test)'})),
];

/* ---------- 0. Guess first ---------- */

function GuessFirst() {
  const [guess, setGuess] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const lo = -10;
  const hi = 30;
  const W = 720;
  const x = (v: number) => 40 + ((v - lo) / (hi - lo)) * (W - 80);
  const markers = [
    {v: guess, label: 'You', color: NAVY, y: 22},
    {v: MY_GUESS, label: 'My guess', color: MUTED, y: 48},
    {v: test.gap.gap * 100, label: 'Test (France)', color: ORANGE, y: 118},
    {v: train.gap.gap * 100, label: 'Training data', color: BLUE, y: 118},
  ];
  return (
    <section className="fb-section" aria-labelledby="guess-h">
      <span className="fb-step">Before you read on</span>
      <h2 id="guess-h">Make your own guess first</h2>
      <p>
        In 2020, COVID emptied Europe's stadiums, but the leagues kept playing. Compared with games in front of
        fans, how many <strong>percentage points</strong> less often do you think home teams won in empty stadiums?
      </p>
      <div className="fb-card">
        <label htmlFor="guess-range">
          My guess: home teams win <strong>{guess > 0 ? `${guess} points more` : guess < 0 ? `${-guess} points less` : 'just as'}</strong>{' '}
          often with fans{guess === 0 ? ' as without' : ''}.
        </label>
        <input
          id="guess-range"
          className="fb-range"
          type="range"
          min={lo}
          max={hi}
          step={1}
          value={guess}
          onChange={e => setGuess(Number(e.target.value))}
        />
        <div className="fb-range-labels" aria-hidden="true">
          <span>fans hurt (−10)</span>
          <span>no effect (0)</span>
          <span>fans help a lot (+30)</span>
        </div>
        <p style={{marginTop: 16, marginBottom: 0}}>
          <button className="fb-btn" onClick={() => setRevealed(true)} disabled={revealed}>
            {revealed ? 'Revealed below' : 'Lock in my guess and reveal'}
          </button>
        </p>
      </div>
      <div aria-live="polite">
        {revealed && (
          <div className="fb-card">
            <div className="fb-scroll" tabIndex={0} aria-label="Chart (scroll sideways on small screens)">
              <svg
                className="fb-figure"
                viewBox={`0 0 ${W} 170`}
                role="img"
                aria-label={`Number line of the gap in home win rate. Your guess ${guess} points, my guess before seeing data ${MY_GUESS} points, training data ${pts(train.gap.gap)} points, locked French test ${pts(test.gap.gap)} points.`}
              >
                <title>Your guess compared with my guess and the data</title>
                <rect
                  x={x(train.gap.lo * 100)}
                  y={74}
                  width={x(train.gap.hi * 100) - x(train.gap.lo * 100)}
                  height={14}
                  fill={BLUE}
                  opacity={0.25}
                />
                <line x1={x(lo)} x2={x(hi)} y1={81} y2={81} stroke={NAVY} strokeWidth={2} />
                {[-10, 0, 10, 20, 30].map(t => (
                  <g key={t}>
                    <line x1={x(t)} x2={x(t)} y1={75} y2={87} stroke={NAVY} strokeWidth={2} />
                    <text x={x(t)} y={106} textAnchor="middle" fontSize={16} fill={MUTED}>
                      {t > 0 ? `+${t}` : t}
                    </text>
                  </g>
                ))}
                {markers.map(m => {
                  const above = m.y < 81;
                  return (
                    <g key={m.label}>
                      <line x1={x(m.v)} x2={x(m.v)} y1={above ? 56 : 88} y2={above ? 74 : m.y - 22} stroke={m.color} strokeWidth={3} />
                      <circle cx={x(m.v)} cy={81} r={7} fill={m.color} />
                      <text
                        x={x(m.v)}
                        y={above ? m.y : m.y + 4}
                        textAnchor={m.label === 'Training data' ? 'end' : m.label === 'Test (France)' ? 'start' : 'middle'}
                        dx={m.label === 'Training data' ? 6 : m.label === 'Test (France)' ? -6 : 0}
                        fontSize={16}
                        fontWeight={700}
                        fill={m.color}
                      >
                        {m.label} {m.v >= 0 ? '+' : '−'}
                        {Math.abs(m.v).toFixed(m.label === 'You' || m.label === 'My guess' ? 0 : 1)}
                      </text>
                    </g>
                  );
                })}
                <text x={x(lo)} y={160} fontSize={16} fill={MUTED}>
                  percentage points: home win rate with fans minus without
                </text>
              </svg>
            </div>
            <p style={{marginBottom: 0}}>
              Fans helped, but only by about <span className="fb-blue">{(train.gap.gap * 100).toFixed(0)} points</span>{' '}
              in the training leagues, and about <span className="fb-orange">{(test.gap.gap * 100).toFixed(0)}</span> in
              the French games I kept locked away. My own guess was {MY_GUESS}.{' '}
              {Math.abs(guess - train.gap.gap * 100) < Math.abs(MY_GUESS - train.gap.gap * 100)
                ? 'You were closer than I was.'
                : 'My guess was closer than yours.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- 3. Results by league ---------- */

function LeagueChart({selected, onSelect}: {selected: string; onSelect: (c: string) => void}) {
  const W = 720;
  const rowH = 58;
  const top = 36;
  const left = 190;
  const right = 92;
  const dLo = 0.3;
  const dHi = 0.55;
  const x = (v: number) => left + ((v - dLo) / (dHi - dLo)) * (W - left - right);
  const H = top + rows.length * rowH + 44;
  const desc = rows
    .map(r => `${r.name}: with fans ${pct(r.fans.rate)}, empty ${pct(r.empty.rate)}, gap ${pts(r.gap.gap)} points`)
    .join('; ');
  return (
    <div className="fb-scroll" tabIndex={0} aria-label="Chart (scroll sideways on small screens)">
      <svg className="fb-figure" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Home win rate by league with 95% intervals. ${desc}.`}>
        <title>Home win rate with fans and in empty stadiums, by league</title>
        {[0.3, 0.35, 0.4, 0.45, 0.5, 0.55].map(t => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={top - 8} y2={H - 40} stroke="#d5dbe5" strokeWidth={1} />
            <text x={x(t)} y={H - 18} textAnchor="middle" fontSize={16} fill={MUTED}>
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}
        <text x={W - right + 46} y={top - 14} textAnchor="middle" fontSize={16} fontWeight={700} fill={NAVY}>
          gap
        </text>
        {rows.map((r, i) => {
          const cy = top + i * rowH + rowH / 2;
          const isSel = r.code === selected;
          const dividers = r.code === 'train' || r.role === 'test';
          return (
            <g key={r.code} onClick={() => onSelect(r.code)} style={{cursor: 'pointer'}}>
              {isSel && <rect x={0} y={cy - rowH / 2 + 2} width={W} height={rowH - 4} rx={8} fill="#eef4fd" />}
              {dividers && <line x1={0} x2={W} y1={cy - rowH / 2} y2={cy - rowH / 2} stroke="#9aa5b8" strokeDasharray="4 4" />}
              <text x={8} y={cy + 6} fontSize={16} fontWeight={isSel || r.code === 'train' ? 700 : 400} fill={NAVY}>
                {r.name}
              </text>
              {(['fans', 'empty'] as const).map((g, k) => {
                const d = r[g];
                const y = cy + (k === 0 ? -9 : 9);
                const c = g === 'fans' ? BLUE : ORANGE;
                return (
                  <g key={g}>
                    <line x1={x(d.lo)} x2={x(d.hi)} y1={y} y2={y} stroke={c} strokeWidth={3} />
                    {g === 'fans' ? (
                      <circle cx={x(d.rate)} cy={y} r={7} fill={c} />
                    ) : (
                      <rect x={x(d.rate) - 6.5} y={y - 6.5} width={13} height={13} fill={c} />
                    )}
                  </g>
                );
              })}
              <text x={W - right + 46} y={cy + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill={NAVY}>
                {pts(r.gap.gap)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Results() {
  const [selected, setSelected] = useState('train');
  const r = rows.find(x => x.code === selected)!;
  const bar = (g: Group) => [
    {label: 'home win', v: g.wins / g.n},
    {label: 'draw', v: g.draws / g.n},
    {label: 'away win', v: g.losses / g.n},
  ];
  return (
    <section className="fb-section" aria-labelledby="results-h">
      <span className="fb-step">4 · Results</span>
      <h2 id="results-h">Fans are worth about 4 points</h2>
      <div className="fb-big-row">
        <div className="fb-big">
          <div className="fb-big-num fb-blue">{pct(train.fans.rate)}</div>
          <div className="fb-big-label">
            home wins with fans ({fmtInt(train.fans.wins)} of {fmtInt(train.fans.n)})
          </div>
        </div>
        <div className="fb-big">
          <div className="fb-big-num fb-orange">{pct(train.empty.rate)}</div>
          <div className="fb-big-label">
            home wins in empty stadiums ({fmtInt(train.empty.wins)} of {fmtInt(train.empty.n)})
          </div>
        </div>
        <div className="fb-big">
          <div className="fb-big-num" style={{color: NAVY}}>
            {pts(train.gap.gap)}
          </div>
          <div className="fb-big-label">
            points (95% interval {pts(train.gap.lo)} to {pts(train.gap.hi)})
          </div>
        </div>
      </div>
      <p>
        Choose a league to see its numbers. Each line is a 95% interval;{' '}
        <span className="fb-blue">● with fans</span>, <span className="fb-orange">■ empty stadium</span>.
      </p>
      <div role="group" aria-label="Choose a league">
        {rows.map(x => (
          <button
            key={x.code}
            className="fb-btn fb-btn-ghost"
            aria-pressed={x.code === selected}
            onClick={() => setSelected(x.code)}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="fb-card">
        <LeagueChart selected={selected} onSelect={setSelected} />
      </div>
      <div className="fb-card" aria-live="polite">
        <strong>{r.name}</strong>
        {r.role === 'test' && ' — opened once, at the very end'}
        <table className="fb-table">
          <thead>
            <tr>
              <th scope="col">Games</th>
              <th scope="col" className="fb-num">Played</th>
              <th scope="col" className="fb-num">Home win</th>
              <th scope="col" className="fb-num">Draw</th>
              <th scope="col" className="fb-num">Away win</th>
            </tr>
          </thead>
          <tbody>
            {(['fans', 'empty'] as const).map(g => (
              <tr key={g}>
                <th scope="row" className={g === 'fans' ? 'fb-blue' : 'fb-orange'}>
                  {g === 'fans' ? 'With fans' : 'Empty stadium'}
                </th>
                <td className="fb-num">{fmtInt(r[g].n)}</td>
                {bar(r[g]).map(b => (
                  <td key={b.label} className="fb-num">
                    {pct(b.v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="fb-small" style={{marginBottom: 0}}>
          θ₁ (fans) = {pct(r.fans.rate)}, interval {pct(r.fans.lo)} to {pct(r.fans.hi)}. θ₂ (empty) = {pct(r.empty.rate)},
          interval {pct(r.empty.lo)} to {pct(r.empty.hi)}. Gap {pts(r.gap.gap)} points.
        </p>
      </div>
      <p>
        Even with nobody watching, home teams still won {pct(train.empty.rate)} of games and lost only{' '}
        {pct(train.empty.losses / train.empty.n)}. So fans are only a small part of home advantage: travel, sleep in
        your own bed, and a familiar pitch seem to matter more.
      </p>
    </section>
  );
}

/* ---------- 5. The tests: shuffle and locked test set ---------- */

const N_ALL = train.fans.n + train.empty.n;
const WINS_ALL = train.fans.wins + train.empty.wins;
const N_FANS = train.fans.n;
const BIN = 0.5; // points
const B_LO = -6;
const B_HI = 6;
const N_BINS = (B_HI - B_LO) / BIN;

function ShuffleDemo() {
  const games = useRef<Uint8Array | null>(null);
  const [hist, setHist] = useState<number[]>(() => Array(N_BINS).fill(0));
  const [total, setTotal] = useState(0);
  const [extreme, setExtreme] = useState(0);
  const [running, setRunning] = useState(false);

  function shuffleOnce(arr: Uint8Array): number {
    // Partial Fisher–Yates: pick N_FANS games at random to wear the "fans" label.
    let wf = 0;
    for (let i = 0; i < N_FANS; i++) {
      const j = i + Math.floor(Math.random() * (N_ALL - i));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
      wf += arr[i];
    }
    return wf;
  }

  function run(times: number) {
    if (!games.current) {
      const a = new Uint8Array(N_ALL);
      for (let i = 0; i < WINS_ALL; i++) a[i] = 1;
      games.current = a;
    }
    setRunning(true);
    let left = times;
    const step = () => {
      const k = Math.min(1000, left);
      const h = Array(N_BINS).fill(0);
      let ex = 0;
      for (let s = 0; s < k; s++) {
        const wf = shuffleOnce(games.current!);
        if (wf >= train.fans.wins) ex++;
        const gap = (wf / N_FANS - (WINS_ALL - wf) / (N_ALL - N_FANS)) * 100;
        const b = Math.min(N_BINS - 1, Math.max(0, Math.floor((gap - B_LO) / BIN)));
        h[b]++;
      }
      setHist(old => old.map((v, i) => v + h[i]));
      setTotal(t => t + k);
      setExtreme(e => e + ex);
      left -= k;
      if (left > 0) setTimeout(step, 30);
      else setRunning(false);
    };
    step();
  }

  function reset() {
    setHist(Array(N_BINS).fill(0));
    setTotal(0);
    setExtreme(0);
  }

  const W = 720;
  const H = 260;
  const left = 50;
  const right = 20;
  const top = 20;
  const bottom = 60;
  const maxH = Math.max(1, ...hist);
  const bw = (W - left - right) / N_BINS;
  const x = (v: number) => left + ((v - B_LO) / (B_HI - B_LO)) * (W - left - right);
  const obs = train.gap.gap * 100;

  return (
    <div className="fb-card">
      <p style={{marginTop: 0}}>
        If fans made no difference, the labels “with fans” and “empty” would be arbitrary. So shuffle them: keep the
        {' '}{fmtInt(N_ALL)} training games and their {fmtInt(WINS_ALL)} home wins, hand the “fans” label to{' '}
        {fmtInt(N_FANS)} games at random, and measure the gap again. How often does chance alone give a gap as big as
        the real {pts(train.gap.gap)} points?
      </p>
      <p>
        <button className="fb-btn" onClick={() => run(1000)} disabled={running}>
          Shuffle 1,000 times
        </button>
        <button className="fb-btn" onClick={() => run(20000)} disabled={running}>
          Shuffle 20,000 times
        </button>
        <button className="fb-btn fb-btn-ghost" onClick={reset} disabled={running || total === 0}>
          Start over
        </button>
      </p>
      <div className="fb-scroll" tabIndex={0} aria-label="Chart (scroll sideways on small screens)">
        <svg
          className="fb-figure"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Histogram of the gap after ${total} random shuffles. ${extreme} of them reached the real gap of ${obs.toFixed(1)} points.`}
        >
          <title>Gaps produced by shuffling the labels</title>
          <line x1={left} x2={W - right} y1={H - bottom} y2={H - bottom} stroke={NAVY} strokeWidth={2} />
          {hist.map((v, i) => {
            const h = (v / maxH) * (H - top - bottom);
            const binLo = B_LO + i * BIN;
            return (
              <rect
                key={i}
                x={left + i * bw + 1}
                y={H - bottom - h}
                width={bw - 2}
                height={h}
                fill={binLo + BIN > obs ? ORANGE : '#8fa3c4'}
              />
            );
          })}
          {[-6, -4, -2, 0, 2, 4, 6].map(t => (
            <text key={t} x={x(t)} y={H - bottom + 24} textAnchor="middle" fontSize={16} fill={MUTED}>
              {t > 0 ? `+${t}` : t}
            </text>
          ))}
          <text x={x(0)} y={H - 10} textAnchor="middle" fontSize={16} fill={MUTED}>
            gap after shuffling (percentage points)
          </text>
          <line x1={x(obs)} x2={x(obs)} y1={top - 4} y2={H - bottom} stroke={BLUE} strokeWidth={3} />
          <text x={x(obs) - 6} y={top + 12} textAnchor="end" fontSize={16} fontWeight={700} fill={BLUE}>
            real gap {pts(train.gap.gap)}
          </text>
          {total === 0 && (
            <text x={x(0)} y={(H - bottom) / 2 + 10} textAnchor="middle" fontSize={18} fill={MUTED}>
              Press a button to start shuffling
            </text>
          )}
        </svg>
      </div>
      <p aria-live="polite" style={{marginBottom: 0}}>
        {total === 0 ? (
          <>
            When I ran this in Python, {results.shuffle.extreme} of {fmtInt(results.shuffle.n)} shuffles (
            {(results.shuffle.p * 100).toFixed(2)}%) reached the real gap.
          </>
        ) : (
          <>
            So far <strong>{fmtInt(extreme)}</strong> of {fmtInt(total)} shuffles ({((extreme / total) * 100).toFixed(2)}%)
            reached the real gap. My Python run: {results.shuffle.extreme} of {fmtInt(results.shuffle.n)}. Your numbers
            will differ a little, because the shuffles are random.
          </>
        )}
      </p>
    </div>
  );
}

function TestScores() {
  const s = results.test_scores;
  const diff = s.two_param - s.one_param;
  const W = 720;
  const H = 150;
  const lo = -416;
  const hi = -412;
  const x = (v: number) => 230 + ((v - lo) / (hi - lo)) * (W - 290);
  const items = [
    {label: 'Two coins (θ₁, θ₂)', v: s.two_param, c: BLUE},
    {label: 'One coin (θ₀)', v: s.one_param, c: MUTED},
  ];
  return (
    <div className="fb-card">
      <p style={{marginTop: 0}}>
        Last, I opened the locked French games once and scored both models on them, using only the parameters learned
        from the other four leagues: θ₁ = {pct(s.theta1)}, θ₂ = {pct(s.theta2)} for the two-coin model, and θ₀ ={' '}
        {pct(s.theta0)} for the one-coin model.
      </p>
      <div className="fb-scroll" tabIndex={0} aria-label="Chart (scroll sideways on small screens)">
        <svg className="fb-figure" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Score on the locked French test set. Two-coin model ${s.two_param.toFixed(1)}, one-coin model ${s.one_param.toFixed(1)}. Higher is better.`}>
          <title>Test-set score of the two models</title>
          {[-416, -415, -414, -413, -412].map(t => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={10} y2={H - 40} stroke="#d5dbe5" />
              <text x={x(t)} y={H - 16} textAnchor="middle" fontSize={16} fill={MUTED}>
                {t}
              </text>
            </g>
          ))}
          {items.map((it, i) => {
            const y = 32 + i * 44;
            return (
              <g key={it.label}>
                <text x={8} y={y + 6} fontSize={17} fontWeight={700} fill={it.c}>
                  {it.label}
                </text>
                <line x1={x(lo)} x2={x(it.v)} y1={y} y2={y} stroke={it.c} strokeWidth={3} opacity={0.4} />
                <circle cx={x(it.v)} cy={y} r={8} fill={it.c} />
                <text x={x(it.v) + 14} y={y + 6} fontSize={17} fill={it.c} fontWeight={700}>
                  {it.v.toFixed(1)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p style={{marginBottom: 0}}>
        Score is the log₁₀ likelihood, and higher is better. The two-coin model scores {diff.toFixed(1)} higher, so it
        makes the French results about 10<sup>{diff.toFixed(1)}</sup> ≈ {Math.round(10 ** diff)} times more likely
        than the one-coin model. In France the gap was {pts(test.gap.gap)} points ({pct(test.fans.rate)} with fans,{' '}
        {pct(test.empty.rate)} empty), in the same direction as the training leagues.
      </p>
    </div>
  );
}

/* ---------- Page ---------- */

export default function App() {
  return (
    <main className="fb-page">
      <header className="fb-hero">
        <div className="fb-hero-inner">
          <p className="fb-kicker">Probability for AI · Final project</p>
          <h1>Do fans win home games?</h1>
          <p>
            COVID gave football a natural experiment: a full season of games in empty stadiums. I used{' '}
            {fmtInt(results.n_total)} games from Europe's top five leagues to ask how much the crowd is worth.
          </p>
          <p className="fb-byline">Yiqing Qu · Stanford Probability for AI, Fall 2026</p>
        </div>
      </header>

      <GuessFirst />

      <section className="fb-section" aria-labelledby="q-h">
        <span className="fb-step">1 · The question</span>
        <h2 id="q-h">Do home teams win more often when fans are in the stadium?</h2>
        <p>
          Everyone knows home teams win more. Fans say it is because of them. Before I downloaded a single game, I
          wrote down my guess:
        </p>
        <blockquote className="fb-quote">
          I'm <strong>70% sure</strong> that home teams win more often with fans than in empty stadiums, by about{' '}
          <strong>{MY_GUESS} percentage points</strong>.
        </blockquote>
      </section>

      <section className="fb-section" aria-labelledby="data-h">
        <span className="fb-step">2 · The data</span>
        <h2 id="data-h">Five leagues, four seasons</h2>
        <p>
          I used every Premier League, Bundesliga, La Liga, Serie A and Ligue 1 game from 2017-18 to 2020-21. Games on
          or before <strong>22 February 2020</strong> count as <span className="fb-blue">with fans</span>. Games on or
          after <strong>1 May 2020</strong>, when football came back behind closed doors, count as{' '}
          <span className="fb-orange">empty</span>. I dropped the games in between, because some Italian games were
          already empty then. France cancelled the rest of its 2019-20 season, so 101 French games were never played.
        </p>
        <p>
          Before looking closely at any results, I locked one whole league, <strong>Ligue 1</strong>, away as a test
          set. I saved a fingerprint (a SHA-256 hash) of its files, fitted everything on the other four leagues, wrote
          the test script, and only then opened France, once.
        </p>
      </section>

      <section className="fb-section" aria-labelledby="model-h">
        <span className="fb-step">3 · The model</span>
        <h2 id="model-h">Two coins</h2>
        <p>
          The story: every game, the home team flips a coin, and heads means it wins. A draw or an away win both count
          as “not a win”. When fans are in the stadium the coin lands heads with probability{' '}
          <span className="fb-blue">θ₁</span>; in an empty stadium, with probability <span className="fb-orange">θ₂</span>.
          Each game is a Bernoulli trial, so the number of home wins in each group is binomial.
        </p>
        <div className="fb-card">
          <p style={{margin: 0}}>
            <strong>Parameters:</strong> θ₁ and θ₂. The best estimate of each is simply the share of games the home
            team won (the maximum-likelihood estimate). For a 95% interval I use the Normal approximation θ ± 1.96 ×
            √(θ(1 − θ)/n).
          </p>
          <p style={{marginBottom: 0}}>
            <strong>Rival model:</strong> one coin, θ₀, for every game. If fans don't matter, this simpler story
            should do just as well.
          </p>
        </div>
      </section>

      <Results />

      <section className="fb-section" aria-labelledby="test-h">
        <span className="fb-step">5 · The tests</span>
        <h2 id="test-h">Could a 4-point gap be luck?</h2>
        <ShuffleDemo />
        <TestScores />
      </section>

      <section className="fb-section" aria-labelledby="sure-h">
        <span className="fb-step">6 · How sure am I?</span>
        <h2 id="sure-h">Right direction, one-fifth the size</h2>
        <p>
          I got the direction right and the size wrong: fans are worth about 4 points, not 20. Now I'm{' '}
          <strong>70% sure</strong> that fans really do raise the home win rate. The shuffle test and the locked French
          games both point that way, but an empty stadium was not the only thing that changed in 2020:
        </p>
        <ul className="fb-list">
          <li>Empty-stadium games all came later in time, and home advantage was already slowly shrinking.</li>
          <li>Teams could make five substitutions instead of three after the restart.</li>
          <li>Some “empty” games let in a small number of fans.</li>
          <li>I didn't account for how strong each team was.</li>
          <li>Serie A shows almost no gap (+0.7), and the French test set is small, so its interval is wide.</li>
        </ul>
      </section>

      <footer className="fb-footer">
        <p>
          Data: openfootball/football.json, Premier League, Bundesliga, La Liga, Serie A and Ligue 1 results 2017-18
          to 2020-21 (
          <a href="https://github.com/openfootball/football.json">github.com/openfootball/football.json</a>), public
          domain (CC0 1.0). Real results only; nothing on this page is simulated, except the random shuffles you run in
          section 5.
        </p>
        <p>
          AI use: I used Claude (Anthropic) to download the data, write the Python analysis, and build this page. I
          chose the question, wrote my guess before seeing any data, chose the model and the locked test set, decided
          when to open it, and chose how sure I am.
        </p>
      </footer>
    </main>
  );
}
