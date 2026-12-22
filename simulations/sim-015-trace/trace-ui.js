/* shared drawing: the two rings and the class board */
const UI = (() => {
  const C = TR, esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const names = a => a === 'none' ? 'No one else' : (a || []).map(x => C.CN[x]).join(' and ') || 'Nothing chosen';
  /* paths: [{r, c, on}] where r is the cause and c the messenger */
  const ring = (cfg, paths) => {
    const R = C.roots(cfg).filter(x => x !== 'X'), W = 440, H = 400, cx = 220, cy = 200, at = {}, an = {};
    C.CARR.forEach((k, i) => { const a = i / 7 * 2 * Math.PI - Math.PI / 2; at[k] = [cx + 106 * Math.cos(a), cy + 84 * Math.sin(a)]; an[k] = a; });
    R.forEach((k, i) => { const a = i / R.length * 2 * Math.PI - Math.PI / 2 + Math.PI / R.length; at[k] = [cx + 162 * Math.cos(a), cy + 176 * Math.sin(a)]; an[k] = a; });
    const lit = new Set(paths.filter(p => p.on).flatMap(p => [p.r, p.c])), short = { IN: 'Intermed.', NW: 'News' };
    const pill = (k, t, o) => { const w = t.length * 7.7 + 15, y = at[k][1], x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, at[k][0])), h = lit.has(k); return `<g><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="13" fill="${h ? '#C9731F' : o ? '#1F3557' : '#fff'}" stroke="${h ? '#C9731F' : '#1F3557'}" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="${h || o ? '#fff' : '#18202C'}">${t}</text></g>`; };
    /* the cause travels round the outer ring, then in through its messenger, so no line crosses the firm */
    const bend = p => { let d = an[p.c] - an[p.r]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const o = []; for (let i = 1; i < 12; i++) { const t = i / 12, a = an[p.r] + d * t; o.push(`L${(cx + (150 - 20 * t) * Math.cos(a)).toFixed(1)} ${(cy + (138 - 12 * t) * Math.sin(a)).toFixed(1)}`); } return o.join(''); };
    const line = p => { const c = at[p.c], r = at[p.r], s = p.on ? 'stroke="#C9731F" stroke-width="5"' : 'stroke="#13646B" stroke-width="2.5" opacity=".55"'; return (r ? `<path class="${p.on ? 'draw' : ''}" pathLength="1" stroke-linejoin="round" d="M${r} ${bend(p)} L${c}" ${s} fill="none"/>` : '') + `<path class="${p.on ? 'draw d2' : ''}" pathLength="1" d="M${c} L${cx} ${cy}" ${s} fill="none"/>`; };
    return `<svg class="ring" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(paths.filter(p => p.on || paths.length > 1).map(p => (p.r === 'X' ? 'No bigger force' : C.RN[p.r]) + ' reached the firm through ' + C.CN[p.c]).join('. ')) || 'The firm, its near world and the wider world'}"><ellipse cx="${cx}" cy="${cy}" rx="162" ry="172" fill="#EAF1F2"/><ellipse cx="${cx}" cy="${cy}" rx="106" ry="84" fill="#fff" stroke="#9DB6B9" stroke-dasharray="4 5"/>${paths.map(line).join('')}<circle cx="${cx}" cy="${cy}" r="27" fill="#1F3557"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">Firm</text>${C.CARR.map(k => pill(k, short[k] || C.CN[k])).join('')}${R.map(k => pill(k, C.RN[k], 1)).join('')}</svg>`;
  };
  /* room: {codes: [text], at: [firm, signal] or null, show: bool} */
  const board = (el, cfg, rm, save, key) => {
    const D = C.deal(cfg), T = rm.codes.map(c => C.readTeam(cfg, c)).filter(t => !t.err).sort((a, b) => a.team - b.team), draw = () => board(el, cfg, rm, save, key);
    const all = D.flatMap((d, i) => d.sig.map((s, j) => ({ d, s, i, j, ok: T.filter(t => t.r[i][j] === s.r).length })));
    const rank = all.slice().sort((a, b) => a.ok - b.ok), cur = rm.at ? all.find(x => x.i === rm.at[0] && x.j === rm.at[1]) : null;
    let h = `<form class="row" id="add"><div style="flex:1 1 220px"><label for="tc">Team code</label><input type="text" id="tc" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><button class="go" style="align-self:flex-end">Add team</button></form><p class="err" id="te" role="alert"></p><div class="pick">${T.map(t => `<button data-out="${t.team}" aria-label="Remove ${t.team ? 'team ' + t.team : 'solo code'}">${t.team ? 'Team ' + t.team : 'Solo'} in ✕</button>`).join('')}</div>`;
    if (T.length) {
      h += `<h2>Where the room disagrees</h2><p class="note">Hardest messages first. Open one, let teams argue, then show the answer.</p><div class="sigs">${rank.map(x => `<button data-at="${x.i},${x.j}" aria-pressed="${cur === x}"><span>${esc(x.d.f.name)}</span>${esc(x.s.from)}</button>`).join('')}</div>`;
      if (cur) {
        const n = {}; T.forEach(t => { const r = t.r[cur.i][cur.j]; (n[r] = n[r] || []).push(t.team); });
        h += `<section class="panel"><p class="from">${esc(cur.s.from)}, to ${esc(cur.d.f.name)}</p><p class="msg">“${esc(cur.s.msg)}”</p>${C.roots(cfg).map(r => { const l = n[r] || []; return `<div class="bar ${rm.show && r === cur.s.r ? 'hit' : ''}"><span>${C.RN[r]}${rm.show && r === cur.s.r ? ' ✓' : ''}</span><span><i style="width:${l.length / T.length * 100}%"></i></span><b>${l.length || ''}</b></div>${l.length ? `<p class="who">${l.some(x => x) ? 'Team ' + l.filter(x => x).join(', ') : l.length + ' solo'}</p>` : ''}`; }).join('')}
        ${rm.show ? `<p><b>${C.RN[cur.s.r]}, brought by ${C.CN[cur.s.c]}.</b> ${esc(cur.s.why)}</p>${ring(cfg, [{ r: cur.s.r, c: cur.s.c, on: 1 }])}` : '<button class="go" id="sh">Show the answer</button>'}</section>`;
      }
      if (rm.end) h += `<h2>Every team</h2><div class="scroll"><table><thead><tr><th>Team</th><th class="n">Causes right</th>${cfg.vote ? '<th class="n">Right on first vote</th>' : ''}${cfg.ask ? '<th class="n">Messengers right</th>' : ''}${cfg.rep ? '<th class="n">Philosophies right</th>' : ''}</tr></thead><tbody>${T.map(t => `<tr><td>${t.team || 'Solo'}</td><td class="n">${t.root} of ${t.n}</td>${cfg.vote ? `<td class="n">${t.team ? t.first : 'no vote'}</td>` : ''}${cfg.ask ? `<td class="n">${t.carr}</td>` : ''}${cfg.rep ? `<td class="n">${t.lab} of ${D.length * 4}</td>` : ''}</tr>`).join('')}</tbody></table></div>${cfg.vote && T.some(t => t.team) ? `<p>Before talking, teams’ first votes got ${T.filter(t => t.team).reduce((a, t) => a + t.first, 0)} of ${T.filter(t => t.team).reduce((a, t) => a + t.n, 0)} causes right. After talking: ${T.filter(t => t.team).reduce((a, t) => a + t.root, 0)}. A tied first vote counts as not right.</p>` : ''}${cfg.rep ? D.map((d, i) => `<h3>${esc(d.f.name)}: four managers’ replies</h3>${d.rep.map((q, j) => `<p><b>${C.pn(cfg, q.key)}</b> (${T.filter(t => t.l[i][j]).length} of ${T.length} right): “${esc(q.text)}” ${esc(q.why)}</p>`).join('')}<p class="note">Left over: ${C.pn(cfg, d.left.key)}. ${esc(d.left.why)}</p>`).join('') : ''}`;
      else h += '<div class="row"><button id="end">Show scores and philosophies</button></div>';
    }
    el.innerHTML = h;
    el.querySelector('#add').onsubmit = e => { e.preventDefault(); const v = el.querySelector('#tc').value, t = C.readTeam(cfg, v); if (t.err) { el.querySelector('#te').textContent = t.err; return; } rm.codes = rm.codes.filter(c => !t.team || C.readTeam(cfg, c).team !== t.team); rm.codes.push(v); save(); draw(); el.querySelector('#tc').focus(); };
    el.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { rm.codes = rm.codes.filter(c => C.readTeam(cfg, c).team !== +b.dataset.out); save(); draw(); });
    el.querySelectorAll('[data-at]').forEach(b => b.onclick = () => { rm.at = b.dataset.at.split(',').map(Number); rm.show = 0; save(); draw(); });
    const sh = el.querySelector('#sh'); if (sh) sh.onclick = () => { rm.show = 1; save(); draw(); };
    const en = el.querySelector('#end'); if (en) en.onclick = () => { rm.end = 1; save(); draw(); };
  };
  return { esc, names, ring, board };
})();
