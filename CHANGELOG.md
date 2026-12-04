# Cambios de Soniqus

## 1.26.1204.1035 — 04-dic-2026
- Corregido: en listas grandes con Aleatorio, «Siguiente» podía saltar 20 o 30 canciones de golpe y caer casi siempre en la misma. Pasaba cuando la lista tenía canciones que no se podían abrir: los errores se encadenaban a toda velocidad por orden de lista.
- Las canciones que no se pueden abrir se marcan con el motivo (sin permiso, no se encuentra, formato no compatible o archivo dañado), se ven en gris en la lista y ya no salen al avanzar. Si no queda ninguna que suene, Soniqus se detiene y lo explica.
- Aleatorio sin repeticiones: no vuelve a sonar ninguna canción hasta que han sonado todas.
- Mac App Store: si la música está en una carpeta que la sandbox no deja leer (por ejemplo, arrastrada a la ventana en otra sesión), Soniqus pide acceso a esa carpeta una sola vez y lo recuerda al volver a abrir.
- Nuevo botón VACIAR en la lista (pide confirmación) y «Vaciar lista» en el menú Archivo.
- Lista más ligera con más de mil canciones: las filas solo se calculan cuando la lista está a la vista.
- Batería de pruebas automáticas en tools/pruebas (node tools/pruebas/ejecutar.mjs [mas]).

## 1.26.1128.1812 — 28-nov-2026
- Corregido: en modo aleatorio, «Anterior» llevaba a otra canción al azar. Ahora Soniqus guarda el historial de reproducción: «Anterior» vuelve a las canciones que han sonado, en orden, y «Siguiente» rehace ese camino antes de sortear una nueva.

## Windows — 27-nov-2026
- Corregido: en Windows la ventana de Soniqus no se veía (la opacidad de la ventana dejaba invisible la ventana transparente). La opción «Ventana translúcida» va ahora por CSS.
- Instalador propio para Windows (Soniqus-Setup-<versión>.exe) firmado, con elección de carpeta y de formatos de archivo.

## 1.26.1127 — 27-nov-2026 (Mac App Store y Microsoft Store)
- Soniqus llega a las tiendas: versión para la Mac App Store (universal, con sandbox) y para Windows en la Microsoft Store (MSIX).
- Windows: atajos con Ctrl (Ctrl+O, Ctrl+S, Ctrl+1/2/3…), F1 para la ayuda, el botón de cerrar sale de la aplicación y los textos dicen «Windows».
- Mac App Store: las carpetas y archivos abiertos con «Abrir» se recuerdan al volver a abrir Soniqus; menú «Ventana» para recuperar la ventana.
- En las versiones de tienda no aparecen «Abrir al iniciar», «Volumen con el master» ni «Buscar actualizaciones».

## 1.26.1116.2039 — 16-nov-2026
- Modo visual: un clic en la pantalla la despeja y deja solo el efecto; al cambiar de efecto vuelven los textos (con la animación por bloques de los menús).
- Barra de progreso: toda la barra es pulsable y arrastrable, también el anillo de puntos del modo compacto.
- Modo compacto: un clic en la pantalla superior cambia de efecto visual.
- Título y artista del modo visual con una sombra suave para que se lean sobre los efectos.
- Presets del ecualizador: selector desplegable en la cabecera del panel de audio, con 12 presets de fábrica (Plano, Graves, Voz, Brillo, Rock, Pop, Jazz, Clásica, Dance, Electrónica, Acústico, Loudness).
- Se pueden guardar presets propios con nombre y borrarlos.

## 1.26.1116.1931 — 16-nov-2026
- Soniqus pasa a ser código abierto (licencia MIT): «Acerca de» lo indica y enlaza al repositorio de GitHub.

## 1.26.1116.1846 — 16-nov-2026
- Ajustes · Sistema · «Borrar caché»: borra ajustes, lista y datos guardados y reabre Soniqus como recién instalado.

## 1.26.1116.1845 — 16-nov-2026
- Instalador: logo de nuvola arriba y número de versión en el fondo, redibujado en cada compilación.

## 1.26.1116.1843 — 16-nov-2026
- Al actualizar, la canción de bienvenida ya guardada se sustituye por la nueva.

## 1.26.1116.1840 — 16-nov-2026
- Nueva versión de la canción de bienvenida «So Good to Be True».

## 1.26.1116.1826 — 16-nov-2026
- Perillas AMPLI, BAL y TONO: doble clic las devuelve a 0 y muestran el valor aplicado bajo el rótulo.
- «Acerca de» se abre dentro de la pantalla de la consola (ya no es una ventana aparte), con versión y texto legal.
- Versiones con el formato 1.AA.MMDD.HHMM (hora real de la compilación).
- Corregido: un clic sobre Soniqus con la ventana inactiva podía atravesarla y dejarla detrás de otra ventana.
- Corregido: al acabar la lista con Repetir apagado, la reproducción se detiene en vez de volver a empezar.
- Canción de bienvenida «So Good to Be True» en el primer arranque.
- Instalador DMG («Amarillo señal») y margen de sombra ampliado.

## 1.0.0 — 16-nov-2026
- Primera versión: modo compacto, consola de navegación y barra mini; ecualizador de 20 bandas; cuatro visualizaciones; lista, ajustes y etiquetas ID3.
