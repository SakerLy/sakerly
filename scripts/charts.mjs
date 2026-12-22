import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

// Use the same snapshot and scope as the daily profile-summary-cards job.
const card = name => readFileSync("profile-summary-card-output/github_dark/" + name + ".svg", "utf8");
const labels = svg => [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
const hot = "#ff5826", muted = "#c1b8b3", white = "#fffaf6";
const rect = (x,y,w,h,fill,r=5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const text = (x,y,value,size=17,color=white,weight=500,anchor="start") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${color}">${value}</text>`;
const center = (x,y,value,size,color,weight) => text(x,y,value,size,color,weight,"middle");
function save(name, width, height, title, body) {
  assert(!/NaN|undefined|Infinity/.test(body));
  writeFileSync("assets/" + name + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="Segoe UI,Arial,sans-serif">
<title>${title}</title>
<defs>
  <linearGradient id="fire" x2="0" y2="1">
    <stop stop-color="#ffab58"/><stop offset="1" stop-color="#ff3a0b"/>
  </linearGradient>
  <linearGradient id="mist" x2="0" y2="1">
    <stop stop-color="#ff5320" stop-opacity=".45"/><stop offset="1" stop-color="#ff3900" stop-opacity=".02"/>
  </linearGradient>
</defs>
${rect(0,0,width,height,"#101010",20)}
${body}
</svg>\n`);
}

const profile = card("0-profile-details");
const info = labels(profile);
const stats = labels(card("3-stats")).slice(6);
assert.equal(stats.length,5);
const dates = info.filter(v => /^\d\d\/\d\d$/.test(v));
const total = info.find(v => /contributions? on GitHub/i.test(v))?.split(" ")[0];
const area = profile.match(/class="gpsc-chart"[^>]*><path [^>]* d="(M[\d.,CLZe+-]+)"/)?.[1];
assert(area && dates.length > 1 && total, "Unexpected summary chart format");
const line = area.split("L")[0];
const points = line.split("C").map(p => p.replace(/^M/,"").split(",").slice(-2).map(Number));
const maxTick = Math.max(...info.filter(v => /^\d+$/.test(v)).map(Number));
const baseline = Number(area.match(/L[\d.]+,([\d.]+)/)[1]);
const sx = 684 / points.at(-1)[0], sy = 118 / baseline;
let top = text(32,42,"Contributions",24,white,700) + text(32,111,total,54,hot,750)
  + text(32,141,"On GitHub",17,muted);
for (const y of [49,108,167]) top += rect(213,y,684,1,"#352820");
top += `<g transform="translate(213 49) scale(${sx} ${sy})">
  <path d="${area}" fill="url(#mist)"/>
  <path d="${line}" fill="none" stroke="${hot}" stroke-width="3.5" vector-effect="non-scaling-stroke"/>
</g>`;
points.forEach(([x,y],i) => {
  const px = 213+x*sx, py = 49+y*sy;
  const value = Math.round((1-y/baseline)*maxTick);
  top += `<circle cx="${px}" cy="${py}" r="4" fill="#ffaf62"/>`;
  if (points.length <= 16 && value) top += center(px,py-12,value,16,white,600);
  if (dates[i/2]) {
    const [year,month] = dates[i/2].split("/");
    const monthName = new Date(Date.UTC(2000+Number(year),Number(month)-1)).toLocaleString("en", {month:"short",timeZone:"UTC"});
    top += center(px,195,monthName+" ’"+year,16,muted);
  }
});
top += rect(30,217,870,1,"#36302e");
["Stars","Commits","Pull requests","Issues","Contributed to"].forEach((label,i) => {
  top += center(93+i*186,267,stats[i],32,white,700) + center(93+i*186,296,label,17,muted);
  if(i) top += rect(i*186,241,1,56,"#36302e");
});
save("activity",930,322,"Contributions and GitHub totals",top);

const hourly = card("4-productive-time");
const ticks = labels(hourly);
const ceiling = Number(ticks.at(-2));
const bars = [...hourly.matchAll(/<rect class="bar"[^>]*height="([\d.]+)"/g)].map(m => Number(m[1]));
assert.equal(bars.length,24);
const peak = Math.max(...bars);
let hours = text(26,40,"Commits by hour",23,white,700)
  + text(430,40,"UTC+7",16,muted,500,"end");
bars.forEach((bar,i) => {
  const x = 26+i*17, h = bar*1.38;
  hours += rect(x,84,12,138,"#24201e",4);
  if(h) hours += rect(x,222-h,12,h,"url(#fire)",4);
  if(bar && i===bars.indexOf(peak)) hours += center(x+6,212-h,Math.round(bar*ceiling/100),16,"#ffb265",700);
  if(i%6===0 || i===23) hours += center(x+6,250,String(i).padStart(2,"0"),16,muted);
});
save("hours",456,276,"Commits by local hour in Vietnam",hours);

// The source donuts represent shares by arc length. Recover each clockwise
// angle from its endpoints, including arcs that cross the top of the circle.
const colors = [hot,"#ffae56","#fae2bf","#ff8a85","#c8907a","#9e948c"];
const palette = new Map();
let languages = text(26,40,"Language mix",23,white,700);
for(const [index,file] of ["1-repos-per-language","2-most-commit-language"].entries()) {
  const src = card(file);
  const names = labels(src).slice(1);
  const arcs = [...src.matchAll(/class="arc"[^>]*><path d="M([^A]+)A([^ALZ]+)/g)];
  assert.equal(arcs.length,names.length);
  const y = 78+index*98;
  languages += text(26,y,index ? "By commit" : "By repository",16,muted);
  let x=26;
  const angle = pair => Math.atan2(pair[1],pair[0]);
  const legend = [];
  arcs.forEach((arc,i) => {
    const start = angle(arc[1].split(","));
    const end = angle(arc[2].split(",").slice(-2));
    const share = arcs.length===1 ? 1 : ((end-start)/(2*Math.PI)+1)%1;
    const name = names[i];
    if(!palette.has(name)) palette.set(name,colors[palette.size%colors.length]);
    const color = palette.get(name);
    languages += rect(x,y+12,share*404,14,color,0);
    x += share*404;
    legend.push({name,color,share});
  });
  if(arcs.length) assert(Math.abs(x-430)<.1);
  legend.slice(0,4).forEach(({name,color,share},i) => {
    const label = name+" "+Math.round(share*100)+"%";
    languages += text(26+(i%2)*207,y+48+Math.floor(i/2)*20,label,15,color,600);
  });
}
save("languages",456,276,"Language shares by repository and commit",languages);
