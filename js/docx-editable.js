/* Exportación OOXML nativa. No se rasteriza ninguna página ni tabla. */
function docxEditable(root,pages=[]) {
    const ns='http://schemas.openxmlformats.org';
    const W=ns+'/wordprocessingml/2006/main';
    const xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
    const txt=e=>{const c=e.cloneNode(true);c.querySelectorAll('br').forEach(br=>br.replaceWith('\n'));return c.textContent.trim();};
    const run=(s,{size=20,color='182434',bold=false}={})=>`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:color w:val="${color}"/>${bold?'<w:b/>':''}</w:rPr>${String(s??'').split(/\r?\n/).map((t,i)=>(i?'<w:br/>':'')+`<w:t xml:space="preserve">${xml(t)}</w:t>`).join('')}</w:r>`;
    const para=(s,o={})=>`<w:p><w:pPr><w:spacing w:before="${o.before??0}" w:after="${o.after??75}" w:line="${o.line??260}" w:lineRule="auto"/>${o.center?'<w:jc w:val="center"/>':o.right?'<w:jc w:val="right"/>':''}${o.keep?'<w:keepNext/>':''}${o.rule?`<w:pBdr><w:bottom w:val="single" w:sz="${o.rule==='brand'?24:5}" w:space="4" w:color="${o.rule==='brand'?'8F1733':'DFE5EB'}"/></w:pBdr>`:''}</w:pPr>${run(s,o)}</w:p>`;
    const width=11906-INST.margins.left-INST.margins.right;
    function table(rows, widths, kind='data') {
        const grid=widths.map(n=>`<w:gridCol w:w="${n}"/>`).join('');
        const borders=kind==='fields'||kind==='header'?'nil':'single';
        const props=`<w:tblPr><w:tblW w:w="${widths.reduce((a,b)=>a+b,0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(x=>`<w:${x} w:val="${borders}" w:sz="4" w:color="DFE5EB"/>`).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="65" w:type="dxa"/><w:left w:w="85" w:type="dxa"/><w:bottom w:w="65" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr>`;
        return `<w:tbl>${props}<w:tblGrid>${grid}</w:tblGrid>${rows.map((row,i)=>`<w:tr><w:trPr>${kind==='data'&&i===0?'<w:tblHeader/>':''}<w:cantSplit/></w:trPr>${row.map((cell,j)=>`<w:tc><w:tcPr><w:tcW w:w="${widths[j]}" w:type="dxa"/>${kind==='fields'||(kind==='data'&&i===0)?`<w:shd w:val="clear" w:color="auto" w:fill="${kind==='fields'?'F2F5F8':'EAF0F4'}"/>`:''}<w:vAlign w:val="top"/></w:tcPr>${cell}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>${para('',{size:4,after:15,line:60})}`;
    }
    function fields(el){
        const items=[...el.querySelectorAll(':scope > .memo-field')];const rows=[];
        for(let i=0;i<items.length;i+=3){let row=items.slice(i,i+3).map(x=>para(txt(x.querySelector('small')),{size:17,color:'526577',after:30})+para(txt(x.querySelector('b')),{size:20,bold:true,color:'173A56',after:0}));while(row.length<3)row.push(para('',{after:0}));rows.push(row);}
        const col=Math.floor(width/3);return table(rows,[col,col,width-2*col],'fields');
    }
    function dataTable(el){
        const rows=[...el.querySelectorAll('tr')];if(!rows.length)return '';
        const n=rows[0].children.length;
        // Las columnas narrativas necesitan más ancho que los montos y fechas.
        const weights=[...rows[0].children].map(x=>/estado original|acotaci[oó]n|detalle|entidad|UEI|componente/i.test(txt(x))?1.6:/mes|fecha|registro/i.test(txt(x))?.78:1);
        const total=weights.reduce((a,b)=>a+b,0);const widths=weights.map(x=>Math.floor(width*x/total));widths[n-1]+=width-widths.reduce((a,b)=>a+b,0);
        return table(rows.map((r,i)=>[...r.children].map(x=>para(txt(x),{size:n>8?14:17,bold:i===0,color:i===0?'173A56':'182434',line:230,after:0}))),widths);
    }
    const charts=[],figures=[];
    function imageDrawing(rel,cx,cy,id,name,anchor=false,pos={x:210000,y:150000}){
        const a=ns+'/drawingml/2006/main',wp=ns+'/drawingml/2006/wordprocessingDrawing',pic=ns+'/drawingml/2006/picture',r=ns+'/officeDocument/2006/relationships';
        const start=anchor?`<wp:anchor xmlns:wp="${wp}" distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>${pos.x}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>${pos.y}</wp:posOffset></wp:positionV>`:`<wp:inline xmlns:wp="${wp}" distT="0" distB="0" distL="0" distR="0">`;
        return `<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="left"/></w:pPr><w:r><w:drawing>${start}<wp:extent cx="${cx}" cy="${cy}"/>${anchor?'<wp:wrapNone/>':''}<wp:docPr id="${id}" name="${name}"/><a:graphic xmlns:a="${a}"><a:graphicData uri="${pic}"><pic:pic xmlns:pic="${pic}"><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="${r}" r:embed="${rel}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>${anchor?'</wp:anchor>':'</wp:inline>'}</w:drawing></w:r></w:p>`;
    }
    function convert(el){
        if(el.matches('.report-figure')){const id=figures.length+1;const bytes=Uint8Array.from(atob(el.dataset.image.split(',')[1]),c=>c.charCodeAt(0));const ratio=Number(el.dataset.ratio);const cx=Math.min(width*635,Math.round(6250000/Math.max(.01,ratio))),cy=Math.round(cx*ratio);figures.push({id,bytes});return imageDrawing('rIdFigure'+id,cx,cy,200+id,'Gráfico '+id);}
        if(el.matches('.memo-fin-chart')){const chart=memoNativeChart(JSON.parse(el.dataset.chart),charts.length+1,xml);charts.push(chart);return para(txt(el.querySelector('h4')),{size:20,color:'173A56',bold:true,keep:true})+chart.drawing;}
        if(el.matches('.memo-header,.memo-foot'))return '';
        if(el.matches('.memo-fields'))return fields(el);
        if(el.matches('.memo-table'))return dataTable(el);
        if(el.matches('.memo-block,.memo-component'))return [...el.children].map(convert).join('');
        if(el.matches('h2'))return para(txt(el),{size:36,color:'173A56',bold:true,center:true,after:30,keep:true});
        if(el.matches('.memo-cui'))return para(txt(el),{size:31,color:'8F1733',bold:true,center:true,after:70,keep:true});
        if(el.matches('.memo-name'))return para(txt(el),{size:20,bold:true,center:true,after:170,keep:true});
        if(el.matches('.memo-cont'))return para(txt(el),{size:19,bold:true,color:'173A56',after:90,keep:true});
        if(el.matches('h3'))return para(txt(el),{size:22,color:'8F1733',bold:true,before:130,after:70,keep:true,rule:true});
        if(el.matches('h4,b'))return para(txt(el),{size:20,color:'173A56',bold:true,before:60,after:50,keep:true});
        if(el.matches('.memo-source'))return para(txt(el),{size:16,color:'526577',after:110});
        if(el.matches('.muted'))return para(txt(el),{size:18,color:'526577'});
        return para(txt(el),{size:19,line:250,after:75});
    }
    const header=imageDrawing('rIdLogo',4415959,431688,1,'Membrete institucional',true);
    // Exportar desde las mismas páginas construidas en la previsualización.
    const pageBreak='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    const body=pages.length?pages.map(p=>[...p.children].map(convert).join('')).join(pageBreak):[...root.children].map(convert).join('');
    const files={};
    files['[Content_Types].xml']=`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>${charts.map(c=>c.types).join('')}</Types>`;
    files['_rels/.rels']=`<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
    files['word/_rels/document.xml.rels']=`<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rId2" Type="${ns}/officeDocument/2006/relationships/footer" Target="footer1.xml"/>${charts.map(c=>c.rel).join('')}${figures.map(f=>`<Relationship Id="rIdFigure${f.id}" Type="${ns}/officeDocument/2006/relationships/image" Target="media/figura${f.id}.png"/>`).join('')}</Relationships>`;
    files['word/header1.xml']=`<?xml version="1.0" encoding="UTF-8"?><w:hdr xmlns:w="${W}">${header}</w:hdr>`;
    files['word/_rels/header1.xml.rels']=`<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rIdLogo" Type="${ns}/officeDocument/2006/relationships/image" Target="media/membrete.png"/></Relationships>`;
    files['word/media/membrete.png']=Uint8Array.from(atob(INST.logo.split(',')[1]),c=>c.charCodeAt(0));
    files['word/footer1.xml']=`<?xml version="1.0" encoding="UTF-8"?><w:ftr xmlns:w="${W}">${para(INST.contact.join('\n'),{size:16,color:'666666',after:0,line:240}).replace('<w:pPr>','<w:pPr><w:ind w:left="-910"/>')}</w:ftr>`;
    figures.forEach(f=>files[`word/media/figura${f.id}.png`]=f.bytes);
    files['word/document.xml']=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="${W}" xmlns:r="${ns}/officeDocument/2006/relationships"><w:body>${body}<w:sectPr><w:headerReference w:type="default" r:id="rId1"/><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1423" w:bottom="2114" w:left="1417" w:header="708" w:footer="679" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    charts.forEach(c=>Object.assign(files,c.files));
    return zipStore(files);
}
