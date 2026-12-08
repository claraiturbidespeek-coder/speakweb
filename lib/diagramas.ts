import type { Root as MdRoot, Code, RootContent, Parent } from "mdast";
import type { Element, ElementContent, Properties } from "hast";

/* Diagramas en el cuerpo de las notas, dibujados desde una tabla del propio
   .md. La marca es un bloque de código cuyo lenguaje dice el tipo:

     ```diagrama-apiladas | diagrama-barras | diagrama-rangos
     Título: el título corto del diagrama
     Texto: una línea que diga qué muestra
     Barras: (solo apiladas) las filas que forman cada barra, separadas por comas

     | la tabla original, tal cual |
     ```

   Los datos siguen viviendo en la nota: quien la edite cambia la tabla de
   dentro y el diagrama se redibuja. Todo lo que traía la tabla sale en el
   HTML como texto (cada fila, cifra y encabezado); las barras son <div>
   vacíos que solo dibujan. Sin imágenes. El estilo vive en la hoja de la
   nota (.contenido en app/[slug]/nota.module.css), clases `diagrama-*`.

   Si la marca no se puede leer, se deja el bloque de código como estaba: se
   ve feo en la nota, pero no se pierde nada ni falla el build en silencio. */

type Tabla = { encabezados: string[]; filas: string[][] };
type Marca = { titulo: string; texto: string; barras: string[]; tabla: Tabla };

function leerMarca(valor: string): Marca | null {
  const campos: Record<string, string> = {};
  const lineasTabla: string[] = [];
  for (const bruta of valor.split("\n")) {
    const linea = bruta.trim();
    if (!linea) continue;
    if (linea.startsWith("|")) {
      lineasTabla.push(linea);
      continue;
    }
    const m = linea.match(/^([^:]+):\s*(.*)$/);
    if (m) campos[m[1].trim().toLowerCase()] = m[2].trim();
  }
  const celdas = (l: string) =>
    l.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim().replace(/\*\*/g, ""));
  const filas = lineasTabla.filter((l) => !/^\|?\s*:?-{2,}/.test(l)).map(celdas);
  if (filas.length < 2 || !campos["título"]) return null;
  return {
    titulo: campos["título"],
    texto: campos["texto"] ?? "",
    barras: (campos["barras"] ?? "").split(",").map((b) => b.trim()).filter(Boolean),
    tabla: { encabezados: filas[0], filas: filas.slice(1) },
  };
}

// ---------- hast mínimo ----------

function h(tag: string, props: Properties, hijos: (ElementContent | string)[] = []): Element {
  return {
    type: "element",
    tagName: tag,
    properties: props,
    children: hijos.map((c) => (typeof c === "string" ? { type: "text", value: c } : c)),
  };
}

const clase = (...nombres: string[]) => ({ className: nombres });

/* "$24,000" → 24000; "83.04 %" → 83.04; lo que no es cifra ("Incluidos") → 0. */
function cifra(texto: string): number {
  const limpio = texto.replace(/[$,%\s]/g, "");
  const n = Number(limpio);
  return Number.isFinite(n) && limpio !== "" ? n : 0;
}

function cabecera(m: Marca): Element {
  return h("figcaption", clase("diagrama-cabecera"), [
    h("p", clase("diagrama-titulo"), [m.titulo]),
    ...(m.texto ? [h("p", clase("diagrama-texto"), [m.texto])] : []),
  ]);
}

const COLORES = ["navy", "rojo", "amarillo"];

// ---------- Barras apiladas ----------
/* Una barra por columna (cada propuesta). La forman las filas de `Barras:`,
   cada una de un color, y debajo va su desglose con la muestra de color, que
   hace de leyenda; la última fila de la tabla es el total y va al final de la
   barra. El resto de filas (tarifa, horas) va como detalle junto al
   nombre. Todas las barras están en la misma escala: la del total mayor. */
function apiladas(m: Marca): Element {
  const { encabezados, filas } = m.tabla;
  const total = filas[filas.length - 1];
  const segmentos = filas.filter((f) => m.barras.includes(f[0]));
  const detalle = filas.slice(0, -1).filter((f) => !m.barras.includes(f[0]));
  const columnas = encabezados.slice(1);
  const sumas = columnas.map((_, c) => segmentos.reduce((s, f) => s + cifra(f[c + 1]), 0));
  const maximo = Math.max(...sumas, 1);

  const grupos = columnas.map((nombre, c) =>
    h("div", clase("diagrama-grupo"), [
      h("p", clase("diagrama-grupo-nombre"), [
        h("strong", {}, [nombre]),
        ...detalle.map((f) => h("span", clase("diagrama-detalle"), [`${f[0]}: ${f[c + 1]}`])),
      ]),
      h("div", clase("diagrama-fila"), [
        h(
          "div",
          { ...clase("diagrama-barra"), style: `--p: ${sumas[c] / maximo}` },
          segmentos.map((f, i) =>
            h("span", {
              ...clase("diagrama-segmento", `diagrama--${COLORES[i % 3]}`),
              style: `flex-grow: ${cifra(f[c + 1])}`,
              ariaHidden: "true",
            }),
          ),
        ),
        h("span", clase("diagrama-valor", "diagrama-valor--total"), [
          h("span", clase("diagrama-oculto"), [`${total[0]}: `]),
          total[c + 1],
        ]),
      ]),
      h(
        "ul",
        clase("diagrama-desglose"),
        segmentos.map((f, i) =>
          h("li", {}, [
            h("span", { ...clase("diagrama-muestra", `diagrama--${COLORES[i % 3]}`), ariaHidden: "true" }),
            `${f[0]}: `,
            h("strong", {}, [f[c + 1]]),
          ]),
        ),
      ),
    ]),
  );

  return h("figure", clase("diagrama", "diagrama-apiladas"), [
    cabecera(m),
    h("p", clase("diagrama-oculto"), [encabezados[0]]),
    ...grupos,
  ]);
}

// ---------- Barras horizontales ----------
/* Una barra por fila, con la etiqueta y su cifra. Escala fija de 0 a 100 %:
   dos gráficas de porcentajes en la misma nota se comparan a simple vista. */
function barras(m: Marca): Element {
  const { encabezados, filas } = m.tabla;
  return h("figure", clase("diagrama", "diagrama-barras"), [
    cabecera(m),
    h("p", clase("diagrama-ejes"), [
      h("span", {}, [encabezados[0]]),
      h("span", {}, [encabezados[1]]),
    ]),
    h(
      "ul",
      clase("diagrama-lista"),
      filas.map((f) =>
        h("li", clase("diagrama-renglon"), [
          h("span", clase("diagrama-etiqueta"), [f[0]]),
          h("span", clase("diagrama-fila"), [
            h("span", {
              ...clase("diagrama-barra", "diagrama--navy"),
              style: `--p: ${Math.min(cifra(f[1]), 100) / 100}`,
              ariaHidden: "true",
            }),
            h("span", clase("diagrama-valor"), [f[1]]),
          ]),
        ]),
      ),
    ),
  ]);
}

// ---------- Rangos sobre la escala A1–C2 ----------
/* La escala del MCER en horizontal, en doce medias celdas (dos por nivel)
   para poder empezar en "B2 alto". Cada fila es una barra sobre su rango;
   las demás columnas de la tabla van debajo, con su encabezado. */
const NIVELES = ["A1", "A2", "B1", "B2", "C1", "C2"];
const GRUPOS_MCER = [
  { nombre: "Usuario básico", desde: 1, hasta: 5 },
  { nombre: "Usuario independiente", desde: 5, hasta: 9 },
  { nombre: "Usuario competente", desde: 9, hasta: 13 },
];

function rango(texto: string): [number, number] | null {
  const m = texto.match(/^([ABC][12])(\s+alto)?\s+a\s+([ABC][12])$/i);
  if (!m) return null;
  const i = NIVELES.indexOf(m[1].toUpperCase());
  const j = NIVELES.indexOf(m[3].toUpperCase());
  if (i < 0 || j < 0) return null;
  return [i * 2 + 1 + (m[2] ? 1 : 0), j * 2 + 3];
}

function rangos(m: Marca): Element | null {
  const { encabezados, filas } = m.tabla;
  const posiciones = filas.map((f) => rango(f[1]));
  if (posiciones.some((p) => !p)) return null;

  const escala = h("div", { ...clase("diagrama-escala"), ariaHidden: "true" }, [
    ...GRUPOS_MCER.map((g) =>
      h("span", { ...clase("diagrama-escala-grupo"), style: `grid-column: ${g.desde} / ${g.hasta}` }, [g.nombre]),
    ),
    ...NIVELES.map((n, i) =>
      h("span", { ...clase("diagrama-escala-nivel"), style: `grid-column: ${i * 2 + 1} / ${i * 2 + 3}` }, [n]),
    ),
  ]);

  return h("figure", clase("diagrama", "diagrama-rangos"), [
    cabecera(m),
    h("div", clase("diagrama-rangos-cuerpo"), [
      h("div", clase("diagrama-rangos-escala"), [escala]),
      h(
        "ul",
        clase("diagrama-lista"),
        filas.map((f, i) => {
          const [desde, hasta] = posiciones[i]!;
          return h("li", clase("diagrama-area"), [
            h("p", clase("diagrama-area-nombre"), [
              h("strong", {}, [f[0]]),
              h("span", clase("diagrama-area-nivel"), [
                h("span", clase("diagrama-oculto"), [`${encabezados[1]}: `]),
                f[1],
              ]),
            ]),
            h("div", clase("diagrama-pista"), [
              h("span", {
                ...clase("diagrama-tramo", `diagrama--${COLORES[(i + 1) % 3]}`),
                style: `grid-column: ${desde} / ${hasta}`,
                ariaHidden: "true",
              }),
            ]),
            h(
              "dl",
              clase("diagrama-area-datos"),
              f.slice(2).flatMap((valor, k) => [
                h("dt", {}, [encabezados[k + 2]]),
                h("dd", {}, [valor]),
              ]),
            ),
          ]);
        }),
      ),
    ]),
  ]);
}

const DIBUJAR: Record<string, (m: Marca) => Element | null> = {
  "diagrama-apiladas": apiladas,
  "diagrama-barras": barras,
  "diagrama-rangos": rangos,
};

/* Plugin de remark: cambia cada marca por su diagrama antes de pasar a HTML.
   El nodo queda como un párrafo cuyo HTML lo dan `hName` y `hChildren`. */
export function diagramasDeNotas() {
  return () => (arbol: MdRoot) => {
    const visitar = (nodo: Parent) => {
      nodo.children.forEach((hijo: RootContent, i) => {
        if (hijo.type === "code" && hijo.lang && DIBUJAR[hijo.lang]) {
          const marca = leerMarca((hijo as Code).value);
          const figura = marca ? DIBUJAR[hijo.lang](marca) : null;
          if (!figura) return;
          nodo.children[i] = {
            type: "paragraph",
            children: [],
            data: { hName: "figure", hProperties: figura.properties, hChildren: figura.children },
          } as RootContent;
          return;
        }
        if ("children" in hijo) visitar(hijo as Parent);
      });
    };
    visitar(arbol);
  };
}
