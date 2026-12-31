# Relojería Elegant

Propuesta de Impulse Studio para una relojería y joyería de Maipú. No es el sitio oficial.

Página: https://impulsestudiocl.github.io/elegant-3d/

## Verla en tu computador

Es una página estática, no se instala nada. Abre una terminal en esta carpeta y ejecuta:

```bash
python3 -m http.server 8000
```

Después entra a http://localhost:8000

## Qué tocar para actualizarla

| Quiero cambiar | Archivo |
| --- | --- |
| Dirección, horario, WhatsApp, servicios del taller | `js/datos.js` |
| Un producto: nombre, precio, detalles | su línea en `datos/productos.json` |
| La foto de un producto | `fotos/(id).webp` (la grande) y `fotos/(id)-t.webp` (la de la repisa, 560 × 700) |
| Que se compre de verdad | sigue `servidor/INSTALAR.md` |
| Colores y letras | arriba de `css/base.css` |

Cuando la tienda ya esté conectada, precios, stock y productos nuevos se manejan desde `panel.html`, sin tocar archivos.

## Cómo está armada

- `js/app.js`: une las partes y decide qué se ve según la dirección (`#catalogo`, `#relojes`, `#festina-tanque`).
- `js/portada.js` y `js/libro.js`: el reloj de la portada. Son cuadros hechos en Blender (carpeta `cuadros/`) que se dibujan según cuánto bajaste. No hay 3D en vivo.
- `js/catalogo.js` y `js/ficha.js`: la grilla con buscador y filtros, y la ficha de cada producto con la foto primero.
- `js/visor.js`, `js/estudio.js`, `js/materia.js`: el 3D de la ficha. Se descarga solo cuando alguien aprieta "Ver en 3D".
- `js/estuche.js` y `js/pedidos.js`: el carrito, la entrega, el pago y el seguimiento.
- `panel.html` y `js/panel.js`: el panel de la tienda.
- `servidor/`: el código que va en la cuenta de Google de la tienda, sus instrucciones y sus pruebas.
- `fuentes-3d/`: los programas de Blender que hicieron el reloj de la portada y los modelos.

Las fotos de productos son de las publicaciones de la tienda. Los modelos 3D son una representación: el producto real es el de la foto.
