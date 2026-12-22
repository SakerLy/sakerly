import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

// Platane/snk supplies the calendar and collision-free route. Keep its timing
// so that each cell disappears exactly when the head reaches it.
const source = readFileSync(process.argv[2], "utf8");
const duration = Number(source.match(/\.s\{[^}]*?(\d+)ms/)?.[1]);
const route = source.match(/@keyframes s0\{.*?\}\}/)?.[0];
assert(duration && route?.includes("translate("), "Unknown snk animation format");
const events = new Map();
for (const [,id,start,level,end] of source.matchAll(/@keyframes (c\w+)\{([\d.]+)%\{fill:var\(--c(\d)\)\}([\d.]+)%,100%/g)) {
  events.set(id, { time:(+start + +end)/2, level });
}
const cells = [...source.matchAll(/<rect class="c(?: (c\w+))?" x="(\d+)" y="(\d+)"/g)];
assert(cells.length >= 350 && cells.length <= 371, "Unexpected contribution grid size");
const times = [...events.values()].map(e => e.time).sort((a,b) => a-b);
const count = times.length;
assert.equal(cells.filter(c => c[1]).length, count, "Missing pickup times");

const loop = duration+"ms linear infinite";
let css = "", grid = "", bursts = "";
for (const [,id,x,y] of cells) {
  const cell = events.get(id);
  grid += `<rect x="${x}" y="${y}" width="12" height="12" rx="3" fill="var(--c${cell?.level ?? 0})"${cell ? ' class="'+id+'"' : ''}/>\n`;
  if (!cell) continue;
  const delay = Math.round(cell.time*duration/100);
  css += `@keyframes eat-${id}{${Math.max(0,cell.time-.01)}%{fill:var(--c${cell.level})}${cell.time}%{fill:#ffe795}${Math.min(100,cell.time+15000/duration)}%,100%{fill:var(--c0)}}
.${id}{animation:eat-${id} ${loop}}
.${id}-spark{animation:spark ${loop} ${delay}ms}\n`;
  bursts += `<g transform="translate(${+x+6} ${+y+6})"><path class="${id}-spark" opacity="0" d="M-9 -9l-5 -5M9 9l5 5M-9 9l-5 5M9 -9l5 -5"/></g>\n`;
}

// Animate a clipped strip of numbers instead of requiring script in README images.
let score = "", steps = "", progress = "";
for (let i=0;i<=count;i++) {
  const at = i ? times[i-1] : 0;
  steps += `${at}%{transform:translateY(-${32*i}px)}`;
  progress += `${at}%{transform:scaleX(${i/(count||1)})}`;
  score += `<text x="52" y="${23+i*32}">${String(i).padStart(2,"0")}</text>`;
}
let tail = "";
const fire = ["#ffbc54","#ff952d","#ff7020","#ff5317","#ff3815","#dc3014","#b3230f","#831e10","#581b12"];
fire.forEach((color,i) => {
  const radius = 7-i*.45;
  tail = `<g class="runner" style="animation-delay:${(i+1)*74-duration}ms"><rect x="${8-radius}" y="${8-radius}" width="${2*radius}" height="${2*radius}" rx="4" fill="${color}"/></g>\n`+tail;
});

for (const [index,output] of process.argv.slice(3).entries()) {
  const dark = index===0;
  const background = dark ? "#101010" : "#fff7ee";
  const empty = dark ? "#252221" : "#eadfd7";
  const ink = dark ? "#fff6ed" : "#30140a";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 930 260" width="930" height="260" font-family="Segoe UI,Arial,sans-serif">
<title>Contribution Snake · ${count} active days</title>
<desc>Animated contribution calendar based on Platane/snk. The snake collects each active day.</desc>
<defs>
  <linearGradient id="flame"><stop stop-color="#df2e0c"/><stop offset=".6" stop-color="#ff5525"/><stop offset="1" stop-color="#ffbe55"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#ff5a13" stop-opacity=".9"/><stop offset="1" stop-color="#ff4500" stop-opacity="0"/></radialGradient>
  <clipPath id="window"><rect width="55" height="32"/></clipPath>
</defs>
<style>
:root{--c0:${empty};--c1:#8e301c;--c2:#dc3d12;--c3:#ff7026;--c4:#ffba57}
@media(prefers-reduced-motion:no-preference){
${route}
.runner{animation:s0 ${loop}}

@keyframes spark{0%{opacity:1;transform:scale(.45)}${Math.min(95,32000/duration)}%,100%{opacity:0;transform:scale(1.5)}}
@keyframes points{${steps}}
@keyframes progress{${progress}}
#score{animation:points ${duration}ms steps(1,end) infinite}
#bar{animation:progress ${duration}ms steps(1,end) infinite}
${css}}
@media(prefers-reduced-motion:reduce){.runner,#counter{display:none}}
</style>
<rect width="930" height="260" rx="20" fill="${background}"/>
<path d="M33 44h12V29h15v9h8" fill="none" stroke="#ff5525" stroke-width="7" stroke-linejoin="round"/>
<rect x="63" y="32" width="13" height="12" rx="4" fill="#ffad49"/><circle cx="72" cy="36" r="1.6"/>
<text x="90" y="44" fill="${ink}" font-size="24" font-weight="700">Contribution Snake</text>
<g font-family="Consolas,monospace" font-size="20" font-weight="bold">
  <g id="counter" transform="translate(645 21)" fill="#ff602c" text-anchor="end">
    <g clip-path="url(#window)"><g id="score">${score}</g></g>
    <text x="72" y="23">/</text>
  </g>
  <text x="896" y="44" text-anchor="end" fill="${ink}">${String(count).padStart(2,"0")} ACTIVE DAYS</text>
</g>
<g transform="translate(41 85)">
${grid}
${tail}
<g class="runner">
  <circle cx="8" cy="8" r="26" fill="url(#glow)"/>
  <rect x="-.5" y="-.5" width="17" height="17" rx="5" fill="#fff1a3" stroke="#ff9d23"/>
  <path d="M4.5 5v4M11.5 5v4" stroke="#38130a" stroke-width="2.8" stroke-linecap="round"/>
</g>
<g stroke="#ffba49" stroke-width="2" stroke-linecap="round">${bursts}</g>
</g>
<g transform="translate(41 228)">
  <rect width="848" height="7" rx="3.5" fill="${empty}"/>
  <rect id="bar" width="848" height="7" rx="3.5" fill="url(#flame)" style="transform:scaleX(0)"/>
</g>
</svg>\n`;
  writeFileSync(output,svg);
}
