import openpyxl as x, json, glob, sys, pathlib, collections, unicodedata, datetime
base=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else pathlib.Path(__file__).parent.parent); out=pathlib.Path(__file__).parent/'data';out.mkdir(exist_ok=True)
def rows(pattern,s):
 p=sorted(base.glob(pattern))[-1];return list(x.load_workbook(p,read_only=True,data_only=True)[s].values)
def txt(v):return '' if v is None or str(v).startswith(('#REF!','#N/A','#VALUE!','#DIV/0!')) else str(v).strip()
def norm(v):return ''.join(c for c in unicodedata.normalize('NFD',txt(v).upper()) if unicodedata.category(c)!='Mn')
def num(v):return float(v) if isinstance(v,(float,int)) else None
def cui(v):return txt(v) if txt(v).isdigit() and len(txt(v))==7 else ''
def rec(r,m):return {k:(num(r[i]) if k in {'pim','dev','costo','anexo','avance','prev','cert','comp','pia','y2027','y2028','y2029','demanda','benef','monto'} else txt(r[i])) for k,i in m.items()}
def save(n,a):
 payload=json.dumps(a,ensure_ascii=False,default=str,indent=2).replace('</','<\\/')
 (out/(n+'.json')).write_text(payload,encoding='utf8')
 (out/(n+'.js')).write_text('window.DATA = window.DATA || {};\nwindow.DATA['+json.dumps(n)+'] = '+payload+';\n',encoding='utf8')

a=[]
for r in rows('MMS*.xlsx','Hoja2')[1:]:
 if not cui(r[10]):continue
 d=rec(r,dict(cui=10,region=2,provincia=3,distrito=4,uei=7,tipo=5,nombre=8,tramo=12,especialista=13,estado=43,subestado=44,motivo=45,detalle=46,cierre=40,costo=52,prev=53,dev=54,pim=55,avance=32,riesgo=72,convenio=18,llave=71,ssi=64));d['region']=norm(d['region']);a.append(d)
save('cartera',a)
b=[]
for r in rows('BDCOSTOS*.xlsx','Hoja1')[1:]:
 if not cui(r[4]):continue
 d=rec(r,dict(cui=4,region=1,provincia=2,distrito=3,tramo=5,estado=6,costo=11,prev=12,dev=13,pia=17,pim=18,cert=19,comp=20,anexo=22,llave=81));d['region']=norm(d['region']);d['inicial']=[num(i) for i in r[32:44]];d['actual']=[num(i) for i in r[45:57]];d['mensual']=[num(i) for i in r[59:71]];b.append(d)
save('costos',b)
# SPP: nunca volver al Excel histórico de noviembre.
from scripts.actualizar_spp import load_xlsx, convert, save as save_spp
matrices=sorted(base.glob('Matriz SPP-PVD*.xlsx'))
if matrices:
 s,meta=convert(load_xlsx(matrices[-1]))
 if (out/'spp_meta.json').exists() and json.loads((out/'spp_meta.json').read_text(encoding='utf8'))['corte'] > meta['corte']:
  raise ValueError('Matriz SPP anterior al corte existente')
 save_spp('spp',s);save_spp('spp_meta',meta)
else:
 s=json.loads((out/'spp.json').read_text(encoding='utf8'))
 print('SPP: se conserva la última sincronización; usar scripts/actualizar_spp.py para actualizarlo.')
f=[]
for r in rows('Anexo_15*.xlsx','Demanda 2026')[5:]:
 if not cui(r[1]):continue
 d=rec(r,dict(cui=1,uei=2,nombre=3,avance=4,costo=5,prev=6,pim=7,demanda=12,y2027=13,y2028=14,y2029=15));d['grupo']='15 PI';f.append(d)
for r in rows('Anexo_8*.xlsx','PROG FINAN ACTUAL 22 10 26'):
 if not cui(r[1]):continue
 d=rec(r,dict(cui=1,uei=2,nombre=3,demanda=10,y2027=11,y2028=12,y2029=13));d['grupo']='8 PI';f.append(d)
# infer region only from unambiguous MMS CUI
for d in f:
 regs={r['region'] for r in a if r['cui']==d['cui']};d['region']=next(iter(regs)) if len(regs)==1 else ''
save('demanda',f)
p=[]
for group,sheet in [('Artículo 11','DETALLES GRUPO 01_Articulo 11'),('Otras normas','DETALLES GRUPO 02_Otras Leyes')]:
 for r in rows('b2.*.xlsx',sheet)[6:]:
  if not cui(r[1]):continue
  d=rec(r,dict(cui=1,region=2,uei=4,nombre=5,costo=6,pim=8,dev=11,y2027=12,y2028=14,y2029=16,benef=25,detalle=21));d['region']=norm(d['region']);d['grupo']=group;p.append(d)
save('apm',p)
c=[]
for r in rows('Seguimiento_Convenios*.xlsx','RESUMEN')[3:9]:
 if not isinstance(r[0],int):continue
 c.append(dict(especialista=txt(r[1]),total=num(r[3]),suscritos=num(r[4]),sinrespuesta=num(r[5]),tramite=num(r[7]),observados=num(r[8])))
save('convenios',c)

# Detalle nominal: conservar texto de origen; no asumir que cada fila es un instrumento único.
wb=x.load_workbook(sorted(base.glob('Seguimiento_Convenios*.xlsx'))[-1],read_only=True,data_only=True)
cd=[]
for sh in wb:
 if sh.title=='RESUMEN':continue
 rr=list(sh.values)
 h={norm(v).replace('\n',' '):i for i,v in enumerate(rr[2]) if v is not None}
 def val(r,k):
  i=h.get(k);return r[i] if i is not None else None
 for rownum,r in enumerate(rr[3:],4):
  code=cui(val(r,'CUI'))
  if not code:continue
  cd.append(dict(cui=code,region=norm(val(r,'DEPARTAMENTO')),provincia=txt(val(r,'PROVINCIA')),uei=txt(val(r,'PLIEGO HABILITADO')),nombre=txt(val(r,'NOMBRE DE INVERSION')),especialista=txt(val(r,'ESPECIALISTA')),monto=num(val(r,'MONTO S/')),hoja=txt(val(r,'HOJA DE TRAMITE')),estado=txt(val(r,'ESTATUS')),acotacion=txt(val(r,'ACOTACION')),fecha=txt(val(r,'FECHA DE CONSULTA')),fuente=sh.title,fila=rownum))
save('convenios_detalle',cd)

print('Registros:',len(a),len(b),len(s),len(f),len(p),len(c));print('SPP:',collections.Counter(d['grupo'] for d in s));print('APM',[(k,sum(d[k] or 0 for d in p)) for k in ['y2027','y2028','y2029']]);print('Demanda',[(g,sum(d['demanda'] or 0 for d in f if d['grupo']==g)) for g in ['15 PI','8 PI']]);print('Convenios',c)
