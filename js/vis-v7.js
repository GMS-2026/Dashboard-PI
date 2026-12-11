/* Visualizaciones complementarias: composición, intensidad, evolución y carga. */
function heatmapBudget(rows, groups, years, click) {
    const values=groups.map(g=>years.map(([k])=>sum(rows.filter(r=>r.grupo===g),k)));
    const max=Math.max(1,...values.flat());
    const header=`<div class="heat-grid heat-head" style="--years:${years.length}"><span>Gestión</span>${years.map(([,y])=>`<b>${E(y)}</b>`).join('')}</div>`;
    return `<div class="heatmap">${header}${groups.map((g,i)=>`<div class="heat-grid heat-line" style="--years:${years.length}"><button class="heat-label" data-filter="${E(click)}" data-value="${E(g)}">${E(g)}</button>${values[i].map((v,j)=>`<button data-filter="${E(click)}" data-value="${E(g)}" class="heat-cell" style="--heat:${v>0?.08+.85*v/max:0};--ink:${v/max>.58?'#fff':'#173a56'}" title="${E(g)} · ${E(years[j][1])}: ${E(mm(v))}">${v===0?'0.00':E((v/1e6).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2}))}</button>`).join('')}</div>`).join('')}<div class="heat-grid heat-total" style="--years:${years.length}"><b>Total</b>${years.map(([k])=>`<b>${(sum(rows,k)/1e6).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2})}</b>`).join('')}</div><div class="heat-key"><span>Menor</span><i></i><span>Mayor · S/ MM</span></div></div>`;
}
function dotRanking(entries,click){
    const max=Math.max(1,...entries.map(x=>x[1]));
    return `<div class="dot-list">${entries.map(([l,v])=>`<button class="dot-row" data-filter="${E(click)}" data-value="${E(l)}" title="${E(l)}: ${fmt(v)} registros"><span>${E(l.replace(/^ING\.\s*/i,''))}</span><span class="dot-axis"><i style="--point:${100*v/max}%"></i></span><b>${fmt(v)}</b></button>`).join('')||'<p class="muted">Sin registros</p>'}</div>`;
}
function caseMatrix(entries,click){
    return `<div class="case-matrix">${entries.map(([label,n])=>`<button class="case-cell" data-filter="${E(click)}" data-value="${E(label)}" style="--status:${statusColor(label)}"><span>${E(label.replace(/^\d+\.\s*/,''))}</span><b>${fmt(n)}</b></button>`).join('')||'<p class="muted">Sin registros</p>'}</div>`;
}
function sppTrends(rows){
    const years=[...new Set(rows.map(r=>String(r.anio)).filter(y=>/^\d{4}$/.test(y)))].sort();
    if(!years.length)return '<p class="muted">Sin registros</p>';
    const groups=['Abandonado / no elegible','En trámite','Financiado'];
    return `<div class="trend-scale">Escala independiente por resultado</div><div class="trend-list">${groups.map(g=>{
        const vals=years.map(y=>rows.filter(r=>String(r.anio)===y&&r.grupo===g).length), max=Math.max(1,...vals), col=statusColor(g), w=470,h=78, x=i=>24+i*(w-48)/Math.max(1,years.length-1), y=v=>52-34*v/max;
        return `<div class="trend-item ${state.spp&&state.spp!==g?'trend-muted':''}"><div class="trend-label"><span><i class="swatch" style="background:${col}"></i>${E(g)}</span><b>${fmt(vals.reduce((a,b)=>a+b,0))}</b></div><svg class="mini-trend" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(g)} por año de registro"><line x1="15" x2="455" y1="52" y2="52" stroke="#e3e8ed"/><polyline points="${vals.map((v,i)=>`${x(i)},${y(v)}`).join(' ')}" stroke="${col}" stroke-width="2.2" fill="none"/>${vals.map((v,i)=>`<g data-filter="sppyear" data-value="${E(years[i])}"><rect x="${x(i)-15}" y="0" width="30" height="78" fill="transparent"/><circle cx="${x(i)}" cy="${y(v)}" r="3.7" fill="${col}"/><text x="${x(i)}" y="${y(v)-6}" text-anchor="middle" class="trend-value">${fmt(v)}</text><text x="${x(i)}" y="68" text-anchor="middle">${E(years[i])}</text><title>${E(years[i])}: ${fmt(v)}</title></g>`).join('')}</svg></div>`;
    }).join('')}</div>`;
}
function apmComposition(rows){
    const entries=group(rows.map(r=>({...r,total:N(r.y2027)+N(r.y2028)+N(r.y2029)})),'grupo','total');
    const total=entries.reduce((s,x)=>s+x[1],0);let start=0;
    return `<div class="composition"><svg viewBox="0 0 180 180" class="composition-ring" aria-label="Participación de recursos por grupo"><circle cx="90" cy="90" r="65" fill="none" stroke="#e9eef3" stroke-width="23"/>${entries.map(([g,v],i)=>{let p=total?100*v/total:0,off=start;start+=p;return `<circle cx="90" cy="90" r="65" pathLength="100" stroke="${palette[i]}" stroke-width="23" fill="none" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)" data-filter="apmgroup" data-value="${E(g)}"><title>${E(g)}: ${E(mm(v))}</title></circle>`;}).join('')}<text x="90" y="87" text-anchor="middle" class="comp-total">${(total/1e6).toLocaleString('es-PE',{maximumFractionDigits:1})}</text><text x="90" y="104" text-anchor="middle" class="comp-unit">S/ MM</text></svg><div class="comp-legend">${entries.map(([g,v],i)=>`<button data-filter="apmgroup" data-value="${E(g)}"><span><i class="swatch" style="background:${palette[i]}"></i>${E(g)}</span><b>${E(mm(v))}</b><small>${pc(v/total)}</small></button>`).join('')}</div></div>`;
}

function causeCards(entries,click){
    const items=entries.filter(([,n])=>n>0).slice(0,10);
    if(!items.length)return '<p class="muted">Sin registros</p>';
    const max=Math.max(1,...items.map(([,n])=>n));
    return `<div class="cause-grid">${items.map(([label,n])=>`<button class="cause-card" data-filter="${E(click)}" data-value="${E(label)}" title="${E(label)}: ${fmt(n)}"><small>Causal</small><span>${E(label)}</span><b>${fmt(n)}</b><i style="--fill:${n/max}"></i></button>`).join('')}</div>`;
}
