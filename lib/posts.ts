import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import type { Root, Element } from "hast";
import { dimensionesDe } from "./dimensiones";
import { imagenResponsiva } from "./imagenes";
import { diagramasDeNotas } from "./diagramas";
import { ORDEN_CATEGORIAS, nombreDeCategoria } from "./categorias";
import { anclasTemasGuia, marcasDeNotas } from "./marcasNotas";

const DIR_CONTENIDO = path.join(process.cwd(), "content/blog");
const DIR_APP = path.join(process.cwd(), "app");

export type Encabezado = { id: string; texto: string; nivel: 2 | 3 };

export type Post = {
  slug: string;
  title: string;
  date: string;
  /* Fecha de actualización, opcional. Si existe, la nota la muestra junto a
     la de publicación y es el dateModified de sus datos estructurados. */
  updated?: string;
  author: string;
  excerpt?: string;
  /* Sin tema: la guía completa (TarjetaGuia.tsx) no pertenece a ninguno. */
  category?: string;
  categorySlug?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  readingTime?: number;
  hasLeadForm?: boolean;
  // Extracto para listados: el propio si existe, y si no el arranque del cuerpo.
  // Nunca la meta description: esa es para Google, no para el índice.
  resumen: string;
};

export type Categoria = { nombre: string; slug: string; total: number };

/* Una pregunta frecuente de la nota en texto plano, para el FAQPage. */
export type PreguntaFrecuente = { pregunta: string; respuesta: string };

export type PostRenderizado = Post & {
  html: string;
  encabezados: Encabezado[];
  preguntas: PreguntaFrecuente[];
};

// Los posts se sirven desde la raíz del dominio, así que un slug que coincida con
// una carpeta de primer nivel de app/ queda tapado por ella sin error de build.
// Esto convierte ese fallo silencioso en uno ruidoso.
function verificarColisiones(slugs: string[]) {
  const rutas = fs
    .readdirSync(DIR_APP, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== "components")
    .map((e) => e.name);
  const choques = slugs.filter((s) => rutas.includes(s));
  if (choques.length > 0) {
    throw new Error(
      `Colisión de rutas: ${choques.join(", ")} existe(n) como carpeta en app/ y como post. ` +
        `La carpeta gana y el post quedaría inalcanzable. Renombra uno de los dos.`
    );
  }
}

// Yoast guarda variables de plantilla en los campos SEO y las resuelve al
// renderizar. El frontmatter conserva el token tal como vino de WordPress y la
// expansión ocurre aquí, en la capa de presentación.
const TOKENS_YOAST: Record<string, string> = {
  "%%sitename%%": "S-Peak",
};

function expandirTokens(valor: string): string {
  return valor.replace(/%%[^%\s]+%%/g, (token) => {
    const equivalencia = TOKENS_YOAST[token];
    if (equivalencia === undefined) {
      throw new Error(
        `Token de Yoast sin equivalencia: ${token}. Añádelo a TOKENS_YOAST en lib/posts.ts ` +
          `o se renderizaría literal en la página.`
      );
    }
    return equivalencia;
  });
}

function expandirCampos<T extends Record<string, unknown>>(datos: T): T {
  const salida: Record<string, unknown> = {};
  for (const [clave, valor] of Object.entries(datos)) {
    salida[clave] = typeof valor === "string" ? expandirTokens(valor) : valor;
  }
  return salida as T;
}

const LIMITE_RESUMEN = 160;

// Igual que WordPress cuando un post no trae excerpt manual: cae al arranque
// del propio cuerpo. Verificado contra el archivo de categoría en producción.
function primerParrafo(markdown: string): string {
  for (const bruta of markdown.split("\n")) {
    const linea = bruta.trim();
    if (!linea) continue;
    // Encabezados, listas, citas, imágenes, tablas y separadores no son prosa.
    if (/^(#{1,6}\s|[-*+]\s|\d+\.\s|>|!\[|\||---)/.test(linea)) continue;
    return limpiarMarkdown(linea);
  }
  return "";
}

function limpiarMarkdown(texto: string): string {
  return texto
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function recortar(texto: string, limite = LIMITE_RESUMEN): string {
  if (texto.length <= limite) return texto;
  const corte = texto.slice(0, limite);
  const ultimoEspacio = corte.lastIndexOf(" ");
  return `${corte.slice(0, ultimoEspacio > 0 ? ultimoEspacio : limite).replace(/[.,;:]$/, "")}…`;
}

function leerArchivo(slug: string): Post {
  const crudo = fs.readFileSync(path.join(DIR_CONTENIDO, `${slug}.md`), "utf8");
  const { data, content } = matter(crudo);
  const campos = expandirCampos(data as Omit<Post, "slug" | "resumen">);
  const propio = typeof campos.excerpt === "string" ? campos.excerpt.trim() : "";
  return {
    ...campos,
    slug,
    resumen: recortar(propio || primerParrafo(content)),
  };
}

let cache: Post[] | null = null;

export function obtenerPosts(): Post[] {
  if (cache) return cache;
  const slugs = fs
    .readdirSync(DIR_CONTENIDO)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
  verificarColisiones(slugs);
  cache = slugs
    .map(leerArchivo)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  return cache;
}

/* Las imágenes del cuerpo de la nota, preparadas para no mover el contenido.

   El markdown solo sabe decir `![alt](src)`: sin width ni height, el navegador
   no reserva sitio y el texto salta cuando la imagen termina de bajar. Aquí se
   leen las dimensiones del archivo real y se escriben en el árbol, antes de
   convertirlo en HTML, así que cualquier imagen que se añada a una nota queda
   cubierta sin tocar el .md.

   `loading="lazy"` y `decoding="async"` porque ninguna de estas es el LCP: van
   siempre debajo de la cabecera de la nota y de la imagen
   destacada, que sí puede serlo y se sirve aparte desde la plantilla. Si una imagen no se puede leer —externa o de un
   formato que no es WebP ni SVG— se deja sin dimensiones en vez de inventarlas. */
function prepararImagenes() {
  return () => (arbol: Root) => {
    const visitar = (nodo: Root | Element) => {
      for (const hijo of nodo.children) {
        if (hijo.type !== "element") continue;
        if (hijo.tagName === "img") {
          const props = (hijo.properties ??= {});
          const dim = dimensionesDe(String(props.src ?? ""));
          if (dim && props.width == null && props.height == null) {
            props.width = dim.width;
            props.height = dim.height;
          }
          /* Ancho de la columna de lectura (.contenido): a toda la columna
             hasta 960px y con tope de 780px en escritorio. */
          if (props.srcSet == null) {
            const { srcSet, sizes } = imagenResponsiva(
              String(props.src ?? ""),
              "(max-width: 960px) calc(100vw - 40px), (max-width: 1280px) 61vw, 780px",
            );
            if (srcSet) {
              props.srcSet = srcSet;
              props.sizes = sizes;
            }
          }
          props.loading ??= "lazy";
          props.decoding ??= "async";
        }
        visitar(hijo);
      }
    };
    visitar(arbol);
  };
}

// Recoge los encabezados del mismo árbol que produce el HTML, después de
// rehype-slug: los id del índice y los del artículo son los mismos por
// construcción, no por recalcularlos con otro slugificador.
function recogerEncabezados(destino: Encabezado[]) {
  return () => (arbol: Root) => {
    const visitar = (nodo: Root | Element) => {
      for (const hijo of nodo.children) {
        if (hijo.type !== "element") continue;
        // `data-fuera-del-indice`: los títulos de un bloque (los temas del
        // índice de notas, lib/marcasNotas.ts) no entran a «Contenido».
        if (
          (hijo.tagName === "h2" || hijo.tagName === "h3") &&
          hijo.properties?.dataFueraDelIndice === undefined
        ) {
          const id = String(hijo.properties?.id ?? "");
          const texto = textoDe(hijo);
          if (id && texto) {
            destino.push({ id, texto, nivel: hijo.tagName === "h2" ? 2 : 3 });
          }
        }
        visitar(hijo);
      }
    };
    visitar(arbol);
  };
}

// Solo los enlaces a otros sitios abren en pestaña nueva. Los del propio
// sitio —absolutos a https://s-peak.com/…, que es como los escriben las
// notas, o relativos— navegan en la misma pestaña, como cualquier enlace
// interno; y un anchor a la propia página (`#contacto`) solo hace scroll
// dentro de la nota. `rel="noopener noreferrer"` evita que la pestaña externa
// controle esta vía `window.opener` y que el destino reciba el referrer.
const SITIO = /^https?:\/\/(www\.)?s-peak\.com(\/|$)/i;

function abreEnPestanaNueva(href: string): boolean {
  if (!href || href.startsWith("#")) return false;
  // "//otro.com" empieza por barra pero es de otro sitio.
  const relativo = href.startsWith("/") && !href.startsWith("//");
  if (relativo || SITIO.test(href)) return false;
  return true;
}

function marcarEnlacesPestanaNueva() {
  return () => (arbol: Root) => {
    const visitar = (nodo: Root | Element) => {
      for (const hijo of nodo.children) {
        if (hijo.type !== "element") continue;
        if (hijo.tagName === "a") {
          const props = (hijo.properties ??= {});
          if (abreEnPestanaNueva(String(props.href ?? ""))) {
            props.target = "_blank";
            props.rel = ["noopener", "noreferrer"];
          }
        }
        visitar(hijo);
      }
    };
    visitar(arbol);
  };
}

/* Las tablas del cuerpo de la nota, preparadas para leerse en celular sin
   tocar el .md. Cada celda del cuerpo lleva en `data-etiqueta` el texto del
   encabezado de su columna, y las vacías (columnas para llenar, como la hoja
   para comparar propuestas) `data-vacia`. Con eso, por debajo de 700px el CSS
   de la nota (.contenido en nota.module.css) muestra cada fila como una
   tarjeta: la primera columna de título y cada una de las demás con su
   encabezado como etiqueta. La tabla sigue siendo la misma tabla HTML.

   Cada tabla va además dentro de un <div data-tabla>: en escritorio no hace
   nada; es el que deja desplazar la tabla dentro de su caja, y no la página,
   si alguna no cupiera. */
function prepararTablas() {
  return () => (arbol: Root) => {
    const hijosElemento = (nodo: Element) =>
      nodo.children.filter((h): h is Element => h.type === "element");
    const visitar = (nodo: Root | Element) => {
      nodo.children.forEach((hijo, i) => {
        if (hijo.type !== "element") return;
        if (hijo.tagName !== "table") {
          visitar(hijo);
          return;
        }
        const secciones = hijosElemento(hijo);
        const thead = secciones.find((s) => s.tagName === "thead");
        const filaEncabezados = thead ? hijosElemento(thead).find((f) => f.tagName === "tr") : undefined;
        const encabezados = filaEncabezados ? hijosElemento(filaEncabezados).map(textoDe) : [];
        for (const tbody of secciones.filter((s) => s.tagName === "tbody")) {
          for (const fila of hijosElemento(tbody)) {
            hijosElemento(fila).forEach((celda, columna) => {
              const props = (celda.properties ??= {});
              if (encabezados[columna]) props.dataEtiqueta = encabezados[columna];
              if (textoDe(celda) === "") props.dataVacia = "";
            });
          }
        }
        nodo.children[i] = {
          type: "element",
          tagName: "div",
          properties: { dataTabla: "" },
          children: [hijo],
        };
      });
    };
    visitar(arbol);
  };
}

function textoDe(nodo: Element): string {
  let salida = "";
  for (const hijo of nodo.children) {
    if (hijo.type === "text") salida += hijo.value;
    else if (hijo.type === "element") salida += textoDe(hijo);
  }
  return salida.trim();
}

/* Las preguntas frecuentes de la nota: bajo el H2 que empieza con «Preguntas
   frecuentes», cada H3 es una pregunta y su respuesta es el texto de lo que
   sigue hasta el siguiente encabezado. Del mismo árbol que produce el HTML,
   así que el FAQPage dice exactamente lo que se ve. */
function recogerPreguntas(destino: PreguntaFrecuente[]) {
  return () => (arbol: Root) => {
    let dentro = false;
    let actual: PreguntaFrecuente | null = null;
    const cerrar = () => {
      if (actual && actual.respuesta) destino.push({ ...actual, respuesta: actual.respuesta.trim() });
      actual = null;
    };
    for (const hijo of arbol.children) {
      if (hijo.type !== "element") continue;
      if (hijo.tagName === "h2") {
        cerrar();
        dentro = textoDe(hijo).startsWith("Preguntas frecuentes");
      } else if (dentro && hijo.tagName === "h3") {
        cerrar();
        actual = { pregunta: textoDe(hijo), respuesta: "" };
      } else if (actual) {
        actual.respuesta += ` ${textoDe(hijo)}`;
      }
    }
    cerrar();
  };
}

export async function renderizarPost(slug: string): Promise<PostRenderizado | null> {
  const ruta = path.join(DIR_CONTENIDO, `${slug}.md`);
  if (!fs.existsSync(ruta)) return null;

  const { data, content } = matter(fs.readFileSync(ruta, "utf8"));
  const encabezados: Encabezado[] = [];
  const preguntas: PreguntaFrecuente[] = [];

  const archivo = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(diagramasDeNotas())
    .use(marcasDeNotas(obtenerPosts()))
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(anclasTemasGuia())
    .use(prepararImagenes())
    .use(recogerEncabezados(encabezados))
    .use(recogerPreguntas(preguntas))
    .use(marcarEnlacesPestanaNueva())
    .use(prepararTablas())
    .use(rehypeStringify)
    .process(content);

  return {
    ...expandirCampos(data as Omit<Post, "slug">),
    slug,
    html: String(archivo),
    encabezados,
    preguntas,
  };
}

export function obtenerCategorias(): Categoria[] {
  const porSlug = new Map<string, Categoria>();
  for (const post of obtenerPosts()) {
    // Una nota sin tema (la guía) no suma a ningún filtro.
    if (!post.categorySlug) continue;
    const actual = porSlug.get(post.categorySlug);
    if (actual) actual.total += 1;
    else
      porSlug.set(post.categorySlug, {
        nombre: nombreDeCategoria(post.categorySlug) ?? post.category ?? post.categorySlug,
        slug: post.categorySlug,
        total: 1,
      });
  }
  const posicion = (slug: string) => {
    // Orden de presentación del filtro: el de lib/categorias.ts, compartido
    // con el mega menú de Recursos.
    const i = (ORDEN_CATEGORIAS as readonly string[]).indexOf(slug);
    return i === -1 ? ORDEN_CATEGORIAS.length : i;
  };
  return [...porSlug.values()].sort(
    (a, b) => posicion(a.slug) - posicion(b.slug) || a.nombre.localeCompare(b.nombre)
  );
}

// Tres de la misma categoría, sin el actual. Si no llegan a tres,
// se completa con los más recientes de cualquier categoría.
export function obtenerRelacionados(slug: string, categorySlug?: string): Post[] {
  const todos = obtenerPosts().filter((p) => p.slug !== slug);
  const mismos = categorySlug ? todos.filter((p) => p.categorySlug === categorySlug) : [];
  if (mismos.length >= 3) return mismos.slice(0, 3);
  const yaElegidos = new Set(mismos.map((p) => p.slug));
  const relleno = todos.filter((p) => !yaElegidos.has(p.slug));
  return [...mismos, ...relleno].slice(0, 3);
}

export function formatearFecha(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
  ];
  return `${meses[m - 1]} ${d}, ${y}`;
}
