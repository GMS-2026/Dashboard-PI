/* Gráficos SVG sin dependencias externas. Todos calculados desde las filas activas. */
const palette = ['#173a56', '#15835e', '#8f1733', '#a36d22', '#849bac', '#d6a4b2'];
function navIcon(k) {
    const paths = {
        inicio: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10', territorio: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16', cartera: 'M4 5h16v14H4zM8 9h8M8 13h8M8 16h5', finanzas: 'M4 19V5m0 14h17M8 15v-4m5 4V7m5 8V3', operativo: 'M12 3 2 20h20zM12 9v4m0 3v1', gestion: 'M12 4v6M4 10h16M4 10v8m16-8v8M9 4h6M1 18h6m10 0h6', apm: 'M4 5h16v15H4zM4 9h16M8 3v4m8-4v4M8 13h2m4 0h2m-8 3h2', spp: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-5 0v6', convenios: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13l2 2 5-5', memoria: 'M6 3h9l4 4v14H6zM9 11h7m-7 4h7m-7 3h5', fuentes: 'M4 6c0-4 16-4 16 0s-16 4-16 0zm0 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k] || paths.cartera}"/></svg>`;
}
function legendChart(labels, colors = palette) {
    return `<div class="chart-key">${labels.map((v, i) => `<span><i class="swatch" style="background:${colors[i]}"></i>${E(v)}</span>`).join('')}</div>`;
}
function band(n, t) {
    return `<div class="band-head"><span>${E(n)}</span><h2>${E(t)}</h2></div>`;
}
function chartColumns(labels, series, { moneyAxis = false, click = '', maxLabels = 14, compact = false, wide = false, labelSeries = -1 } = {}) {
    if (!labels.length)
        return '<p class="muted">Sin registros</p>';
    labels = labels.slice(0, maxLabels);
    const w = wide ? 1020 : 640, h = 250, left = 60, right = 12, top = 30, base = 205, step = (w - left - right) / labels.length;
    let max = Math.max(1, ...series.flatMap(s => s.values.slice(0, labels.length).map(N)));
    max = Math.ceil(max / (10 ** Math.floor(Math.log10(max)))) * 10 ** Math.floor(Math.log10(max));
    let y = v => base - Math.max(0, N(v)) / max * (base - top), val = v => moneyAxis ? (v / 1e6).toLocaleString('es-PE', {
        maximumFractionDigits: 1
    }) : fmt(v);
    let out = `<svg class="chart-svg ${wide?'chart-wide':compact?'chart-compact':''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico de columnas comparativas">`;
    for (let i = 0; i <= 4; i++) {
        let v = max * i / 4;
        out += `<line x1="${left}" x2="${w - right}" y1="${y(v)}" y2="${y(v)}" stroke="#e6ebf0"/><text x="${left - 7}" y="${y(v) + 4}" text-anchor="end" font-size="14">${E(val(v))}</text>`;
    }
    labels.forEach((l, i) => {
        let mid = left + step * (i + .5), bw = Math.min(65, step * .72 / series.length);
        series.forEach((s, j) => {
            let v = N(s.values[i]);
            out += `<rect x="${mid + (j - series.length / 2) * bw + 1}" y="${y(v)}" width="${Math.max(1, bw - 2)}" height="${Math.max(0, base - y(v))}" rx="2" fill="${s.color || palette[j]}" ${click ? `data-filter="${E(click)}" data-value="${E(l)}"` : ''}><title>${E(l)} · ${E(s.name)}: ${E(moneyAxis ? mm(v) : fmt(v))}</title></rect>`;
        });
        if(labels.length<=6||labelSeries>=0)series.forEach((s,j)=>{const v=N(s.values[i]);if(v>0&&(labels.length<=6||j===labelSeries))out+=`<text x="${mid+(j-series.length/2+.5)*bw}" y="${Math.max(13,y(v)-5)}" text-anchor="middle" class="bar-number">${E(val(v))}</text>`;});
        out += `<text x="${mid}" y="${base + 20}" text-anchor="middle" font-size="15" ${click?`data-filter="${E(click)}" data-value="${E(l)}"`:""}>${E(String(l))}</text>`;
    });
    return out + '</svg>' + legendChart(series.map(s => s.name), series.map((s, i) => s.color || palette[i]));
}
function stackedRows(labels, series, { click = '', moneyAxis = false } = {}) {
    if (!labels.length)
        return '<p class="muted">Sin registros</p>';
    const totalAt = i => series.reduce((t, s) => t + Math.max(0, N(s.values[i])), 0), max = Math.max(1, ...labels.map((_, i) => totalAt(i)));
    return labels.map((l, i) => `<div class="bar ${click ? 'click' : ''}" ${click ? `data-filter="${E(click)}" data-value="${E(l)}"` : ''}><span>${E(l)}</span><span class="track" style="display:flex">${series.map((s, j) => `<i class="stack-segment" style="width:${Math.max(0,N(s.values[i]))/max*100}%;background:${s.color||palette[j]};border-radius:0" title="${E(s.name)}: ${E(moneyAxis?mm(N(s.values[i])):fmt(N(s.values[i])))}">${N(s.values[i])/max>=.15?`<span>${E(fmt(N(s.values[i])))}</span>`:''}</i>`).join('')}</span><strong>${E(moneyAxis ? mm(totalAt(i)) : fmt(totalAt(i)))}</strong></div>`).join('') + legendChart(series.map(s => s.name), series.map((s, i) => s.color || palette[i]));
}
function cumulative(a) {
    const months = 'Ene Feb Mar Abr May Jun Jul Ago Set Oct Nov Dic'.split(' ');
    const keys = ['inicial', 'actual', 'mensual'];
    const names = ['Programación inicial', 'Programación actualizada', 'Devengado al corte'];
    const colors = ['#849bac', '#173a56', '#15835e'];
    const ss = keys.map((k, j) => {
        let t = 0;
        return {
            name: names[j], color: colors[j], values: months.slice(0,k==='mensual'?11:12).map((_, i) => t += a.reduce((s, r) => s + N(r[k]?.[i]), 0))
        };
    });
    const w = 640, h = 240, x = i => 59 + i * 50, ymax = Math.max(1, ...ss.flatMap(s => s.values)), y = v => 185 - v / ymax * 165;
    return `<svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="Curva acumulada de programación y ejecución">${[0, .25, .5, .75, 1].map(q => `<line x1="59" x2="615" y1="${y(q * ymax)}" y2="${y(q * ymax)}" stroke="#e6ebf0"/><text x="51" y="${y(q * ymax) + 3}" text-anchor="end" font-size="14">${(q * ymax / 1e6).toFixed(0)}</text>`).join('')}${ss.map(s => `<polyline points="${s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" stroke="${s.color}" stroke-width="2.6" fill="none" stroke-linecap="round"/>${s.values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${s.color}"><title>${months[i]} ${E(s.name)}: ${E(mm(v))}</title></circle>`).join('')}`).join('')}${months.map((m, i) => `<text x="${x(i)}" y="205" text-anchor="middle" font-size="14">${m}</text>`).join('')}</svg>` + `<div class="chart-summary">${ss.map(s=>`<div style="--series:${s.color}">${E(s.name)}<b>${E(mm(s.values.at(-1)||0))}</b></div>`).join('')}</div>`;
}
function gauge(p, d, counts = false) {
    let ratio = p > 0 ? d / p : NaN, progress = Math.min(1, Math.max(0, ratio || 0));
    return `<div class="gauge"><svg viewBox="0 0 160 112" class="chart-svg" role="img" aria-label="Ejecución presupuestal"><path d="M15 85 A65 65 0 0 1 145 85" fill="none" stroke="#e7ebef" stroke-width="12" stroke-linecap="round"/><path d="M15 85 A65 65 0 0 1 145 85" pathLength="100" stroke-dasharray="${progress * 100} 100" fill="none" stroke="#15835e" stroke-width="12" stroke-linecap="round"/><text x="80" y="76" text-anchor="middle" style="font-size:24px;font-weight:750;fill:#173a56">${E(pc(ratio))}</text><text x="80" y="96" text-anchor="middle" font-size="9">${counts ? 'SUSCRITOS / TOTAL' : 'DEVENGADO / PIM'}</text></svg><div class="gauge-metrics"><div>${counts ? 'Total' : 'PIM'}<b>${E(counts ? fmt(p) : mm(p))}</b></div><div>${counts ? 'Suscritos' : 'Devengado'}<b>${E(counts ? fmt(d) : mm(d))}</b></div><div>${counts ? 'Pendientes' : 'Saldo'}<b>${E(counts ? fmt(p - d) : mm(p - d))}</b></div></div></div>`;
}
function linkedCosts(a) {
    let keys = new Set(a.map(r => r.llave).filter(Boolean)), counts = new Map();
    D.costos.forEach(r => counts.set(r.llave, (counts.get(r.llave) || 0) + 1));
    return D.costos.filter(r => keys.has(r.llave) && counts.get(r.llave) === 1);
}
function regionBudget(a,max=24) {
    const g=group(a,'region','pim').filter(([r,v])=>v>0||sum(a.filter(x=>x.region===r),'dev')>0).slice(0,max);
    const ceiling=Math.max(1,...g.map(([r,v])=>Math.max(v,sum(a.filter(x=>x.region===r),'dev'))));
    return `<div class="budget-chart">${g.map(([r,p])=>{let d=sum(a.filter(x=>x.region===r),'dev');return `<div class="budget-row" data-filter="region" data-value="${E(r)}"><span>${E(r)}</span><div class="budget-pair"><div class="budget-line"><i style="width:${p/ceiling*100}%;background:#173a56"></i><b>${(p/1e6).toFixed(1)}</b></div><div class="budget-line"><i style="width:${Math.max(0,d)/ceiling*100}%;background:#15835e"></i><b>${(d/1e6).toFixed(1)}</b></div></div></div>`;}).join('')}</div>`+legendChart(['PIM','Devengado'],['#173a56','#15835e']);
}

// Orden de prioridad: saldo por ejecutar, no simplemente tamaño del presupuesto.
function priorityBudget(rows, limit=24) {
    const groups=group(rows,'region','pim').map(([region,pim])=>{
        const dev=sum(rows.filter(x=>x.region===region),'dev');
        return {region,pim,dev,saldo:pim-dev};
    }).filter(x=>x.pim>0).sort((a,b)=>b.saldo-a.saldo);
    const max=Math.max(1,...groups.map(x=>x.saldo));
    const selected=$('#region').value;
    const visible=groups.slice(0,limit);
    if(selected&&!visible.some(x=>norm(x.region)===selected)) {
        const match=groups.find(x=>norm(x.region)===selected); if(match)visible.push(match);
    }
    return `<div class="priority-list ${limit>10?'scroll':''}"><div class="priority-row priority-head"><span>Departamento</span><span>Saldo</span><span>S/ MM</span><span>% ejec.</span></div>${visible.map(x=>`<div class="priority-row" data-filter="region" data-value="${E(x.region)}" title="PIM ${E(mm(x.pim))} · Devengado ${E(mm(x.dev))}"><span>${E(x.region)}</span><span class="priority-track"><i style="width:${Math.max(0,x.saldo)/max*100}%"></i></span><b>${(x.saldo/1e6).toFixed(1)}</b><span class="pct">${pc(x.dev/x.pim)}</span></div>`).join('')||'<p class="muted">Sin presupuesto registrado.</p>'}</div>`;
}
function statusColor(l){const v=norm(l);return /CULMIN|FINANCIADO|SUSCRITO/.test(v)?'#15835e':/PARALIZ|SIN RESPUESTA|ABANDON/.test(v)?'#8f1733':/SUSPEND|TRAMITE|TRÁMITE/.test(v)?'#a36d22':'#173a56';}
function statusRanking(entries,click='',total=entries.reduce((s,x)=>s+x[1],0)){
    return `<div class="status-list">${entries.map(([l,v])=>`<${click?'button':'div'} class="status-row" ${click?`data-filter="${E(click)}" data-value="${E(l)}"`:''}><span class="status-label"><i class="swatch" style="background:${statusColor(l)}"></i>${E(l)}</span><b>${fmt(v)}</b><small>${pc(v/total)}</small><span class="status-track"><i style="width:${total?100*v/total:0}%;background:${statusColor(l)}"></i></span></${click?'button':'div'}>`).join('')||'<p class="muted">Sin registros.</p>'}</div>`;
}
function sppHistory(rows){
    const years=group(rows,'anio').filter(([y])=>/^\d{4}$/.test(y)).sort((a,b)=>a[0].localeCompare(b[0]));
    const max=Math.max(1,...years.map(x=>x[1]));
    const groups=['Abandonado / no elegible','En trámite','Financiado'];
    return `<div class="year-row year-head"><span>Año</span><span>Distribución</span><small>Aband.</small><small>Trámite</small><small>Financ.</small><b>Total</b></div><div class="spp-history">${years.map(([y,n])=>{const vals=groups.map(g=>rows.filter(r=>String(r.anio)===y&&r.grupo===g).length);return `<div class="year-row" data-filter="sppyear" data-value="${E(y)}"><span>${E(y)}</span><span class="track">${groups.map((g,i)=>`<i style="width:${100*vals[i]/max}%;background:${statusColor(g)}" title="${E(g)}: ${vals[i]}"></i>`).join('')}</span>${vals.map(v=>`<small>${fmt(v)}</small>`).join('')}<b>${fmt(n)}</b></div>`;}).join('')}</div>`+legendChart(groups,groups.map(statusColor));
}
function managerLink(page,label){return `<button class="go-link" data-page="${page}">${E(label)} ›</button>`;}
function valueRow(l,v){return `<div class="key-value"><span>${E(l)}</span><b>${E(v)}</b></div>`;}
