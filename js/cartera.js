const portfolioCols = [...basic, ['tramo', 'Componente'], ['estado', 'Estado'], ['subestado', 'Subestado'], ['avance', 'Avance', advance], ['pim', 'PIM', money], ['dev', 'Devengado', money]];
function portfolio() {
    const base=filtered(D.cartera), a=base.filter(x=>(!state.local||x.estado===state.local)&&(!state.specialist||x.especialista===state.specialist));
    return kpis(kpi('CUI únicos',fmt(unique(a,'cui'))),kpi('Registros',fmt(a.length)),kpi('Regiones',fmt(unique(a,'region'))),kpi('Culminados',fmt(a.filter(x=>x.estado.includes('CULMINADO')).length)))
        + grid(panel('Estado situacional',caseMatrix(group(base.filter(x=>!state.specialist||x.especialista===state.specialist),'estado'),'local')),panel('Distribución por especialista',dotRanking(group(base.filter(x=>!state.local||x.estado===state.local),'especialista'),'specialist')))
        + table('Detalle de cartera',a,portfolioCols);
}
function operativo() {
    const a=filtered(D.cartera), base=a.filter(x=>/SUSPENDIDO|PARALIZADO/.test(x.estado)), tipo=x=>x.estado.includes('SUSPENDIDO')?'Suspendidas':'Paralizadas';
    const b=base.filter(x=>(!state.opstate||tipo(x)===state.opstate)&&(!state.cause||(x.subestado||'Sin dato')===state.cause));
    const territorial=geoGroup(filtered(D.cartera,['region']).filter(x=>/SUSPENDIDO|PARALIZADO/.test(x.estado)&&(!state.opstate||tipo(x)===state.opstate)&&(!state.cause||(x.subestado||'Sin dato')===state.cause)),'region');
    const causes=group(base.filter(x=>!state.opstate||tipo(x)===state.opstate),'subestado');
    return kpis(kpi('Sin reinicio',fmt(b.length)),kpi('Suspendidas',fmt(b.filter(x=>tipo(x)==='Suspendidas').length)),kpi('Paralizadas',fmt(b.filter(x=>tipo(x)==='Paralizadas').length)),kpi('CUI afectados',fmt(unique(b,'cui'))))
        + grid(panel('Obras sin reinicio por situación',statusRanking(group(base.map(x=>({...x,tipo:tipo(x)})),'tipo'),'opstate')),panel('Concentración territorial',dotRanking(territorial,'region')))
        + panel('Principales causas',causeCards(causes,'cause'))
        + table('Obras sin reinicio',b,[...basic,['tramo','Componente'],['estado','Situación'],['subestado','Causal'],['avance','Avance físico',advance],['especialista','Responsable'],['motivo','Motivo / acción registrada']]);
}
