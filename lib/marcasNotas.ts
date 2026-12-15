import type { Code, Heading, Parent, Root as MdRoot, RootContent } from "mdast";
import type { Element, ElementContent, Properties, Root as HastRoot } from "hast";
import { NOMBRE_CATEGORIA, ORDEN_CATEGORIAS, nombreDeCategoria } from "./categorias";

/* Bloques de enlaces a otras notas, dibujados desde una marca en el .md, como
   los diagramas (lib/diagramas.ts): un bloque de código cuyo lenguaje dice el
   tipo. Todo sale como HTML con texto real y enlaces normales.

     ```profundizar
     slug-de-una-nota
     slug-de-otra-nota
     ```
   La tarjeta «Para profundizar»: cada nota con su título y su tema, enlazada
   a /<nota>/. Una o dos por tarjeta; el orden es el de la marca.

     ```indice-temas
     ```
   El índice de todas las notas por tema: los cinco temas en el orden y con
   los nombres de lib/categorias.ts, cada uno con sus notas (las más recientes
   primero) y el enlace a su filtro de /blog/. Se arma solo con el tema de cada
   nota: una nota nueva aparece sin tocar el .md. Las notas sin tema (la guía)
   no aparecen. Los nombres de los temas son <h3>, pero con
   `data-fuera-del-indice`: no entran al índice lateral «Contenido».

     ```temas-guia
     ```
   Las cinco tarjetas de temas de la guía, justo después de su apertura: una
   por cada H2 de tema, en el orden de lib/categorias.ts. Cada tarjeta muestra
   el nombre del tema y su pregunta (lo que sigue a «Nombre del tema:» en el
   H2) y lleva con ancla a esa sección. El ancla la pone anclasTemasGuia(),
   después de rehype-slug, con el mismo id que tiene el H2: no se recalcula.
   Un tema sin su H2 en la nota rompe el build.

   Un slug que no es una nota rompe el build: un enlace roto en una tarjeta no
   debe publicarse en silencio. El estilo vive en app/[slug]/nota.module.css. */

export type NotaParaMarcas = { slug: string; title: string; categorySlug?: string };

function h(tag: string, props: Properties, hijos: (ElementContent | string)[] = []): Element {
  return {
    type: "element",
    tagName: tag,
    properties: props,
    children: hijos.map((c) => (typeof c === "string" ? { type: "text", value: c } : c)),
  };
}

const clase = (...nombres: string[]): Properties => ({ className: nombres });

function profundizar(valor: string, porSlug: Map<string, NotaParaMarcas>): Element {
  const slugs = valor.split("\n").map((l) => l.trim()).filter(Boolean);
  const notas = slugs.map((s) => {
    const nota = porSlug.get(s);
    if (!nota) throw new Error(`Marca «profundizar»: «${s}» no es una nota de content/blog/.`);
    return nota;
  });
  return h("aside", { ...clase("profundizar"), ariaLabel: "Para profundizar" }, [
    h("p", clase("profundizar-etiqueta"), ["Para profundizar"]),
    h(
      "ul",
      clase("profundizar-lista"),
      notas.map((n) =>
        h("li", {}, [
          h("a", { href: `/${n.slug}/` }, [
            h("span", clase("profundizar-titulo"), [n.title]),
            ...(nombreDeCategoria(n.categorySlug)
              ? [h("span", clase("profundizar-tema"), [nombreDeCategoria(n.categorySlug)!])]
              : []),
          ]),
        ]),
      ),
    ),
  ]);
}

function indiceTemas(notas: NotaParaMarcas[]): Element {
  return h(
    "div",
    clase("indice-temas"),
    ORDEN_CATEGORIAS.map((tema) => {
      const delTema = notas.filter((n) => n.categorySlug === tema);
      return h("section", clase("indice-tema"), [
        h("h3", { ...clase("indice-tema-nombre"), dataFueraDelIndice: "" }, [
          NOMBRE_CATEGORIA[tema],
        ]),
        h(
          "ul",
          clase("indice-tema-lista"),
          delTema.map((n) => h("li", {}, [h("a", { href: `/${n.slug}/` }, [n.title])])),
        ),
        h("a", { ...clase("indice-tema-blog"), href: `/blog/?categoria=${tema}` }, [
          "Ver el tema en el blog →",
        ]),
      ]);
    }),
  );
}

/* El texto plano de un nodo de mdast. */
function textoMd(nodo: RootContent | MdRoot): string {
  if ("value" in nodo && typeof nodo.value === "string") return nodo.value;
  if ("children" in nodo) return (nodo.children as RootContent[]).map(textoMd).join("");
  return "";
}

/* El tema de un H2 de la guía: el que abre su texto con «Nombre:». */
function temaDeTitulo(texto: string) {
  return ORDEN_CATEGORIAS.find((t) => texto.startsWith(`${NOMBRE_CATEGORIA[t]}:`));
}

function temasGuia(arbol: MdRoot): Element {
  const titulos = arbol.children
    .filter((n): n is Heading => n.type === "heading" && n.depth === 2)
    .map((n) => textoMd(n).trim());
  return h("nav", { ...clase("temas-guia"), ariaLabel: "Temas de la guía" }, [
    h(
      "ol",
      clase("temas-guia-lista"),
      ORDEN_CATEGORIAS.map((tema) => {
        const titulo = titulos.find((t) => temaDeTitulo(t) === tema);
        if (!titulo) {
          throw new Error(
            `Marca «temas-guia»: falta el H2 del tema «${NOMBRE_CATEGORIA[tema]}» (debe empezar con «${NOMBRE_CATEGORIA[tema]}:»).`,
          );
        }
        const pregunta = titulo.slice(NOMBRE_CATEGORIA[tema].length + 1).trim();
        return h("li", {}, [
          h("a", { ...clase("temas-guia-tarjeta"), href: "#", dataTemaGuia: tema }, [
            h("span", clase("temas-guia-nombre"), [NOMBRE_CATEGORIA[tema]]),
            h("span", clase("temas-guia-pregunta"), [pregunta]),
          ]),
        ]);
      }),
    ),
  ]);
}

/* Plugin de rehype, después de rehype-slug: da a cada tarjeta de temas-guia
   el ancla del H2 de su tema, con el id que ya lleva el H2. */
export function anclasTemasGuia() {
  return () => (arbol: HastRoot) => {
    const ids = new Map<string, string>();
    const tarjetas: Element[] = [];
    const texto = (n: Element | ElementContent): string =>
      n.type === "text" ? n.value : n.type === "element" ? n.children.map(texto).join("") : "";
    const visitar = (nodo: HastRoot | Element) => {
      for (const hijo of nodo.children) {
        if (hijo.type !== "element") continue;
        if (hijo.tagName === "h2") {
          const tema = temaDeTitulo(texto(hijo).trim());
          if (tema && hijo.properties?.id) ids.set(tema, String(hijo.properties.id));
        }
        if (hijo.tagName === "a" && hijo.properties?.dataTemaGuia) tarjetas.push(hijo);
        visitar(hijo);
      }
    };
    visitar(arbol);
    for (const a of tarjetas) {
      const tema = String(a.properties.dataTemaGuia);
      a.properties.href = `#${ids.get(tema)}`;
      delete a.properties.dataTemaGuia;
    }
  };
}

/* Plugin de remark: cambia cada marca por su bloque antes de pasar a HTML.
   `notas` es obtenerPosts(), que se pasa desde lib/posts.ts para no importarlo
   aquí (posts.ts importa este archivo). */
export function marcasDeNotas(notas: NotaParaMarcas[]) {
  const porSlug = new Map(notas.map((n) => [n.slug, n]));
  return () => (arbol: MdRoot) => {
    const visitar = (nodo: Parent) => {
      nodo.children.forEach((hijo: RootContent, i) => {
        if (
          hijo.type === "code" &&
          (hijo.lang === "profundizar" || hijo.lang === "indice-temas" || hijo.lang === "temas-guia")
        ) {
          const bloque =
            hijo.lang === "profundizar"
              ? profundizar((hijo as Code).value, porSlug)
              : hijo.lang === "indice-temas"
                ? indiceTemas(notas)
                : temasGuia(arbol);
          nodo.children[i] = {
            type: "paragraph",
            children: [],
            data: { hName: bloque.tagName, hProperties: bloque.properties, hChildren: bloque.children },
          } as RootContent;
          return;
        }
        if ("children" in hijo) visitar(hijo as Parent);
      });
    };
    visitar(arbol);
  };
}
