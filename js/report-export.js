/* Todas las vistas: documento A4 con membrete y pie institucional. */
function reportContext(){
    const cut=$('#headerCut').innerText.replace(/\n+/g,' · ');
    const filters=[...$('#selections').querySelectorAll('button')].map(x=>x.innerText.replace(/\s*×$/,''));
    return [cut,...filters].filter(Boolean).join(' | ');
}
function prepareReport(defer=false){
    if(state.page==='memoria'&&document.querySelector('.memo-a4'))return;
    if($('#institutionalPrint'))return;
    const box=document.createElement('section');box.id='institutionalPrint';
    box.innerHTML=`<h1>${E($('#title').textContent)}</h1><p class="print-context">${E(reportContext())}</p>`;
    box.append(buildReportText());
    document.body.append(box);document.body.classList.add('report-print');if(defer!==true)paginateReport(box);
}
function clearReport(){document.body.classList.remove('report-print');$('#institutionalPrint')?.remove();}
window.addEventListener('beforeprint',prepareReport);
window.addEventListener('afterprint',clearReport);
function buildReportText(){
    const root=document.createElement('div');root.className='report-body';
    const kpis=[...$('#view').querySelectorAll('.kpi')];
    if(kpis.length){const k=document.createElement('div');k.className='report-kpis';k.innerHTML=kpis.map(x=>`<div><small>${E(x.querySelector('label').innerText)}</small><b>${E(x.querySelector('b').innerText)}</b><small>${E(x.querySelector('small')?.innerText||'')}</small></div>`).join('');root.append(k);}
    for(const p of $('#view').querySelectorAll('.panel')){
        const sec=document.createElement('section');sec.className='report-section';
        const title=p.querySelector('h2')?.innerText||'';sec.innerHTML=`<h2>${E(title)}</h2>`;
        const tables=[...p.querySelectorAll('table')];
        if(tables.length){for(const t of tables){const c=t.cloneNode(true);c.removeAttribute('class');c.querySelectorAll('*').forEach(e=>{e.removeAttribute('class');e.removeAttribute('style');e.removeAttribute('id');});c.querySelectorAll('button').forEach(e=>e.replaceWith(document.createTextNode(e.textContent)));sec.append(c);}root.append(sec);continue;}
        // Independent chart blocks: clone data, not layout wrappers or scroll containers.
        const c=p.cloneNode(true);c.querySelectorAll('h2,.go-link,.action,.table-export,select').forEach(e=>e.remove());
        c.querySelectorAll('.restart-scroll,.rank-scroll,.priority-list,.legend,.pending-list-scroll').forEach(e=>{e.style.cssText='height:auto;max-height:none;overflow:visible;display:block'});
        c.querySelectorAll('svg').forEach(svg=>{svg.style.setProperty('height',svg.classList.contains('peru-map')?'112mm':svg.classList.contains('mini-trend')?'22mm':'54mm','important');svg.style.setProperty('width','100%','important');});
        c.removeAttribute('class');c.className='report-content';sec.append(c);root.append(sec);
    }return root;
}
async function printDashboard(){
    if(state.page==='memoria'){window.print();return;}
    prepareReport(true);
    // Print data tables as real tables, and charts as standalone images to prevent browser grid fragmentation.
    const sections=[...$('#institutionalPrint').querySelectorAll('.report-section')], panels=[...$('#view').querySelectorAll('.panel')];
    const btn=$('#viewExports button:first-child');btn.disabled=true;
    try{for(let i=0;i<sections.length;i++){
        const p=panels[i];if(p.querySelector('table')||!p.querySelector('svg,.bar,.heatmap,.dot-list,.case-matrix,.restart-matrix,.priority-list,.pending-list,.status-list'))continue;
        try{const f=await reportFigure(p);if(!f)continue;const im=new Image();im.src=f.dataset.image;im.className='report-print-figure';await im.decode();const ratio=Number(f.dataset.ratio);const width=Math.min(159,165/ratio);im.style.width=width+'mm';im.style.height=(width*ratio)+'mm';sections[i].querySelector('.report-content')?.replaceWith(im);}catch(err){console.warn(err);}
    }paginateReport($('#institutionalPrint'));window.print();}finally{btn.disabled=false;clearReport();}
}
// Paginate measured A4 pages with the same margins and institutional assets as the memo.
function paginateReport(box){
    const head=box.querySelector('h1'),ctx=box.querySelector('.print-context'),root=box.querySelector('.report-body');
    if(!root)return;
    const staging=document.createElement('div');staging.className='report-measure';document.body.append(staging);
    let page,body,num=0;
    const next=()=>{page=document.createElement('article');page.className='report-a4';page.innerHTML=institutionalHeader()+`<div class="report-page-body"></div><div class="report-page-foot">${institutionalFooter()}<span>Página ${++num}</span></div>`;body=page.querySelector('.report-page-body');staging.append(page);};
    const fits=()=>body.getBoundingClientRect().bottom-page.getBoundingClientRect().top<=980;
    const put=node=>{body.append(node);if(!fits()&&body.children.length>1){node.remove();next();body.append(node);}};
    next();put(head.cloneNode(true));put(ctx.cloneNode(true));
    const k=root.querySelector('.report-kpis');if(k)put(k.cloneNode(true));
    for(const section of root.querySelectorAll('.report-section')){
        const h=section.querySelector('h2'),tables=[...section.querySelectorAll(':scope > table')];
        if(!tables.length){const clone=section.cloneNode(true);put(clone);continue;}
        for(const t of tables){
            const rows=[...t.querySelectorAll('tbody tr')];if(!rows.length){const clone=document.createElement('section');clone.className='report-section';clone.append(h.cloneNode(true),t.cloneNode(true));put(clone);continue;}
            let sec,tbody;
            function open(continuation=false){sec=document.createElement('section');sec.className='report-section';const title=h.cloneNode(true);if(continuation)title.textContent+=' (continuación)';sec.append(title);const tbl=t.cloneNode(false);const thead=t.querySelector('thead');if(thead)tbl.append(thead.cloneNode(true));tbody=document.createElement('tbody');tbl.append(tbody);sec.append(tbl);body.append(sec);}
            open();for(const row of rows){const tr=row.cloneNode(true);tbody.append(tr);if(!fits()&&body.children.length>0){tr.remove();if(!tbody.children.length)sec.remove();next();open(true);tbody.append(tr);}}
        }
    }
    box.replaceChildren(...staging.children);staging.remove();
}
// Keep text/tables editable; figures in reports are individual graphics, not page screenshots.
async function reportFigure(panel){
    const w=Math.max(320,Math.round(panel.getBoundingClientRect().width));
    const clone=panel.cloneNode(true);
    const source=[panel,...panel.querySelectorAll('*')], target=[clone,...clone.querySelectorAll('*')];
    // Copy computed styles, including SVG styling, into the isolated figure.
    source.forEach((node,i)=>{const style=getComputedStyle(node), t=target[i];for(let j=0;j<style.length;j++){const key=style[j];if(key==='animation-name'||key==='transition-property')continue;t.style.setProperty(key,style.getPropertyValue(key));}t.style.animation='none';t.style.transition='none';if(node.matches('polyline,path.chart-line'))t.style.strokeDasharray='none';if(node.matches('.track i,.priority-track i,.status-track i,.progress-mini i'))t.style.transform='none';});
    clone.style.width=w+'px';clone.style.height='auto';clone.style.margin='0';clone.style.boxShadow='none';clone.style.border='0';clone.style.background='#fff';
    clone.querySelectorAll('h2,.go-link,.action,.table-export,select').forEach(e=>e.remove());
    clone.querySelectorAll('.rank-scroll,.priority-list,.restart-scroll,.pending-list-scroll,.legend').forEach(e=>{e.style.maxHeight='none';e.style.height='auto';e.style.overflow='visible';});
    const stage=document.createElement('div');stage.style.cssText=`position:fixed;left:-20000px;top:0;width:${w}px;background:white;`;stage.append(clone);document.body.append(stage);
    const h=Math.max(30,Math.ceil(clone.getBoundingClientRect().height));stage.remove();
    if(h>w*2.1)return null;
    const inner=new XMLSerializer().serializeToString(clone);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml">${inner}</div></foreignObject></svg>`;
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
    const canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h*2;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const fig=document.createElement('div');fig.className='report-figure';fig.dataset.image=canvas.toDataURL('image/png');fig.dataset.ratio=h/w;return fig;
}
async function exportDashboardWord(){
    const btn=$('#viewExports button:last-child');btn.disabled=true;
    try{
        const root=document.createElement('article');root.innerHTML=`<h2>${E($('#title').textContent)}</h2><p>${E(reportContext())}</p>`;
        const appendText=(tag,text)=>{if(text.trim()){const n=document.createElement(tag);n.textContent=text;root.append(n);}};
        const kpi=[...$('#view').querySelectorAll('.kpi')];
        if(kpi.length){const fields=document.createElement('div');fields.className='memo-fields';fields.innerHTML=kpi.map(x=>memoField(x.querySelector('label').innerText,x.querySelector('b').innerText+(x.querySelector('small')?.innerText?' · '+x.querySelector('small').innerText:''))).join('');root.append(fields);}
        for(const p of $('#view').querySelectorAll('.panel')){
            appendText('h3',p.querySelector('h2')?.innerText||'');
            const tables=[...p.querySelectorAll('table')];
            if(tables.length){for(const t of tables){const wrap=document.createElement('div');wrap.className='memo-table';const c=t.cloneNode(true);c.querySelectorAll('button').forEach(b=>b.replaceWith(document.createTextNode(b.textContent)));wrap.append(c);root.append(wrap);}continue;}
            if(p.querySelector('svg,.bar,.heatmap,.dot-list,.case-matrix,.restart-matrix,.priority-list,.pending-list,.status-list')){try{const f=await reportFigure(p);if(f){root.append(f);continue;}}catch(err){console.warn('Figura exportada como texto',err);}}
            const c=p.cloneNode(true);c.querySelectorAll('h2,button.go-link,.action,select').forEach(e=>e.remove());appendText('p', [...c.children].map(x=>x.innerText||x.textContent).join('\n'));
        }
        saveBlob(docxEditable(root),'application/vnd.openxmlformats-officedocument.wordprocessingml.document','PI_'+state.page+'.docx');
    }catch(err){console.error(err);alert('No se pudo generar el Word de esta vista.');}finally{btn.disabled=false;}
}
