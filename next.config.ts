import type { NextConfig } from "next";
import redirectsExamenes from "./redirects-examenes.json";

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return [
      /* Rutas heredadas sin destino propio. Las dos son permanentes: la URL
         vieja debe salir del índice y cederle el sitio a la nueva. La query se
         conserva sola —Next la arrastra cuando el destino no declara la suya—,
         así que el gclid y los utm de una campaña llegan íntegros al destino.

         Las tres landings de Google Ads —/landing/ingles-para-empresas/,
         /italiano-lp-aterrizaje-google-ads/ y /portugues-lp-aterrizaje-google-ads/—
         no están aquí: necesitan añadir el fragmento #landing además de la
         query, y eso se compone a mano en su propio route handler. */
      {
        source: "/mcer",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/convenios",
        destination: "/",
        statusCode: 301,
      },
      // Era el esqueleto del índice de idiomas; el índice vive ahora en /idioma/.
      {
        source: "/idiomas-para-empresas",
        destination: "/idioma/",
        statusCode: 301,
      },
      {
        source: "/idioma/frances",
        destination: "/idioma/frances-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/aleman",
        destination: "/idioma/aleman-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/italiano",
        destination: "/idioma/italiano-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/portugues",
        destination: "/idioma/portugues-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/espanol",
        destination: "/idioma/espanol-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/idioma-capacitacion-espanol-empresas",
        destination: "/idioma/espanol-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/idioma-capacitacion-italiano-empresas",
        destination: "/idioma/italiano-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-ingles-empresas",
        destination: "/idioma/ingles-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-frances-empresas",
        destination: "/idioma/frances-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-aleman-empresas",
        destination: "/idioma/aleman-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-portugues-empresas",
        destination: "/idioma/portugues-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-espanol-empresas",
        destination: "/idioma/espanol-para-empresas/",
        statusCode: 301,
      },
      // Slugs viejos restantes, tomados de _wp_old_slug en el export de WordPress.
      // Quedan fuera aleman-para-empresas, espanol-para-empresas, italiano-para-empresas
      // y portugues-para-empresas: son slugs viejos que coinciden con los destinos
      // actuales y redirigirlos crearía un bucle.
      {
        source: "/idioma/ingles",
        destination: "/idioma/ingles-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/idioma-capacitacion-ingles-empresas",
        destination: "/idioma/ingles-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/idioma-capacitacion-frances-empresas",
        destination: "/idioma/frances-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-italiano-empresas",
        destination: "/idioma/italiano-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-italiano-para-empresas",
        destination: "/idioma/italiano-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/italiano-para-empresas-capacitacion-corporativa",
        destination: "/idioma/italiano-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-portugues-para-empresas",
        destination: "/idioma/portugues-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/idioma-capacitacion-portugues-empresas",
        destination: "/idioma/portugues-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/poortugues",
        destination: "/idioma/portugues-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/portugues-para-empresas-capacitacion-corporativa",
        destination: "/idioma/portugues-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/idioma/capacitacion-espanol-para-empresas",
        destination: "/idioma/espanol-para-empresas/",
        statusCode: 301,
      },
      {
        source: "/8-claves-para-poner-en-marcha-tu-capacitacion-empresarial",
        destination: "/capacitacion-de-idiomas-para-empresas/",
        statusCode: 301,
      },
      // El slug del post de nearshoring perdió el prefijo "blog-"; la URL vieja
      // ya pudo haber sido indexada antes de este cambio.
      {
        source: "/blog-nearshoring-mexico-ingles-empresas",
        destination: "/nearshoring-mexico-ingles-empresas/",
        statusCode: 301,
      },
      // Slug viejo de WordPress para la misma nota (ver _wp_old_slug); apunta
      // directo al slug nuevo para no encadenar dos redirecciones.
      {
        source: "/nearshoring-que-es",
        destination: "/nearshoring-mexico-ingles-empresas/",
        statusCode: 301,
      },
      // clases-ingles-empresas-niveles-puesto e ingles-de-negocios-ejecutivos
      // se fusionaron dentro de blog-nivel-ingles-empresas-areas: compartían el
      // mismo argumento de segmentación de nivel por departamento/rol, y su
      // contenido único ya se migró a la nota pilar.
      {
        source: "/clases-ingles-empresas-niveles-puesto",
        destination: "/blog-nivel-ingles-empresas-areas/",
        statusCode: 301,
      },
      {
        source: "/ingles-de-negocios-ejecutivos",
        destination: "/blog-nivel-ingles-empresas-areas/",
        statusCode: 301,
      },
      // negocios-en-ingles-porque-fracasan-cursos se fusionó dentro de
      // blog-capacitacion-en-ingles-programa-fantasma: compartían el mismo
      // inventario de causas de abandono de programas de capacitación, y su
      // contenido único (la cita de Forbes) ya se migró a la nota pilar.
      {
        source: "/negocios-en-ingles-porque-fracasan-cursos",
        destination: "/blog-capacitacion-en-ingles-programa-fantasma/",
        statusCode: 301,
      },
      // curso-idiomas-empresas se fusionó dentro de blog-errores-cursos-idiomas-empresas:
      // ambas explicaban cómo contratar un curso de idiomas corporativo, y su
      // contenido único (el recorrido por idiomas) ya se migró a la nota pilar.
      {
        source: "/curso-idiomas-empresas",
        destination: "/blog-errores-cursos-idiomas-empresas/",
        statusCode: 301,
      },
      // capacitacion-idiomas-retencion-desempeno-talento se fusionó dentro de
      // roi-capacitacion-idiomas: repetía sus mismos beneficios y su contenido
      // único (diseño del programa y errores comunes) ya se migró a la nota pilar.
      {
        source: "/capacitacion-idiomas-retencion-desempeno-talento",
        destination: "/roi-capacitacion-idiomas/",
        statusCode: 301,
      },
      // programa-capacitacion-idiomas-desde-cero se fusionó dentro de
      // como-implementar-capacitacion-en-ingles-empresas: era la versión corta de
      // la misma implementación y su contenido único (cultura de aprendizaje y
      // reconocimiento de logros) ya se migró a la nota pilar. La segunda entrada
      // es su dirección antigua de WordPress, que daba 404.
      {
        source: "/programa-capacitacion-idiomas-desde-cero",
        destination: "/como-implementar-capacitacion-en-ingles-empresas/",
        statusCode: 301,
      },
      {
        source: "/2024/01/como-implementar-un-programa-de-capacitacion-de-idiomas-desde-cero",
        destination: "/como-implementar-capacitacion-en-ingles-empresas/",
        statusCode: 301,
      },
      // URLs del WordPress viejo que daban 404 en producción.
      {
        source: "/terminos-y-condiciones",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/category/blog-s-peak",
        destination: "/blog/",
        statusCode: 301,
      },
      /* Los listados por categoría no existen como páginas: cada tema es el
         índice del blog con su filtro puesto (`?categoria=`, que ListadoBlog
         lee de la URL), el mismo destino que el mega menú de Recursos. Una
         categoría que no sea una de las cinco va al índice sin filtro. La
         query de la visita (utm, gclid) se suma a la del destino. */
      {
        source:
          "/category/:tema(diagnostico-de-necesidades|seleccion-de-proveedor|implementacion-del-programa|resultados-y-roi|nearshoring-y-expansion)",
        destination: "/blog/?categoria=:tema",
        statusCode: 301,
      },
      {
        source: "/category/:resto*",
        destination: "/blog/",
        statusCode: 301,
      },
      {
        source: "/clases-de-idiomas-para-empresas",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/cursos-de-idiomas-para-empresas",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/clases-de-idiomas-para-ejecutivos",
        destination: "/equipo/directivos/",
        statusCode: 301,
      },
      {
        source: "/aprende-ingles-rapido",
        destination: "/idioma/ingles-para-empresas/",
        statusCode: 301,
      },
      // Mismo destino que /convenios, su plural, unas líneas más arriba.
      {
        source: "/convenio",
        destination: "/",
        statusCode: 301,
      },
      /* Exámenes del WordPress viejo. El mapa vive en redirects-examenes.json:
         sumar un examen es sumar una línea ahí. Como las de arriba, aceptan la
         ruta con y sin slash y conservan la query, también hacia el dominio
         externo de exámenes. */
      ...Object.entries(redirectsExamenes).map(([source, destination]) => ({
        source,
        destination,
        statusCode: 301 as const,
      })),
    ];
  },
};

export default nextConfig;
