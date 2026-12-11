/* PDF desde vista previa A4; DOCX nativo con texto y tablas editables. */
const memoPageCSS = `
.memo-a4,.memo-a4 *{box-sizing:border-box}
.memo-a4{width:794px;height:1123px;padding:94.47px 94.87px 140.93px 94.47px;margin:0 auto 20px;background:white;color:#182434;font:13.5px/1.45 Arial,sans-serif;position:relative;overflow:hidden;box-shadow:0 3px 14px #18243424;border:1px solid #e2e6eb}
.memo-a4 .memo-header{position:absolute;top:16px;left:22px;right:22px;margin:0;padding:0;border:0;display:block}.memo-a4 .institutional-header img{display:block;width:464px;height:auto;max-width:100%}
.memo-a4 .memo-brand{font-size:17px;font-weight:750}.memo-a4 .memo-brand small,.memo-a4 .memo-cut{font-size:12px;color:#536679;font-weight:400}.memo-a4 .memo-cut{text-align:right}
.memo-a4 h2{font-size:24px;text-align:center;color:#173a56;margin:0 0 3px}.memo-a4 .memo-cui{text-align:center;color:#8f1733;font-size:21px;font-weight:bold;margin:3px 0 7px}.memo-a4 .memo-name{font-size:13.5px;font-weight:bold;text-align:center;line-height:1.45;margin:5px 0 14px}
.memo-a4 h3{color:#8f1733;font-size:15px;border-bottom:1px solid #e2e6eb;margin:13px 0 7px;padding:0 0 5px;line-height:1.35}.memo-a4 h4{font-size:13px;color:#173a56;margin:8px 0 3px}
.memo-a4 p{margin:5px 0 8px}.memo-a4 .memo-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:7px 0 10px}.memo-a4 .memo-field{padding:9px;background:#f2f5f8;border-radius:5px;overflow-wrap:anywhere}.memo-a4 .memo-field small{display:block;font-size:11.5px;color:#526577;margin-bottom:4px}.memo-a4 .memo-field b{font-size:13px;color:#173a56}.memo-a4 .memo-text{font-size:13px;line-height:1.48;white-space:pre-wrap;overflow-wrap:anywhere}.memo-a4 .memo-source{display:block;font-size:10.5px;color:#536679;margin:4px 0 10px}.memo-a4 .memo-table{overflow:visible;margin:6px 0 8px}.memo-a4 table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:11px;line-height:1.35;text-align:left}.memo-a4 th,.memo-a4 td{border:1px solid #dfe5eb;padding:6px 5px;white-space:normal;overflow-wrap:anywhere;min-width:0;position:static;vertical-align:top}.memo-a4 th{background:#eaf0f4;color:#173a56;font-weight:bold}.memo-a4 td{color:#182434}.memo-a4 .chart-svg{width:100%;height:auto;max-height:210px;display:block;overflow:visible}.memo-a4 .chart-svg text{font-family:Arial,sans-serif;font-size:12px;fill:#536679}.memo-a4 .chart-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:4px 0 8px}.memo-a4 .chart-summary>div{padding:5px 7px;border-left:3px solid var(--series);background:#f4f6f8;font-size:10.5px;color:#536679}.memo-a4 .chart-summary b{display:block;color:#173a56;font-size:12px}.memo-a4 .memo-fin-chart{margin-bottom:8px}.memo-a4 .chart-key{display:flex;justify-content:center;flex-wrap:wrap;gap:12px;font-size:11px;color:#536679;margin:6px 0 10px}.memo-a4 .chart-key span{display:flex;align-items:center;gap:4px}.memo-a4 .swatch{display:inline-block;width:9px;height:9px;border-radius:50%}.memo-a4 .muted{font-size:12px;color:#536679}.memo-a4 .memo-footer{position:absolute;bottom:33px;left:35px;right:35px;display:flex;justify-content:space-between;align-items:flex-end;font:10.67px/1.3 Arial,sans-serif;color:#666}.memo-a4 .institutional-footer span{display:block}.memo-a4 .memo-body{height:auto}.memo-a4 .memo-cont{font-weight:bold;color:#173a56;margin:2px 0 8px}.memo-a4 *{animation:none!important;transition:none!important}.memo-a4 polyline{stroke-dasharray:none!important}
`;
const memoStyle=document.createElement('style');memoStyle.textContent=memoPageCSS;document.head.append(memoStyle);
const printStyle=document.createElement('style');printStyle.textContent=`#memoResult{overflow:auto;padding:8px 0 10px}.memo-controls label{font-size:13px}.memo-controls input{font-size:15px;min-height:40px}.memo-controls #memoStatus:empty{display:none}@media print{@page memo{size:A4;margin:0}body:has(.memo-a4){page:memo}body:has(.memo-a4) *{print-color-adjust:exact;-webkit-print-color-adjust:exact}body:has(.memo-a4) .page-accent,body:has(.memo-a4) .sidebar,body:has(.memo-a4) .hero,body:has(.memo-a4) .scope,body:has(.memo-a4) .filters,body:has(.memo-a4) .footer,body:has(.memo-a4) .memo-controls,body:has(.memo-a4) .selection-bar{display:none!important}body:has(.memo-a4) .dashboard,body:has(.memo-a4) .dashboard-frame,body:has(.memo-a4) .main,body:has(.memo-a4) .app-shell,body:has(.memo-a4) #memoResult{display:block!important;overflow:visible!important;margin:0!important;padding:0!important;background:white!important;border:0!important;box-shadow:none!important}.memo-a4{page:memo;width:210mm!important;height:297mm!important;margin:0!important;border:0!important;box-shadow:none!important;break-after:page}.memo-a4:last-child{break-after:auto}}`;document.head.append(printStyle);
function paginateMemo(result){
    const original=result.querySelector('#memoPaper');if(!original)return;
    const root=original.cloneNode(true);result.innerHTML='';
    const header=root.querySelector('.memo-header');
    let page,body,num=0;const limit=1123-2114/15-3;
    function next(){
        page=document.createElement('article');page.className='memo-a4';
        const h=header.cloneNode(true);page.append(h);
        body=document.createElement('div');body.className='memo-body';page.append(body);
        const foot=document.createElement('div');foot.className='memo-footer';foot.innerHTML=`${institutionalFooter()}<span>Página ${++num}</span>`;page.append(foot);result.append(page);
        if(num>1){const line=document.createElement('div');line.className='memo-cont';line.textContent=`AYUDA MEMORIA · CUI ${state.memo}`;body.append(line);}
    }
    function fits(){return body.getBoundingClientRect().bottom-page.getBoundingClientRect().top<=limit;}
    function put(el,title=''){
        const clone=el.cloneNode(true);body.append(clone);
        if(!fits()&&body.children.length>1){clone.remove();const tail=body.lastElementChild;const carry=tail?.matches('h3,h4,b')?tail:null;if(carry)carry.remove();next();if(title&&!carry?.matches('h3')){const h=document.createElement('h3');h.textContent=title+' (continuación)';body.append(h);}if(carry)body.append(carry);body.append(clone);}
        return clone;
    }
    function pieces(el,title){
        if(el.matches('.memo-component')){[...el.children].forEach(child=>pieces(child,title));return;}
        if(el.matches('.memo-fields')&&el.children.length>3){for(let i=0;i<el.children.length;i+=3){let box=el.cloneNode(false);[...el.children].slice(i,i+3).forEach(c=>box.append(c.cloneNode(true)));put(box,title);}return;}
        if(el.matches('.memo-text')&&el.textContent.length>430){let t=el.innerText||el.textContent;while(t.length){let cut=t.length>400?t.lastIndexOf(' ',400):t.length;if(cut<160)cut=Math.min(t.length,400);let p=el.cloneNode(false);p.textContent=t.slice(0,cut);put(p,title);t=t.slice(cut).trimStart();}return;}
        if(el.matches('.memo-table')){
            const tbl=el.querySelector('table');const rows=[...tbl.querySelectorAll('tbody tr')];
            if(!rows.length){put(el,title);return;}
            let holder,tbody;
            const open=()=>{holder=el.cloneNode(false);const t=tbl.cloneNode(false);const cols=tbl.querySelector('colgroup');if(cols)t.append(cols.cloneNode(true));t.append(tbl.querySelector('thead').cloneNode(true));tbody=document.createElement('tbody');t.append(tbody);holder.append(t);body.append(holder);};
            open();
            for(const row of rows){
                let tr=row.cloneNode(true);tbody.append(tr);
                if(!fits()){tr.remove();if(!tbody.children.length)holder.remove();next();const h=document.createElement('h3');h.textContent=title+' (continuación)';body.append(h);open();tbody.append(tr);}
            }
            return;
        }
        put(el,title);
    }
    next();
    for(const child of root.children){
        if(child.matches('.memo-header,.memo-foot'))continue;
        if(!child.matches('.memo-block')){put(child);continue;}
        const heading=child.querySelector('h3');const title=heading?.textContent||'';
        // Avoid isolated section heading at page bottom.
        if(body.getBoundingClientRect().bottom-page.getBoundingClientRect().top>limit-95)next();
        put(heading);
        [...child.children].filter(c=>c!==heading).forEach(c=>pieces(c,title));
    }
    result._editableRoot=root;
}
async function memoImages(){
    const pages=[...document.querySelectorAll('.memo-a4')];const images=[];
    await document.fonts.ready;
    await Promise.all(pages.flatMap(p=>[...p.querySelectorAll("img")].map(im=>im.decode())));
    for(const page of pages){
        const clone=page.cloneNode(true);clone.style.margin='0';clone.style.boxShadow='none';clone.style.borderColor='transparent';
        // The same HTML/CSS as the preview, embedded without network dependencies.
        const xml=new XMLSerializer().serializeToString(clone);
        const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1123" viewBox="0 0 794 1123"><foreignObject x="0" y="0" width="794" height="1123"><div xmlns="http://www.w3.org/1999/xhtml"><style>${memoPageCSS}</style>${xml}</div></foreignObject></svg>`;
        const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
        const canvas=document.createElement('canvas');canvas.width=1588;canvas.height=2246;const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
        const bytes=new Uint8Array(await (await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95))).arrayBuffer());images.push(bytes);
    }
    return images;
}
const enc=new TextEncoder();
function saveBlob(parts,type,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
function pdfFromImages(images){
    const chunks=[],offsets=[0];let size=0;const write=x=>{const b=typeof x==='string'?enc.encode(x):x;chunks.push(b);size+=b.length;};
    const obj=(id,parts)=>{offsets[id]=size;write(`${id} 0 obj\n`);parts.forEach(write);write('\nendobj\n');};
    write('%PDF-1.4\n');obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,[`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`]);
    images.forEach((img,i)=>{let n=3+i*3;const stream='q 595.276 0 0 841.89 0 0 cm /Im0 Do Q\n';obj(n,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /XObject << /Im0 ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`]);obj(n+1,[`<< /Type /XObject /Subtype /Image /Width 1588 /Height 2246 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`,img,'\nendstream']);obj(n+2,[`<< /Length ${enc.encode(stream).length} >>\nstream\n`,stream,'endstream']);});
    const xref=size;write(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);offsets.slice(1).forEach(o=>write(String(o).padStart(10,'0')+' 00000 n \n'));write(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);return chunks;
}
function zipStore(files){
    const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});const crc=b=>{let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0;};
    let offset=0,parts=[],central=[];for(const [name,value] of Object.entries(files)){const n=enc.encode(name),b=typeof value==='string'?enc.encode(value):value,c=crc(b);let h=new Uint8Array(30),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,c,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);parts.push(h,n,b);let ch=new Uint8Array(46),cv=new DataView(ch.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint32(16,c,true);cv.setUint32(20,b.length,true);cv.setUint32(24,b.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);central.push(ch,n);offset+=h.length+n.length+b.length;}
    const size=central.reduce((s,b)=>s+b.length,0),end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);return [...parts,...central,end];
}
async function exportMemo(format){
    const status=$('#memoStatus');
    const btns=['memoPdf','memoDownload','memoPrint','memoCopy'].map(id=>$('#'+id)).filter(Boolean);
    btns.forEach(b=>b.disabled=true);
    try {
        status.textContent='Generando archivo…';
        const base='Ayuda_memoria_CUI_'+state.memo;
        if(format==='pdf'){
            const images=await memoImages();
            if(!images.length)throw new Error('Sin páginas');
            saveBlob(pdfFromImages(images),'application/pdf',base+'.pdf');
        } else {
            const root=$('#memoResult')._editableRoot;
            if(!root)throw new Error('Sin ficha');
            saveBlob(docxEditable(root,[...document.querySelectorAll('.memo-body')]),'application/vnd.openxmlformats-officedocument.wordprocessingml.document',base+'.docx');
        }
        status.textContent='';
    } catch(e){console.error(e);status.textContent='No se pudo generar el archivo.';}
    finally{btns.forEach(b=>b.disabled=false);}
}
