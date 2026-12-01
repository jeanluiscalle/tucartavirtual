# YaPediste? — yapediste.com

Plataforma peruana de **cartas digitales para restaurantes** con código QR y **pedidos directos a WhatsApp**, sin comisiones por pedido.

> Escanea. Elige. Pide. · ¡Pide lo que te provoca!

## Estructura

```
index.html              Página principal (hero, beneficios, pasos, demo, negocios, planes, comparación, FAQ)
demo/                   Carta de ejemplo de un restaurante
  index.html
  menu.json             Datos del restaurante: nombre, WhatsApp, moneda, categorías y platos
assets/css/styles.css   Estilos de la página principal (variables de marca en :root)
assets/css/menu.css     Estilos de las cartas de los restaurantes
assets/js/main.js       Página principal: enlaces de WhatsApp, menú móvil, animación del hero
assets/js/menu.js       Motor de la carta: renderiza el menú, carrito y envío a WhatsApp
assets/brand/           Logotipos (SVG), favicon, ícono e imagen para redes (og-image.jpg)
assets/img/             Fotos de platos (600 px) y miniaturas en assets/img/thumb (200 px)
```

## Identidad visual

| Uso | Color |
|---|---|
| Naranja fuego (principal) | `#F04418` — para botones y textos pequeños se usa `#D93A12` por contraste |
| Amarillo mango (promociones) | `#FFCA28` |
| Negro carbón (textos) | `#191919` |
| Crema cálido (fondos) | `#FFF6EB` |
| Gris (textos secundarios) | `#555555` |
| Verde WhatsApp (solo WhatsApp) | `#25D366` |

Tipografías: **Poppins** (títulos 800–900, subtítulos 600, botones 700) e **Inter** (textos), desde Google Fonts.

Logotipos en `assets/brand/` (vista previa en `assets/brand/index.html`). Los SVG usan Poppins si está instalada; para imprenta, conviértelos a curvas en Illustrator, Figma o Canva.

## Cambiar el WhatsApp comercial

En `assets/js/main.js`, constante `SALES_WHATSAPP` (código de país + número, sin `+`).

## Crear la carta de un nuevo cliente

1. Copia la carpeta `demo/` con el nombre del restaurante (ej. `la-sazon/`).
2. Edita su `menu.json`: nombre, `whatsapp` del restaurante, moneda, platos y precios. Opcional: `"image"` en cada plato (usa miniaturas de 200 px).
3. Publica y genera el QR apuntando a `https://yapediste.com/la-sazon/`.

## Probar en local

Abre la carpeta con cualquier servidor estático (el JSON se carga con `fetch`, no funciona con `file://`):

```
npx serve .
```

## Precios

| Paquete   | Descuento | Precio       | Por día |
|-----------|-----------|--------------|---------|
| 1 página  | —         | S/ 299/año   | S/ 0.82 |
| 2 páginas | 15%       | S/ 508/año   | S/ 0.70 por página |
| 3 páginas | 25%       | S/ 672/año   | S/ 0.61 por página |

## Pendiente

- Conectar el dominio `yapediste.com` (registros DNS apuntando a GitHub Pages).

## Formulario de interesados

Los botones "Quiero mi carta digital" y "Elegir N páginas" (atributo `data-lead`) abren un formulario en `index.html` (`#lead`). Pide nombre, celular, negocio, tipo de comida, distrito, si ya hace delivery y el plan, y al enviarlo abre WhatsApp (`SALES_WHATSAPP`) con esos datos ya escritos. Sin JavaScript, el botón abre WhatsApp directamente.

Medición: el Pixel de Meta `1010154285488358` (conjunto de datos YAPEDISTE) está en `index.html`. Registra `PageView` en cada visita, `Lead` al enviar el formulario y `Contact` al abrir WhatsApp directo (botón flotante y consultas).

