# El reloj de la portada, en Blender

Aquí está todo lo que hizo los cuadros de `cuadros/`. Solo hace falta si quieres cambiar el reloj, sus colores o cómo se abre. La página no usa esta carpeta.

```bash
pip install bpy numpy pillow opencv-python-headless
```

| Archivo | Qué hace |
| --- | --- |
| `casa.json`, `maquina.json` | las piezas del reloj |
| `escena.py` | materiales de las tres terminaciones, luces y cámara |
| `serie.py` | los 56 cuadros de la portada: `python serie.py oro pc` |
| `taller.py` | el reloj sobre la mesa y cómo se abre en cada arreglo |
| `empaca.py` | convierte los cuadros en lo que lee la página: `python empaca.py oro frente pc cel` |

Antes de empaquetar el `negro`, corre `python serie.py oro frente`: usa los punteros del dorado.

Las terminaciones son `oro`, `acero` y `negro`. Los modos son `pc`, `cel` y `frente` (el reloj de frente con los punteros aparte). En un computador normal cada serie toma entre 5 y 15 minutos.
