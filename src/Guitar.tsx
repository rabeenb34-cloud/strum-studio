import type { Shape } from "./chords";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
function dot(x: number, y: number, id: number, r: number) {
  return (
    <g key={y + "-" + x}>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill="#ffba61"
        stroke="#432607"
        strokeWidth="1.3"
      />
      <text
        x={x}
        y={y + 0.36 * r}
        fontSize={r * 1.22}
        fontWeight="900"
        textAnchor="middle"
        fill="#231709"
      >
        {id}
      </text>
    </g>
  );
}
export function Diagram({ notes }: { notes: Shape }) {
  return (
    <svg
      className="diagram"
      viewBox="0 0 190 162"
      aria-label="Chord diagram from low E to high e"
    >
      {range(6).map((i) => (
        <path
          key={i}
          d={`M25 ${26 + i * 23}h140`}
          stroke={i ? "#535458" : "#ddd7ca"}
          strokeWidth={i ? 1 : 4}
        />
      ))}
      {notes.map(({ fret, finger, i }) => (
        <g key={i}>
          <path
            d={`M${25 + i * 28} 26v115`}
            stroke="#909096"
            strokeWidth={2 - i * 0.24}
          />
          <text x={25 + i * 28} y="16" textAnchor="middle" fill="#dedad4">
            {fret < 0 ? "×" : !fret ? "○" : ""}
          </text>
          <text
            x={25 + i * 28}
            y="158"
            textAnchor="middle"
            fill="#ababaf"
            fontSize="12"
          >
            {"EADGBe"[i]}
          </text>
          {finger > 0 && dot(25 + i * 28, 14.5 + 23 * fret, finger, 10)}
        </g>
      ))}
    </svg>
  );
}
const fretX = (n: number) => 165 + 716 * (1 - 2 ** (-n / 12));
const body =
  "M540 200 C525 100 562 42 646 57 C705 66 722 99 790 50 C910 -30 1033 31 1033 200 C1033 369 910 430 790 350 C722 301 705 334 646 343 C562 358 525 300 540 200Z";
export function Guitar({ notes }: { notes: Shape }) {
  return (
    <svg
      className="guitar"
      viewBox="0 0 1060 400"
      role="img"
      aria-label="Acoustic guitar with numbered finger positions, bass string at top"
    >
      <defs>
        <radialGradient id="top" cx=".48" cy=".42" r=".58">
          {["#ffdc97", "#efb262", "#cb7028", "#77320f", "#35150c"].map(
            (c, i) => (
              <stop
                key={c}
                offset={[0, 0.61, 0.81, 0.95, 1][i]}
                stopColor={c}
              />
            ),
          )}
        </radialGradient>
        <linearGradient id="wood" x2="0" y2="1">
          <stop stopColor="#191211" />
          <stop offset=".25" stopColor="#503020" />
          <stop offset=".65" stopColor="#321d15" />
          <stop offset="1" stopColor="#140e0d" />
        </linearGradient>
        <linearGradient id="steel">
          <stop stopColor="#78736b" />
          <stop offset=".4" stopColor="#fffbea" />
          <stop offset="1" stopColor="#716655" />
        </linearGradient>
        <clipPath id="outline">
          <path d={body} />
        </clipPath>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".008 .6"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <path
        d={body}
        transform="translate(0 6)"
        fill="#482315"
        stroke="#201510"
        strokeWidth="8"
      />
      <path d={body} fill="url(#top)" stroke="#f7d194" strokeWidth="5" />
      <g clipPath="url(#outline)">
        <rect
          x="510"
          width="540"
          height="400"
          filter="url(#grain)"
          opacity=".32"
          style={{ mixBlendMode: "multiply" }}
        />
        {range(230).map((i) => (
          <path
            key={i}
            d={`M520 ${i * 1.76}l530 ${Math.sin(i) * 3}`}
            stroke="#602302"
            opacity={0.045 + 0.04 * Math.cos(i * 31)}
          />
        ))}
      </g>
      <path d={body} fill="none" stroke="#391a0c" strokeWidth="2" />
      <path
        d="M671 269Q738 304 775 219 Q849 248 798 295Q734 344 671 269"
        fill="url(#wood)"
      />
      {[84, 80, 76, 73, 70, 65, 61].map((r, i) => (
        <circle
          key={r}
          cx="701"
          cy="200"
          r={r}
          stroke={i % 2 ? "#ffdd9f" : "#421e0b"}
          strokeWidth={i === 2 ? 6 : 2}
          fill={i === 6 ? "#100b09" : "none"}
        />
      ))}
      <circle
        cx="701"
        cy="200"
        r="76"
        fill="none"
        stroke="#e2ad6b"
        strokeDasharray="2 4"
        strokeWidth="4"
      />
      <path
        d="M850 99 Q880 110 913 99 Q897 140 921 178 Q932 200 921 222 Q897 260 913 301 Q880 290 850 301Z"
        fill="url(#wood)"
        stroke="#44240e"
        strokeWidth="2"
      />
      <path d="M877 133L883 267" stroke="#fff0cd" strokeWidth="7" />
      {[0, 1, 2].flatMap((i) =>
        [-1, 1].map((s) => (
          <g
            key={i + "t" + s}
            transform={`translate(${34 + i * 42} 200) scale(1 ${s})`}
            fill="url(#steel)"
          >
            <rect x="-4" y="42" width="8" height="24" />
            <rect x="-12" y="58" width="24" height="17" rx="6" />
          </g>
        )),
      )}
      <path
        d="M165 162 Q142 162 132 147 L14 139 Q26 200 14 261 L132 253 Q142 238 165 238Z"
        fill="url(#wood)"
        stroke="#b58554"
        strokeWidth="2"
      />
      <path
        d="M165 162 L655 143 V257 L165 238Z"
        fill="url(#wood)"
        stroke="#caac7d"
        strokeWidth="2"
      />
      {range(20).map((i) => {
        const x = fretX(i),
          h = 38 + (x - 165) * 0.038;
        return (
          <rect
            key={i}
            x={x - 2}
            y={200 - h}
            width={i ? 3.5 : 8}
            height={2 * h}
            fill={i ? "url(#steel)" : "#ffebc6"}
          />
        );
      })}
      {[3, 5, 7, 9, 12, 15, 17].flatMap((n) =>
        (n === 12 ? [180, 220] : [200]).map((y) => (
          <circle
            key={n + "-" + y}
            cx={(fretX(n) + fretX(n - 1)) / 2}
            cy={y}
            r="5"
            fill="#f8ebd2"
          />
        )),
      )}
      {notes.map(({ i }) => {
        const x = 34 + 42 * Math.abs(Math.floor(i - 2.5) + 0.5) - 21,
          y = i < 3 ? 169 : 231;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="9" fill="url(#steel)" />
            <circle cx={x} cy={y} r="5" fill="#514941" />
            <path
              d={`M${x} ${y}L165 ${170 + i * 12} L899 ${142.5 + i * 23}`}
              fill="none"
              stroke={i < 3 ? "#f2ce8e" : "#f4ece0"}
              strokeWidth={2.5 - i * 0.32}
            />
            <circle cx="899" cy={142.5 + i * 23} r="6" fill="#f5e7c9" />
            <circle cx="899" cy={142.5 + i * 23} r="3" fill="#231309" />
          </g>
        );
      })}
      {notes.map(({ i, fret, finger }) => {
        const x = (fretX(fret) + fretX(fret - 1)) / 2;
        return finger
          ? dot(x, 200 + (i - 2.5) * (12 + (11 * (x - 165)) / 734), finger, 8.3)
          : null;
      })}
    </svg>
  );
}
