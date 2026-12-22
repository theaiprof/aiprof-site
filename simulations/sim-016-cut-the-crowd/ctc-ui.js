/* Cut the Crowd: pieces shared by the Open page and the Faculty page (the cutting mat, the market screen, small helpers). */
var UI = (function () {
  var C = window.CTC, W = ['var(--a)', 'var(--b)', 'var(--c)'], L = ['A', 'B', 'C'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { var r = Math.round(n * 1000); return (r < 0 ? '−' : '') + '₹' + Math.abs(r).toLocaleString('en-IN'); }
  function key(p) { return '<div class="key">' + C.PRODUCTS[p].wants.map(function (w, i) { return '<span><i style="background:' + W[i] + '">' + L[i] + '</i>' + w + '</span>'; }).join('') + '</div>'; }
  function bar(name, v, hit) { return '<div class="bar' + (hit ? ' hit' : '') + '"><span>' + name + '</span><span><i style="width:' + v + '%"></i></span><b>' + v + '%</b></div>'; }
  function bars(cfg, round, people) {
    var d = C.drivers(cfg)[round === 2 ? cfg.p2 : cfg.p1];
    return bar('No cut', C.purity(cfg, round, [], people), d < 0) + C.BASES.map(function (b, i) { return bar(b.name, C.purity(cfg, round, [i], people), i === d); }).join('') +
      '<p class="note">' + (d < 0 ? 'No cut does much better than leaving the crowd whole. Nearly everyone wants the same thing.' : 'A cut is useful only if it beats “No cut” by a clear margin.') + '</p>';
  }
  function copy(btn, text) {
    var was = btn.textContent;
    function say(t) { btn.textContent = t; setTimeout(function () { btn.textContent = was; }, 1600); }
    try { navigator.clipboard.writeText(text).then(function () { say('Copied'); }, function () { say('Select it and copy by hand'); }); } catch (e) { say('Select it and copy by hand'); }
  }
  function facts(x) { return C.BASES.map(function (b, i) { return b.vals[x.f[i]]; }).join(', '); }

  /* The cutting mat. people stay the same nodes, so a new cut makes them walk. */
  function Stage(el, people) {
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), lines = document.createElementNS(NS, 'g'), nodes = {}, last = null, heads = document.createElement('div');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'A crowd of 120 people on a cutting mat, standing in the groups made by the current cut'); el.classList.add('stage'); el.innerHTML = ''; svg.appendChild(lines); el.appendChild(svg); el.appendChild(heads);
    people.forEach(function (x) {
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'p');
      g.innerHTML = '<rect x="-12" y="-13" width="24" height="26" fill="transparent"/><path d="M-9 11 C-9 -1 9 -1 9 11 Z" fill="#C6D4CD"/><circle cy="-6" r="5" fill="#C6D4CD"/><text y="9"></text>';
      g.addEventListener('click', function () { if (last && last.onPerson) last.onPerson(x); }); svg.appendChild(g); nodes[x.id] = g;
    });
    function draw(o) {
      last = o; var w = el.clientWidth || 340, cuts = o.cuts, n = C.cellCount(cuts), cols = cuts.length ? 3 : 1, rows = n / cols, cw = w / cols, per = Math.max(4, Math.floor((cw - 10) / 25)), sp = Math.min(38, (cw - 10) / per), sy = 28, H = cuts.length === 0 ? 52 : cuts.length === 1 ? 50 : (w < 560 ? 80 : 50), y = 6, ln = '', hh = '';
      var groups = []; for (var c = 0; c < n; c++) groups.push([]);
      people.slice().sort(function (a, b) { return a.order - b.order; }).forEach(function (x) { groups[C.cellOf(x, cuts)].push(x); });
      for (var r = 0; r < rows; r++) {
        var most = 1;
        for (var k = 0; k < cols; k++) {
          var ci = r * 3 + k, g = groups[ci]; most = Math.max(most, Math.ceil(g.length / per));
          g.forEach(function (x, i) {
            var node = nodes[x.id], v = o.color(x), dim = o.dim && o.dim(x), wob = cuts.length ? 0 : ((x.id * 37) % 7 - 3);
            var px = k * cw + 5 + sp * (i % per + .5) + wob, py = y + H + sy * (Math.floor(i / per) + .5) + 2;
            node.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; node.style.opacity = dim ? .28 : 1;
            var f = v < 0 ? '#C6D4CD' : W[v], ring = o.ring && o.ring(x);
            for (var q = 1; q < 3; q++) { node.children[q].setAttribute('fill', f); node.children[q].setAttribute('stroke', ring ? '#fff' : 'none'); node.children[q].setAttribute('stroke-width', ring ? 2 : 0); }
            node.children[3].textContent = o.label ? o.label(x) : v < 0 ? '' : L[v];
          });
          var info = o.head ? o.head(ci, g) : '', nm = C.cellName(cuts, ci), tag = o.onCell ? 'button' : 'div';
          hh += '<' + tag + ' class="cellh" ' + (o.onCell ? 'type="button" data-c="' + ci + '" aria-pressed="' + !!(o.picked && o.picked.indexOf(ci) >= 0) + '"' : '') + ' style="left:' + (k * cw + 4) + 'px;top:' + (y + 2) + 'px;width:' + (cw - 8) + 'px;max-height:' + (H - 4) + 'px">' + nm + ' (' + g.length + ')' + (info ? '<small>' + info + '</small>' : '') + '</' + tag + '>';
        }
        y += H + most * sy + 12;
        if (r < rows - 1) ln += '<line class="cut" x1="0" x2="' + w + '" y1="' + (y - 5) + '" y2="' + (y - 5) + '"/>';
      }
      if (cols === 3) ln += '<line class="cut" y1="0" y2="' + y + '" x1="' + cw + '" x2="' + cw + '"/><line class="cut" y1="0" y2="' + y + '" x1="' + 2 * cw + '" x2="' + 2 * cw + '"/>';
      lines.innerHTML = ln; heads.innerHTML = hh; svg.setAttribute('height', y); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + y);
      if (o.onCell) heads.querySelectorAll('button').forEach(function (b) { b.onclick = function () { o.onCell(+b.dataset.c); }; });
    }
    var lw = 0, ro = new ResizeObserver(function () { if (el.clientWidth !== lw) { lw = el.clientWidth; if (last) draw(last); } }); ro.observe(el);
    return { draw: draw, stop: function () { ro.disconnect(); } };
  }

  function planLine(plan, o) {
    var cs = plan.offers[o].cells, B = C.BASES, out = [], left = cs.slice();
    if (cs.length === C.cellCount(plan.cuts)) return 'Everyone';
    if (plan.cuts.length === 2) [0, 1].forEach(function (ax) { [0, 1, 2].forEach(function (v) {   /* a whole row or column is named by its one fact */
      var line = [0, 1, 2].map(function (k) { return ax ? v * 3 + k : k * 3 + v; });
      if (line.every(function (c) { return left.indexOf(c) >= 0; })) { out.push(B[plan.cuts[ax]].short[v]); left = left.filter(function (c) { return line.indexOf(c) < 0; }); }
    }); });
    return out.concat(left.map(function (c) { return C.cellName(plan.cuts, c); })).join(' + ');
  }

  /* The market screen: type team codes, open the market, show buyers, then what split the crowd. store = {1:[codes],2:[codes],round,show} */
  function Room(el, cfg, store, save) {
    var stage;
    function parsed(r) { return store[r].map(function (c) { var q = C.readPlan(cfg, c); q.code = c; return q; }).filter(function (q) { return !q.err; }); }
    function render() {
      var r = store.round, list = parsed(r), p = r === 2 ? cfg.p2 : cfg.p1, P = C.PRODUCTS[p], open = store.show > 0 && list.length;
      /* one crowd feeds about four teams, so a bigger class is split into separate markets with the same people */
      var nm = list.length > 5 ? Math.round(list.length / 4) : 1, sorted = list.slice().sort(function (a, b) { return a.team - b.team; }), groups = [];
      for (var g = 0; g < nm; g++) groups.push(sorted.filter(function (q, i) { return i % nm === g; }));
      var mk = Math.min(store.mk || 0, nm - 1), ms = open ? groups.map(function (x) { return C.market(cfg, r, x); }) : [], m = open ? { teams: [], people: ms[0].people } : null;
      ms.forEach(function (x, i) { x.teams.forEach(function (t) { t.mk = i; m.teams.push(t); }); });
      var order = m ? m.teams.map(function (t, i) { return i; }).sort(function (a, b) { return m.teams[a].mk - m.teams[b].mk || m.teams[b].profit - m.teams[a].profit; }) : [];
      el.innerHTML = '<div class="pick" role="group" aria-label="Round">' + (cfg.rounds === 2 ? [1, 2] : [1]).map(function (k) { return '<button type="button" data-r="' + k + '" aria-pressed="' + (k === r) + '">Round ' + k + ': ' + C.PRODUCTS[k === 2 ? cfg.p2 : cfg.p1].name + '</button>'; }).join('') + '</div>' +
        '<form id="rf"><label for="rcode">Team code</label><div class="row" style="margin-top:0"><input id="rcode" type="text" autocomplete="off" spellcheck="false" style="flex:1 1 220px;width:auto"><button class="go">Add team</button></div><p class="err" id="rerr" role="status"></p></form>' +
        '<div class="row">' + list.map(function (q) { return '<button type="button" data-x="' + esc(q.code) + '" title="Remove">Team ' + q.team + ' in ✕</button>'; }).join('') + '</div>' +
        '<div class="row"><button type="button" id="ropen" class="go"' + (list.length ? '' : ' disabled') + '>' + (open ? 'Market is open' : 'Open the market') + '</button>' + (open ? '<button type="button" id="rwhy" aria-pressed="' + (store.show > 1) + '">What split this crowd?</button>' : '') + '</div>' +
        (open ? key(p) + (nm > 1 ? '<div class="pick" role="group" aria-label="Market">' + ms.map(function (x, i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (i === mk) + '">Market ' + (i + 1) + '<small>Teams ' + x.teams.map(function (t) { return t.team; }).join(', ') + '</small></button>'; }).join('') + '</div>' : '') + '<div id="rst"></div><p class="note">The number on a person is the team that won them. “=” means a tie. Faded people bought nothing.</p><div class="scroll"><table><thead><tr><th>Team</th><th>Place</th><th>Aimed at</th><th>Promise and price</th><th class="n">Reached</th><th class="n">Bought</th><th class="n">Profit a week</th></tr></thead><tbody>' +
          order.map(function (i) { var t = m.teams[i]; if (nm > 1 && t.mk !== mk) return ''; var place = 1 + ms[t.mk].teams.filter(function (x) { return x.profit > t.profit; }).length; return t.offers.map(function (o, j) { var pl = t.plan.offers[j]; return '<tr><td>' + (j ? '' : '<b>' + t.team + '</b>') + '</td><td>' + (j ? '' : place) + '</td><td>' + planLine(t.plan, j) + '</td><td>' + L[pl.want] + ', ' + P.prices[pl.price] + '</td><td class="n">' + o.reach + '</td><td class="n">' + (o.ok ? (Math.round(o.buyers * 10) / 10) + ' of ' + o.canPay : 'not stocked') + '</td><td class="n">' + (j ? '' : '<b>' + money(t.profit) + '</b>') + '</td></tr>'; }).join(''); }).join('') + '</tbody></table></div><p class="note">“Bought 9 of 21” means 21 people wanted the promise and could pay, but other teams won 12 of them.' + (nm > 1 ? ' <b>Places are within this market only.</b> Profit depends on who else was in your market, so do not compare teams across markets.' : '') + '</p>' : '<p class="note">Add every team’s code, then open the market once. Codes from another class are refused. With six teams or more, teams are split into separate markets of about four, each with the same 120 people.</p>') +
        (open && store.show > 1 ? '<div class="panel"><h3>If you cut by one fact, how many people want what most of their own group wants?</h3>' + bars(cfg, r, m.people) + '<p><b>The story:</b> ' + C.story(cfg, r) + '</p></div>' : '');
      if (stage) stage.stop();
      if (open) {
        stage = Stage(document.getElementById('rst'), m.people);
        stage.draw({ cuts: store.show > 1 && C.drivers(cfg)[p] >= 0 ? [C.drivers(cfg)[p]] : [], color: function (x) { return x.want[p]; }, dim: function (x) { return !ms[mk].buys[x.id]; }, label: function (x) { var b = ms[mk].buys[x.id]; if (!b) return ''; var u = b.filter(function (z, i) { return b.indexOf(z) === i; }); return u.length > 1 ? '=' : ms[mk].teams[u[0]].team; } });
      }
      el.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { store.round = +b.dataset.r; store.show = 0; go(); }; });
      el.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { store.mk = +b.dataset.m; go(); }; });
      el.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { store[r] = store[r].filter(function (c) { return c !== b.dataset.x; }); store.show = 0; go(); }; });
      document.getElementById('ropen').onclick = function () { store.show = 1; go(); };
      var why = document.getElementById('rwhy'); if (why) why.onclick = function () { store.show = store.show > 1 ? 1 : 2; go(); };
      document.getElementById('rf').onsubmit = function (e) {
        e.preventDefault(); var v = document.getElementById('rcode').value, q = C.readPlan(cfg, v), msg = q.err || (q.team === 0 ? 'That is a solo code. The market takes team codes only.' : q.round !== r ? 'That code is for round ' + q.round + '. Switch round first.' : '');
        if (msg) { document.getElementById('rerr').textContent = msg; return; }
        store[r] = store[r].filter(function (c) { return C.readPlan(cfg, c).team !== q.team; }).concat([C.planCode(cfg, q.round, q.team, q.plan, q.asked, q.guess)]); store.show = 0; go(); document.getElementById('rcode').focus();
      };
    }
    function go() { save(); render(); }
    render();
  }
  return { esc: esc, money: money, key: key, bar: bar, bars: bars, copy: copy, facts: facts, Stage: Stage, Room: Room, planLine: planLine, L: L };
})();
