const D = window.DATA, $ = s => document.querySelector(s), E = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c])), N = v => typeof v === 'number' && Number.isFinite(v) ? v : 0, fmt = v => N(v).toLocaleString('es-PE', {
    maximumFractionDigits: 0
}), mm = v => 'S/ ' + (N(v) / 1e6).toLocaleString('es-PE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
}) + ' M', pc = v => Number.isFinite(v) ? (100 * v).toFixed(2) + ' %' : '—', sum = (a, k) => a.reduce((n, r) => n + N(r[k]), 0), unique = (a, k) => new Set(a.map(r => r[k]).filter(Boolean)).size, group = (a, k, v) => Object.entries(a.reduce((o, r) => {
    let t = r[k] || 'Sin dato';
    o[t] = (o[t] || 0) + (v ? N(r[v]) : 1);
    return o;
}, {})).sort((a, b) => b[1] - a[1]), state = {
    page: 'inicio', local: '', fund: '', spp: ''
};
function norm(s) {
    return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
}
// Contexto de filtrado: las series de selección conservan las alternativas.
function filtered(a, ignore = []) {
    const skip = k => ignore.includes(k);
    const r = skip('region') ? '' : $('#region').value;
    const p = skip('provincia') || skip('region') ? '' : $('#provincia').value;
    const d = skip('distrito') || skip('provincia') || skip('region') ? '' : $('#distrito').value;
    const u = skip('pliego') || skip('region') || skip('provincia') ? '' : $('#pliego').value;
    const q = skip('query') ? '' : norm($('#query').value.trim());
    const matches = (x, k, v) => !v || norm(x[k]).split(/,\s*/).map(t=>t.trim()).includes(norm(v));
    return a.filter(x => {
        if (!matches(x,'region',r) || (u && norm(x.uei) !== norm(u)) || (q && !norm([x.cui,x.uei,x.nombre].join(' ')).includes(q))) return false;
        // APM y demanda no tienen provincia/distrito: solo cruzar por CUI y entidad cuando existe vínculo comprobable.
        if ((!p || x.provincia) && (!d || x.distrito)) return matches(x,'provincia',p) && matches(x,'distrito',d);
        return D.cartera.some(m => m.cui === x.cui && norm(m.uei) === norm(x.uei) && matches(m,'region',r) && matches(m,'provincia',p) && matches(m,'distrito',d));
    });
}
function geoGroup(a,k) {
    const o = {};
    a.forEach(r => [...new Set(norm(r[k]).split(/,\s*/).map(v=>v.trim()).filter(Boolean))].forEach(v=>o[v]=(o[v]||0)+1));
    return Object.entries(o).sort((a,b)=>b[1]-a[1]);
}
const kpi = (l, v, n = '') => `<div class="card kpi" style="--c:${/devengado|ejecución|suscritos|financiadas/i.test(l) ? 'var(--verde)' : /saldo|pendiente|sin reinicio|paralizad/i.test(l) ? 'var(--vino)' : 'var(--azul)'}"><label>${E(l)}</label><b>${E(v)}</b><small>${E(n)}</small></div>`, kpis = (...v) => `<div class="kpis">${v.join('')}</div>`, panel = (t, b, s = '') => `<section class="card panel"><h2>${E(t)}</h2>${s ? `<div class="sub">${E(s)}</div>` : ''}${b}</section>`, grid = (...x) => `<div class="grid two">${x.join('')}</div>`, wideGrid = (a,b) => `<div class="grid two wide-left">${a}${b}</div>`;
function bars(a, f = fmt, click = '', color = '') {
    let max = Math.max(1, ...a.map(x => x[1]));
    return a.map(([l, v]) => `<div class="bar ${click ? 'click' : ''}" ${click ? `data-filter="${E(click)}" data-value="${E(l)}"` : ''}><span>${E(l)}</span><span class="track"><i style="width:${Math.max(0, v / max * 100)}%;${color ? 'background:' + color : ''}"></i></span><strong>${E(f(v))}</strong></div>`).join('') || '<p>Sin registros</p>';
}
function donut(a, click = '') {
    const colors = ['#173a56','#15835e','#8f1733','#a36d22','#91a8b9','#6c7887'];
    const total = a.reduce((s,x)=>s+x[1],0);
    let start=0;
    const attrs=l=>click?`data-filter="${E(click)}" data-value="${E(l)}" tabindex="0" role="button" aria-label="Filtrar ${E(l)}"`:'';
    const rings=a.map(([l,v],i)=>{
        const portion=total?100*v/total:0;
        const off=start;start+=portion;
        return `<circle class="ring-segment" cx="100" cy="100" r="75" pathLength="100" fill="none" stroke="${colors[i%colors.length]}" stroke-width="34" stroke-dasharray="${portion} ${100-portion}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)" ${attrs(l)}><title>${E(l)}: ${fmt(v)} (${pc(v/total)})</title></circle>`;
    }).join('');
    return `<div class="donutrow"><svg viewBox="0 0 200 200" class="ring-chart" role="img" aria-label="Distribución por estado"><circle cx="100" cy="100" r="75" fill="none" stroke="#e7edf2" stroke-width="34"/>${rings}<text x="100" y="98" text-anchor="middle" class="ring-number">${fmt(total)}</text><text x="100" y="117" text-anchor="middle" class="ring-label">REGISTROS</text></svg><div class="legend">${a.map(([l,v],i)=>`<${click?'button':'div'} ${attrs(l)}><i class="swatch" style="background:${colors[i%colors.length]}"></i><span>${E(l)}</span><strong>${fmt(v)}</strong></${click?'button':'div'}>`).join('')}</div></div>`;
}
let tableData = [];
// Cada tabla conserva sus columnas y exporta el universo filtrado completo.
function tableCell(r,i,idx,k,l,f) {
    const raw=r[k], val=f?f(raw,r):raw??'—';
    const isNumeric=f===money||f===fmt||f===advance||['Saldo','Ejecución','Avance'].includes(l);
    if(k==='cui'&&raw)return `<td class="cui-cell"><button data-table="${idx}" data-detail="${i}">${E(raw)}</button></td>`;
    if((k==='estado'&&state.page!=='convenios')||k==='grupo'||k==='subestado'||k==='etapa') {
        const n=norm(raw), tone=/ABANDON|PARALIZ|SIN RESPUESTA|RESOLUCION|NO ELEGIBLE/.test(n)?'danger':/SUSPEND|OBSERV|TRAMITE|POR REVISAR/.test(n)?'warning':/CULMIN|SUSCRIT|FINANCIADO|APTO/.test(n)?'success':'neutral';
        const cls=raw?'tag tag-'+tone:'empty-value';
        return `<td class="category-cell"><span class="${cls}">${E(val||'—')}</span></td>`;
    }
    if((f===advance||l==='Ejecución'||l==='Avance')&&val!=='—'){
        const pct=Number.parseFloat(val), width=Math.max(0,Math.min(100,pct));
        if(Number.isFinite(pct))return `<td class="numeric-cell progress-cell"><div class="cell-progress" style="--pct:${width}%;--pcolor:${pct>=100?'#15835e':'#173a56'}"><b>${E(val)}</b><i></i></div></td>`;
    }
    if(k==='nombre')return `<td class="investment-cell"><span title="${E(val)}">${E(val)}</span></td>`;
    if(k==='motivo'||k==='acotacion'||(k==='estado'&&state.page==='convenios'))return `<td class="action-cell">${E(val||'—')}</td>`;
    if(k==='hoja'||k==='inicio'||k==='fecha')return `<td class="date-cell">${E(val||'—')}</td>`;
    if(k==='uei'||k==='especialista')return `<td class="entity-cell">${E(val||'—')}</td>`;
    return `<td class="${isNumeric?'numeric-cell ':''}${k==='saldo'?'saldo-cell ':''}${val==='—'?'empty-value':''}">${E(val|| (val===0?'0':'—'))}</td>`;
}
function table(t,a,cols) {
    const idx=tableData.push(a)-1;
    return `<section class="card panel data-panel table-${E(state.page)}"><div class="tools"><h2>${E(t)} <span class="table-count">${fmt(a.length)}</span></h2><button class="action table-export" data-export="${idx}">Descargar CSV</button></div><div class="tablewrap"><table class="data-table"><thead><tr>${cols.map(c=>`<th class="${c[0]==='cui'?'cui-cell':''}">${E(c[1])}</th>`).join('')}</tr></thead><tbody>${a.map((r,i)=>`<tr>${cols.map(([k,l,f])=>tableCell(r,i,idx,k,l,f)).join('')}</tr>`).join('')}</tbody></table>${a.length?'':'<div class="empty-table">No hay registros para los filtros seleccionados.</div>'}</div></section>`;
}
const money = v => v == null ? '—' : mm(v), advance = v => v == null ? '—' : pc(v > 1 ? v / 100 : v), basic = [['cui', 'CUI'], ['region', 'Región'], ['uei', 'Entidad'], ['nombre', 'Inversión']];
function csv(idx) {
    const exportData = tableData[idx] || [];
    if (!exportData.length)
        return;
    let keys = [...new Set(exportData.flatMap(Object.keys))], escape = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    let b = new Blob(['\ufeff' + [keys.join(';'), ...exportData.map(r => keys.map(k => escape(r[k])).join(';'))].join('\r\n')], {
        type: 'text/csv;charset=utf-8'
    }), a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'PI_' + state.page + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
}
function detail(idx,i) {
    let r = tableData[idx]?.[i];
    if (!r)
        return;
    let related = D.cartera.filter(x => x.cui === r.cui);
    $('#detailBody').innerHTML = `<h2>CUI ${E(r.cui)}</h2><p>${E(r.nombre || related[0]?.nombre || '')}</p><table>${Object.entries(r).filter(([k, v]) => v !== '' && v !== null && !Array.isArray(v) && k !== 'nombre').map(([k, v]) => `<tr><th>${E(k)}</th><td>${E(typeof v === 'number' ? v.toLocaleString('es-PE') : v)}</td></tr>`).join('')}</table><button class="btn primary" data-memo="${E(r.cui)}">Generar ayuda memoria</button>${related.length ? '<h3>Registros de seguimiento asociados</h3>' + related.map(x => `<p><b>${E(x.tramo)} · ${E(x.estado)}</b>\n${E(x.detalle)}</p>`).join('') : ''}`;
    $('#detail').showModal();
}
