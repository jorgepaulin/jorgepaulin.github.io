# Página personal de Jorge Paulín Salinas

Portafolio publicado en **https://jorgepaulin.github.io**

## Cómo editar la página (sin programar)

Todo el texto de la página vive en dos archivos. No hace falta tocar nada más.

| Quiero cambiar… | Archivo |
| --- | --- |
| Mi presentación, experiencia, educación, habilidades, contacto, foto o CV | `content/site.yml` |
| El texto del proyecto de e-commerce | `content/projects/ecommerce.yml` |

**Pasos en GitHub:**

1. Abre el archivo en GitHub y haz clic en el lápiz ✏️ (arriba a la derecha).
2. Cambia el texto que va **después de los dos puntos**. No borres los espacios del inicio de cada línea.
3. Abajo, haz clic en **Commit changes**.
4. En uno o dos minutos la página se actualiza sola.

**Reglas de escritura:**

- Negritas: `**texto**`
- Link: `[texto](https://...)`
- Si un texto lleva dos puntos ( : ), ponlo entre comillas: `"Así: con comillas"`

## Cómo cambiar la foto o el CV

1. Entra a la carpeta `assets` (para el CV) o `assets/img` (para la foto).
2. Clic en **Add file → Upload files**, sube el archivo nuevo y haz clic en **Commit changes**.
3. En `content/site.yml`, cambia el nombre en `photo:` o en `cv:` por el del archivo nuevo.

## Cómo agregar un proyecto nuevo

1. Copia `content/projects/ecommerce.yml` con otro nombre, por ejemplo `hoteles.yml`, y cambia su texto.
2. Copia `ecommerce.html` como `hoteles.html` y cambia `data-project="ecommerce"` por `data-project="hoteles"`.
3. En `content/site.yml`, agrega el proyecto en la lista `projects` con `id: hoteles`.

## Ver la página en tu computadora (opcional)

En esta carpeta: `python -m http.server` y abre http://localhost:8000
