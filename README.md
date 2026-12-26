# AMUI

Sitio estático de AMUI. No requiere dependencias ni proceso de compilación.

## Estructura

```text
index.html
assets/
  css/styles.css
  images/
    brand/
    products/
  js/
    app.js
    campaign.js
    products.js
data/source/
  productos.csv
  productos.sqlite
catalogo/
  productos.csv (archivo heredado)
robots.txt
```

- `index.html`: contenido, metadatos y datos estructurados.
- `assets/css/` y `assets/js/`: estilos, interacción y catálogo que consume el navegador.
- `assets/js/campaign.js`: configuración temporal de campañas, productos destacados, fechas, mensajes, SEO e imágenes.
- `assets/images/`: imágenes organizadas por uso; los nombres originales se conservan para no perder la correspondencia con el catálogo.
- `data/source/`: archivos fuente del inventario; no son necesarios para que el sitio funcione.

## Publicación en GitHub Pages

El sitio no requiere compilación. Para publicarlo gratis:

1. Subí este proyecto a un repositorio **público** de GitHub.
2. En el repositorio, abrí **Settings → Pages**.
3. En **Build and deployment**, seleccioná **Deploy from a branch**, la rama `main` y la carpeta `/(root)`, y guardá.
4. GitHub Pages mostrará la dirección pública cuando termine la publicación. Para un repositorio llamado `amui`, normalmente será `https://TU-USUARIO.github.io/amui/`.

El repositorio público hace visible todo archivo que se suba. `.gitignore` excluye la planilla de Excel, los archivos de inventario y los datos de trabajo; no los agregues manualmente al repositorio.

## SEO

Publicar `index.html`, `assets/` y `robots.txt` en un hosting estático con HTTPS. Excluir `data/source/` y el CSV heredado de `catalogo/` del despliegue; el sitio usa `assets/js/products.js` como catálogo visible. `robots.txt` evita que los buscadores indexen esas carpetas, pero no sustituye la exclusión del despliegue ni controla el acceso a los archivos.

Frases objetivo para incorporar de forma natural en contenido, títulos y páginas de producto:

- pastelería artesanal en Río Cuarto
- productos artesanales en Río Cuarto
- budines y galletitas caseras en Río Cuarto
- pastas caseras y panificados artesanales en Río Cuarto
- productos dulces y salados con y sin azúcar

Google no utiliza la etiqueta `meta keywords` para ordenar resultados. Ninguna palabra clave garantiza aparecer primero: también influyen la relevancia y calidad del contenido, la competencia, los enlaces y la presencia local. Cuando se defina el dominio, configurar la URL canónica, generar y enviar un `sitemap.xml` con ese dominio y verificar el sitio en Google Search Console. Completar también el Perfil de Empresa de Google con datos reales y consistentes.

## Campañas temporales

Editar `assets/js/campaign.js` para activar una campaña, definir su período (`startsAt` y `endsAt`), categoría, textos, SEO, imágenes, productos destacados y fecha límite de reservas (`reservationDeadline`). `deliveryStartDate` y `deliveryDate` definen el rango de fechas de entrega de las promociones; también se exige la anticipación de cuatro días, salvo la fecha final de la campaña. El catálogo habitual mantiene cuatro días de anticipación y los productos de ambos tipos se envían en pedidos separados. Las fechas de reserva se calculan con la zona horaria `America/Argentina/Cordoba`. Los precios y variantes se configuran en cada producto; dejar el precio como `null` cuando aún deba consultarse. La campaña y sus productos se ocultan automáticamente fuera del período o al poner `enabled` en `false`.

Las imágenes de productos son fotografías originales locales. Si falta una fotografía, dejar `photos` vacío para mostrar el aviso de imagen pendiente; no reutilizar la foto de otro producto como si fuera el artículo anunciado. Las fotografías originales de la campaña se guardan en `assets/images/products/` y se referencian desde `campaign.js`.
