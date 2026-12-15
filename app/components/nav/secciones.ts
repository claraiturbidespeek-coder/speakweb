import { ORDEN_CATEGORIAS, type SlugCategoria } from "@/lib/categorias";

/* Los enlaces del menú del header, compartidos por la navegación en línea y
   por el panel a pantalla completa. */

/* `bandera`: el archivo de public/images/banderas/, el mismo que usa el home;
   la muestran las filas de idioma de Servicios, en el mega menú y en el panel
   de celular. */
export const ENLACES_IDIOMAS = [
  { nombre: "Alemán", ruta: "/idioma/aleman-para-empresas/", bandera: "aleman" },
  { nombre: "Español", ruta: "/idioma/espanol-para-empresas/", bandera: "espanol" },
  { nombre: "Francés", ruta: "/idioma/frances-para-empresas/", bandera: "frances" },
  { nombre: "Inglés", ruta: "/idioma/ingles-para-empresas/", bandera: "ingles" },
  { nombre: "Italiano", ruta: "/idioma/italiano-para-empresas/", bandera: "italiano" },
  { nombre: "Portugués", ruta: "/idioma/portugues-para-empresas/", bandera: "portugues" },
];

/* El índice de idiomas. Cierra la columna de idiomas de Servicios, en el mega
   menú y en el panel móvil, después de los seis; no va dentro de
   ENLACES_IDIOMAS porque esa lista la leen también el sitemap, el footer y las
   tarjetas del índice, que son solo los seis idiomas. */
export const ENLACE_INDICE_IDIOMAS = { nombre: "Ver todos los idiomas", ruta: "/idioma/" };

/* En el orden del mosaico del home, no alfabético: el sitio cuenta la misma
   historia en los dos sitios y Ventas y Marketing abre en ambos. `icono`, del
   registro de Icono.tsx, lo muestran las filas de equipo de Servicios; ninguno
   se repite con los temas de Recursos. */
export const ENLACES_EQUIPOS = [
  { nombre: "Ventas y Marketing", ruta: "/equipo/ventas-y-marketing/", icono: "megafono" },
  { nombre: "Atención a Clientes", ruta: "/equipo/atencion-a-clientes/", icono: "auricular" },
  { nombre: "Directivos", ruta: "/equipo/directivos/", icono: "maletin" },
  { nombre: "Finanzas y Contabilidad", ruta: "/equipo/finanzas-y-contabilidad/", icono: "calculadora" },
  { nombre: "Legal y Cumplimiento", ruta: "/equipo/legal-y-juridico/", icono: "documentoEscudo" },
  { nombre: "Operaciones y Logística", ruta: "/equipo/operaciones-y-logistica/", icono: "camion" },
  { nombre: "Tecnología e Ingeniería", ruta: "/equipo/tecnologia-e-ingenieria/", icono: "codigo" },
];

/* «Clientes»: no lleva a una página sino a la sección de casos de éxito de
   la página en curso; el clic lo resuelve irACasosDeExito. La ruta es la de
   respaldo, la sección del home, para las páginas que no la tienen. Va entre
   Servicios y Conózcanos en los dos menús, el en línea y el de celular. */
export const ENLACE_CLIENTES = { nombre: "Clientes", ruta: "/#proyectos" };

/* Servicios: mega menú con las páginas de idioma y de equipo. Va el primero
   en la barra en línea, donde lo pinta PanelServicios.tsx, y en el panel de
   celular es un submenú más (MenuCompleto.tsx). Tres columnas: «Soluciones por
   idioma» (los seis idiomas y, al final, el índice /idioma/), «Soluciones por
   equipo» (las siete áreas; /equipo/ no tiene índice) y la tarjeta del
   diagnóstico, la misma de Recursos. Cada idioma lleva su bandera y cada área
   su icono (ver ENLACES_IDIOMAS y ENLACES_EQUIPOS). */

/* Recursos: mega menú y no lista. Va el último en la barra en línea, donde lo
   pinta PanelRecursos.tsx, y en el panel de celular es un submenú más
   (MenuCompleto.tsx).

   Tres columnas: la tarjeta de la guía completa; «Para profundizar», un enlace por
   categoría del blog que abre /blog/ con el filtro ya puesto (`?categoria=`,
   que ListadoBlog lee de la URL), y la tarjeta del diagnóstico. Solo la
   columna de temas lleva título; las dos tarjetas no. El texto de cada tema
   es el del menú, no el nombre de la categoría. Los iconos salen del registro
   de Icono.tsx y no se repiten dentro del panel. */
export const GUIA_RECURSOS = {
  antetitulo: "Guía completa",
  titulo: "Capacitación de idiomas para empresas",
  texto: "Todo lo que hay que decidir, en una página",
  cubre: [
    "Cómo diagnosticar el nivel de su equipo",
    "Cómo elegir proveedor",
    "Cómo medir el retorno",
  ],
  accion: "Leer la guía",
  ruta: "/capacitacion-de-idiomas-para-empresas/",
};

export const DIAGNOSTICO_RECURSOS = {
  antetitulo: "Sin costo",
  titulo: "Diagnóstico de nivel para su equipo",
  texto: "Sepa el nivel real de su equipo antes de invertir en capacitación.",
  accion: "Solicite su diagnóstico",
  ruta: "/diagnostico/",
};

/* El texto y el icono de cada tema. El orden no va aquí: sale de
   ORDEN_CATEGORIAS (lib/categorias.ts), el mismo de los filtros de /blog/. */
const TEMAS_POR_CATEGORIA: Record<SlugCategoria, { nombre: string; icono: string }> = {
  "diagnostico-de-necesidades": { nombre: "Diagnóstico y nivel por área", icono: "diana" },
  "seleccion-de-proveedor": { nombre: "Elegir proveedor y costos", icono: "balanza" },
  "implementacion-del-programa": { nombre: "Implementación", icono: "bandera" },
  "resultados-y-roi": { nombre: "ROI y resultados", icono: "tendencia" },
  "nearshoring-y-expansion": { nombre: "Nearshoring", icono: "globo" },
};

export const TEMAS_RECURSOS = ORDEN_CATEGORIAS.map((slug) => ({
  ...TEMAS_POR_CATEGORIA[slug],
  ruta: `/blog/?categoria=${slug}`,
}));

export const ENLACE_TODOS_ARTICULOS = { nombre: "Todos los artículos", ruta: "/blog/" };

export const ENLACES_SUELTOS = [
  // Clientes, oculta. La página sigue en app/clientes/ y en pie; solo se retiró
  // del menú. Para reactivarla, descomentar esta línea: la consumen a la vez la
  // navegación en línea y el panel a pantalla completa.
  // { nombre: "Clientes", ruta: "/clientes/" },
  { nombre: "Conózcanos", ruta: "/nosotros/" },
];

/* Las anclas del header en modo landing, en el orden en que las secciones
   aparecen en el documento.

   Es una sola lista para las seis landings de idioma y no una por página
   porque las seis salen de la misma plantilla y llevan los mismos `id` en las
   mismas cuatro secciones: se comprobó en las seis páginas antes de escribir
   esto. El índice de idiomas, /idioma/, sí se sale: suma su sección de idiomas
   y lleva su propia lista, ANCLAS_INDICE. Qué lista toca lo decide
   anclasDeRuta, porque el header vive en el layout raíz y no recibe props de
   la página.

   La etiqueta no repite el `id`: la sección de testimonios es `#resultados` y
   en el menú se llama Casos de éxito. El `id` viene de la página migrada y no
   se toca; el texto es el del header. */
export const ANCLAS_LANDING = [
  { nombre: "Nuestro enfoque", ancla: "#enfoque" },
  { nombre: "El método", ancla: "#metodo" },
  { nombre: "Casos de éxito", ancla: "#resultados" },
  { nombre: "Preguntas", ancla: "#faq" },
];

/* Las anclas del índice de idiomas: su sección de idiomas, que va justo
   después de los logos, y detrás las cuatro de la plantilla. */
export const ANCLAS_INDICE = [
  { nombre: "Idiomas", ancla: "#idiomas" },
  ...ANCLAS_LANDING,
];

export function anclasDeRuta(ruta: string) {
  // El sitio usa trailingSlash, así que la ruta puede llegar con barra o sin ella.
  return ruta.replace(/\/+$/, "") === "/idioma" ? ANCLAS_INDICE : ANCLAS_LANDING;
}
