# Bruta lab.

Landing de **Bruta lab.**: mobiliario y objetos de terrazo, vidrio y hierro hechos con materiales recuperados.

Sitio estático (HTML, CSS y JavaScript sin dependencias ni paso de build), pensado para cargar rápido en el celular al escanear un QR.

**Sitio publicado:** https://brutalab.vercel.app

## Secciones

1. Hábitat
2. Configurador: elegís la pieza, el terrazo y el hierro; "Comprar mi diseño" lleva a la tienda online
3. Material: Tiza, Basalto, Pórfido, Musgo y Terracota
4. Proceso: del vidrio reciclado a la pieza terminada
5. Colección: carrusel, catálogo y tienda online
6. Nosotros
7. Contacto

## Estructura

```
index.html          Página única
css/styles.css      Estilos (mobile-first; escritorio replica el diseño de 1440 px)
js/main.js          Menú móvil, configurador y carrusel
assets/fonts/       Manrope y Space Grotesk (woff2, con sus licencias)
assets/img/         Imágenes en AVIF y WebP
assets/logo/        Título de contacto en SVG
vercel.json         Encabezados de seguridad y caché
```

## Ver en local

Desde la carpeta del proyecto:

```
python -m http.server 8080
```

Después abrí http://localhost:8080 en el navegador.

## Deploy en Vercel

- Framework Preset: **Other**
- Build Command: ninguno
- Output Directory: la raíz del repositorio

`vercel.json` agrega Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy y HSTS.

## Créditos

- Fotografías, logotipo y textos: Bruta lab.
- Tipografías: [Manrope](https://github.com/sharanda/manrope) y [Space Grotesk](https://github.com/floriankarsten/space-grotesk), bajo SIL Open Font License 1.1.
- Íconos de Facebook, Instagram y WhatsApp: vectores del diseño de Bruta lab. en Figma (el de WhatsApp es de [Akar Icons](https://akaricons.com), bajo licencia MIT).
- Resto de los íconos: [Phosphor Icons](https://phosphoricons.com), bajo licencia MIT.
