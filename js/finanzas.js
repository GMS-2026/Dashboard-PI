function monthly(a) {
    const months='Ene Feb Mar Abr May Jun Jul Ago Set Oct Nov Dic'.split(' ');
    const actual=months.map((_,j)=>a.reduce((s,r)=>s+N(r.actual?.[j]),0));
    const dev=months.map((_,j)=>a.reduce((s,r)=>s+N(r.mensual?.[j]),0));
    const max=Math.max(1,...actual,...dev), nice=Math.ceil(max/10000000)*10000000;
    const w=1040,h=308,left=68,right=16,top=30,base=240,group=(w-left-right)/months.length;
    const barW=Math.min(24,group*0.24), mid=i=>left+group*(i+.5), y=v=>base-(Math.max(0,v)/nice)*(base-top), val=v=>(v/1e6).toLocaleString('es-PE',{maximumFractionDigits:1});
    let out=`<svg class="chart-svg chart-wide monthly-detailed" viewBox="0 0 ${w} ${h}" role="img" aria-label="Programación mensual actualizada y devengado mensual en millones de soles">`;
    months.forEach((m,i)=>{ if(i%2===0) out+=`<rect x="${left+group*i}" y="${top}" width="${group}" height="${base-top}" fill="#f7fafc"/>`; });
    for(let i=0;i<=4;i++){ const v=nice*i/4; out+=`<line x1="${left}" x2="${w-right}" y1="${y(v)}" y2="${y(v)}" stroke="#dfe6ec"/><text x="${left-8}" y="${y(v)+4}" text-anchor="end" font-size="13">${val(v)}</text>`; }
    months.forEach((m,i)=>{ const m0=mid(i); const xa=m0-barW-3, xd=m0+3; const ya=y(actual[i]), yd=y(dev[i]);
      out+=`<rect x="${xa}" y="${ya}" width="${barW}" height="${Math.max(0,base-ya)}" rx="3" fill="#173a56" filter="url(#shadowMonth)"><title>${m} · Programación actualizada: ${mm(actual[i])}</title></rect>`;
      out+=`<rect x="${xd}" y="${yd}" width="${barW}" height="${Math.max(0,base-yd)}" rx="3" fill="#15835e" filter="url(#shadowMonth)"><title>${m} · Devengado: ${mm(dev[i])}</title></rect>`;
      out+=`<text x="${xa+barW/2}" y="${Math.max(13,ya-6)}" text-anchor="middle" class="month-label month-label-a">${val(actual[i])}</text>`;
      out+=`<text x="${xd+barW/2}" y="${Math.max(13,yd-6)}" text-anchor="middle" class="month-label month-label-d">${val(dev[i])}</text>`;
      out+=`<text x="${m0}" y="${base+20}" text-anchor="middle" font-size="14">${m}</text>`;
    });
    out+=`<defs><filter id="shadowMonth" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#173a5622"/></filter></defs></svg>`;
    return out + `<div class="chart-key monthly-key"><span><i class="swatch" style="background:#173a56"></i>Programación actualizada</span><span><i class="swatch" style="background:#15835e"></i>Devengado mensual</span></div><div class="monthly-summary"><div><small>Programación actualizada</small><b>${mm(actual.reduce((a,b)=>a+b,0))}</b></div><div><small>Devengado mensual acumulado</small><b>${mm(dev.reduce((a,b)=>a+b,0))}</b></div></div>`;
}
function finance() {
    let a = filtered(D.cartera), p = sum(a, 'pim'), d = sum(a, 'dev'), b = linkedCosts(a);
    return kpis(kpi('PIM 2026', mm(p)), kpi('Devengado 2026', mm(d)), kpi('Ejecución calculada', pc(d / p)), kpi('Saldo por devengar', mm(p - d)))
        + `<div class="finance-top">${panel('Programación y devengado acumulado · S/ MM', cumulative(b), 'Comparación acumulada de la programación inicial, actualizada y el devengado al corte')}${panel('Saldo por departamento · S/ MM', priorityBudget(filtered(D.cartera,['region']),8), 'Departamentos con mayor saldo pendiente de ejecutar')}</div>`
        + panel('Programación y ejecución mensual · S/ millones',monthly(b))
        + table('Detalle financiero', a, [...basic, ['tramo', 'Componente'], ['costo', 'Costo', money], ['pim', 'PIM', money], ['dev', 'Devengado', money], ['saldo', 'Saldo', (v,r)=>r.pim==null||r.dev==null?'—':money(r.pim-r.dev)], ['dev', 'Ejecución', (v, r) => pc(N(v) / N(r.pim))]]);
}
