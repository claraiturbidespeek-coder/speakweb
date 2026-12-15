/* El orden y el nombre visible de los temas del blog: el recorrido del
   lector, no alfabético.

   Lista única para todo el sitio. La usan los filtros del índice /blog/
   (obtenerCategorias en lib/posts.ts), los temas del mega menú de Recursos en
   escritorio y en celular (TEMAS_RECURSOS en app/components/nav/secciones.ts),
   la etiqueta de categoría de la franja de cada nota y su articleSection
   (app/[slug]/page.tsx), el antetítulo de las tarjetas de nota
   (TarjetaArticulo.tsx) y el texto de la tarjeta de la guía (TarjetaGuia.tsx).
   Para reordenar o renombrar los temas, se cambia aquí y nada más.

   El slug es el `categorySlug` del frontmatter y el de /blog/?categoria=…; no
   cambia con el nombre. El `category` del frontmatter (el nombre que traía
   del WordPress) ya no se muestra: solo queda de respaldo para una categoría
   que no esté en esta lista.

   Sin nada de servidor: la importa también el menú, que es de cliente. */
export const ORDEN_CATEGORIAS = [
  "diagnostico-de-necesidades",
  "seleccion-de-proveedor",
  "implementacion-del-programa",
  "resultados-y-roi",
  "nearshoring-y-expansion",
] as const;

export type SlugCategoria = (typeof ORDEN_CATEGORIAS)[number];

export const NOMBRE_CATEGORIA: Record<SlugCategoria, string> = {
  "diagnostico-de-necesidades": "Nivel por área",
  "seleccion-de-proveedor": "Proveedor y costos",
  "implementacion-del-programa": "Implementación",
  "resultados-y-roi": "Retorno de inversión",
  "nearshoring-y-expansion": "Trabajar con otros países",
};

/* El nombre visible de un slug, o undefined si no es uno de los cinco. */
export function nombreDeCategoria(slug: string | undefined): string | undefined {
  return slug && slug in NOMBRE_CATEGORIA ? NOMBRE_CATEGORIA[slug as SlugCategoria] : undefined;
}

/* Los cinco nombres en orden, en una línea: el texto de la tarjeta de la
   guía. «Nivel por área · proveedor y costos · …», con mayúscula solo al
   principio. */
export const TEMAS_EN_LINEA = ORDEN_CATEGORIAS.map((slug, i) => {
  const nombre = NOMBRE_CATEGORIA[slug];
  return i === 0 ? nombre : nombre.charAt(0).toLowerCase() + nombre.slice(1);
}).join(" · ");
