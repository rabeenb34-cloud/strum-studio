import { names, signs } from "./engine";
export function Hand({ chord }: { chord: string }) {
  const raised = names.map((_, i) => Boolean(signs[chord] & (1 << i)));
  return (
    <div className="pose">
      <svg
        viewBox="0 0 200 192"
        role="img"
        aria-label={chord + " left hand, palm facing camera"}
      >
        <path
          d="M59 188L55 161 Q34 138 36 104 L39 91 Q90 64 136 85L141 116L162 91Q183 81 179 104L144 156L126 174L125 188"
          fill="#b97742"
          stroke="#ffc785"
          strokeWidth="2"
        />
        {raised.map((up, i) => {
          const x = 126 - i * 26,
            y = [24, 10, 22, 47][i];
          return (
            <g key={i} transform={"translate(" + x + " 0)"}>
              <rect
                x="-12"
                y={up ? y : 78}
                width="24"
                height={up ? 104 - y : 44}
                rx="12"
                fill={up ? "#ffbf74" : "#805030"}
                stroke={up ? "#ffdfa6" : "#e0a46d"}
                strokeWidth="1.8"
              />
              {up ? (
                <path
                  d={`M-6 ${y + 25}h12 M-6 ${y + 43}h12`}
                  stroke="#c68042"
                />
              ) : (
                <rect
                  x="-7"
                  y="104"
                  width="14"
                  height="13"
                  rx="5"
                  fill="#c68d5a"
                />
              )}
            </g>
          );
        })}
        <path
          d="M63 142 Q101 128 114 151M144 115Q121 123 124 146"
          stroke="#84451e"
          strokeWidth="3"
          fill="none"
        />
      </svg>
      <strong>{names.filter((_, i) => raised[i]).join(" + ")}</strong>
      <small>Raise highlighted fingers · Thumb relaxed</small>
    </div>
  );
}
