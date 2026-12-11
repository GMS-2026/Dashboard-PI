/* Ficha individual. No se infiere un estado ni se suman universos incompatibles. */
const exactSol = v => v === null || v === undefined ? 'Sin dato' : 'S/ ' + Number(v).toLocaleString('es-PE', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
});
const displayText = v => String(v ?? '').trim() || 'Sin dato';
const memoField = (label, value) => `<div class="memo-field"><small>${E(label)}</small><b>${E(displayText(value))}</b></div>`;
const memoBlock = (title, body, source = '') => `<section class="memo-block"><h3>${E(title)}</h3>${body}${source ? `<small class="memo-source">${E(source)}</small>` : ''}</section>`;
const memoText = text => `<p class="memo-text">${E(displayText(text)).replace(/&lt;br\s*\/?&gt;/gi, '<br>')}</p>`;
function memoRows(rows, fields) {
    if (!rows.length)
        return '<p class="muted">No se encontró registro para este CUI en esta fuente.</p>';
    const weights=fields.map(f=>/estado original|acotaci[oó]n|detalle|entidad|UEI|componente/i.test(f[1])?1.6:/mes|fecha|registro/i.test(f[1])?.78:1);
    const total=weights.reduce((a,b)=>a+b,0);
    return `<div class="memo-table"><table><colgroup>${weights.map(w=>`<col style="width:${w/total*100}%">`).join('')}</colgroup><thead><tr>${fields.map(f => `<th>${E(f[1])}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${fields.map(([k, l, fmt]) => `<td>${E(displayText(fmt ? fmt(r[k]) : r[k]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function memoUniverse() {
    return [...new Set([D.cartera, D.costos, D.spp, D.demanda, D.apm, D.convenios_detalle].flatMap(a => a.map(r => r.cui)).filter(Boolean))].sort();
}
function memoria() {
    return `<section class="card panel memo-controls"><h2>Generar ayuda memoria</h2><form id="memoForm"><label>Código Único de Inversión<input id="memoCui" list="memoCuis" type="search" inputmode="numeric" maxlength="7" placeholder="Ingrese CUI de 7 dígitos" value="${E(state.memo || '')}" required></label><datalist id="memoCuis">${memoUniverse().map(c => `<option value="${E(c)}"></option>`).join('')}</datalist><button type="submit" class="btn primary">Generar</button><button type="button" class="btn" id="memoPdf" disabled>Descargar PDF</button><button type="button" class="btn" id="memoDownload" disabled>Descargar Word editable</button><button type="button" class="btn" id="memoPrint" disabled>Imprimir</button><button type="button" class="btn" id="memoCopy" disabled>Copiar texto</button></form><p class="muted" id="memoStatus" aria-live="polite"></p></section><div id="memoResult"></div>`;
}
// Curva acumulada y tabla mensual editable.
function memoMonthly(rows) {
    const months='Ene Feb Mar Abr May Jun Jul Ago Set Oct Nov Dic'.split(' ');
    return '<h4>Programación y ejecución mensual</h4>'+memoRows(months.map((m,i)=>({mes:m,inicial:rows.reduce((s,r)=>s+N(r.inicial?.[i]),0),actual:rows.reduce((s,r)=>s+N(r.actual?.[i]),0),dev:i===11?null:rows.reduce((s,r)=>s+N(r.mensual?.[i]),0)})),[['mes','Mes'],['inicial','Programación inicial',exactSol],['actual','Programación actualizada',exactSol],['dev','Devengado',v=>v==null?'—':exactSol(v)]]);
}
function makeMemo(cui) {
    const a = D.cartera.filter(r => r.cui === cui), b = D.costos.filter(r => r.cui === cui), s = D.spp.filter(r => r.cui === cui), f = D.demanda.filter(r => r.cui === cui), p = D.apm.filter(r => r.cui === cui), v = D.convenios_detalle.filter(r => r.cui === cui);
    if (![a, b, s, f, p, v].some(x => x.length))
        return '';
    const all = [...a, ...s, ...f, ...p, ...v, ...b];
    const list = k => [...new Set((a.length?a:all).flatMap(r=>['region','provincia','distrito'].includes(k)?String(r[k]||'').split(/,\s*/):[r[k]]).map(v=>String(v||'').trim()).filter(Boolean))].join(' / ');
    const name = all.find(r => r.nombre)?.nombre || 'Nombre no registrado';
    let h = `<article class="memo-paper" id="memoPaper"><div class="memo-header">${institutionalHeader()}</div><h2>AYUDA MEMORIA</h2><div class="memo-cui">CUI ${E(cui)}</div><p class="memo-name">${E(name)}</p>`;
    h += memoBlock('01. Datos generales', `<div class="memo-fields">${memoField('Departamento(s)', list('region'))}${memoField('Provincia(s)', list('provincia'))}${memoField('Distrito(s)', list('distrito'))}${memoField(a.length?'Entidad(es) ejecutora(s)':'Entidad(es) registrada(s)', list('uei'))}${memoField('Especialista(s) de seguimiento', [...new Set(a.map(x=>x.especialista).filter(Boolean))].join(' / '))}${memoField('Registros de seguimiento', a.length)}</div>`, '');
    h += memoBlock('02. Seguimiento físico y situación actual', a.length ? a.map(r => `<div class="memo-component"><b>${E(displayText(r.tramo))} · ${E(displayText(r.uei))}</b><div class="memo-fields">${memoField('Estado', r.estado)}${memoField('Subestado', r.subestado)}${memoField('Avance físico', r.avance == null ? 'Sin dato' : advance(r.avance))}${memoField('Estado de cierre', r.cierre)}${memoField('Riesgo', r.riesgo)}${memoField('Convenio registrado', r.convenio)}</div><h4>Situación actual</h4>${memoText(r.detalle)}<h4>Motivo / causal</h4>${memoText(r.motivo)}</div>`).join('') : '<p class="muted">Sin registro de seguimiento físico.</p>', 'Seguimiento físico-financiero · 27.11.2026');
    const pimKnown=a.length>0&&a.every(r=>r.pim!=null), devKnown=a.length>0&&a.every(r=>r.dev!=null);
    h += memoBlock('03. Seguimiento financiero', a.length ? `<div class="memo-fields">${memoField('PIM 2026', pimKnown?exactSol(sum(a, 'pim')):'Sin dato')}${memoField('Devengado 2026', devKnown?exactSol(sum(a, 'dev')):'Sin dato')}${memoField('Ejecución / PIM', pimKnown&&devKnown?pc(sum(a, 'dev') / sum(a, 'pim')):'—')}${memoField('Saldo PIM - devengado', pimKnown&&devKnown?exactSol(sum(a, 'pim') - sum(a, 'dev')):'—')}</div>` + memoRows(a, [['tramo', 'Componente'], ['uei', 'UEI'], ['costo', 'Costo', exactSol], ['prev', 'Dev. al 2025', exactSol], ['pim', 'PIM', exactSol], ['dev', 'Dev. 2026', exactSol]]) : '<p class="muted">Sin registro financiero.</p>', 'Seguimiento físico-financiero · 27.11.2026');
    if (b.length)
        h += memoBlock('04. Costos y programación por componente', memoRows(b, [['tramo', 'Componente'], ['costo', 'Costo', exactSol], ['pia', 'PIA', exactSol], ['pim', 'PIM', exactSol], ['cert', 'Certificación', exactSol], ['comp', 'Compromiso', exactSol], ['dev', 'Devengado', exactSol]]) + (a.length && linkedCosts(a).length ? memoFinancialChart(linkedCosts(a)) + memoMonthly(linkedCosts(a)) : '') + (b.length > 1 ? '<p class="muted">Costos por componente, sin agregar niveles generales.</p>' : ''), 'BDCOSTOS · 27.11.2026');
    if (f.length) h += memoBlock('05. Gestión de financiamiento', memoRows(f, [['grupo', 'Gestión'], ['uei', 'Entidad'], ['demanda', 'Solicitud 2026', exactSol], ['y2027', '2027', exactSol], ['y2028', '2028', exactSol], ['y2029', '2029', exactSol]]) + (f.length ? '<p class="muted">Solicitud de recursos; no acredita aprobación ni transferencia.</p>' : ''), 'Anexo 15 / Anexo 8 de demanda adicional.');
    if (p.length) h += memoBlock('06. Programación multianual', memoRows(p, [['grupo', 'Grupo'], ['uei', 'Entidad'], ['y2027', '2027', exactSol], ['y2028', '2028', exactSol], ['y2029', '2029', exactSol], ['detalle', 'Detalle']]), 'Programación APM al 05.11.2026 · Propuesta, no asignación confirmada.');
    if (v.length) h += memoBlock('07. Convenios y adendas', memoRows(v, [['uei', 'Entidad'], ['monto', 'Monto', exactSol], ['hoja', 'Hoja de trámite'], ['estado', 'Estado original'], ['acotacion', 'Acotación'], ['fecha', 'Fecha de consulta'], ['fuente', 'Hoja de origen']]), 'Seguimiento_Convenios_20.11.2026.xlsx · Filas nominales; pueden incluir actuaciones repetidas.');
    if (s.length) h += memoBlock('08. Solicitudes SPP-MTC', memoRows(s, [['uei', 'Entidad'], ['inicio', 'Registro'], ['etapa', 'Etapa'], ['estado', 'Estado original'], ['grupo', 'Resultado'], ['costo', 'Costo registrado', exactSol]]), 'Matriz SPP-PVD · ST_M_SPP · '+D.spp_meta.corte_texto);
    let section=0; return h.replace(/(<h3>)\d{2}\./g,(_,tag)=>tag+String(++section).padStart(2,'0')+'.') + '<div class="memo-foot"></div></article>';
}
function bindMemo() {
    const input = $('#memoCui'), result = $('#memoResult'), status = $('#memoStatus');
    function generate() {
        const cui = input.value.trim();
        state.memo = cui;
        const valid = /^\d{7}$/.test(cui);
        result.innerHTML = valid ? makeMemo(cui) : '';
        const ok = !!$('#memoPaper');
        if(ok)paginateMemo(result);
        status.textContent = ok ? '' : valid ? 'No se encontró el CUI en las fuentes cargadas.' : 'Ingrese un CUI de siete dígitos.';
        for (const id of ['memoPrint','memoPdf','memoDownload','memoCopy'])
            $('#' + id).disabled = !ok;
    }
    $('#memoForm').onsubmit = e => {
        e.preventDefault();
        generate();
    };
    $('#memoPrint').onclick = () => window.print();
    $('#memoPdf').onclick=()=>exportMemo('pdf');
    $('#memoDownload').onclick=()=>exportMemo('docx');
    $('#memoCopy').onclick = async () => {
        const txt = [...document.querySelectorAll('.memo-a4')].map(p=>p.innerText).join('\n\n');
        try {
            await navigator.clipboard.writeText(txt);
            status.textContent = 'Texto copiado.';
        }
        catch {
            const el = document.createElement('textarea');
            el.value = txt;
            document.body.append(el);
            el.select();
            const ok = document.execCommand('copy');
            el.remove();
            status.textContent = ok ? 'Texto copiado.' : 'No se pudo copiar; seleccione el texto de la ficha.';
        }
    };
    if (state.memo)
        generate();
}
