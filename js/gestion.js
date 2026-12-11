function funding() {
    let base = filtered(D.demanda), a = base;
    if (state.fund)
        a = a.filter(x => x.grupo === state.fund);
    return kpis(kpi('CUI únicos', fmt(unique(a, 'cui'))), kpi('Registros', fmt(a.length)), kpi('Demanda 2026', mm(sum(a, 'demanda'))), kpi('Programación 2027', mm(sum(a, 'y2027')))) + `<div class="tabs">${['', '15 PI', '8 PI'].map(t => `<button class="action ${state.fund === t ? 'selected' : ''}" data-fund="${t}">${t || 'Todas las gestiones'}</button>`).join('')}</div>`
        + `<div class="funding-grid">${panel('Recursos solicitados por gestión y año · S/ MM',heatmapBudget(base,['15 PI','8 PI'],[['demanda','2026'],['y2027','2027'],['y2028','2028'],['y2029','2029']],'fund'))}${panel('Últimas actuaciones registradas',`<div class="funding-timeline">${state.fund!=='8 PI'?'<div><h3>15 PI · Continuidad</h3><p><b>24.09</b> · Elevación al VMT</p><p><b>06.10</b> · Opinión técnica favorable</p><p><b>29.10</b> · Proyecto de DS remitido al MEF</p><p><b>03.11</b> · Presupuesto Temático DGPP</p></div>':''}${state.fund!=='15 PI'?'<div><h3>8 PI · Sostenibilidad</h3><p><b>27.10</b> · Actualización de demanda</p><p><b>30.10</b> · Elevación al VMT</p><p><b>04.11</b> · Observación de sostenibilidad</p><p><b>09.11</b> · OPP informa falta de recursos</p></div>':''}</div>`)}</div>`
        + table('Detalle de demanda', a, [...basic, ['grupo', 'Gestión'], ['demanda', '2026', money], ['y2027', '2027', money], ['y2028', '2028', money], ['y2029', '2029', money]]);
}
function apm() {
    let base = filtered(D.apm), a=base.filter(r=>!state.apmgroup||r.grupo===state.apmgroup);
    return kpis(kpi('Registros', fmt(a.length)), ...['y2027', 'y2028', 'y2029'].map(k => kpi('Programación ' + k.slice(1), mm(sum(a, k)))))
        + grid(panel('Recursos por año', chartColumns(['2027', '2028', '2029'], ['Artículo 11', 'Otras normas'].map((g, i) => ({
        name: g, color: palette[i], values: ['y2027', 'y2028', 'y2029'].map(k => sum(a.filter(r => r.grupo === g), k))
    })), {
        moneyAxis: true
    })), panel('Programación por grupo · S/ MM',apmComposition(base)))
        + table('Programación multianual', a, [...basic, ['grupo', 'Grupo'], ['y2027', '2027', money], ['y2028', '2028', money], ['y2029', '2029', money], ['benef', 'Beneficiarios', fmt]]);
}
function spp() {
    const base=filtered(D.spp), a=base.filter(x=>(!state.spp||x.grupo===state.spp)&&(!state.sppyear||String(x.anio)===state.sppyear)&&(!state.sppstage||(x.etapa||'Sin dato')===state.sppstage)), f=a.filter(x=>x.grupo==='Financiado');
    return kpis(kpi('Solicitudes',fmt(a.length)),kpi('Financiadas',fmt(f.length)),kpi('En trámite',fmt(a.filter(x=>x.grupo==='En trámite').length)),kpi('Abandono / no elegible',fmt(a.filter(x=>x.grupo.includes('Abandonado')).length)))
        + `<div class="spp-layout"><div class="spp-col-left">${panel('Solicitudes por año de registro y resultado',sppTrends(base.filter(x=>(!state.sppstage||(x.etapa||'Sin dato')===state.sppstage))))}</div><div class="spp-col-right">${panel('Resultado de solicitudes',statusRanking(group(base.filter(x=>(!state.sppyear||String(x.anio)===state.sppyear)&&(!state.sppstage||(x.etapa||'Sin dato')===state.sppstage)),'grupo'),'spp'))}${panel(state.spp?'Etapas · '+state.spp:'Etapas en trámite',caseMatrix(group(base.filter(x=>x.grupo===(state.spp||'En trámite')&&(!state.sppyear||String(x.anio)===state.sppyear)),'etapa'),'sppstage'))}</div></div>`
        + `<div class="spp-territory-link"><button class="go-link" data-page="territorio" data-map-fin="true">Ver financiadas por región en Territorio ›</button></div>`
        + table('Solicitudes SPP',a,[...basic,['inicio','Registro'],['etapa','Etapa'],['estado','Estado original'],['grupo','Resultado'],['costo','Costo registrado',money]]);
}
function convenios() {
    let base=D.convenios, a=base.filter(r=>!state.convspecialist||r.especialista===state.convspecialist), t=sum(a,'total'),s=sum(a,'suscritos');
    const matchSpecialist = (r,v) => {const tokens=norm(v).replace(/ING\.?/g,'').split(/[ /]+/).filter(w=>w.length>3);return tokens.some(w=>norm(r.especialista).includes(w));};
    const details=D.convenios_detalle.filter(r=>!state.convspecialist||matchSpecialist(r,state.convspecialist));
    return kpis(kpi('Convenios y adendas', fmt(t)), kpi('Suscritos', fmt(s)), kpi('En trámite', fmt(sum(a, 'tramite'))), kpi('Sin respuesta', fmt(sum(a, 'sinrespuesta'))), kpi('Avance', pc(s / t)))
        + `<div class="convenios-layout">${panel('Avance por especialista', stackedRows(base.map(r => r.especialista), [{
            name: 'Suscritos', color: palette[1], values: base.map(r => r.suscritos)
        }, {
            name: 'En trámite', color: palette[0], values: base.map(r => r.tramite)
        }, {
            name: 'Sin respuesta', color: palette[2], values: base.map(r => r.sinrespuesta)
        }],{click:'convspecialist'}))}${panel('Pendientes por responsable',`<div class="pending-list pending-list-scroll">${base.filter(r=>N(r.total)>N(r.suscritos)).sort((a,b)=>(b.total-b.suscritos)-(a.total-a.suscritos)).map(r=>`<button data-filter="convspecialist" data-value="${E(r.especialista)}"><span>${E(r.especialista)}</span><b>${fmt(r.total-r.suscritos)}</b><small>${fmt(r.tramite)} en trámite · ${fmt(r.sinrespuesta)} sin respuesta</small></button>`).join('')}</div>`)}</div>`
        + table('Actuaciones nominales de convenios', details, [...basic, ['especialista', 'Especialista'], ['monto', 'Monto', money], ['estado', 'Estado original'], ['hoja', 'Hoja de trámite'], ['acotacion', 'Acotación'], ['fecha', 'Consulta']]);
}
