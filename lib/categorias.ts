/* El orden de los temas del blog: el recorrido del lector, no alfabético.

   Lista única para todo el sitio. La usan los filtros del índice /blog/
   (obtenerCategorias en lib/posts.ts) y los temas del mega menú de Recursos,
   en escritorio y en celular (TEMAS_RECURSOS en app/components/nav/secciones.ts).
   Para reordenar los temas, se cambia aquí y nada más.

   Sin nada de servidor: la importa también el menú, que es de cliente. */
export const ORDEN_CATEGORIAS = [
  "diagnostico-de-necesidades",
  "seleccion-de-proveedor",
  "implementacion-del-programa",
  "resultados-y-roi",
  "nearshoring-y-expansion",
] as const;

export type SlugCategoria = (typeof ORDEN_CATEGORIAS)[number];
