const pages = {
    inicio:['Inicio',inicio], territorio:['Territorio',territorio], cartera:['Cartera de inversiones',portfolio], finanzas:['Detalle financiero',finance], operativo:['Seguimiento operativo',operativo], gestion:['Gestión del financiamiento',funding], apm:['Programación multianual',apm], spp:['SPP-MTC',spp], convenios:['Convenios y adendas',convenios], memoria:['Ayudas memoria',memoria], fuentes:['Fuentes de datos',fuentes]
};
const navPages=['inicio','territorio','cartera','finanzas','gestion','spp','convenios','memoria'];
const navParent={operativo:'cartera',apm:'gestion'};
const subPages={cartera:['cartera','operativo'],gestion:['gestion','apm']};
const geographicBase = [...D.cartera,...D.spp,...D.demanda,...D.apm];
const geoIds=['region','provincia','distrito','pliego'];
function options(el,vals,old='') {
    el.innerHTML='<option value="">Todos</option>'+[...new Set(vals.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')).map(v=>`<option value="${E(v)}">${E(v)}</option>`).join('');
    el.value=old;
    if(el.selectedIndex<0)el.value='';
}
function geo() {
    const r=$('#region').value, p=$('#provincia').value, d=$('#distrito').value;
    const a=geographicBase.filter(x=>!r||norm(x.region)===r);
    const tokens=(x,k)=>norm(x[k]).split(/,\s*/).map(v=>v.trim()).filter(Boolean);
    options($('#provincia'),a.flatMap(x=>tokens(x,'provincia')),p);
    const p2=$('#provincia').value;
    const b=a.filter(x=>!p2||tokens(x,'provincia').includes(p2));
    options($('#distrito'),b.flatMap(x=>tokens(x,'distrito')),d);
    const d2=$('#distrito').value;
    options($('#pliego'),b.filter(x=>!d2||tokens(x,'distrito').includes(d2)).map(x=>x.uei),$('#pliego').value);
}
const localKeys={inicio:[],cartera:['local','specialist'],operativo:['cause','opstate'],gestion:['fund'],apm:['apmgroup'],spp:['spp','sppyear','sppstage'],convenios:['convspecialist']};
const captions={region:'Departamento',provincia:'Provincia',distrito:'Distrito',pliego:'Entidad',query:'Búsqueda',local:'Estado',specialist:'Especialista',cause:'Causal',opstate:'Situación',fund:'Gestión',apmgroup:'Grupo',spp:'Resultado',sppyear:'Año',sppstage:'Etapa',convspecialist:'Especialista'};
function activeValue(k) {return geoIds.includes(k)?$('#'+k).value:state[k]||'';}
function markSelections(){
    document.querySelectorAll('[data-filter]').forEach(el=>{
        const k=el.dataset.filter,v=activeValue(k),selected=!!v&&norm(v)===norm(el.dataset.value);
        el.classList.toggle('is-active',selected);
        el.classList.toggle('is-dim',!!v&&!selected);
        if(el.getAttribute('role')==='button'||el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(selected));
        else {el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-pressed',String(selected));}
    });
    const keys=[$('#filters').hidden?[]:[...geoIds,'query'],localKeys[state.page]||[]].flat();
    $('#selections').innerHTML=keys.map(k=>{let v=k==='query'?$('#query').value:activeValue(k);return v?`<button class="selection-chip" data-clear="${k}" title="Quitar filtro">${E(captions[k])}: ${E(v)} ×</button>`:'';}).join('');
}
let lastRenderedPage='';
function render(){
    const scrolls=lastRenderedPage===state.page?[...document.querySelectorAll('#view .budget-chart,#view .legend')].map(x=>x.scrollTop):[];
    const [title,fn]=pages[state.page];
    $('#title').textContent=title;
    $('#viewExports').hidden=state.page==='memoria';
    $('#headerCut').innerHTML=(state.page==='spp'||state.page==='territorio'&&state.mapMetric==='sppfin')?`Corte SPP<b>${E(D.spp_meta.corte_texto)}</b>`:state.page==='inicio'?`Corte físico-financiero<b>27.11.2026</b>SPP · ${E(D.spp_meta.corte_texto)}`:state.page==='convenios'?'Corte convenios<b>20.11.2026</b>':state.page==='apm'?'Corte APM<b>05.11.2026</b>':state.page==='gestion'?'Corte de referencia<b>27.11.2026</b>':state.page==='memoria'||state.page==='fuentes'?'Cortes por fuente<b>Ver detalle</b>':'Corte físico-financiero<b>27.11.2026</b>'; 
    const parent=navParent[state.page]||state.page;
    $('#nav').innerHTML=navPages.map(k=>`<button data-page="${k}" class="menu__item ${k===parent?'active':''}">${navIcon(k)}${E(k==='cartera'?'Cartera y operación':k==='gestion'?'Financiamiento y APM':pages[k][0])}</button>`).join('')+`<div class="nav-secondary"><button data-page="fuentes" class="menu__item ${state.page==='fuentes'?'active':''}">${navIcon('fuentes')}Fuentes de datos</button></div>`;
    $('#subnav').hidden=!subPages[parent];
    $('#subnav').innerHTML=(subPages[parent]||[]).map(k=>`<button data-page="${k}" class="module-tab ${state.page===k?'active':''}">${E(k==='cartera'?'Cartera general':k==='operativo'?'Obras sin reinicio':k==='gestion'?'Demandas adicionales':'Programación multianual')}</button>`).join('');
    $('#filters').hidden=['convenios','fuentes','memoria'].includes(state.page);
    const scope=$('#scopeText').parentElement;
    scope.hidden=true;

    tableData=[];
    $('#view').innerHTML=fn();
    markSelections();
    [...document.querySelectorAll('#view .budget-chart,#view .legend')].forEach((x,i)=>{if(scrolls[i]!==undefined)x.scrollTop=scrolls[i];});
    lastRenderedPage=state.page;
    if(state.page==='memoria')bindMemo();
    if(state.page==='territorio')$('#mapMetric').onchange=e=>{state.mapMetric=e.target.value;render();};
}
function setGeo(k,v){
    $('#'+k).value=v;
    const ix=geoIds.indexOf(k);
    geoIds.slice(ix+1).forEach(id=>$('#'+id).value='');
    geo();
}
function toggle(k,v){
    if(geoIds.includes(k))setGeo(k,norm(activeValue(k))===norm(v)?'':k==='pliego'?v:norm(v));
    else state[k]=String(activeValue(k))===String(v)?'':String(v);
    render();
}
options($('#region'),[...geographicBase.map(x=>norm(x.region)),...window.PERU_DEPARTAMENTOS.map(x=>x[0])]);
geo();
$('#cuis').innerHTML=memoUniverse().map(x=>`<option value="${E(x)}">`).join('');
geoIds.forEach(id=>$('#'+id).addEventListener('change',()=>{setGeo(id,$('#'+id).value);render();}));
let searchTimer;$('#query').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(render,120);});
$('#reset').onclick=()=>{state.mapMetric='cui';geoIds.forEach(k=>$('#'+k).value='');$('#query').value='';Object.values(localKeys).flat().forEach(k=>state[k]='');geo();render();};
$('#close').onclick=()=>$('#detail').close();
function go(page){state.page=page;render();window.scrollTo(0,0);}
document.addEventListener('click',e=>{
    const t=e.target.closest('[data-page],[data-filter],[data-local],[data-fund],[data-spp],[data-export],[data-detail],[data-memo],[data-clear]');
    if(!t)return;
    const d=t.dataset;
    if(d.memo){state.memo=d.memo;if($('#detail').open)$('#detail').close();go('memoria');}
    else if(d.page){if(d.mapFin)state.mapMetric='sppfin';if(d.sppFin){state.spp='Financiado';state.sppyear='';state.sppstage='';}if(d.resetlocal){(localKeys[d.page]||[]).forEach(k=>state[k]='');}go(d.page);}
    else if(d.clear){if(d.clear==='query')$('#query').value='';else if(geoIds.includes(d.clear))setGeo(d.clear,'');else state[d.clear]='';render();}
    else if(d.export!==undefined)csv(Number(d.export));
    else if(d.detail!==undefined)detail(Number(d.table),Number(d.detail));
    else if(d.local!==undefined)toggle('local',d.local);
    else if(d.fund!==undefined)toggle('fund',d.fund);
    else if(d.spp!==undefined)toggle('spp',d.spp);
    else if(d.filter){
        if(d.filter==='estadoPage'){state.local=state.local===d.value?'':d.value;go('cartera');}
        else if(d.filter==='fundPage'){state.fund=state.fund===d.value?'':d.value;go('gestion');}
        else if(d.filter==='sppPage'){state.spp=state.spp===d.value?'':d.value;go('spp');}
        else toggle(d.filter,d.value);
    }
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-filter]:not(button)')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
render();
