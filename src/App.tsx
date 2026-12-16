import { memo, useCallback, useEffect, useRef, useState } from 'react'

type Glyph = 'bolt' | 'play' | 'sound' | 'mute' | 'book' | 'reset' | 'solo' | 'duo' | 'target' | 'keyboard' | 'pause' | 'expand'

const glyphs: Record<Glyph, string> = {
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7l1-8Z', play: 'm8 5 12 7-12 7V5Z',
  sound: 'M3 9v6h4l5 4V5L7 9H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  mute: 'M3 9v6h4l5 4V5L7 9H3Zm13 1 5 5m0-5-5 5',
  book: 'M4 5h6a2 2 0 0 1 2 2v13a4 4 0 0 0-3-2H4V5Zm16 0h-6a2 2 0 0 0-2 2v13a4 4 0 0 1 3-2h5V5Z',
  reset: 'M3 11a9 9 0 1 1 2 7m-2-13v6h6', solo: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2',
  duo: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m1-16a4 4 0 0 1 0 7m2 3a4 4 0 0 1 3 4v2',
  target: 'M12 3v4m0 10v4M3 12h4m10 0h4m-9 7a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm0-5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  keyboard: 'M3 6h18v12H3V6Zm3 4h1m2 0h1m2 0h1m2 0h1m2 0h1M7 14h10',
  pause: 'M9 5v14m6-14v14', expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
}
function Icon({ name, className = 'size-5' }: { name: Glyph; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={glyphs[name]} /></svg>
}

const palette = [
  { name: 'VEX', style: 'Rushdown', speed: 245, weight: 1, color: '#ff519d', pale: '#ffc1df', mid: '#c42971', dark: '#661747' },
  { name: 'BOLT', style: 'Ranged', speed: 235, weight: 1, color: '#54ecff', pale: '#d5fbff', mid: '#2299bc', dark: '#19416c' },
  { name: 'CINDER', style: 'Heavyweight', speed: 192, weight: 1.16, color: '#ffb461', pale: '#fff0b9', mid: '#c15d33', dark: '#653137' },
  { name: 'MOTH', style: 'Aerial', speed: 264, weight: .89, color: '#a4f389', pale: '#edffbc', mid: '#54a575', dark: '#284d49' },
  { name: 'RIME', style: 'Frost', speed: 226, weight: .98, color: '#a9cdff', pale: '#f2faff', mid: '#548ccc', dark: '#373f79' },
  { name: 'ORBIT', style: 'Gravity', speed: 241, weight: 1, color: '#d5a6ff', pale: '#ffebff', mid: '#8c59bb', dark: '#473369' },
  { name: 'RIVET', style: 'Armor', speed: 202, weight: 1.12, color: '#ffe077', pale: '#fff5c7', mid: '#be8c38', dark: '#654b38' },
  { name: 'ECHO', style: 'Recoil', speed: 259, weight: .92, color: '#ff938a', pale: '#ffe0d0', mid: '#c95970', dark: '#69324c' },
]
type Platform = { x: number; y: number; w: number; base?: boolean }
type Stage = { name: string; detail: string; accent: string; sky: [string, string]; metal: [string, string]; gravity: number; spawn: [number, number]; ground: number; platforms: Platform[] }
const stages = [
  { name: 'Neon Heights', detail: 'Wide roof · 3 upper platforms', accent: '#e6a8ff', sky: ['#12112e','#352050'], metal: ['#37334f','#111328'], gravity: 1200, spawn: [182,718], ground: 354,
    platforms: [{ x: 376, y: 185, w: 148 }, { x: 205, y: 256, w: 152 }, { x: 543, y: 256, w: 152 }, { x: 140, y: 354, w: 620, base: true }] },
  { name: 'Ember Foundry', detail: 'Split floor · overhead bridge', accent: '#ffc272', sky: ['#1c1021','#592a36'], metal: ['#61353a','#211322'], gravity: 1200, spawn: [227,673], ground: 354,
    platforms: [{ x: 312, y: 255, w: 276 }, { x: 128, y: 354, w: 247, base: true }, { x: 525, y: 354, w: 247, base: true }] },
  { name: 'Sky Sanctum', detail: 'Low gravity · floating islands', accent: '#a0f2dd', sky: ['#0d233a','#255468'], metal: ['#32636a','#102a42'], gravity: 860, spawn: [317,583], ground: 320,
    platforms: [{ x: 390, y: 153, w: 120 }, { x: 142, y: 238, w: 112 }, { x: 646, y: 238, w: 112 }, { x: 275, y: 320, w: 350, base: true }] },
] satisfies Stage[]
const buildings = [
  [0, 204, 68, 160], [52, 181, 50, 180], [101, 225, 43, 160], [145, 143, 64, 210], [211, 209, 62, 170], [273, 165, 54, 200],
  [333, 229, 50, 145], [385, 198, 35, 182], [424, 223, 65, 150], [494, 200, 45, 172], [542, 216, 55, 165], [598, 148, 62, 220],
  [666, 202, 42, 174], [711, 173, 58, 205], [775, 129, 51, 250], [828, 190, 43, 203], [873, 218, 42, 150],
]
const keys = [
  { label: 'Move', one: ['A', 'D'], two: ['←', '→'], codes: ['KeyA', 'KeyD'], second: ['ArrowLeft', 'ArrowRight'] },
  { label: 'Jump', one: ['W'], two: ['↑'], codes: ['KeyW'], second: ['ArrowUp'] },
  { label: 'Attack', one: ['J'], two: ['K'], codes: ['KeyJ'], second: ['KeyK'] },
  { label: 'Special', one: ['L'], two: ['M'], codes: ['KeyL'], second: ['KeyM'] },
  { label: 'Fast fall', one: ['S'], two: ['↓'], codes: ['KeyS'], second: ['ArrowDown'] },
]

type Move = { name: string; description: string; duration: number; windup: number; cooldown: number; range: number; vertical: number; damage: number; push: number; lift: number; dash?: number; projectile?: boolean; below?: number; radial?: boolean; groundOnly?: boolean; vault?: number; slow?: number; pull?: boolean; armor?: boolean; effect: string }
const moves: [Move, Move][] = [
  [
    { name: 'Neon Slash', description: 'A quick, close-range slash.', duration: .17, windup: .04, cooldown: .28, range: 68, vertical: 49, damage: 8, push: 174, lift: 151, effect: 'M22-65Q79-68 70-36Q62-13 25-16Q59-39 22-65Z' },
    { name: 'Phase Dash', description: 'Dash forward and launch your rival sideways.', duration: .23, windup: .035, cooldown: .66, range: 72, vertical: 47, damage: 15, push: 311, lift: 176, dash: 455, effect: 'M-52-32H19l36-19 31 9-23 12-15 17H13l17-14Z' },
  ],
  [
    { name: 'Coil Uppercut', description: 'A heavy strike that launches rivals above you.', duration: .33, windup: .12, cooldown: .52, range: 52, vertical: 88, below: 33, damage: 13, push: 102, lift: 365, effect: 'M29-15 53-34 42-49 66-78 47-74 48-99 20-60 35-56 18-28Z' },
    { name: 'Arc Shot', description: 'Fire a horizontal electric bolt across the stage.', duration: .32, windup: .14, cooldown: .95, range: 0, vertical: 0, damage: 11, push: 205, lift: 172, projectile: true, effect: 'M40-38 49-48 54-43 65-50 62-39 70-35 57-28 58-20 48-29Z' },
  ],
  [
    { name: 'Forge Hammer', description: 'A slow, hard-hitting swing with long reach.', duration: .37, windup: .17, cooldown: .61, range: 91, vertical: 50, damage: 15, push: 231, lift: 195, effect: 'M26-60 62-74 91-57 86-35 54-30 38-43 20-27 11-36Z' },
    { name: 'Fault Line', description: 'Slam the ground to send a shockwave out on both sides.', duration: .45, windup: .21, cooldown: .92, range: 116, vertical: 28, below: 14, damage: 17, push: 286, lift: 258, radial: true, groundOnly: true, effect: 'M-117-3-84-12-64-10-48-25-37-11-19-16 0-7 19-16 37-11 48-25 64-10 84-12 117-3 82 2 48-2 28 4 0 1-28 4-48-2-82 2Z' },
  ],
  [
    { name: 'Wing Spin', description: 'A quick sweep that clips rivals on either side.', duration: .20, windup: .05, cooldown: .30, range: 56, vertical: 46, damage: 7, push: 167, lift: 157, radial: true, effect: 'M-57-40Q-43-65 7-61Q43-60 56-46Q17-55-24-44Q-54-34-22-22Q15-14 61-36Q35-7-15-12Q-65-16-57-40Z' },
    { name: 'Wing Vault', description: 'Rise in a burst of air. Works once per airtime, even after a double jump.', duration: .26, windup: .04, cooldown: .66, range: 55, vertical: 92, below: 46, damage: 10, push: 119, lift: 301, radial: true, vault: 530, effect: 'M-52-24-42-61-10-92-22-58-11-63-24-31-10-17-34-20-48-8ZM52-24 42-61 10-92 22-58 11-63 24-31 10-17 34-20 48-8Z' },
  ],
  [
    { name: 'Ice Lance', description: 'Thrust forward with a long, narrow icicle.', duration: .24, windup: .085, cooldown: .38, range: 96, vertical: 28, damage: 9, push: 172, lift: 153, effect: 'M23-32 42-45 103-37 64-28 38-21Z' },
    { name: 'Frost Shard', description: 'Fire a shard that briefly slows your rival’s movement.', duration: .32, windup: .12, cooldown: .92, range: 0, vertical: 0, damage: 9, push: 150, lift: 148, projectile: true, slow: 1.55, effect: 'M38-36 49-52 53-41 72-48 61-35 72-26 51-29 42-20Z' },
  ],
  [
    { name: 'Comet Sweep', description: 'Sweep upward with a ring of energy.', duration: .23, windup: .07, cooldown: .36, range: 69, vertical: 73, below: 30, damage: 10, push: 156, lift: 222, effect: 'M20-17Q92-22 64-75Q43-95 28-73Q47-82 59-63Q76-37 20-17Z' },
    { name: 'Gravity Well', description: 'Pull your rival inward from either side.', duration: .39, windup: .15, cooldown: .81, range: 122, vertical: 66, damage: 9, push: 164, lift: 144, radial: true, pull: true, effect: 'M-120-38q56-47 120-47t120 47q-56 43-120 43t-120-43Zm16 0q48 30 104 30t104-30Q56-72 0-72t-104 34Z' },
  ],
  [
    { name: 'Piston Jab', description: 'A heavy punch that sends rivals sideways.', duration: .27, windup: .09, cooldown: .42, range: 74, vertical: 40, damage: 12, push: 242, lift: 130, effect: 'M19-45h42l16 10-16 11H19l13-11Z' },
    { name: 'Iron Charge', description: 'Brace through a hit, then surge forward.', duration: .30, windup: .14, cooldown: .84, range: 64, vertical: 40, damage: 16, push: 269, lift: 158, armor: true, dash: 410, effect: 'M-48-48h59l22-17 45 28-44 27-23-14h-67l30-12Z' },
  ],
  [
    { name: 'Snap Wave', description: 'A fast pulse with a little extra reach.', duration: .16, windup: .04, cooldown: .27, range: 76, vertical: 39, damage: 7, push: 166, lift: 142, effect: 'M24-56 62-52 80-36 62-20 24-16 50-35Z' },
    { name: 'Backbeat', description: 'Spring backward while firing a pulse forward.', duration: .24, windup: .045, cooldown: .76, range: 0, vertical: 0, damage: 10, push: 221, lift: 159, dash: -310, projectile: true, effect: 'M-51-37-21-55-25-44 21-44 49-58 68-36 49-15 21-29h-46l4 10Z' },
  ],
]
type Lineup = [number, number]
type Shot = { owner: number; x: number; y: number; direction: number; life: number }
type Fighter = { character: number; x: number; y: number; vx: number; vy: number; facing: number; damage: number; stocks: number; jumps: number; attack: number; cooldown: number; stun: number; shield: number; slow: number; special: boolean; hit: boolean; grounded: boolean; jumpHeld: boolean; vaulted: boolean }
type Game = { stage: number; fighters: Fighter[]; shots: Shot[]; time: number; winner: number | null }
type Phase = 'ready' | 'playing' | 'paused' | 'over'
type Mode = 'solo' | 'local'

function freshFighter(i: number, character: number, stage: Stage): Fighter {
  return { character, x: stage.spawn[i], y: stage.ground, vx: 0, vy: 0, facing: i ? -1 : 1, damage: 0, stocks: 3, jumps: 2, attack: 0, cooldown: 0, stun: 0, shield: 0, slow: 0, special: false, hit: false, grounded: true, jumpHeld: false, vaulted: false }
}
function freshGame(lineup: Lineup = [0, 1], stage = 0): Game { return { stage, fighters: lineup.map((character, i) => freshFighter(i, character, stages[stage])), shots: [], time: 120, winner: null } }

function activeMove(f: Fighter) { return moves[f.character][f.special ? 1 : 0] }

const visorShapes = [
  'M-30-63h8v-11h11v-9H8v8h13v13h11v21H15v10h-35v-9h-12Z',
  'M-32-63h8v-9h10v-7h29v7h11v9h8v22h-9v8h-50v-8h-7Z',
  'M-37-65h15v-10h13v-8h26v7h11v9h11v24h-8v13h-56v-10h-12Z',
  'M-32-55h8v-11h11v-14h35v10h10v24h-8v12h-44v-8h-12Z',
]
const visorMarks = [
  'M-11-66 4-77l14 16H4v7H-8Z',
  'M-38-66h6v28h-6zm68 0h6v28h-6zM-8-67h19v4H-8Z',
  'M-33-60h9v29h-9zm19-17h27v6h-27zm40 12h9v15h-9Z',
  'M-31-65h9v-8h11v-8h23v9H-5v9h-14v10h-12Z',
]
function Sprite({ i, stance = false }: { i: number; stance?: boolean }) {
  const c = palette[i]
  if (i >= 4) return <g shapeRendering="crispEdges">
    <path fill="#0b0e22" d="M-31-37h58v7h13v20H28V0H7v-10H-7V0h-27v-16h7v-9h-4Z"/>
    <path fill={c.dark} d="M-27-39h49v11h12v14H17v-7H-1v9h-25Z"/>
    <path fill={c.mid} d="M-23-34h44v12H3v7h-20v-6h-9Zm-5 21h17v8h-19Zm42 0h12v4h7v4H12Z"/>
    <path fill={c.color} d={visorShapes[i-4]} stroke="#0b0e22" strokeWidth="4"/>
    <path fill={c.pale} d={visorMarks[i-4]}/>
    <path fill={c.dark} d="M-15-59h45v15h-9v8h-35v-9h-8v-10h7Z"/>
    <path fill={c.pale} d={i === 5 ? 'M-5-54h25v6H-5Z' : i === 7 ? 'M0-53h24v5H0v4h-9v-6h9Z' : 'M-3-54h9v6h-9zm16 0h11v6H13Z'}/>
    <path fill={c.color} transform={stance ? 'translate(10 -6)' : undefined} d="M16-35h18v-3h9v12H33v8H16Z"/>
    <path fill={c.pale} transform={stance ? 'translate(10 -6)' : undefined} d="M31-34h10v4H31Z"/>
  </g>
  if (i === 2) return <g shapeRendering="crispEdges">
    <path fill="#100d22" d="M-34-68h10v-13h15v7h28v-9h13v17h7v36h8v23H31v7H4v-9H-5v9h-34v-13h7v-20h-9v-29h7Z"/>
    <path fill={c.dark} d="M-30-62h8v-15h9v12h33v-14h8v16h7v27h-14v10h-49v-10h-9v-24h7Z"/>
    <path fill={c.mid} d="M-30-59h10v-9h39v9h12v25H-28v-6h-8v-14h6Z"/>
    <path fill={c.color} d="M-22-68h39v8h11v10H-9v-5h-20v-7h7Zm8 28h36v8h-36Z"/>
    <path fill="#321d30" d="M-10-57h44v13h-9v7H-3v-8h-7Z"/>
    <path fill={c.pale} d="M4-53h9v5H4Zm16 0h11v5H20Z"/>
    <path fill={c.dark} d="M-29-32h54v10h12v15H15v-12H-6v12h-25Z"/>
    <path fill={c.mid} d="M-24-31h43v12H-1v4h-23Zm-9 18h21v9h-23Zm48 0h17v9H13Z"/>
    <path fill={c.color} transform={stance ? 'translate(13 -5)' : undefined} d="M14-31h18v-4h12v7h5v15H32v-4H14Z"/>
    <path fill={c.pale} transform={stance ? 'translate(13 -5)' : undefined} d="M33-33h10v6H33Z"/>
  </g>
  if (i === 3) return <g shapeRendering="crispEdges">
    <path fill="#101529" d="M-24-82h9v11h30v-12h9v8h9v32h-7v10h11v17H23V0H3v-12H-7V0h-24v-14h5v-9h-22v-10h-8v-20h18v12h10v-8h-6v-19h10Z"/>
    <path fill={c.mid} d={stance ? 'M-50-59h9v8h11v10h18v19h-27v-13h-11Z' : 'M-52-47h10v7h16v17h-19v-10h-7Z'}/>
    <path fill={c.color} d="M-22-79h5v11h34v-12h5v8h7v24h-7v8h-44v-8h-8v-17h8Z"/>
    <path fill={c.dark} d="M-18-61h36v5h10v14h-45v-6h-8v-7h7Z"/>
    <path fill={c.pale} d="M-8-54h10v7H-8Zm19 0h14v7H11Z"/>
    <path fill={c.mid} d="M-21-37h42v13H8v11h-26v-9h-9v-9h6Z"/>
    <path fill={c.color} d="M-18-35h24v8H-9v5h-9Z"/>
    <path fill={c.pale} transform={stance ? 'translate(8 -7)' : undefined} d="M16-34h21v13H24v-4h-8Z"/>
    <path fill={c.mid} d="M-26-13h17v9h-19Zm35 0h14v9H8Z"/>
    <path fill={c.color} d="M-26-7h13v3h-13ZM9-7h12v3H9Z"/>
  </g>
  return <g shapeRendering="crispEdges">
    <path fill="#08091c" d="M-26-71h12v-8h30v7h12v10h8v23h-8v8h10v11h-8V0H7v-12h-9v12h-31v-12h8v-18h-10v-18h8Z" />
    {i === 0 ? <>
      <path fill={c.dark} d="M-24-69h11v-8h26v7h11v10h7v19h-13v7h-39v-9h-8v-13h5Z" />
      <path fill={c.color} d="M-21-68h13v-7h17v6h12v10h7v7H-8v10h-13v-7h-6v-10h6Z" />
      <path fill={c.pale} d="M-19-67h12v-5H4v4H-6v5h-13Z" />
      <path fill="#1b1330" d="M-4-58h32v13h-8v5H-4Z" />
      <path fill={c.pale} d="M8-54h19v5H8z" />
      <path fill={c.mid} d="M-24-39h14v4h31v7H-5v5h-27v-7h8Z" />
    </> : <>
      <path fill={c.dark} d="M-23-71h9v-6h28v6h10v8h7v21h-8v6h-43v-6h-8v-19h5Z" />
      <path fill={c.color} d="M-21-69h10v-6h9v11h9v-11h9v6h8v9h5v13h-48v-7h-7v-8h5Z" />
      <path fill={c.pale} d="M-19-67h9v5h-9zm28-6h5v10H9z" />
      <path fill="#101c3c" d="M-5-58h35v14h-7v6H-5Z" />
      <path fill={c.pale} d="M1-54h8v6H1zm15 0h11v6H16z" />
      <path fill={c.mid} d="M-22-44h10v9h-10Z" />
    </>}
    <path fill={c.dark} d="M-18-33h38v12h9v13H10v-9H-4v10h-19v-14h5Z" />
    <path fill={c.mid} d="M-14-34h31v8h-7v9H-9v-4h-10v-10h5Z" />
    <path fill={c.color} d="M-13-33H0v4h10v5H-8v-3h-5Z" />
    <path fill={c.color} d={stance ? 'M11-32h16v-5h16v13H24v5H11Z' : 'M17-31h13v-5h12v13H30v5H17Z'} />
    <path fill={c.pale} d={stance ? 'M29-36h13v5H29Z' : 'M31-35h10v5H31Z'} />
    <path fill={c.mid} d="M-24-13h17v9h-24v-5h7ZM11-13h14v5h5v4H11Z" />
    <path fill={c.color} d="M-30-8h18v4h-18zm44 0h15v4H14Z" />
  </g>
}

const CityScenery = memo(function CityScenery() {
  return <g>
    <ellipse cx="640" cy="185" rx="405" ry="215" fill="url(#haze)"/>
    {Array.from({ length: 91 }, (_, n) => <rect key={n} x={(n * 157 + 27) % 900} y={(n * 47 + 17) % 216} width={n % 8 === 0 ? 3 : 2} height={n % 8 === 0 ? 3 : 2} fill={n % 3 ? '#d9acf1' : '#ffb0da'} opacity={n % 4 * .13 + .16}/>)}
    <circle cx="673" cy="114" r="52" fill="#f99ada" opacity=".14"/>
    <circle cx="673" cy="114" r="43" fill="url(#moon)"/>
    <path fill="#a56fa5" opacity=".39" d="M645 94h14v7h-14zm47 19h15v6h-15zm-39 18h17v6h-17zm22-56h8v5h-8z"/>
    <g fill="#9a5c92" opacity=".27" shapeRendering="crispEdges"><path d="M0 130h101v5h78v4H8v-4H0Zm448-55h80v5h53v4H405v-4h43ZM721 151h88v-5h91v11H721ZM60 171h109v3h44v4H60Z"/><path d="M582 161h99v4h35v3H582ZM714 93h93v4h-93Z"/></g>
    <path fill="#32254e" d="M0 261h29v-28h21v-23h27v-34h24v72h33v-14h19v-32h25v48h56v-58h25v37h52v-47h33v68h35v-40h45v43h54v-61h38v36h30v24h68v-61h29v38h33v-25h29v60h34v-73h31v43h42v-50h28v-25h24v79h56V440H0Z"/>
    {buildings.map(([x, y, w, h], i) => <g key={x} shapeRendering="crispEdges">
      <path d={`M${x} ${y + 6}h7v-6h${w - 16}v6h9v${h}h-${w}Z`} fill={i % 3 === 0 ? '#181731' : '#211a39'}/>
      <path d={`M${x+4} ${y+7}h${w-8}`} stroke="#594268" strokeWidth="2" opacity=".65"/>
      {i % 3 !== 2 && <path d={`M${x+w/2} ${y}v-${i % 3 === 0 ? 29 : 16}`} stroke="#63466a" strokeWidth="2"/>}
      {Array.from({length: 30}, (_, j) => (i * 9 + j * 7) % 11 < 7 && <rect key={j} x={x+8+(j%3)*((w-13)/3)} y={y+15+Math.floor(j/3)*12} width={j%5===0 ? 6 : 4} height="4" fill={['#a25e91','#599bb3','#7c63a4','#c983a5'][((j*3+i)%4)]} opacity={j%5===0 ? '.62' : '.29'}/>)}
    </g>)}
    <path d="M0 371h31v-17h19v-37h35v16h20v43h32v64H0Zm900-10h-26v-28h-16v-18h-39v26h-25v26h-36v73h142Z" fill="#100f25"/>
    <path d="M19 414v-30h12m48 30v-49h15m739 49v-59h16m32 59v-35h15" fill="none" stroke="#462d56" strokeWidth="3"/>
  </g>
})

function FoundryScenery() {
  return <g shapeRendering="crispEdges">
    <path d="M0 0h900v34H0zM0 261h900v19H0z" fill="#241829"/>
    <path d="M-40 27 75 99 190 27l115 72L420 27l115 72L650 27l115 72L880 27l115 72M0 99h900" fill="none" stroke="#663746" strokeWidth="9"/>
    {[65,186,653,774].map((x,i) => <g key={x} transform={`translate(${x} ${i%2 ? 36 : 75})`}>
      <path d="M-22 0h44v50h14v244h-72V50h14Z" fill="#35212d"/>
      <path d="M-18 0h8v52h-8Zm-12 59h10v197h-10Z" fill="#744048"/>
      <path d="M-9 77H9v130H-9Z" fill="#904b40"/><path d="M-5 79H5v126H-5Z" fill="#ff9b55" opacity=".77"/>
      <path d="M-38 54h76v8h-76zm0 152h76v8h-76z" fill="#51313a"/>
    </g>)}
    <path d="M323 0v255M577 0v255" fill="none" stroke="#b58175" strokeOpacity=".39" strokeWidth="3" strokeDasharray="6 5"/>
    <path d="M0 408h103l68-12h85l55 14 64-9 47 6 53-11 49 12 56-12h80l61 12h179v32H0Z" fill="#9d4439"/>
    <path d="M0 421h133l47-9h81l34 9 91-7 67 10 54-10 46 7 60-10h90l56 10h141v20H0Z" fill="#dd6640"/>
    <path d="M21 431h121m184 0h74m35-1h39m38 3h35m41-7h90m50 5h100" stroke="#ffbc64" strokeWidth="3"/>
    {Array.from({length:42}, (_,n) => <rect key={n} x={(n*79+19)%900} y={398-(n*43)%295} width={n%3+1} height={n%3+2} fill="#ffc083" opacity={(n%5+2)/10}/>)}
  </g>
}

function SanctumScenery() {
  return <g>
    <circle cx="668" cy="103" r="58" fill="#aaf5db" opacity=".16"/>
    <circle cx="668" cy="103" r="47" fill="#c1f6d8"/>
    <path fill="#83bdbd" opacity=".65" d="M0 191h66l39-16h79l52 19h107l28 7H0Zm474-62h97l45-16h95l20 8h169v18H474Z"/>
    <path fill="#49758c" d="M0 286 87 202l62 53 38-22 52 64 80-48 88 68 77-81 51 37 42-27 99 70 94-92 49 57 28-25 63 61v123H0Z"/>
    <path fill="#31516f" d="M0 344 97 282l71 10 49 55 67-68 137 107 104-63 34 12 52-43 66 47 92-49 131 62v88H0Z"/>
    <path fill="#7eb9b9" opacity=".32" d="M0 355h127l49 12h97l28 8h215l24-8h108l37-18h215v15h-190l-29 14H557l-30 11H287l-26-8H171l-39-12H0Z"/>
    {[52,120,744,822].map((x,i) => <path key={x} transform={`translate(${x} ${i%2 ? 261 : 159})`} d="M-14 1 0-21 12-1 4 18-4 22Z" fill={i%2 ? '#70bdbd' : '#a0e0c9'} stroke="#539698" strokeWidth="3"/>)}
    <path d="M306 391l24 49h-82l27-30Zm288-4 39 53h-94l22-39Z" fill="#29455c"/>
    {Array.from({length:48}, (_,n) => <rect key={n} x={(n*131+19)%900} y={(n*37+19)%207} width={n%4 === 0 ? 3 : 1} height={n%4 === 0 ? 3 : 1} fill="#dbfff0" opacity={(n%5+2)/10}/>)}
  </g>
}

const StageScenery = memo(function StageScenery({ index }: { index: number }) {
  const stage: Stage = stages[index]
  return <g>
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor={stage.sky[0]}/><stop offset=".73" stopColor={stage.sky[1]}/><stop offset="1" stopColor={stage.sky[0]}/></linearGradient>
      <linearGradient id="moon" x2="0" y2="1"><stop stopColor="#fde2fa"/><stop offset="1" stopColor="#cf76b9"/></linearGradient>
      <linearGradient id="roof" x2="0" y2="1"><stop stopColor={stage.metal[0]}/><stop offset="1" stopColor={stage.metal[1]}/></linearGradient>
      <radialGradient id="haze"><stop stopColor="#b453a2" stopOpacity=".47"/><stop offset="1" stopColor="#794b99" stopOpacity="0"/></radialGradient>
      <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 3h4" stroke="#09081e" strokeOpacity=".18"/></pattern>
      <pattern id="roofGrid" width="30" height="17" patternUnits="userSpaceOnUse"><path d="M0 0h30v17" fill="none" stroke={stage.accent} strokeOpacity=".25"/></pattern>
    </defs>
    <rect width="900" height="440" fill="url(#sky)"/>
    {index === 0 ? <CityScenery/> : index === 1 ? <FoundryScenery/> : <SanctumScenery/>}
    <rect width="900" height="440" fill="url(#scan)"/>
    {stage.platforms.map(({x,y,w,base}, i) => {
      const color = index === 0 && i === 1 ? '#ff8bbc' : index === 0 && i === 2 ? '#86eaff' : stage.accent
      return <g key={x} shapeRendering="crispEdges">
        {base && (index === 2 ? <path d={`M${x+16} ${y+22}h${w-32}l-42 43-46 11-31 37-50-30-56-15Z`} fill={stage.metal[1]} stroke={stage.metal[0]} strokeWidth="3"/>
          : <><path d={`M${x+28} ${y+35}h${w-56}v${440-y-35}h-${w-56}Z`} fill={stage.metal[1]}/><rect x={x+30} y={y+36} width={w-60} height={440-y-36} fill="url(#roofGrid)"/></>)}
        <path d={`M${x} ${y}h${w}v${base ? 16 : 10}l-${base ? 27 : 14} ${base ? 21 : 9}h-${w-(base ? 54 : 28)}l-${base ? 27 : 14} -${base ? 21 : 9}Z`} fill="url(#roof)" stroke={stage.metal[0]} strokeWidth="2"/>
        {base && Array.from({length:Math.floor(w/32)-1}, (_, j) => <path key={j} d={`M${x+30+j*32} ${y+20}l-6 8h8l6-8Z`} fill={color} opacity={j%2 ? '.46' : '.22'}/>)}
        <path d={`M${x} ${y}h${w}`} stroke={color} strokeWidth={base ? 3 : 2}/>
        <path d={`M${x+4} ${y+6}h${w-8}`} stroke={color} opacity=".44" strokeWidth="2"/>
        <path d={`M${x+8} ${y+10}h10m${w-36} 0h10`} stroke={color} strokeWidth="2"/>
      </g>
    })}
  </g>
})

function Arena({ game }: { game: Game }) {
  return <svg viewBox="0 0 900 440" aria-hidden="true" className="block h-full w-full" preserveAspectRatio="xMidYMid meet">
    <StageScenery index={game.stage}/>
    {game.fighters.map((f, i) => !!f.stocks && <g key={i} transform={`translate(${f.x} ${f.y})`}>
      {f.grounded && <ellipse cx="0" cy="1" rx="25" ry="4" fill="#0b0b20" opacity=".72"/>}
      <g transform={`scale(${f.facing} 1)`} opacity={f.shield > 0 && Math.floor(f.shield * 10) % 2 ? .42 : 1}>
        {f.attack > 0 && <path d={activeMove(f).effect} fill={palette[f.character].color} opacity={activeMove(f).duration - f.attack < activeMove(f).windup ? .35 : .9}/>}
        <Sprite i={f.character} stance={f.attack > 0}/>
      </g>
      <path d="M-5-93h10l-5 5Z" fill={palette[f.character].color}/>
      {f.slow > 0 && <path d="M-30-7l7-9 4 7 7-9 5 11m17 0 4-9 7 9 5-8 8 8" fill="none" stroke="#c9e9ff" strokeWidth="3"/>}
      {game.fighters[0].character === game.fighters[1].character && <text y="-99" textAnchor="middle" className="font-mono" fontWeight="700" fontSize="16" stroke="#151022" strokeWidth="5" paintOrder="stroke" fill="#fff">{i === 0 ? '1' : '2'}</text>}
    </g>)}
    {game.shots.map(s => <g key={s.owner} transform={`translate(${s.x} ${s.y}) scale(${s.direction} 1)`}>
      <path d="M-40 1-12-6-15-12 14-5 20 0 5 10-2 5Z" fill={palette[game.fighters[s.owner].character].color}/>
      <path d="M-13 1 2-2 5-5 15 0 4 5 1 2Z" fill={palette[game.fighters[s.owner].character].pale}/>
    </g>)}
  </svg>
}

function applyHit(r: Fighter, move: Move, direction: number, beep: (kind: number) => void) {
  const equipped = activeMove(r)
  const braced = r.attack > 0 && equipped.armor && equipped.duration - r.attack < equipped.windup
  const weight = palette[r.character].weight
  r.damage += move.damage
  r.slow = Math.max(r.slow, move.slow ?? 0)
  if (braced) { beep(1); return }
  r.vx = direction * (move.push + r.damage * 4.3) / weight
  r.vy = -(move.lift + r.damage * 1.52) / weight
  r.stun = .24 + Math.min(.54, r.damage * .006)
  r.grounded = false
  r.attack = 0
  beep(1)
}

function step(g: Game, dt: number, down: Set<string>, mode: Mode, beep: (kind: number) => void) {
  const stage: Stage = stages[g.stage]
  g.time = Math.max(0, g.time - dt)
  g.fighters.forEach((f, i) => {
    if (!f.stocks) return
    const rival = g.fighters[1-i], dx = rival.x - f.x, dy = rival.y - f.y
    const [attackMove, specialMove] = moves[f.character]
    const cpu = i === 1 && mode === 'solo'
    const held = (action: number, key = 0) => down.has((i ? keys[action].second : keys[action].codes)[key]) || (!i && mode === 'solo' && action !== 2 && action !== 3 && down.has(keys[action].second[key]))
    const support = cpu ? stage.platforms.find(p => Math.abs(f.y-p.y) < 1 && f.x >= p.x-4 && f.x <= p.x+p.w+4) : undefined
    const recovering = cpu && f.y > stage.ground + 14
    const landing = recovering ? stage.platforms.reduce((nearest, p) => Math.abs(f.x-p.x-p.w/2) < Math.abs(f.x-nearest.x-nearest.w/2) ? p : nearest) : undefined
    const chase = Math.abs(dx) > 38 ? Math.sign(dx) : 0
    const move = cpu ? landing ? Math.sign(landing.x+landing.w/2-f.x) : chase : Number(held(0, 1)) - Number(held(0))
    const edgeAhead = support && move !== 0 && (move > 0 ? support.x + support.w - f.x : f.x - support.x) < 27
    const jump = cpu ? (recovering && !f.jumpHeld && f.vy > 45) || (!!edgeAhead && stage.platforms.some(p => p !== support && (p.x + p.w/2 - f.x)*move > 25 && (p.x + p.w/2 - f.x)*move < 280 && p.y >= f.y-120)) || (dy < -35 && Math.abs(dx) < 165 && Math.sin(g.time * 4) > .35) : held(1)
    const basic = cpu ? Math.abs(dx) < attackMove.range && dy > -attackMove.vertical && dy < (attackMove.below ?? attackMove.vertical) : held(2)
    const specialRange = specialMove.projectile ? 243 : specialMove.range + (specialMove.dash && specialMove.dash > 0 ? 52 : 0)
    const dashDestination = f.x + (specialMove.dash ?? 0) * .24 * (Math.sign(dx) || f.facing)
    const dashSafe = !specialMove.dash || !!support && dashDestination > support.x+12 && dashDestination < support.x+support.w-12
    const cpuSpecial = Math.abs(dx) < specialRange && (specialMove.projectile ? Math.abs(dx) > 84 && Math.abs(dy) < 26 : dy > -specialMove.vertical && dy < (specialMove.below ?? specialMove.vertical)) && dashSafe && Math.sin(g.time * 2) > .52
    const special = (!specialMove.groundOnly || f.grounded) && (!specialMove.vault || !f.vaulted) && (cpu ? cpuSpecial || (!!specialMove.vault && recovering) : held(3))
    f.attack = Math.max(0, f.attack - dt)
    f.cooldown = Math.max(0, f.cooldown - dt)
    f.stun = Math.max(0, f.stun - dt)
    f.shield = Math.max(0, f.shield - dt)
    f.slow = Math.max(0, f.slow - dt)
    if (!f.stun) {
      const current = activeMove(f)
      const bracing = f.attack > 0 && current.armor && current.duration - f.attack < current.windup
      const dash = f.attack && !bracing ? current.dash : undefined
      if (dash) f.vx = f.facing * dash
      else if (bracing) f.vx *= Math.pow(.0009, dt)
      else if (move) {
        f.vx += (move * palette[f.character].speed * (cpu ? .77 : 1) * (f.slow > 0 ? .56 : 1) - f.vx) * Math.min(1, 15 * dt)
        if (!f.attack) f.facing = move
      } else f.vx *= Math.pow(.0009,dt)
      if (jump && !f.jumpHeld && f.jumps) { f.vy = f.jumps === 2 ? -505 : -445; f.jumps--; f.grounded = false; if (!cpu) beep(0) }
      if (!cpu && held(4) && !f.grounded && f.vy > 0) f.vy = Math.max(f.vy, 625)
      const useSpecial = special && (!specialMove.groundOnly || f.grounded)
      if ((basic || useSpecial) && !f.cooldown) {
        if (cpu && dx) f.facing = Math.sign(dx)
        f.special = useSpecial
        const attack = activeMove(f)
        f.attack = attack.duration; f.cooldown = cpu ? Math.max(.70, attack.cooldown) : attack.cooldown; f.hit = false
        if (attack.dash && !attack.armor) f.vx = f.facing * attack.dash
        if (attack.vault) { f.vy = -attack.vault; f.vaulted = true; f.grounded = false }
      }
    } else { f.vx *= Math.pow(.36, dt) }
    f.jumpHeld = jump
    const oldY = f.y
    f.x += f.vx * dt
    f.vy += stage.gravity * dt
    f.y += f.vy * dt
    f.grounded = false
    if (f.vy >= 0) for (const p of stage.platforms) {
      if (oldY <= p.y + .05 && f.y >= p.y && f.x > p.x - 4 && f.x < p.x + p.w + 4) {
        f.y = p.y; f.vy = 0; f.jumps = 2; f.grounded = true; f.vaulted = false; break
      }
    }
    if (f.y > 505 || f.x < -67 || f.x > 967) {
      const stocks = f.stocks - 1
      Object.assign(f, freshFighter(i, f.character, stage), { stocks, shield: 1.35 })
      g.shots = g.shots.filter(s => s.owner !== i)
      beep(2)
      if (!stocks) g.winner = rival.stocks ? 1-i : -1
    }
  })
  g.fighters.forEach((f, i) => {
    const r = g.fighters[1-i], attack = activeMove(f)
    if (!f.stocks || !r.stocks || !f.attack || f.hit || attack.duration - f.attack < attack.windup) return
    if (attack.projectile) {
      g.shots.push({ owner: i, x: f.x + 42*f.facing, y: f.y-36, direction: f.facing, life: .55 })
      f.hit = true
      return
    }
    const delta = r.x-f.x, dx = attack.radial ? Math.abs(delta) : delta*f.facing, dy = r.y-f.y
    if (r.shield || (attack.groundOnly && !f.grounded) || dx < -17 || dx > attack.range || dy < -attack.vertical || dy > (attack.below ?? attack.vertical)) return
    f.hit = true
    const direction = attack.radial ? Math.sign(delta) || f.facing : f.facing
    applyHit(r, attack, attack.pull ? -direction : direction, beep)
  })
  g.shots = g.shots.filter(s => {
    const target = g.fighters[1-s.owner]
    const previous = s.x
    s.x += s.direction * 480 * dt
    s.life -= dt
    if (target.stocks && !target.shield && target.x >= Math.min(previous, s.x)-28 && target.x <= Math.max(previous, s.x)+28 && Math.abs(target.y-36-s.y) < 32) {
      applyHit(target, moves[g.fighters[s.owner].character][1], s.direction, beep)
      return false
    }
    return s.life > 0 && s.x > -20 && s.x < 920
  })
  if (!g.time && g.winner === null) {
    const [a,b] = g.fighters
    g.winner = a.stocks !== b.stocks ? (a.stocks > b.stocks ? 0 : 1) : a.damage !== b.damage ? (a.damage < b.damage ? 0 : 1) : -1
  }
}

const eyebrow = 'font-mono text-xs font-semibold uppercase tracking-[.19em]'
const panel = 'border border-[#352c4d] bg-[#171329]'
const miniButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#3b314f] bg-[#19142b] px-3 text-sm font-semibold text-[#e4d9f3] transition-colors hover:border-[#a486ce] hover:bg-[#2a1e40]'

function PlayerCard({ fighter, i, mode }: { fighter: Fighter; i: number; mode: Mode }) {
  const c = palette[fighter.character]
  return <div className={`flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 min-[500px]:flex-nowrap sm:gap-3 ${i ? 'flex-row-reverse text-right' : ''}`}>
    <div style={{borderColor: c.dark, background: c.dark+'62'}} className="hidden size-12 shrink-0 overflow-hidden rounded-md border min-[500px]:block">
      <svg aria-hidden="true" viewBox="-42 -86 84 70" className="size-full"><g transform={i ? 'scale(-1 1)' : undefined}><Sprite i={fighter.character}/></g></svg>
    </div>
    <div>
      <div className="flex items-center gap-1 whitespace-nowrap sm:gap-2" style={{flexDirection: i ? 'row-reverse' : 'row'}}>
        <span className="font-display text-sm font-black sm:text-xl" style={{color:c.color}}>{c.name}</span>
        <span className="rounded-sm bg-[#332742] px-1.5 font-mono text-xs leading-5 text-[#e5d9f6]">{i ? mode === 'solo' ? 'CPU' : 'P2' : 'P1'}</span>
      </div>
      <div aria-label={`${fighter.stocks} lives left`} className={`mt-1 flex gap-1.5 ${i ? 'justify-end' : ''}`}>
        {[0,1,2].map(j => <span key={j} className="size-2 rotate-45 rounded-[1px] border" style={{borderColor:j < fighter.stocks ? c.color : '#786486',background:j < fighter.stocks ? c.color : 'transparent'}}/>)}
      </div>
    </div>
    <span className="basis-full font-display text-lg font-extrabold tabular-nums min-[500px]:basis-auto sm:mx-2 sm:text-3xl" style={{color:c.color}}>{fighter.damage}<span className="text-sm sm:text-lg">%</span></span>
  </div>
}

function Keycap({ children }: { children: string }) {
  return <kbd className="inline-flex h-7 min-w-7 items-center justify-center rounded border border-b-[3px] border-[#514363] bg-[#241c37] px-1.5 font-mono text-sm font-semibold text-[#faf2ff]">{children}</kbd>
}

function ControlKeys({ group }: { group: string[] }) {
  return <span className="inline-flex flex-wrap items-center gap-1">{group.map(s => s === '/' ? <span key={s} className="text-sm text-[#d4c0e4]">/</span> : <Keycap key={s}>{s}</Keycap>)}</span>
}

function controlLabels(k: typeof keys[number], mode: Mode, player = 0) {
  if (player === 1) return k.two
  return mode === 'solo' && k.second[0].startsWith('Arrow') ? [...k.two, '/', ...k.one] : k.one
}

function RosterPicker({ lineup, mode, locked, onPick }: { lineup: Lineup; mode: Mode; locked: boolean; onPick: (side: 0 | 1, character: number) => void }) {
  const [side, setSide] = useState<0 | 1>(0)
  const roles = [mode === 'solo' ? 'You' : 'Player 1', mode === 'solo' ? 'CPU' : 'Player 2']
  const selected = lineup[side]
  return <section id="fighter-roster" tabIndex={-1} aria-labelledby="roster-title" className={`${panel} scroll-mt-4 rounded-xl p-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#e4b9ff] sm:col-span-2 sm:p-[18px] lg:col-span-1`}>
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 id="roster-title" className="flex items-center gap-2 font-display text-base font-extrabold tracking-[.07em] uppercase"><Icon name="duo" className="size-[18px] text-[#da9ef9]"/> Choose fighters</h2>
      <span className="rounded bg-[#302243] px-2 py-1 font-mono text-xs font-semibold text-[#e0cbf5]">{palette.length} TOTAL</span>
    </div>
    <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg border border-[#3c2d50] bg-[#110e20] p-1" role="group" aria-label="Side to customize">
      {roles.map((role, i) => <button key={i} type="button" aria-pressed={side === i} onClick={() => setSide(i === 0 ? 0 : 1)} className={`flex min-h-11 min-w-0 flex-col items-center justify-center rounded-md px-1 text-sm leading-tight ${side === i ? 'bg-[#35254a] text-white' : 'text-[#d2bedf] hover:bg-[#231a37]'}`}>
        <span className="font-bold">{role}</span><span className="font-display font-bold" style={{color:palette[lineup[i]].color}}>{palette[lineup[i]].name}</span>
      </button>)}
    </div>
    <div role="group" aria-label={`${roles[side]} fighter`} className="grid grid-cols-4 gap-1.5">
      {palette.map((c, i) => <button key={c.name} type="button" aria-label={`${c.name}, ${c.style}`} aria-pressed={selected === i} disabled={locked} onClick={() => onPick(side, i)} className="relative isolate flex min-h-[74px] min-w-0 flex-col items-center justify-end rounded-lg border px-0.5 pb-1.5 enabled:hover:brightness-125 disabled:cursor-not-allowed" style={{borderColor:selected === i ? c.color : '#443654',background:`radial-gradient(ellipse at 50% 12%, ${c.dark}, #1a142c 76%)`}}>
        <svg aria-hidden="true" viewBox="-57 -88 114 87" className="h-12 w-full"><Sprite i={i}/></svg>
        <span className="font-display text-sm font-extrabold" style={{color:c.color}}>{c.name}</span>
        {selected === i && <svg aria-hidden="true" viewBox="0 0 16 16" className="absolute top-1 right-1 size-3.5 rounded-full p-0.5" style={{background:c.color}}><path d="m3 8 3 3 7-7" fill="none" stroke="#180f25" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </button>)}
    </div>
    <p className="mt-3 text-sm leading-snug text-[#e0cce9]" aria-live="polite">{locked ? 'Reset the match to change fighters.' : <><span className="font-bold" style={{color:palette[selected].color}}>{palette[selected].name}</span> · {palette[selected].style}<br/>{moves[selected].map(m => m.name).join(' / ')}</>}</p>
  </section>
}

function StagePicker({ selected, locked, onPick }: { selected: number; locked: boolean; onPick: (index: number) => void }) {
  return <section id="arena-picker" tabIndex={-1} aria-labelledby="arena-picker-title" className={`${panel} mt-4 scroll-mt-4 rounded-xl p-3 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#e4b9ff] sm:p-4`}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 id="arena-picker-title" className="flex items-center gap-2 font-display text-base font-extrabold tracking-[.07em] uppercase"><Icon name="target" className="size-[18px] text-[#91ecdd]"/> Choose arena</h2>
      <span className="rounded bg-[#302243] px-2 py-1 font-mono text-xs font-semibold text-[#e0cbf5]">{stages.length} STAGES</span>
    </div>
    <div className="grid gap-2 min-[690px]:grid-cols-3" role="group" aria-label="Arena">
      {stages.map((stage, i) => <button key={stage.name} type="button" aria-pressed={selected === i} disabled={locked} onClick={() => onPick(i)} className="flex min-h-[65px] min-w-0 items-center gap-2 rounded-lg border bg-[#1e1730] p-1.5 text-left enabled:hover:bg-[#342343] disabled:cursor-not-allowed sm:p-2" style={{borderColor:selected === i ? stage.accent : '#443654'}}>
        <svg aria-hidden="true" viewBox="0 0 900 440" className="h-[44px] w-[59px] shrink-0 rounded bg-[#110f20]" preserveAspectRatio="xMidYMid slice">
          <rect width="900" height="440" fill={stage.sky[1]}/>
          {i === 1 ? <path fill="#f18c55" d="M0 402h900v38H0Z M125 96h30v275h-30Zm585 0h30v275h-30Z"/> : <circle cx="640" cy="102" r="60" fill={stage.accent} opacity=".65"/>}
          <path fill={stage.sky[0]} d={i === 2 ? 'M0 355 169 190 339 328 505 232 667 338 900 197V440H0Z' : 'M0 353h139v-81h53v-64h108v112h151v-44h71v-67h65v66h103v-83h94v170h116v78H0Z'}/>
          {stage.platforms.map(p => <path key={p.x} d={`M${p.x} ${p.y}h${p.w}`} stroke={stage.accent} strokeWidth="15"/>)}
        </svg>
        <span className="min-w-0 flex-1"><span className="block font-display text-sm font-extrabold" style={{color:stage.accent}}>{stage.name}</span><span className="block text-sm leading-tight text-[#ddcbe8]">{stage.detail}</span></span>
      </button>)}
    </div>
    {locked && <p className="mt-2 text-sm text-[#e0cce9]">Reset the match to change arenas.</p>}
  </section>
}

export default function App() {
  const [mode, setMode] = useState<Mode>('solo')
  const [phase, setPhase] = useState<Phase>('ready')
  const [lineup, setLineup] = useState<Lineup>([0, 1])
  const [stage, setStage] = useState(0)
  const [muted, setMuted] = useState(true)
  const [, render] = useState(0)
  const game = useRef(freshGame(lineup, stage))
  const down = useRef(new Set<string>())
  const dialog = useRef<HTMLDialogElement>(null)
  const arena = useRef<HTMLDivElement>(null)
  const start = useRef<HTMLButtonElement>(null)
  const context = useRef<AudioContext | null>(null)
  const focusOnPlay = useRef(false)
  const [fullscreen, setFullscreen] = useState(false)
  const beep = useCallback((kind: number) => {
    if (muted || !context.current) return
    const audio = context.current, now = audio.currentTime
    const oscillator = audio.createOscillator(), gain = audio.createGain()
    const duration = kind === 2 ? .24 : .09
    oscillator.type = kind === 1 ? 'triangle' : 'square'
    oscillator.frequency.setValueAtTime([280, 150, 310][kind], now)
    oscillator.frequency.exponentialRampToValueAtTime([570, 64, 52][kind], now + duration)
    gain.gain.setValueAtTime(.045, now)
    gain.gain.exponentialRampToValueAtTime(.001, now + duration)
    oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(now+duration)
  }, [muted])

  function unlockSound() {
    if (!window.AudioContext) return
    context.current ??= new AudioContext()
    if (context.current.state === 'suspended') void context.current.resume().catch(() => {})
  }
  const locked = phase === 'playing' || phase === 'paused'
  function reset(next = lineup, nextStage = stage) { down.current.clear(); game.current = freshGame(next, nextStage); setPhase('ready'); render(v => v+1) }
  function selectFighter(side: 0 | 1, character: number) {
    if (lineup[side] === character || phase === 'playing' || phase === 'paused') return
    const next: Lineup = [...lineup]
    next[side] = character
    setLineup(next)
    reset(next)
  }
  function selectStage(index: number) {
    if (locked || index === stage) return
    setStage(index)
    reset(lineup, index)
  }
  function play() {
    if (!muted) unlockSound()
    if (phase !== 'paused') game.current = freshGame(lineup, stage)
    down.current.clear(); focusOnPlay.current = true; setPhase('playing')
  }

  useEffect(() => {
    let frame = 0, previous = 0
    if (phase === 'playing') {
      if (focusOnPlay.current) { arena.current?.focus({preventScroll:true}); focusOnPlay.current = false }
      const tick = (now: number) => {
        if (previous) step(game.current, Math.min(.031, (now-previous)/1000), down.current, mode, beep)
        previous = now
        render(v => v+1)
        if (game.current.winner !== null) { down.current.clear(); setPhase('over'); return }
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(frame)
  }, [phase, mode, beep])

  useEffect(() => {
    const gameKeys = new Set(keys.flatMap(k => [...k.codes,...k.second.filter(code => mode === 'local' || code.startsWith('Arrow'))]))
    const inputCode = (e: KeyboardEvent) => e.key.startsWith('Arrow') ? e.key : e.code
    function press(e: KeyboardEvent) {
      if (phase !== 'playing' || dialog.current?.open || e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement && (e.target.matches('input,textarea,select') || e.target.isContentEditable))) return
      if (e.code === 'Escape') { e.preventDefault(); down.current.clear(); setPhase('paused'); return }
      const code = inputCode(e)
      if (gameKeys.has(code)) { e.preventDefault(); down.current.add(code) }
    }
    function release(e: KeyboardEvent) { down.current.delete(inputCode(e)) }
    function blur() { down.current.clear(); if (phase === 'playing') setPhase('paused') }
    window.addEventListener('keydown', press); window.addEventListener('keyup', release); window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', press); window.removeEventListener('keyup', release); window.removeEventListener('blur', blur) }
  }, [phase, mode])
  useEffect(() => {
    if (phase === 'paused' || phase === 'over') start.current?.focus({preventScroll: true})
  }, [phase])
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === arena.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const seconds = Math.ceil(game.current.time)
  const clock = `${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`

  return <div className="min-h-screen bg-[#100d1e] text-[#f7f0ff]">
    <header className="border-b border-[#2c233f] bg-[#130f24]">
      <div className="mx-auto flex min-h-[72px] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-8 xl:px-14">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg border border-[#ff86bf] bg-[#ff519d] text-[#1b1025] shadow-[3px_3px_0_#822d61]"><Icon name="bolt" className="size-6 fill-current"/></div>
          <span className="font-display text-[22px] leading-none font-black tracking-[.04em]">KNOCK<span className="text-[#ff67ac]">OUT</span></span>
          <span className="hidden border-l border-[#4a3b60] pl-3 font-mono text-xs font-semibold tracking-widest text-[#c7b4de] sm:inline">ARCADE</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button className={miniButton} type="button" onClick={() => { if (phase === 'playing') { down.current.clear(); setPhase('paused') } dialog.current?.showModal() }}><Icon name="book" className="size-[18px] text-[#d29cf7]"/><span>How to play</span></button>
          <button className={`${miniButton} w-11 px-0`} type="button" aria-label="Sound" aria-pressed={!muted} title={muted ? 'Unmute sound' : 'Mute sound'} onClick={() => { if (muted) unlockSound(); setMuted(!muted) }}><Icon name={muted ? 'mute' : 'sound'} /></button>
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-[1440px] px-4 pt-7 pb-6 sm:px-8 sm:pt-9 xl:px-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className={`${eyebrow} mb-2.5 flex items-center gap-2 text-[#cfa6ef]`}><span className="h-px w-6 bg-[#df7cf0]"/> THE PLATFORM FIGHTER</div>
          <h1 className="font-display text-[clamp(2.25rem,6vw,4.6rem)] leading-[.94] font-black tracking-[-.05em] uppercase">Rooftop <span className="text-[#ff61a8]">Rumble</span></h1>
          <p className="mt-3 text-base text-[#c8b8da]">Eight fighters. Three arenas. Last one standing wins.</p>
        </div>
        <a href="#arena-picker" aria-label={`Choose arena. Selected: ${stages[stage].name}`} className="inline-flex min-h-11 items-center gap-2 rounded border border-[#443357] bg-[#1c142e] px-3 py-2 font-mono text-sm font-semibold uppercase tracking-wide text-[#dfc9f4] hover:border-[#a485c3]"><span className="size-2 rounded-full" style={{background:stages[stage].accent}}/> Arena {String(stage+1).padStart(2,'0')} <span className="text-[#bd9fd4]">/</span> {stages[stage].name} <span aria-hidden="true">↓</span></a>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_292px] xl:grid-cols-[minmax(0,1fr)_314px]">
        <section aria-label="Rooftop Rumble game" className="min-w-0">
          <div ref={arena} tabIndex={-1} className={`${panel} group/arena overflow-hidden rounded-xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#e4b9ff] fullscreen:flex fullscreen:flex-col fullscreen:rounded-none`}>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 border-b border-[#3a2d50] px-2 py-2.5 sm:gap-3 sm:px-4">
              <PlayerCard fighter={game.current.fighters[0]} i={0} mode={mode}/>
              <div className="px-1 text-center sm:px-3">
                <div className="font-mono text-xs font-semibold tracking-widest text-[#c8b4dc]">TIME</div>
                <div className="font-display text-xl leading-none font-extrabold tabular-nums sm:text-[27px]">{clock}</div>
              </div>
              <PlayerCard fighter={game.current.fighters[1]} i={1} mode={mode}/>
            </div>
            <div className="relative isolate aspect-[900/440] min-h-[240px] bg-[#15122e] group-[:fullscreen]/arena:aspect-auto group-[:fullscreen]/arena:min-h-0 group-[:fullscreen]/arena:flex-1">
              <div className="absolute inset-0"><Arena game={game.current}/></div>
              {phase !== 'playing' && <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_center,#100b22_4%,#100b22c9_33%,#100b2240_65%,transparent_90%)] px-3 text-center">
                <div className="flex flex-col items-center">
                  <div className={`${eyebrow} mb-2 flex items-center gap-2.5`} style={{color:stages[stage].accent}}><span className="h-px w-5 bg-current"/>{phase === 'over' ? 'MATCH COMPLETE' : phase === 'paused' ? 'TAKE A BREATHER' : stages[stage].name}<span className="h-px w-5 bg-current"/></div>
                  <h2 className="font-display text-[clamp(1.8rem,5vw,3.65rem)] leading-none font-black tracking-[-.035em] uppercase drop-shadow-[0_3px_0_#41204e]">{phase === 'over' ? game.current.winner === -1 ? 'Draw!' : `${palette[lineup[game.current.winner ?? 0]].name}${lineup[0] === lineup[1] ? ` (${game.current.winner === 1 ? mode === 'solo' ? 'CPU' : 'P2' : 'P1'})` : ''} Wins!` : phase === 'paused' ? 'Match paused' : 'Ready to Rumble?'}</h2>
                  <p className="mt-2 mb-4 max-w-[310px] text-sm font-medium text-[#e6d7f7] sm:mb-5 sm:text-base">{phase === 'over' ? `Run it back at ${stages[stage].name}.` : phase === 'paused' ? 'Resume when you’re ready.' : 'Knock your rival off the stage to win.'}</p>
                  <button ref={start} onClick={play} type="button" className="inline-flex min-h-12 items-center gap-2.5 rounded-md border border-[#ff9bce] bg-[#ff519d] px-6 font-display text-[15px] font-black tracking-[.10em] text-[#210e25] uppercase shadow-[0_4px_0_#9f326f,0_0_24px_#ff519d4a] transition-colors hover:bg-[#ff86bb] focus-visible:outline-white"><Icon name="play" className="size-[18px] fill-current"/>{phase === 'over' ? 'Rematch' : phase === 'paused' ? 'Resume match' : 'Start match'}</button>
                </div>
              </div>}
            </div>
            <div className="flex min-h-12 items-center justify-between gap-2 border-t border-[#392e4d] px-3 sm:px-4">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wide text-[#d2beda]"><span className={`size-2 rounded-full ${phase === 'playing' ? 'bg-[#64efcd]' : 'bg-[#da91ef]'}`}/>{phase === 'ready' ? 'AWAITING MATCH' : phase === 'playing' ? 'MATCH LIVE' : phase === 'paused' ? 'PAUSED' : 'MATCH COMPLETE'}</div>
              <div className="flex items-center gap-0.5 text-[#d8c4ea]">
                {(phase === 'ready' || phase === 'over') && !fullscreen && <a href="#fighter-roster" className="inline-flex min-h-11 items-center rounded px-2 text-sm font-semibold hover:bg-[#33254c] lg:hidden">Fighters</a>}
                {phase === 'playing' && <button type="button" className="grid size-11 place-items-center rounded hover:bg-[#33254c]" aria-label="Pause match" title="Pause match" onClick={() => { down.current.clear(); setPhase('paused') }}><Icon name="pause" className="size-[17px]"/></button>}
                <button type="button" className="grid size-11 place-items-center rounded hover:bg-[#33254c]" aria-label="Reset match" title="Reset match" onClick={() => reset()}><Icon name="reset" className="size-[17px]"/></button>
                {document.fullscreenEnabled && <button type="button" className="grid size-11 place-items-center rounded hover:bg-[#33254c]" aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} onClick={() => { if (fullscreen) void document.exitFullscreen().catch(() => {}); else void arena.current?.requestFullscreen().catch(() => {}) }}><Icon name="expand" className="size-[17px]"/></button>}
              </div>
            </div>
            {phase === 'playing' && <div className="grid gap-2 border-t border-[#352c4d] p-2 [@media(pointer:fine)]:hidden">
              {(mode === 'local' ? [0,1] : [0]).map(i => <div key={i} className="grid grid-cols-3 gap-1 min-[430px]:grid-cols-6" aria-label={`Player ${i+1} touch controls`}>
                {['Left','Right','Jump','Attack','Special','Fast fall'].map((action,j) => {
                  const code = (i ? keys.flatMap(k => k.second) : keys.flatMap(k => k.codes))[j]
                  return <button key={code} type="button" className="min-h-11 touch-none rounded bg-[#352549] text-sm font-semibold active:bg-[#6b3980]" aria-label={`Player ${i+1} ${action}`} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); down.current.add(code) }} onLostPointerCapture={() => down.current.delete(code)} onPointerUp={() => down.current.delete(code)} onPointerCancel={() => down.current.delete(code)}>{['←','→','↑','Attack','Special','↓'][j]}</button>
                })}
              </div>)}
            </div>}
          </div>

          <div className={`${panel} mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg px-3 py-3 sm:px-4`}>
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#e1b8fa]"><Icon name="keyboard" className="size-[18px]"/> {mode === 'local' ? 'P1 CONTROLS' : 'CONTROLS'}</span>
            {keys.map(k => <div key={k.label} className="flex items-center gap-1.5"><ControlKeys group={controlLabels(k, mode)}/><span className="ml-0.5 text-sm text-[#dac9e7]">{k.label}</span></div>)}
            {mode === 'local' && <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#352c4d] pt-3"><span className="inline-flex items-center gap-2 text-sm font-bold text-[#96effb]"><Icon name="keyboard" className="size-[18px]"/> P2 CONTROLS</span>{keys.map(k => <div key={k.label} className="flex items-center gap-1.5"><ControlKeys group={controlLabels(k, mode, 1)}/><span className="ml-0.5 text-sm text-[#dac9e7]">{k.label}</span></div>)}</div>}
          </div>
          <StagePicker selected={stage} locked={locked} onPick={selectStage}/>
        </section>

        <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <RosterPicker lineup={lineup} mode={mode} locked={locked} onPick={selectFighter}/>
          <section className={`${panel} rounded-xl p-4 sm:p-[18px]`}>
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-extrabold tracking-[.07em] uppercase"><Icon name="bolt" className="size-[18px] text-[#ff71b4]"/> Game mode</h2>
            <div className="grid gap-2.5">
              {([{id:'solo', title:'Solo vs CPU', detail:'Take on a computer rival', icon:'solo'}, {id:'local', title:'Local 2 Player', detail:'Share a keyboard with a friend', icon:'duo'}] as const).map(m => <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => { if (mode !== m.id) { setMode(m.id); reset() } }} className={`flex min-h-[65px] items-center gap-3 rounded-lg border p-2.5 text-left transition-colors ${mode === m.id ? 'border-[#cb619f] bg-[#362039]' : 'border-[#433552] bg-[#1d172f] hover:border-[#8b68a5]'}`}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-md ${mode === m.id ? 'bg-[#56294b] text-[#ff96cb]' : 'bg-[#302343] text-[#dfb8f4]'}`}><Icon name={m.icon} className="size-[19px]"/></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{m.title}</span><span className="mt-0.5 block text-sm leading-tight text-[#d0bcde]">{m.detail}</span></span>
                <span aria-hidden="true" className={`grid size-3.5 shrink-0 place-items-center rounded-full border ${mode === m.id ? 'border-[#ff81c2]' : 'border-[#847193]'}`}>{mode === m.id && <span className="size-1.5 rounded-full bg-[#ff81c2]"/>}</span>
              </button>)}
            </div>
          </section>
          <section className={`${panel} rounded-xl p-4 sm:p-[18px]`}>
            <h2 className="mb-2.5 flex items-center gap-2 font-display text-base font-extrabold tracking-[.07em] uppercase"><Icon name="target" className="size-[19px] text-[#77eedf]"/> Match rules</h2>
            <dl className="divide-y divide-[#362b49] text-sm">
              {[['Lives', '3 per fighter'], ['Time limit', '2 minutes'], ['Win condition', 'Last fighter standing']].map(([label,value]) => <div key={label} className="flex flex-wrap justify-between gap-x-2 py-2.5"><dt className="text-[#ccbbdb]">{label}</dt><dd className="font-bold text-[#f3e8fc]">{value}</dd></div>)}
            </dl>
            <div className="mt-2.5 rounded-lg border border-[#58395f] bg-[#291a36] p-3">
              <div className={`${eyebrow} mb-1.5 flex items-center gap-1.5 text-[#ffadcf]`}><Icon name="bolt" className="size-3.5"/> Pro tip</div>
              <p className="text-sm leading-relaxed text-[#e0cce9]">The higher your damage, the farther you fly. Save your double jump to get back on stage!</p>
            </div>
          </section>
        </aside>
      </div>
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#302642] pt-4 font-mono text-xs tracking-[.11em] text-[#baabcb]"><span>KNOCKOUT ARCADE <span aria-hidden="true" className="mx-1 text-[#ff88bf]">/</span> 01</span><span>BUILT FOR THE BRAWL.</span></footer>
    </main>

    <dialog ref={dialog} className="fixed inset-0 m-auto max-h-[calc(100%-2rem)] w-[min(92vw,490px)] rounded-xl border border-[#70557f] bg-[#1b152d] p-5 text-[#f6edfe] shadow-2xl backdrop:bg-[#0c081cd9] sm:p-7" aria-labelledby="guide-title">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 id="guide-title" className="font-display text-2xl font-black uppercase">How to play</h2><form method="dialog"><button className={miniButton} type="submit" autoFocus>Close</button></form></div>
      <p className="mb-4 text-sm leading-relaxed text-[#e7d8f3]">Land hits to build up your rival’s damage, then knock them off the stage. Every ring-out costs one life. If time runs out, most lives wins, then lowest damage.</p>
      <table className="w-full text-left text-sm"><thead className="text-[#e5b7fa]"><tr><th className="pb-2">Action</th><th className="pb-2">{mode === 'solo' ? 'You' : 'Player 1'}</th>{mode === 'local' && <th className="pb-2">Player 2</th>}</tr></thead><tbody>{keys.map(k => <tr className="border-t border-[#443354]" key={k.label}><th className="py-2 font-medium" scope="row">{k.label}</th>{(mode === 'local' ? [0,1] : [0]).map(i => <td key={i} className="py-2"><ControlKeys group={controlLabels(k, mode, i)}/></td>)}</tr>)}</tbody></table>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {moves.map((set, i) => <section key={palette[i].name} className="rounded-lg border border-[#443354] bg-[#241a37] p-3">
          <h3 className="mb-2 font-display text-base font-extrabold" style={{color:palette[i].color}}>{palette[i].name}</h3>
          <ul className="space-y-2 text-sm text-[#e7d8f3]">{set.map(m => <li key={m.name}><strong className="text-[#f7f0ff]">{m.name}:</strong> {m.description}</li>)}</ul>
        </section>)}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[#d8c4e8]">Tap jump again in midair to double jump. Hold fast fall while descending to land sooner. Press Escape to pause.</p>
    </dialog>
  </div>
}
