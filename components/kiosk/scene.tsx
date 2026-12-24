import { findOffer } from "@/lib/offers";

/** An illustrated reception hall drawn from the client's picks: style sets the room, motif the colours, chairs the seats. */

const NO_MOTIF = ["#b9ab93", "#f7f3ec", "#8c8672"];
const WALLS: Record<string, [wall: string, floor: string]> = {
  "style-garden": ["#c9d3bd", "#93a184"],
  "style-classic": ["#e6dccb", "#b9a88c"],
  "style-rustic": ["#a97f5f", "#6f4d37"],
  "style-modern": ["#4a4f4b", "#2c302d"],
};
const ease = { transition: "fill .7s ease, stroke .7s ease, opacity .7s ease" };
const enter = "motion-safe:animate-[scene-in_.6s_var(--ease-soft)]";

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
}

/** The motif's lightest colour dresses the tables; the other two are accents. */
function palette(motif?: string) {
  const colours = (motif && findOffer(motif)?.offer.swatch) || NO_MOTIF;
  const cloth = colours.reduce((a, b) => (luminance(b) > luminance(a) ? b : a));
  const [main, accent] = colours.filter((c) => c !== cloth);
  return { cloth, main, accent };
}
type Colours = ReturnType<typeof palette>;
export const NEUTRAL = palette("motif-burgundy");

export function Scene({ ids, className = "", label }: { ids: string[]; className?: string; label?: string }) {
  const pick = (prefix: string) => ids.find((id) => id.startsWith(prefix));
  const style = pick("style-");
  const chairs = pick("chairs-");
  const c = palette(pick("motif-"));
  const [wall, floor] = WALLS[style ?? ""] ?? ["#ddd3c2", "#ab9d86"];
  const garnet = ids.includes("garnet");
  const lit = garnet || ids.includes("opal");
  const food = garnet || ["spinel", "amethyst", "emerald"].some((id) => ids.includes(id));

  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className={`block ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {/* Oversized so tall panels never show an edge */}
      <rect y="-600" width="800" height="950" fill={wall} style={ease} />
      <rect y="350" width="800" height="750" fill={floor} style={ease} />
      {style === "style-rustic" && <path d="M0 110H800M0 170H800M0 230H800M0 290H800" stroke="#8f684b" strokeWidth="2" />}
      {style === "style-classic" && <path d="M40 130h150v190H40zM610 130h150v190H610z" fill="none" stroke="#cdbd9f" strokeWidth="3" />}

      {/* Ceiling treatment */}
      <g fill={c.cloth} style={ease}>
        <path d="M0 0H400V34Q300 112 200 74Q100 118 0 70Z" />
        <path d="M800 0H400V34Q500 112 600 74Q700 118 800 70Z" />
      </g>
      <path d="M0 0H800V70Q700 118 600 74Q500 112 400 34Q300 112 200 74Q100 118 0 70Z" opacity=".07" />
      <path d="M400 34Q300 112 200 74Q100 118 0 70M400 34Q500 112 600 74Q700 118 800 70" fill="none" stroke={c.main} strokeWidth="4" style={ease} />
      <Lights style={style} />

      {/* Stage and cake table */}
      <Backdrop style={style} c={c} />
      <path d="M248 338H552L580 366H220Z" fill={c.cloth} style={ease} />
      <path d="M220 366H580V376H220Z" fill={c.main} style={ease} />
      <path d="M335 292H465V340H335Z" fill={c.cloth} stroke={c.accent} strokeWidth="1.5" style={ease} />
      <path d="M335 292H465V302Q432 316 400 302Q368 316 335 302Z" fill={c.main} style={ease} />
      <Flowers x={400} y={288} c={c} />

      {food && <Buffet c={c} />}
      {pick("bar-") && <Bar c={c} />}
      {(pick("coffee-") || garnet) && <Coffee c={c} />}
      {(pick("memoir-") || garnet) && <Tripod />}

      {(pick("lights-") || garnet) && <Towers party={ids.includes("lights-party")} />}
      {(pick("host-") || garnet) && <Host />}

      <Table x={205} y={418} c={c} chairs={chairs} food={food} />
      <Table x={595} y={418} c={c} chairs={chairs} food={food} />

      {/* House lights come up once a venue package is chosen */}
      <rect y="-600" width="800" height="1700" fill="#1a2018" opacity={lit ? 0 : 0.38} style={ease} />
    </svg>
  );
}

function Lights({ style }: { style?: string }) {
  if (!style) return null;
  if (style === "style-classic")
    return (
      <g key="classic" className={enter} stroke="#b8975a" strokeWidth="3" fill="none">
        <path d="M400 0V72M340 84Q400 124 460 84M362 80Q400 104 438 80" />
        {[340, 362, 400, 438, 460].map((x) => (
          <circle key={x} cx={x} cy="76" r="6" fill="#fff3cf" stroke="none" />
        ))}
      </g>
    );
  if (style === "style-modern")
    return (
      <g key="modern" className={enter} fill="none" stroke="#fff1cc" strokeWidth="6">
        <path d="M330 0V66M480 0V46" stroke="#1f2320" strokeWidth="2" />
        <ellipse cx="330" cy="82" rx="58" ry="15" />
        <ellipse cx="480" cy="60" rx="42" ry="11" />
      </g>
    );
  return (
    <g key="bulbs" className={enter}>
      <path d="M0 92Q200 176 400 92Q600 176 800 92" fill="none" stroke="#4a4236" strokeWidth="2" />
      {[50, 110, 170, 230, 290, 350, 450, 510, 570, 630, 690, 750].map((x) => {
        const t = (x % 400) / 400;
        const y = 92 + 2 * 84 * t * (1 - t) + 8; // hangs on the curve above
        return (
          <g key={x}>
            <circle cx={x} cy={y} r="13" fill="#ffe3a0" opacity=".35" />
            <circle cx={x} cy={y} r="5.5" fill="#fff0c4" />
          </g>
        );
      })}
    </g>
  );
}

function Blooms({ at, leaf, c }: { at: [x: number, y: number, r: number][]; leaf: string; c: Colours }) {
  return (
    <>
      {at.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x + 6} cy={y + 5} r={r + 4} fill={leaf} />
      ))}
      {at.map(([x, y, r], i) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill={[c.main, c.cloth, c.accent][i % 3]} style={ease} />
          <circle cx={x} cy={y} r={r * 0.4} opacity=".1" />
        </g>
      ))}
    </>
  );
}

function Backdrop({ style, c }: { style?: string; c: Colours }) {
  if (style === "style-garden")
    return (
      <g key={style} className={enter}>
        <path d="M290 338V222A110 110 0 0 1 510 222V338" fill="none" stroke="#5f7a52" strokeWidth="20" />
        <Blooms
          c={c}
          leaf="#4d6942"
          at={[[290, 318, 13], [286, 286, 16], [292, 252, 14], [290, 218, 18], [304, 180, 15], [326, 148, 17], [360, 122, 15], [400, 112, 19], [440, 122, 15], [474, 148, 17], [496, 180, 15], [510, 218, 18], [508, 252, 14], [514, 286, 16], [510, 318, 13]]}
        />
      </g>
    );
  if (style === "style-classic")
    return (
      <g key={style} className={enter}>
        <path d="M280 138H520V338H280Z" fill={c.cloth} style={ease} />
        <path d="M310 138V338M340 138V338M370 138V338M430 138V338M460 138V338M490 138V338" stroke="#000" opacity=".08" strokeWidth="4" />
        <path d="M264 128H296V338H264ZM504 128H536V338H504Z" fill="#fffaf0" />
        <path d="M256 118H544V134H256Z" fill="#b8975a" />
        <Blooms c={c} leaf="#7d8a69" at={[[266, 126, 14], [290, 114, 17], [318, 122, 13], [482, 122, 13], [510, 114, 17], [534, 126, 14]]} />
      </g>
    );
  if (style === "style-rustic")
    return (
      <g key={style} className={enter}>
        <path d="M296 338V138M504 338V138M272 144H528" stroke="#4c3222" strokeWidth="13" strokeLinecap="round" />
        <path d="M302 150Q330 240 306 338H340Q360 230 400 150Z" fill={c.cloth} style={ease} />
        <path d="M480 150Q500 130 540 96M470 148Q486 116 508 86M456 146Q460 116 470 88" stroke="#e4cfa9" strokeWidth="9" strokeLinecap="round" fill="none" />
        <Blooms c={c} leaf="#7a7448" at={[[430, 142, 12], [452, 134, 16], [478, 142, 18], [502, 156, 15], [508, 184, 11]]} />
      </g>
    );
  if (style === "style-modern")
    return (
      <g key={style} className={enter}>
        <path d="M290 158H390V338H290Z" fill={c.main} style={ease} />
        <circle cx="430" cy="226" r="100" fill={c.cloth} stroke="#d8c08a" strokeWidth="4" style={ease} />
        <Blooms c={c} leaf="#5d6b58" at={[[344, 312, 14], [364, 326, 18], [326, 328, 12]]} />
      </g>
    );
  return <path key="none" d="M300 150H500V338H300Z" fill={c.cloth} opacity=".75" style={ease} />;
}

function Flowers({ x, y, c, tall }: { x: number; y: number; c: Colours; tall?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {tall && <path d="M-5 0H5L3 -26H-3Z" fill="#d8c08a" />}
      <g transform={tall ? "translate(0 -30)" : undefined}>
        <ellipse rx="25" ry="10" fill="#61774f" />
        <circle cx="-13" cy="-5" r="9" fill={c.main} style={ease} />
        <circle cx="13" cy="-4" r="9" fill={c.main} style={ease} />
        <circle cy="-10" r="11" fill={c.cloth} stroke={c.accent} strokeWidth="1.5" style={ease} />
        <circle cx="4" cy="1" r="6" fill={c.accent} style={ease} />
      </g>
    </g>
  );
}

function Table({ x, y, c, chairs, food }: { x: number; y: number; c: Colours; chairs?: string; food: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="58" rx="150" ry="18" opacity=".16" />
      {[-52, 52].map((cx) => (
        <g key={cx} transform={`translate(${cx} -8) scale(.82)`}>
          <Chair id={chairs} seat={c.main} />
        </g>
      ))}
      <path d="M-104 -6Q-112 34 -98 54Q0 70 98 54Q112 34 104 -6Z" fill={c.cloth} style={ease} />
      <path d="M-62 14Q-66 38 -58 58M0 18V62M62 14Q66 38 58 58" stroke="#000" opacity=".09" strokeWidth="4" fill="none" />
      <ellipse cy="-6" rx="104" ry="23" fill={c.cloth} stroke={c.main} strokeWidth="3" style={ease} />
      {food &&
        [[-66, -8], [-36, 5], [36, 5], [66, -8]].map(([px, py]) => (
          <g key={px} className={enter}>
            <ellipse cx={px} cy={py} rx="17" ry="5.5" fill="#fff" stroke="#c9b98f" />
            <ellipse cx={px} cy={py - 1} rx="8" ry="2.8" fill="#b5723f" />
          </g>
        ))}
      <Flowers x={0} y={-8} c={c} tall />
      {[-118, 118].map((cx) => (
        <g key={cx} transform={`translate(${cx} 30)`}>
          <Chair id={chairs} seat={c.main} />
        </g>
      ))}
    </g>
  );
}

const Legs = ({ stroke }: { stroke: string }) => (
  <path d="M-22 4L-25 42M22 4L25 42M-12 4V34M12 4V34" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
);

function Chair({ id, seat }: { id?: string; seat: string }) {
  const pad = <path d="M-26 -4H26V6Q0 11 -26 6Z" fill={seat} stroke="none" style={ease} />;
  if (id === "chairs-tiffany")
    return (
      <g key={id} className={enter} fill="none" stroke="#bd9649" strokeWidth="4" strokeLinecap="round">
        <Legs stroke="#bd9649" />
        <path d="M-23 0V-62H23V0M-23 -50H23M-23 -14H23" />
        <path d="M-12 -50V-14M-4 -50V-14M4 -50V-14M12 -50V-14" strokeWidth="2.5" />
        {pad}
      </g>
    );
  if (id === "chairs-crossback")
    return (
      <g key={id} className={enter} fill="none" stroke="#7c5233" strokeWidth="5" strokeLinecap="round">
        <Legs stroke="#7c5233" />
        <path d="M-23 0V-42Q-20 -66 0 -66T23 -42V0" />
        <path d="M-21 -46L20 -8M21 -46L-20 -8" strokeWidth="3.5" />
        <path d="M-26 -4H26V6Q0 11 -26 6Z" fill="#a87a50" stroke="none" />
      </g>
    );
  if (id === "chairs-ghost")
    return (
      <g key={id} className={enter} fill="#eef6f7" fillOpacity=".42" stroke="#fff" strokeWidth="2.5">
        <Legs stroke="#eef6f7" />
        <ellipse cy="-38" rx="24" ry="29" />
        <ellipse cy="-38" rx="17" ry="21" fill="none" strokeOpacity=".6" />
        <path d="M-26 -5H26V5Q0 10 -26 5Z" />
      </g>
    );
  if (id === "chairs-phoenix")
    return (
      <g key={id} className={enter} fill="none" stroke="#d3ad5c" strokeWidth="3.5">
        <Legs stroke="#d3ad5c" />
        <circle cy="-37" r="28" />
        {[0, 45, 90, 135].map((a) => (
          <ellipse key={a} cy="-37" rx="8" ry="27" transform={`rotate(${a} 0 -37)`} strokeWidth="2" />
        ))}
        {pad}
      </g>
    );
  // Nothing picked yet: a plain covered banquet chair
  return (
    <g>
      <path d="M-24 40L-22 -50Q0 -66 22 -50L24 40Z" fill="#efe8da" />
      <path d="M-24 -16H24V-4H-24Z" fill={seat} style={ease} />
    </g>
  );
}

/** One chair on its own, for the chair tiles. */
export function ChairPicture({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg viewBox="-60 -78 120 130" className={`block bg-[#7f8e71] ${className}`} aria-hidden>
      <ellipse cy="42" rx="38" ry="6" opacity=".18" />
      <Chair id={id} seat={NO_MOTIF[1]} />
    </svg>
  );
}

function Buffet({ c }: { c: Colours }) {
  return (
    <g className={enter}>
      <path d="M14 296H150V352H14Z" fill={c.cloth} style={ease} />
      <path d="M14 296H150V306Q127 320 105 306Q82 320 60 306Q36 320 14 306Z" fill={c.main} style={ease} />
      {[22, 66, 110].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 284A17 17 0 0 1 34 284Z" fill="#dfe2e0" />
          <path d="M-2 284H36V295H-2Z" fill="#a9aeac" />
          <path d="M11 260Q6 252 12 246M22 260Q17 252 23 246" stroke="#fff" strokeWidth="2.5" fill="none" opacity=".7" />
        </g>
      ))}
    </g>
  );
}

export function Bar({ c }: { c: Colours }) {
  return (
    <g className={enter}>
      <path d="M170 236H254V242H170Z" fill="#4c3222" />
      {["#7d9b6a", "#b5723f", "#8a2f3a", "#d8c08a", "#6d8da3"].map((fill, i) => (
        <path key={fill} transform={`translate(${176 + i * 15} 0)`} d="M0 236V218L3 212V204H7V212L10 218V236Z" fill={fill} />
      ))}
      <path d="M160 288H264V300H160Z" fill="#4c3222" />
      <path d="M166 300H258V352H166Z" fill={c.accent} style={ease} />
      <path d="M190 276L200 286L210 276ZM200 286V288M224 272H234V288H224Z" fill="#f6d9a2" stroke="#fff" strokeWidth="1.5" />
    </g>
  );
}

export function Coffee({ c }: { c: Colours }) {
  return (
    <g className={enter}>
      <path d="M660 234V300M772 234V300" stroke="#4c3222" strokeWidth="5" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} transform={`translate(${650 + i * 22} 0)`} d="M0 212H22V236A11 9 0 0 1 0 236Z" fill={i % 2 ? "#fffaf0" : c.main} style={ease} />
      ))}
      <path d="M652 296H780V306H652Z" fill="#4c3222" />
      <path d="M658 306H774V346H658Z" fill="#fffaf0" />
      <circle cx="678" cy="350" r="10" fill="#4c3222" />
      <circle cx="754" cy="350" r="10" fill="#4c3222" />
      <path d="M676 262H720V296H676Z" fill="#8b918e" />
      <path d="M684 276H712V296H684Z" fill="#3a3f3b" />
      <path d="M738 280H756V296H738ZM756 284H762V291H756" fill="#fff" stroke="#8a5a3b" strokeWidth="2" />
    </g>
  );
}

export function Tripod() {
  return (
    <g className={enter}>
      <path d="M612 286L594 356M612 286L630 356M612 286V350" stroke="#23271f" strokeWidth="4" strokeLinecap="round" />
      <path d="M592 262H630V286H592ZM600 255H614V262H600Z" fill="#23271f" />
      <circle cx="590" cy="274" r="9" fill="#3c443b" stroke="#c9c4ba" strokeWidth="2" />
    </g>
  );
}

function Host() {
  return (
    <g transform="translate(272 300)">
      {/* The entrance animation sets transform, so it needs its own group */}
      <g className={enter}>
      <path d="M-15 58L-13 8Q0 -2 13 8L15 58Z" fill="#fbf6e6" />
      <path d="M0 6V40" stroke="#d9c48f" strokeWidth="2.5" />
      <path d="M-12 56H12V92H3V64H-3V92H-12Z" fill="#23271f" transform="translate(0 -16)" />
      <circle cy="-9" r="11" fill="#c0855c" />
      <path d="M-11 -8C-13 -26 13 -26 11 -8C6 -16 -6 -17 -11 -8Z" fill="#1c1512" />
      <path d="M13 16L20 10L11 0" stroke="#fbf6e6" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="10" cy="-1" r="3.6" fill="#333b36" />
      </g>
    </g>
  );
}

function Towers({ party }: { party: boolean }) {
  return (
    <g className={enter}>
      {[214, 586].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {party && (
            <g opacity=".34">
              <path d="M0 150L-90 0H-20Z" fill="#e8c884" transform={i ? "scale(-1 1)" : undefined} />
              <path d="M0 150L70 0H150Z" fill="#b9a0cc" transform={i ? "scale(-1 1)" : undefined} />
            </g>
          )}
          <path d="M-9 350V160M9 350V160M-9 160L9 184L-9 208L9 232L-9 256L9 280L-9 304L9 328L-9 350" stroke="#7d8984" strokeWidth="3" fill="none" />
          <path d="M-13 138H13V160H-13Z" fill="#23271f" />
          <circle cy="148" r="7" fill={party ? "#ffd27a" : "#fff3cf"} />
        </g>
      ))}
    </g>
  );
}
