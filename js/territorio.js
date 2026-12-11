/* Mapa vectorial local, con indicadores calculados desde MMS. */
const mapMetrics = {
    cui: ['CUI únicos', a=>unique(a,'cui'), v=>fmt(v), v=>fmt(v)],
    registros: ['Registros', a=>a.length, v=>fmt(v), v=>fmt(v)],
    pim: ['PIM · S/ MM', a=>sum(a,'pim'), v=>(v/1e6).toFixed(1), mm],
    dev: ['Devengado · S/ MM', a=>sum(a,'dev'), v=>(v/1e6).toFixed(1), mm],
    saldo: ['Saldo · S/ MM', a=>sum(a,'pim')-sum(a,'dev'), v=>(v/1e6).toFixed(1), mm],
    sinreinicio: ['Obras sin reinicio', a=>a.filter(r=>/SUSPENDIDO|PARALIZADO/.test(r.estado)).length, v=>fmt(v), v=>fmt(v)],
    sppfin: ['Solicitudes SPP financiadas', a=>a.length, fmt, fmt]
};
const mapRegionName = s=>norm(s).toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
function territorio(){
    const a=filtered(D.cartera), sppFin=filtered(D.spp).filter(r=>r.grupo==='Financiado');
    const m=state.mapMetric||'cui', isSPP=m==='sppfin';
    const source=isSPP?D.spp.filter(r=>r.grupo==='Financiado'):D.cartera;
    const base=filtered(source,['region']);
    const region=$('#region').value, provincia=$('#provincia').value;
    const key=provincia?'distrito':region?'provincia':'region';
    const [label,calc,short,full]=mapMetrics[m];
    const totals=new Map(window.PERU_DEPARTAMENTOS.map(([name])=>[name,calc(base.filter(r=>norm(r.region).split(/,\s*/).includes(name)))]));
    const max=Math.max(1,...totals.values());
    const attrs=name=>`data-filter="region" data-value="${E(name)}" aria-label="${E(mapRegionName(name))}: ${E(full(totals.get(name)))}"`;
    const colors=isSPP?['#cde4f4','#89b8db','#447eae','#173a56']:m==='sinreinicio' ? ['#f8dce5','#e89cb2','#be4c70','#8f1733'] : ['#c9efdf','#85cdb7','#319b8f','#126575'];
    const fill=v=>v===0?'#edf2f4':v<0?'#9468a0':v/max>.75?colors[3]:v/max>.5?colors[2]:v/max>.25?colors[1]:colors[0];
    const formatBoundary=v=>m==='pim'||m==='dev'||m==='saldo'?(v/1e6).toLocaleString('es-PE',{maximumFractionDigits:2}):String(Math.floor(v));
    const scale=colors.map((color,i)=>`<span class="scale-item"><i style="background:${color}"></i>${i===0?'≤ '+formatBoundary(max/4):'≤ '+formatBoundary(max*(i+1)/4)}</span>`).join('');
    const shapes=window.PERU_DEPARTAMENTOS.map(([name,pt,path])=>`<path class="peru-region" d="${path}" fill="${fill(totals.get(name))}" ${attrs(name)}><title>${E(mapRegionName(name))} · ${E(full(totals.get(name)))}</title></path>`).join('');
    const marks=window.PERU_DEPARTAMENTOS.map(([name,[x,y]])=>{
        const v=totals.get(name), text=short(v), callao=name==='CALLAO';
        const pos=callao?[100,374]:[x,y];
        const w=Math.max(24,text.length*7.8+12);
        return `<g class="peru-marker" style="--marker-accent:${fill(v)}" ${attrs(name)} transform="translate(${pos.join(' ')})">${callao?'<path d="M14 -3 L45 -10" stroke="#60788a" fill="none"/>':''}<rect x="${-w/2}" y="-10" width="${w}" height="20" rx="7"/><text text-anchor="middle" dominant-baseline="central">${E(text)}</text><title>${E(mapRegionName(name))} · ${E(full(v))}</title></g>`;
    }).join('');
    const p=sum(a,'pim'), d=sum(a,'dev');
    const detailSource=filtered(source,[key]);
    const names=[...new Set(detailSource.flatMap(r=>norm(r[key]).split(/,\s*/).filter(Boolean)))];
    const breakdown=(key==='region'?[...totals.entries()]:names.map(n=>[n,calc(detailSource.filter(r=>norm(r[key]).split(/,\s*/).includes(n)))])).filter(([,v])=>v!==0).sort((x,y)=>y[1]-x[1]);
    const rank=bars(breakdown,full,key);
    const heading=region?mapRegionName(region):'Perú';
    return (isSPP?kpis(kpi('CUI financiados',fmt(unique(sppFin,'cui'))),kpi('Regiones',fmt(unique(sppFin,'region'))),kpi('Costo registrado SPP',mm(sum(sppFin,'costo'))),kpi('Solicitudes SPP',fmt(filtered(D.spp).length)),kpi('SPP financiadas',fmt(sppFin.length))):kpis(kpi('CUI únicos',fmt(unique(a,'cui'))),kpi('Registros',fmt(a.length)),kpi('PIM 2026',mm(p)),kpi('Devengado',mm(d)),kpi('Sin reinicio',fmt(mapMetrics.sinreinicio[1](a)))))
        + `<div class="territory-v5"><section class="card panel map-panel"><div class="map-header"><h2>Distribución territorial</h2><label>Indicador <select id="mapMetric">${Object.entries(mapMetrics).map(([k,[l]])=>`<option value="${k}" ${m===k?'selected':''}>${E(l)}</option>`).join('')}</select></label></div><div class="map-stage"><svg class="peru-map" viewBox="0 0 420 568" aria-label="Mapa departamental del Perú, ${E(label)}"><g class="peru-land">${shapes}</g><g class="peru-labels">${marks}</g></svg></div><div class="map-foot"><span>${E(label)}</span><span class="map-scale map-scale-v8"><span class="scale-item"><i style="background:#edf2f4"></i>0</span>${scale}${[...totals.values()].some(v=>v<0)?'<span class="scale-item"><i style="background:#9468a0"></i>Negativo</span>':''}</span></div></section><div class="map-aside">${panel(heading,isSPP?valueRow('Solicitudes financiadas',fmt(sppFin.length))+valueRow('CUI únicos',fmt(unique(sppFin,'cui')))+valueRow('Costo registrado SPP',mm(sum(sppFin,'costo')))+valueRow('Corte SPP',D.spp_meta.corte_texto):valueRow('CUI únicos',fmt(unique(a,'cui')))+valueRow('PIM',mm(p))+valueRow('Devengado',mm(d))+valueRow('Ejecución',pc(d/p))+valueRow('Obras sin reinicio',fmt(mapMetrics.sinreinicio[1](a))))}${panel(label+' por '+({region:'departamento',provincia:'provincia',distrito:'distrito'}[key]),`<div class="rank-scroll">${rank}</div>`)}</div></div>`
        + (isSPP?panel('Solicitudes financiadas del territorio',`<div class="territory-link"><div><b>${fmt(sppFin.length)}</b> solicitudes · ${fmt(unique(sppFin,'cui'))} CUI únicos</div><button class="go-link" data-page="spp" data-spp-fin="true">Abrir solicitudes financiadas ›</button></div>`):panel('Cartera del territorio',`<div class="territory-link"><div><b>${fmt(a.length)}</b> registros · ${fmt(unique(a,'cui'))} CUI únicos</div><button class="go-link" data-page="cartera" data-resetlocal="true">Abrir cartera con los filtros seleccionados ›</button></div>`));
}
