# Conectar la tienda de verdad

Hoy la página funciona en modo muestra: lo que alguien compra queda solo en su navegador y no se cobra nada. Con estos pasos los pedidos le llegan a la tienda por correo, quedan en su planilla, se pagan con Webpay y se manejan desde el panel. La parte de Google es gratis y toma unos 20 minutos.

**Se hace con la cuenta de Google de la tienda**, porque los correos salen de ahí. Lo mejor es hacerlo juntos, en un computador.

## 1. Crear la planilla

1. Entra a <https://sheets.new> con la cuenta de la tienda.
2. Ponle de nombre `Tienda Elegant`.

## 2. Pegar el código

1. En la planilla: menú **Extensiones**, luego **Apps Script**. Se abre otra pestaña.
2. Borra lo que aparece en `Código.gs` y pega todo el contenido de `servidor/Codigo.gs`.
3. A la izquierda, en el engranaje (**Configuración del proyecto**), marca **Mostrar el archivo de manifiesto "appsscript.json" en el editor**.
4. Vuelve al editor, abre `appsscript.json`, borra lo que trae y pega el contenido de `servidor/appsscript.json`.
5. Guarda con el botón del disquete.

## 3. Instalar

1. Arriba, junto a **Depurar**, elige la función `instalar` y aprieta **Ejecutar**.
2. Google pide permisos. Elige la cuenta de la tienda.
3. Va a decir que Google no verificó la app. Es normal: el código es de ustedes y no está en ninguna tienda. Aprieta **Configuración avanzada** y después **Ir a (nombre del proyecto)**. Acepta.
4. En la planilla aparecen tres hojas: Ajustes, Productos (con los 148 que ya tiene la página) y Pedidos. A la tienda le llega un correo con la clave del panel.

## 4. Llenar los datos reales

En la hoja **Ajustes**, columna Valor:

- `clave del panel`: una larga que recuerden.
- `correo`: dónde quieren recibir los pedidos.
- `página`: la dirección de la página, terminada en `/`.
- `webpay`: déjalo en `prueba` por ahora.

## 5. Abrir la puerta a la página

1. En Apps Script, arriba a la derecha: **Implementar**, luego **Nueva implementación**.
2. En el engranaje elige **Aplicación web**.
3. **Ejecutar como**: Yo. **Quién tiene acceso**: Cualquier persona.
4. Aprieta **Implementar** y copia la **URL de la aplicación web**. Termina en `/exec`.

## 6. Conectar la página

En `js/datos.js` cambia esta línea:

```js
servidor: null,
```

por la dirección que copiaste, entre comillas:

```js
servidor: 'https://script.google.com/macros/s/AQUI-VA-LA-TUYA/exec',
```

Sube el cambio a GitHub y espera un par de minutos.

## 7. Confirmar precios y stock

Los precios de la página son los que se ven en las etiquetas de las fotos, algunas de 2024. **Antes de vender, la tienda tiene que revisarlos.** Se hace en el panel (`panel.html`), pestaña **Productos**:

- Escribe el precio y cuántos hay, y aprieta **Guardar**. Los que no tenían precio pasan a venderse en línea.
- **Ocultar** saca un producto de la página sin borrarlo.
- **Agregar producto** publica uno nuevo con una foto tomada en el momento.

Si dejan el stock vacío, la página no limita cuántos se venden. Para piezas únicas conviene poner 1.

## 8. Probar con Webpay de prueba

Con `webpay` en `prueba` se abre la página de pruebas de Transbank, que no cobra. Las tarjetas de prueba están en <https://www.transbankdevelopers.cl/documentacion/como_empezar#tarjetas-de-prueba>.

Esta es la primera vez que la página habla con Transbank de verdad: antes se probó con un banco de mentira y se comparó con el paquete oficial de Transbank, así que no te saltes ningún paso.

- [ ] Compra algo desde tu celular, con tu correo, y paga con una tarjeta de prueba.
- [ ] Si dice "Webpay no respondió", en Apps Script abre **Ejecuciones** (menú de la izquierda): ahí sale el error de Transbank. Mientras se arregla, pon `webpay` en `no` y la tienda sigue recibiendo reservas.
- [ ] A la tienda le llega "Venta pagada" y a ti el comprobante. Revisa también la carpeta de spam.
- [ ] Repite y anula el pago: la página dice que no se cobró nada.
- [ ] En el panel, pasa el pedido a "Preparando" y a "Listo". Te llega un correo por cada cambio.
- [ ] Pon stock 1 a un producto, cómpralo y revisa que aparezca agotado.
- [ ] Borra las filas de prueba en la hoja Pedidos y corrige el stock.

## 9. Cobrar de verdad

1. La tienda contrata **Webpay Plus** en <https://publico.transbank.cl>. Piden datos de la empresa y una cuenta bancaria, y cobran una comisión por venta.
2. Transbank entrega un **código de comercio** y hace una validación con unas capturas de la compra de prueba. Después entrega la **llave secreta**.
3. En Ajustes, escribe el código en `webpay código`.
4. En Apps Script busca `guardarLlave`, pega la llave entre las comillas, ejecuta esa función una vez y **borra la llave del código**. Nunca la subas a GitHub ni la mandes por chat.
5. Cambia `webpay` a `real` y haz una compra chica de verdad.

Si prefieren partir sin pago en línea, pongan `no`: la página solo deja reservar y pagar en la tienda.

## Antes de vender, lo que exige la ley

- Mandar la **boleta** de cada venta. La página no la emite.
- Cumplir el **retracto** (10 días desde que la persona recibe) y la **garantía legal** (6 meses). La página y el comprobante ya lo informan.
- Tener stock de lo que se publica como disponible.
- Los datos de clientes son personales: la planilla no se comparte y se borran si alguien lo pide.

## Límites

- Una cuenta Gmail normal manda hasta 100 correos al día desde Apps Script. Cada venta usa dos y cada cambio de estado, uno. Si se acaban, el pedido se guarda igual.
- Los envíos son "por pagar": la página no calcula el despacho. Para apagarlos, `envio: false` en `js/datos.js`.
- Si anulan una venta pagada, la devolución se hace en el portal de Transbank.
- Mientras alguien paga, el stock se guarda 15 minutos.

## Si cambias el código

Cambiar `Codigo.gs` no basta: en Apps Script hay que ir a **Implementar**, **Gestionar implementaciones**, el lápiz, y elegir **Nueva versión**. Así la dirección sigue siendo la misma.

## Probar sin Google ni Transbank

```bash
node servidor/prueba.mjs
```

corre las pruebas del servidor. Y esto deja la tienda completa conectada a un Google y un banco de mentira en <http://localhost:8150> (la clave del panel es `prueba` y los correos que saldrían se ven en `/correos`):

```bash
node servidor/prueba.mjs --sirve 8150
```
