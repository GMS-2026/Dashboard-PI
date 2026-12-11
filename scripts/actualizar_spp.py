#!/usr/bin/env python3
"""Importa exclusivamente ST_M_SPP. No modifica las otras bases."""
import argparse, collections, datetime as dt, json, os, pathlib, re, unicodedata
ROOT = pathlib.Path(__file__).resolve().parents[1]
ID = '1U6vWkG7bkRu_qTlUdluz8pkYFM-DM3C5AVL-pliNU6Y'
URL = f'https://docs.google.com/spreadsheets/d/{ID}/edit?gid=1841455889#gid=1841455889'
EPOCH = dt.datetime(1899, 12, 30)
def txt(x):
    return '' if x is None else str(x).strip()
def norm(x):
    return ''.join(c for c in unicodedata.normalize('NFD', txt(x).upper()) if unicodedata.category(c) != 'Mn')
def date(x):
    if isinstance(x, dt.datetime): return x
    if isinstance(x, dt.date): return dt.datetime.combine(x, dt.time())
    if isinstance(x, (int,float)) and 1 <= x <= 100000: return EPOCH + dt.timedelta(days=x)
    if isinstance(x,str):
        for pattern in ('%d/%m/%Y %H:%M:%S','%d/%m/%Y','%Y-%m-%d %H:%M:%S','%Y-%m-%d'):
            try: return dt.datetime.strptime(x,pattern)
            except ValueError: pass
    return None
def number(x):
    if x is None or txt(x)=='': return None
    try:
        v=float(x)
        if not __import__('math').isfinite(v): raise ValueError()
        return v
    except (TypeError,ValueError): raise ValueError('Costo SPP no numérico; actualización cancelada')
def code(x):
    if isinstance(x,float) and x.is_integer(): x=int(x)
    return txt(x) if re.fullmatch(r'\d{7}',txt(x)) else ''
def load_xlsx(path):
    import openpyxl
    with_workbook=openpyxl.load_workbook(path,read_only=True,data_only=True)
    try: return list(with_workbook['ST_M_SPP'].values)
    finally: with_workbook.close()
def load_google():
    import google.auth.transport.requests
    from google.oauth2 import service_account
    credentials=service_account.Credentials.from_service_account_info(json.loads(os.environ['GOOGLE_SHEETS_CREDENTIALS']),scopes=['https://www.googleapis.com/auth/spreadsheets.readonly'])
    session=google.auth.transport.requests.AuthorizedSession(credentials)
    # Una sola lectura para evitar mezclar filas de cortes distintos.
    response=session.get(f'https://sheets.googleapis.com/v4/spreadsheets/{ID}/values/ST_M_SPP!A:AU',params={'valueRenderOption':'UNFORMATTED_VALUE','dateTimeRenderOption':'SERIAL_NUMBER'},timeout=90)
    response.raise_for_status()
    return response.json()['values']
def convert(rows):
    if len(rows)<5: raise ValueError('Matriz incompleta')
    headers={norm(v):i for i,v in enumerate(rows[3]) if txt(v)}
    required=['ITEM','CUI','REGION','PROVINCIA','DISTRITO','ENTIDAD QUE FIRMA EL CONVENIO','DENOMINACION','INICIO REGISTRO','ETAPA SPP','ESTADO ACTUAL SPP','COSTO TOTAL SPP','ETAPA','ESTADO','FECHA APTO','DETALLE ESTADO ACTUAL']
    if any(h not in headers for h in required): raise ValueError('Cambió la estructura de ST_M_SPP')
    cut=date(rows[1][8]);
    if not cut: raise ValueError('Fecha de actualización inválida')
    cut=(cut+dt.timedelta(microseconds=500000)).replace(microsecond=0)
    result=[]
    for row in rows[4:]:
        def get(k):
            i=headers.get(k,-1); return row[i] if 0<=i<len(row) else None
        cui=code(get('CUI'))
        if not cui:
            if txt(get('CUI')) not in ('','0','0.0'): print('Se excluye fila sin CUI válido:',txt(get('ITEM')))
            continue
        stage=re.sub(r'^\d+\.\s*','',norm(get('ETAPA')))
        state=re.sub(r'^\d+\.\s*','',norm(get('ESTADO')))
        if not stage or not state: raise ValueError('Etapa o estado sin clasificación en CUI '+cui)
        inicio=date(get('INICIO REGISTRO')); apto=date(get('FECHA APTO'))
        if not inicio: raise ValueError('Fecha inicio inválida en CUI '+cui)
        grupo='Financiado' if stage=='FINANCIADO' else 'Abandonado / no elegible' if state in ('ABANDONADO','NO ELEGIBLE') else 'En trámite'
        # ST_M_SPP no contiene año financiado. No se infiere de otras fechas.
        result.append(dict(cui=cui,region=norm(get('REGION')),provincia=txt(get('PROVINCIA')),distrito=txt(get('DISTRITO')),uei=txt(get('ENTIDAD QUE FIRMA EL CONVENIO')),nombre=txt(get('DENOMINACION')),inicio=inicio.strftime('%Y-%m-%d %H:%M:%S'),etapa=stage,estado=state,estado_spp=txt(get('ESTADO ACTUAL SPP')),financiado='FINANCIADO' if grupo=='Financiado' else '',costo=number(get('COSTO TOTAL SPP')),anio=str(inicio.year),anio_fin='',apto=str(apto.year) if apto else '',fecha_apto=apto.strftime('%Y-%m-%d') if apto else '',llave=txt(get('ITEM')),grupo=grupo))
    if len(result)<1000: raise ValueError('Extracción anormalmente pequeña; se conserva el corte anterior')
    return result,{'fuente':'Matriz SPP-PVD · ST_M_SPP','url':URL,'corte':cut.strftime('%Y-%m-%d'),'corte_texto':cut.strftime('%d.%m.%Y'), 'corte_hora':cut.strftime('%d/%m/%Y %H:%M:%S'),'registros':len(result)}
def save(name,obj):
    payload=json.dumps(obj,ensure_ascii=False,indent=2,allow_nan=False).replace('</','<\\/')
    for suffix,content in [('json',payload),('js','window.DATA = window.DATA || {};\nwindow.DATA['+json.dumps(name)+'] = '+payload+';\n')]:
        path=ROOT/'data'/f'{name}.{suffix}'; temp=path.with_suffix('.tmp'); temp.write_text(content,encoding='utf-8'); temp.replace(path)
def main():
    p=argparse.ArgumentParser(); p.add_argument('--xlsx'); p.add_argument('--google',action='store_true'); a=p.parse_args()
    if bool(a.xlsx)==bool(a.google): p.error('Seleccione --xlsx o --google')
    rows=load_google() if a.google else load_xlsx(a.xlsx)
    result,meta=convert(rows)
    old=ROOT/'data'/'spp_meta.json'
    if old.exists():
        previous=json.loads(old.read_text(encoding='utf-8'))
        old_cut=date(previous.get('corte_hora')) or date(previous['corte'])
        new_cut=date(meta['corte_hora'])
        if old_cut and new_cut < old_cut: raise ValueError('Corte anterior al publicado')
    save('spp',result); save('spp_meta',meta)
    print(meta['corte'],len(result),len({r['cui'] for r in result}),dict(collections.Counter(r['grupo'] for r in result)))
if __name__=='__main__': main()
