# Mapa comunal de insuficiencia cardíaca · versión 3

Sitio estático listo para GitHub Pages. `index.html` está en la raíz de esta carpeta. Se puede revisar localmente abriendo `index.html` en Edge.

## Publicar desde la interfaz web de GitHub

1. En GitHub, crea un repositorio **público**.
2. En la página del repositorio, elige **Add file → Upload files** y sube el **contenido** de `sitio-v3/` a la raíz del repositorio: `index.html`, `app.js`, `estilos.css`, `README.md` y la carpeta `datos/`. No subas `sitio-v3/` como carpeta contenedora. Confirma la carga en `main`.
3. Abre **Settings → Pages**. En **Build and deployment**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
4. Espera a que GitHub muestre la dirección y abre `https://<usuario>.github.io/<repositorio>/`.

`datos/ic-comunas.js` pesa aproximadamente 1,9 MB. La subida web de GitHub acepta archivos de hasta 25 MB, así que cabe.

## Datos y lectura

Las cifras y definiciones son las de la versión 2. La única corrección en `datos/` es «Arica y Parinacota» en `mapa-v2.js`. Los niveles de las fichas provienen de `dim_establecimiento` de `minsal.db`, consultada por `estab_id` en solo lectura el 09-12-2026; quedan incorporados en `app.js` para que el sitio funcione sin base de datos. Las fichas explican que los exámenes se atribuyen al establecimiento donde se procesan y que REM no registra al solicitante.

El gráfico regional abre con NT-proBNP frente a IC observada/esperada. Las marcas de los ejes son redondas y los puntos tienen nombres visibles. El ρ de Spearman describe asociación territorial, no causalidad. Los pares con egresos excluyen cuatro regiones con máscara DEIS (n = 12); los demás usan hasta 16.

Para el detalle de fuentes, años, denominadores y limitaciones, abre «Fuentes y método» al pie del sitio. La verificación local está en `../verificar_sitio_v3.js` y se ejecuta con Node y Edge headless; no forma parte de lo que se sube.
