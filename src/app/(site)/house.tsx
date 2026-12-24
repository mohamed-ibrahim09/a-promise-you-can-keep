/** Hands of the clock on the wall at 7:00, 9:00 and 9:20, as [minute, hour] tips. */
const HANDS = [[[80, 132], [77.8, 141.8]], [[80, 132], [75.6, 138]], [[85.2, 141], [75.8, 136.7]]] as const;
/** Where the child is at each time: with the guests, on the stairs, in the room. */
const PLACES = { guests: [83, 171], stairs: [113, 143], room: [60, 89] } as const;
export type Place = keyof typeof PLACES;

const Person = ({ x, y, className }: { x: number; y: number; className: string }) => (
  <g className={className}><circle cx={x} cy={y} r="5.5" /><path d={`M${x - 7} ${y + 20}v-6a7 7 0 0 1 14 0v6Z`} /></g>
);

/**
 * One evening, cut open. Downstairs is always drawn the same: whatever you told your child,
 * the guests do exactly the same thing. Only the child's place and the lit room differ.
 */
export function House({ at, place, lit }: { at: number; place: Place; lit: boolean }) {
  const [minute, hour] = HANDS[at]!;
  return (
    <svg className="house" viewBox="0 0 160 200" aria-hidden="true">
      <path className="wall" d="M16 58h128v134H16Z" />
      <path className="roof" d="M7 60 80 13l73 47Z" />
      <rect className={lit ? "room lit" : "room"} x="19" y="63" width="79" height="58" />
      <path className="line" d="M16 124h84M94 192v-14h10v-14h10v-13h10v-13h10v-14h10M8 192h144" />
      <path className="thing" d="M26 121v-12M26 113h34a4 4 0 0 1 4 4v4M88 121V98M82 98h12l-3-10h-6Z" />
      <path className="seat" d="M22 192v-20a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v20Z" />
      <Person className="guest-figure" x={34} y={158} />
      <Person className="guest-figure" x={54} y={158} />
      <g className="clock"><circle cx="80" cy="138" r="9" /><path d={`M80 138L${minute[0]} ${minute[1]}M80 138L${hour[0]} ${hour[1]}`} /></g>
      {(Object.keys(PLACES) as Place[]).map((p) => (
        <Person key={p} className={p === place ? `kid here ${p}` : `kid ${p}`} x={PLACES[p][0]} y={PLACES[p][1]} />
      ))}
    </svg>
  );
}
