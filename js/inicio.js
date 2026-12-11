// Comparación de causas de atención territorial: dos situaciones, no otra barra de totales.
function restartMatrix(rows) {
    const counts = new Map();
    for (const r of rows) {
        const status = norm(r.estado);
        const kind = status.includes('SUSPENDIDO') ? 0 : status.includes('PARALIZADO') ? 1 : -1;
        if (kind < 0) continue;
        for (const region of new Set(norm(r.region).split(/,\s*/).map(x => x.trim()).filter(Boolean))) {
            if (!counts.has(region)) counts.set(region, [0, 0]);
            counts.get(region)[kind]++;
        }
    }
    const entries = [...counts.entries()].sort((a,b) => b[1][0]+b[1][1]-a[1][0]-a[1][1] || a[0].localeCompare(b[0],'es'));
    const maxima = [0,1].map(i => Math.max(1,...entries.map(([,v])=>v[i])));
    if (!entries.length) return '<p class="muted">Sin obras suspendidas o paralizadas.</p>';
    const cells = entries.map(([name, v]) => `<button class="restart-row" data-filter="region" data-value="${E(name)}" title="${E(name)}: ${v[0]} suspendidas y ${v[1]} paralizadas"><span>${E(mapRegionName(name))}</span>${v.map((n,i)=>`<b class="restart-cell ${i?'stopped':'suspended'}" style="--strength:${n ? .16 + .64*n/maxima[i] : 0};--cell-ink:${n/maxima[i]>.64?'#fff':i?'#8f1733':'#815014'}">${fmt(n)}</b>`).join('')}<strong>${fmt(v[0]+v[1])}</strong></button>`).join('');
    return `<div class="restart-matrix"><div class="restart-row restart-head"><span>Departamento</span><span>Suspendidas</span><span>Paralizadas</span><span>Total</span></div><div class="restart-scroll">${cells}</div></div>`;
}
function inicio() {
    const a=filtered(D.cartera), p=sum(a,'pim'), d=sum(a,'dev'), c=linkedCosts(a);
    const suspended=a.filter(x=>x.estado.includes('SUSPENDIDO')).length;
    const stopped=a.filter(x=>x.estado.includes('PARALIZADO')).length;
    const s=filtered(D.spp), f=filtered(D.demanda), ap=filtered(D.apm);
    const total=sum(D.convenios,'total'), signed=sum(D.convenios,'suscritos');
    return kpis(kpi('CUI únicos',fmt(unique(a,'cui')),fmt(a.length)+' registros'),kpi('PIM 2026',mm(p)),kpi('Devengado',mm(d)),kpi('Ejecución',pc(d/p)),kpi('Obras sin reinicio',fmt(suspended+stopped),`${suspended} suspendidas · ${stopped} paralizadas`))
        + band('01','Seguimiento financiero')
        + wideGrid(panel('Programación y ejecución acumulada · S/ MM',cumulative(c)),panel('Mayor saldo por devengar · S/ MM',priorityBudget(filtered(D.cartera,['region']),6)))
        + band('02','Gestión institucional')
        + `<div class="overview-management">${panel('Financiamiento solicitado',valueRow('15 PI',mm(sum(f.filter(r=>r.grupo==='15 PI'),'demanda')))+valueRow('8 PI',mm(sum(f.filter(r=>r.grupo==='8 PI'),'demanda')))+valueRow('Programación 2027',mm(sum(ap,'y2027')))+managerLink('gestion','Ver gestiones'))}${panel('Solicitudes SPP · '+D.spp_meta.corte_texto,valueRow('Registradas',fmt(s.length))+valueRow('Financiadas',fmt(s.filter(r=>r.grupo==='Financiado').length))+valueRow('En trámite',fmt(s.filter(r=>r.grupo==='En trámite').length))+managerLink('spp','Ver solicitudes'))}${panel('Convenios y adendas',valueRow('Suscritos',`${fmt(signed)} / ${fmt(total)}`)+`<div class="progress-mini"><i style="width:${total?100*signed/total:0}%"></i></div>`+valueRow('Pendientes',fmt(total-signed))+managerLink('convenios','Ver convenios'))}</div>`
        + grid(panel('Cartera por situación',statusRanking(group(a,'estado').slice(0,6),'estadoPage',a.length)),panel('Obras sin reinicio por departamento',restartMatrix(filtered(D.cartera,['region']))));
}
function fuentes() {
    let links = [['Matriz de monitoreo y seguimiento (MMS)', '27.11.2026', 'https://docs.google.com/spreadsheets/d/1l1EyqyJFrNupopU-bdmNynpQ59SUADHG/edit'], ['BDCOSTOS', '27.11.2026', 'https://docs.google.com/spreadsheets/d/1pDmRamzbILysbO3T0uyRG8gE0C8OSR8W/edit'], ['SPP · ST_M_SPP', D.spp_meta.corte_texto, D.spp_meta.url], ['Demanda 15 PI', '2026', 'https://docs.google.com/spreadsheets/d/1NA9_IjiHXvF7GJlOtPFs7oxOzOtbWGB1/edit'], ['Demanda 8 PI', '2026', 'https://docs.google.com/spreadsheets/d/1Z8sl56KkjGtZaRZ-O432i2Nwd3tO08g6/edit'], ['APM', '05.11.2026', 'https://docs.google.com/spreadsheets/d/11ETstVgsvAfiqk9r3fQlh-bF70Nn-Gqd/edit'], ['Convenios', '20.11.2026', 'https://docs.google.com/spreadsheets/d/1ECaOD_wF_Ph_fOcLlTelrLdvE1AAoXNf/edit']];
    return panel('Fuentes de datos', `<table><tr><th>Fuente</th><th>Corte</th><th>Archivo</th></tr>${links.map(([n, d, u]) => `<tr><td>${n}</td><td>${d}</td><td><a href="${u}" target="_blank" rel="noopener">Abrir en Drive</a></td></tr>`).join('')}</table>`)
        + panel('Documentación',`<p><a href="https://drive.google.com/drive/folders/1N17Ghfukaf7FeaQT7Y6GIHsZHcFYw0tH" target="_blank" rel="noopener">Carpeta de fuentes original</a></p><p><a href="AUDITORIA_DATOS.txt" target="_blank">Auditoría de datos</a></p><p><a href="https://github.com/juaneladio/peru-geojson" target="_blank" rel="noopener">Fuente cartográfica departamental</a></p>`);
}
