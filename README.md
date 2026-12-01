# TuCartaVirtual.com

Servicio de diseño web para restaurantes: **cartas virtuales** (menú digital con QR) y **venta de comida con pedidos directos a WhatsApp**, sin comisiones por pedido.

## Estructura

```
index.html            Landing del servicio (planes, cómo funciona, contacto por WhatsApp)
demo/                 Carta de ejemplo de un restaurante
  index.html
  menu.json           Datos del restaurante: nombre, WhatsApp, moneda, categorías y platos
assets/css/           Estilos de la landing (styles.css) y de las cartas (menu.css)
assets/js/menu.js     Motor de la carta: renderiza el menú, carrito y envío a WhatsApp
```

## Crear la carta de un nuevo cliente

1. Copia la carpeta `demo/` con el nombre del restaurante (ej. `la-sazon/`).
2. Edita su `menu.json`: nombre, `whatsapp` (código de país + número, sin `+`), moneda, platos y precios. Opcional: `"image"` en cada plato.
3. Publica y genera el QR apuntando a `https://tucartavirtual.com/la-sazon/`.

## Probar en local

Abre la carpeta con cualquier servidor estático (el JSON se carga con `fetch`, no funciona con `file://`):

```
npx serve .
```

## Precios

| Paquete   | Descuento | Precio       |
|-----------|-----------|--------------|
| 1 página  | —         | S/ 450       |
| 2 páginas | 20%       | S/ 720       |
| 3 páginas | 35%       | S/ 877.50    |

## Pendiente

- Publicar (GitHub Pages, Netlify o Vercel) y conectar el dominio `tucartavirtual.com`.
