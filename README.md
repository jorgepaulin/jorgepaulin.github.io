# Página personal de Jorge Paulín Salinas

Portafolio publicado en **https://jorgepaulin.github.io**

## Cómo editar la página (sin programar)

El texto principal (en inglés) vive en dos archivos. Las traducciones van aparte, en archivos `.es.yml` y `.fr.yml`.

| Quiero cambiar… | Archivo |
| --- | --- |
| Mi presentación, experiencia, educación, habilidades, contacto, foto o CV | `content/site.yml` |
| El texto del proyecto de e-commerce | `content/projects/ecommerce.yml` |
| La versión en español | `content/site.es.yml` y `content/projects/ecommerce.es.yml` |
| La versión en francés | `content/site.fr.yml` y `content/projects/ecommerce.fr.yml` |

**Pasos en GitHub:**

1. Abre el archivo en GitHub y haz clic en el lápiz ✏️ (arriba a la derecha).
2. Cambia el texto que va **después de los dos puntos**. No borres los espacios del inicio de cada línea.
3. Abajo, haz clic en **Commit changes**.
4. En dos o tres minutos la página se actualiza sola. GitHub vuelve a armar las páginas (`index.html` y las de
   cada proyecto) para que Google, LinkedIn y las herramientas de IA lean siempre la versión nueva.

> No edites `index.html`, `ecommerce.html` ni las carpetas `es` y `fr` a mano: se generan solos a partir de los archivos de `content/`.

**Reglas de escritura:**

- Negritas: `**texto**`
- Link: `[texto](https://...)`
- Si un texto lleva dos puntos ( : ), ponlo entre comillas: `"Así: con comillas"`

## Idiomas

La página abre en inglés. El español está en `/es/` y el francés en `/fr/`.

- La foto, el CV, los links y las imágenes se cambian una sola vez, en `site.yml`, y se actualizan en los tres idiomas.
- Si cambias un texto en inglés, cambia también su traducción en los archivos `.es.yml` y `.fr.yml`.
- Si agregas, quitas o mueves un elemento de una lista (por ejemplo, un empleo), haz lo mismo en los tres archivos. Si el
  número de elementos no coincide, esa lista se muestra en inglés.
- Los textos fijos (menú, botones y títulos de sección) están al inicio de `assets/site.js`.

## Cómo cambiar la foto o el CV

1. Entra a la carpeta `assets` (para el CV) o `assets/img` (para la foto).
2. Clic en **Add file → Upload files**, sube el archivo nuevo y haz clic en **Commit changes**.
3. En `content/site.yml`, cambia el nombre en `photo:` o en `cv:` por el del archivo nuevo.

## Imagen al compartir el link

Cuando pegas tu link en LinkedIn o WhatsApp aparece una tarjeta con imagen. Las imágenes son
`assets/img/og-home.png` (página principal) y `assets/img/og-ecommerce.png` (proyecto), de 1200 × 630 píxeles.
Para cambiarlas, sube otra imagen de ese tamaño y pon su nombre en `share_image:` del archivo de contenido.

## Cómo agregar un proyecto nuevo

1. Copia `content/projects/ecommerce.yml` con otro nombre, por ejemplo `hoteles.yml`, y cambia su texto.
2. En `content/site.yml`, agrega el proyecto en la lista `projects` con `id: hoteles`.
3. GitHub crea solo la página `hoteles.html`, también en `/es/` y `/fr/`.
4. Para traducirlo, crea `hoteles.es.yml` y `hoteles.fr.yml`. También agrega el proyecto en la lista `projects` de `site.es.yml` y `site.fr.yml`.

## Ver la página en tu computadora (opcional)

En esta carpeta: `node tools/build.js` (vuelve a armar las páginas), luego `python -m http.server`
y abre http://localhost:8000
