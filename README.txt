DASHBOARD DE PROYECTOS DE INVERSIÓN - GMS | V5
Corte de referencia: 27.11.2026

USO
1. Extraer el ZIP completo, conservando las carpetas css, js y data.
2. Abrir index.html en Chrome o Edge. No requiere instalación ni servidor para los datos y gráficos.
3. El logo intenta cargar el mismo recurso de Ley 32416; sin conexión se muestra una identificación textual institucional.
4. Ayudas memoria: ingresar un CUI, Generar, Imprimir/PDF, Descargar Word editable (.docx) o Copiar texto. También disponible desde el detalle por CUI.
5. Para publicar, copiar la carpeta completa a un repositorio independiente. Antes de publicarla, verificar que los datos estén autorizados para difusión; contiene narrativas administrativas y registros nominales.

CÓDIGO FUENTE
index.html: estructura del tablero y referencias a JS/CSS.
css/identidad-pml.css: estilos recuperados de la versión NORVRAEM del 08.12.2026, misma línea de Ley 32416.
css/base.css: ajustes PI sobre la identidad institucional.
css/ayuda-memoria.css: ficha y reglas de impresión A4.
js/core.js: funciones comunes, tablas, filtros y detalle.
js/graficos.js: SVG, curvas, columnas, barras apiladas y medidores.
js/inicio.js, cartera.js, finanzas.js, gestion.js: módulos.
js/ayuda-memoria.js: ficha generada por CUI y exportaciones.
js/app.js: navegación y eventos.
data/*.json: datos en JSON legible. data/*.js: la misma información en formato cargable desde index.html sin servidor; los gráficos leen los .js, no los .json.
Para editar, abrir la carpeta completa en VS Code. Los scripts de lógica están formateados en múltiples líneas. Inspeccionar muestra el DOM creado al ejecutar JavaScript.

ACTUALIZACIÓN
Instalar Python 3 y openpyxl (pip install openpyxl). Colocar las siete bases Excel originales en la carpeta padre del dashboard y ejecutar actualizar.bat indicando la ruta cuando la solicite. El convertidor requiere los mismos encabezados y hojas de la versión analizada; no se garantiza con cambios de estructura. Conserva archivos .json y .js sincronizados. Revisar auditoría antes de publicar. Fechas del encabezado y cifras de directorio son referencias fijas del corte original; actualizar manualmente cuando cambie el corte (index.html, inicio.js, fuentes y ayuda memoria). Las narrativas y líneas de tiempo de gestiones también requieren actualización manual.

DATOS Y CONCILIACIÓN
Ver AUDITORIA_DATOS.txt. No se agregaron proyectos ficticios ni datos aleatorios. No se reproduce el modelo DAX original (PBIX no disponible). Las cifras reportadas por el directorio no se utilizan para corregir artificialmente la extracción. SPP, APM y demandas tienen niveles de agregación distintos. El resumen global de convenios permanece separado de 86 filas nominales. El territorio utiliza cartografía departamental simplificada; el detalle provincial y distrital se muestra en la tabla y el ranking. Las ayudas memoria son borradores para revisión y no documentos oficiales validados.

V3 - Legibilidad y navegación (10.12.2026)
- Tipografía, tarjetas, tablas y leyendas ampliadas. Animación de curvas, barras, anillos y medidores; respeta la opción de movimiento reducido del sistema.
- Selección reversible: clic para filtrar y segundo clic para quitar; chips de selección y restablecimiento. Los gráficos de selección conservan alternativas, las tablas y KPIs reflejan el filtro aplicable. Los filtros SPP y demanda se limitan a su universo.
- Ayuda memoria: la vista previa se pagina en A4. PDF y DOCX se descargan a partir de las mismas imágenes de página, con resolución 2x; son visuales, no de texto editable. Imprimir conserva texto seleccionable en el PDF del navegador. Word editable (.doc) es una versión HTML alternativa, con menor fidelidad visual. No requiere bibliotecas externas.
- Se elimina el bloque de conciliación del inicio y la nota APM de las vistas ejecutivas; las diferencias siguen documentadas en AUDITORIA_DATOS.txt. No se cambian los datos originales de V2.
- Estilos de mejora: css/v3.css; exportación y paginación: js/memo-export.js. Se mantienen todos los módulos anteriores y el convertidor.
- La vista territorial sigue siendo una matriz de distribución interactiva, no cartografía geográfica.

V4 - Ajustes de escala, jerarquía y selección de gráficos.
El botón Descargar Word editable crea un DOCX nativo con párrafos y tablas. Word ajusta la paginación según su motor y fuente; el PDF mantiene la vista A4. La tabla mensual de la ficha sustituye la curva para que los datos sean editables. Los datos de las fuentes V3 se mantienen intactos.

V5 - Proporciones, mapa y exportación
- css/v5.css limita las alturas de SVG: 202-254 px según el tipo de gráfico, y amplía Restablecer.
- js/territorio.js y data/peru-departamentos.js: mapa vectorial departamental autónomo. Fuente: https://github.com/juaneladio/peru-geojson (peru_departamental_simple.geojson); simplificado para visualización, no para delimitación oficial. Incluye Callao. Marcadores CUI únicos por defecto; indicadores alternativos: registros, PIM, devengado, saldo y obras sin reinicio. El mapa conserva el contexto departamental para poder cambiar de selección; los KPI y tabla reflejan el filtro activo. No se incluyen límites provinciales ni distritales.
- Gestión del financiamiento: gráfico compacto junto a la trazabilidad; programación mensual: actualizada vs devengado; programación inicial permanece en la curva acumulada. SPP: etiquetas por resultado y año.
- DOCX nativo generado desde la paginación de la vista previa, con encabezado y tablas de ancho fijo. PDF conserva la composición de la vista previa. La composición del DOCX puede variar al editarlo o abrirlo en otra versión de Word.
- No se modificaron los 14 archivos de datos originales. La capa cartográfica es un archivo adicional independiente.

V6 - SPP actualizado
La fuente exclusiva para SPP es ST_M_SPP en Matriz SPP-PVD. Snapshot del 10.12.2026, 2223 solicitudes válidas. Consulte CONFIGURAR_GITHUB.txt para habilitar la sincronización cada seis horas. No se actualizan las restantes bases automáticamente. El convertidor general conserva SPP si no encuentra Matriz SPP-PVD*.xlsx; no vuelve a usar Reporte_SPP*.xlsx.
- Ayuda memoria: se restituye la curva financiera acumulada en la vista previa y PDF; el generador DOCX incorpora un gráfico OOXML con libro de datos XLSX embebido, además de las tablas editables. La estructura XML y el libro se verificaron; no se pudo comprobar la apertura visual de Word o navegador en esta sesión por bloqueo del entorno.

V7 - REORGANIZACIÓN DE VISTAS
8 módulos principales, 2 pestañas internas (Obras sin reinicio y Programación multianual) y Fuentes de datos como acceso secundario.
Se retira la tabla duplicada de Territorio y la tabla resumen repetida de Convenios; el detalle nominal se mantiene. Las tablas de cartera, finanzas, SPP y gestión conservan su propio universo y columnas. El saldo financiero mostrado es PIM menos devengado, cuando existen ambos datos.
Se diversifican siete visualizaciones: matriz de estados, puntos por especialista, mapa de intensidad de recursos, composición APM, líneas SPP por resultado, matriz de etapas y lista priorizada de convenios pendientes.
Se mantienen la cartografía, la ayuda memoria, la fuente ST_M_SPP, el flujo GitHub Actions y todos los archivos de datos de la V6.
Validación: sintaxis JS, renderizado de funciones en Node con DOM simulado y alternancia de 9 claves de filtro. No se pudo abrir Chromium por restricción de la sesión; pendiente inspección visual y prueba real de descargas en navegador.

V8 - AJUSTES VISUALES
- Inicio: nombre simplificado; se retira la sigla MMS de KPI, tablas y ficha, conservando identificación de fuente en Fuentes de datos.
- Mapa: escala cromática de intensidad verde-azulada, escala guinda para obras sin reinicio, leyenda cuantitativa y selección en guinda. No se modifica la capa geográfica ni el cálculo.
- Inicio: matriz interactiva de suspendidas/paralizadas por departamento con cantidades y totales. Mantiene filtros reversibles.
- Se preservan los datos, los módulos y el flujo de actualización de SPP, así como la curva financiera de la ayuda memoria.

V11 - Territorio y formato institucional
- Fondo blanco sin caja interna. Indicador Solicitudes SPP financiadas, calculado desde ST_M_SPP y con detalle territorial.
- SPP-MTC: acceso directo al indicador territorial, sin duplicar el ranking.
- Márgenes A4 originales del Word de referencia, membrete y pie institucional en la ficha y las vistas impresas. No se reutiliza el contenido de la ficha de referencia ni su leyenda de firma digital.
- Imprimir / PDF en vistas generales: seleccionar Guardar como PDF en el diálogo de impresión. Word: texto y tablas editables; los gráficos generales se incorporan como figuras independientes. El gráfico financiero de ayuda memoria es nativo y editable.
- Los 17 archivos de datos se mantienen idénticos a V10.

V12: margen superior institucional reducido a 2.50 cm; leyenda vertical en margen derecho de los documentos, sin atribuir firma digital. Se conservan las bases y las funciones de V11.

V13: se elimina la leyenda lateral de la previsualización, PDF, impresión y Word. Se conserva el margen superior de 2.50 cm y el membrete y pie institucional.
