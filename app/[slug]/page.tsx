import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BotonContacto from "@/app/components/contacto/BotonContacto";
import IndiceContenidos from "@/app/components/IndiceContenidos";
import TarjetaArticulo, { colorDeTarjeta } from "@/app/components/TarjetaArticulo";
import TarjetaGuia, { GUIA } from "@/app/components/TarjetaGuia";
import {
  formatearFecha,
  obtenerPosts,
  obtenerRelacionados,
  renderizarPost,
  type PostRenderizado,
} from "@/lib/posts";
import styles from "./nota.module.css";
import { atributosDimension } from "@/lib/dimensiones";
import { imagenResponsiva } from "@/lib/imagenes";
import { nombreDeCategoria } from "@/lib/categorias";

const SITIO = "https://s-peak.com";

/* Datos estructurados de la nota.

   Hasta ahora las 26 notas solo heredaban el Organization del layout, que es
   dato del sitio. Aquí aportan lo suyo, igual que las
   páginas de equipo aportan su Service y su FAQPage.

   BlogPosting y no Article a secas: es el tipo específico para una entrada de
   blog, y Google lo trata igual a efectos de resultado enriquecido.

   `publisher` referencia por @id al Organization que ya declara el layout en
   esta misma página, en vez de duplicarlo; para eso lleva @id.

   `dateModified` va igual que `datePublished` porque el frontmatter no guarda
   fecha de modificación: no se inventa una posterior, que le diría a Google que
   el contenido se revisó cuando no es cierto.

   La miga de pan de una nota lleva cuatro escalones —Inicio › Centro de
   Recursos › la guía › la nota—: cada nota es parte de la guía completa. La
   de la guía lleva tres. `dateModified` es el `updated` del frontmatter si lo
   hay. La guía declara además su FAQPage, con las preguntas que se ven en su
   sección de preguntas frecuentes (renderizarPost las recoge del HTML). */
function datosEstructurados(post: PostRenderizado) {
  const url = `${SITIO}/${post.slug}/`;
  const imagen = post.featuredImage ? `${SITIO}${post.featuredImage}` : undefined;
  const esGuia = post.slug === GUIA.slug;

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#articulo`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: post.title,
        description: post.seoDescription ?? post.resumen,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        author: { "@type": "Person", name: post.author },
        publisher: { "@id": `${SITIO}/#organizacion` },
        // Sin tema (la guía), sin articleSection.
        ...(post.categorySlug
          ? { articleSection: nombreDeCategoria(post.categorySlug) ?? post.category }
          : {}),
        inLanguage: "es-MX",
        ...(imagen ? { image: imagen } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITIO}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Centro de Recursos",
            item: `${SITIO}/blog/`,
          },
          ...(esGuia
            ? []
            : [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: GUIA.titulo,
                  item: `${SITIO}${GUIA.ruta}`,
                },
              ]),
          { "@type": "ListItem", position: esGuia ? 3 : 4, name: post.title, item: url },
        ],
      },
      ...(esGuia && post.preguntas.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#preguntas`,
              mainEntity: post.preguntas.map((p) => ({
                "@type": "Question",
                name: p.pregunta,
                acceptedAnswer: { "@type": "Answer", text: p.respuesta },
              })),
            },
          ]
        : []),
    ],
  });
}

export function generateStaticParams() {
  return obtenerPosts().map((p) => ({ slug: p.slug }));
}

// Cierra el conjunto de rutas: sin esto, /[slug] respondería 200 a cualquier
// URL y se tragaría todos los 404 del sitio.
export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await renderizarPost(slug);
  if (!post) return {};

  const url = `${SITIO}/${post.slug}/`;
  const imagen = post.featuredImage ? `${SITIO}${post.featuredImage}` : undefined;

  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription,
    authors: post.author ? [{ name: post.author }] : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "es_MX",
      siteName: "S-Peak",
      title: post.seoTitle ?? post.title,
      description: post.seoDescription,
      url,
      publishedTime: post.date,
      images: imagen
        ? [{ url: imagen, alt: post.featuredImageAlt ?? post.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle ?? post.title,
      description: post.seoDescription,
      images: imagen ? [imagen] : undefined,
    },
  };
}

export default async function Nota(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;
  const post = await renderizarPost(slug);
  if (!post) notFound();

  /* La tarjeta de la guía abre los relacionados y ocupa el sitio de una nota:
     quedan dos, sin la guía, para que la fila siga siendo de tres. En la
     propia nota de la guía no sale y quedan las tres de siempre. */
  const conGuia = post.slug !== GUIA.slug;
  const relacionados = conGuia
    ? obtenerRelacionados(post.slug, post.categorySlug)
        .filter((r) => r.slug !== GUIA.slug)
        .slice(0, 2)
    : obtenerRelacionados(post.slug, post.categorySlug);
  /* El color de la barra es el de la tarjeta de esta nota. La posición solo
     cuenta si la categoría no tiene color propio, y entonces es la misma que
     en el índice del blog, que pinta las notas en el orden de obtenerPosts(). */
  /* La guía no tiene tema: conserva el navy que tenía como nota de
     Implementación, en vez de tomar el que le tocaría por su posición. */
  const color = conGuia
    ? colorDeTarjeta(
        post.categorySlug,
        obtenerPosts().findIndex((p) => p.slug === post.slug),
      )
    : "navy";

  return (
    <main>
      {/* Etiqueta nativa: con next/script el JSON-LD se inyectaría desde el
          cliente y no estaría en el HTML que lee Google. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: datosEstructurados(post) }}
      />
      <article>
        <header className={`sp-seccion ${styles.cabecera} ${styles[color]}`}>
          <div className={`sp-inner ${styles.cabeceraInner}`}>
            <p className={styles.meta}>
              {/* La etiqueta del tema. La guía no tiene tema: no la lleva. */}
              {post.categorySlug ? (
              <span className={styles.metaItem}>
                <svg
                  className={styles.icono}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 7h6l2 3h10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                </svg>
                <Link
                  className={styles.metaEnlace}
                  href={`/blog/?categoria=${post.categorySlug}`}
                >
                  {nombreDeCategoria(post.categorySlug) ?? post.category ?? post.categorySlug}
                </Link>
              </span>
              ) : null}
              <span className={styles.metaItem}>
                <svg
                  className={styles.icono}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="16" />
                  <path d="M3 10h18M8 3v4M16 3v4" />
                </svg>
                <time dateTime={post.date}>{formatearFecha(post.date)}</time>
              </span>
              {/* La fecha de actualización, solo si la nota la trae. */}
              {post.updated ? (
                <span className={styles.metaItem}>
                  <svg
                    className={styles.icono}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12a9 9 0 1 1-2.64-6.36M21 4v5h-5" />
                  </svg>
                  <span>
                    Actualizada: <time dateTime={post.updated}>{formatearFecha(post.updated)}</time>
                  </span>
                </span>
              ) : null}
              {/* Cada nota es parte de la guía completa; la guía no lo dice de
                  sí misma. */}
              {conGuia ? (
                <span className={styles.metaItem}>
                  <svg
                    className={styles.icono}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z" />
                    <path d="M4 21V5" />
                  </svg>
                  <Link className={styles.metaEnlace} href={GUIA.ruta}>
                    Parte de la guía: {GUIA.titulo}
                  </Link>
                </span>
              ) : null}
            </p>

            {/* Titular y tiempo de lectura van juntos: entre ellos la separación
                es menor que la del resto de la cabecera. */}
            <div className={styles.tituloBloque}>
              <h1 className={styles.titulo}>{post.title}</h1>
              {post.readingTime ? (
                <p className={styles.lectura}>
                  <svg
                    className={styles.icono}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  Tiempo estimado de lectura: {post.readingTime} minutos
                </p>
              ) : null}
            </div>

            {post.excerpt ? (
              <p className={styles.extracto}>{post.excerpt}</p>
            ) : null}
          </div>
        </header>


        <div className="sp-seccion">
          <div className="sp-inner sp-lectura">
            {post.featuredImage ? (
              /* La imagen destacada entera, con su proporción original, del
                 ancho de la columna de texto. Es lo primero que se ve bajo la
                 cabecera, así que es candidata a LCP: carga inmediata y
                 prioridad alta.

                 El sizes es el mismo de las imágenes del cuerpo (lib/posts.ts),
                 porque ocupa la misma columna y tampoco se recorta. */
              <img
                className={styles.panoramica}
                {...imagenResponsiva(
                  post.featuredImage,
                  "(max-width: 960px) calc(100vw - 40px), (max-width: 1280px) 61vw, 780px",
                )}
                alt={post.featuredImageAlt ?? ""}
                {...atributosDimension(post.featuredImage)}
                loading="eager"
                fetchPriority="high"
              />
            ) : null}
            <div className={`sp-lectura-principal ${styles.principal}`}>
              <div
                className={styles.contenido}
                dangerouslySetInnerHTML={{ __html: post.html }}
              />
            </div>

            <aside className={`sp-lectura-lateral ${styles.lateral}`}>
              <div className="sp-lectura-sticky">
                {/* La guía muestra en «Contenido» solo sus H2: los temas, el
                    índice de notas, las preguntas y el cierre. */}
                <IndiceContenidos
                  encabezados={
                    conGuia ? post.encabezados : post.encabezados.filter((e) => e.nivel === 2)
                  }
                />

                <div className="sp-cta-card">
                  <p className={styles.ctaTitulo}>¿Necesita un programa a la medida?</p>
                  <p className={styles.ctaTexto}>
                    Un asesor le responde en menos de 24 horas hábiles, sin compromiso.
                  </p>
                  <BotonContacto className="sp-btn sp-btn--rojo">
                    Solicite una Cotización
                  </BotonContacto>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {relacionados.length > 0 ? (
        <section className={`sp-seccion ${styles.relacionados}`}>
          <div className={`sp-inner ${styles.relacionadosInner}`}>
            <h2 className={styles.relacionadosTitulo}>Artículos Relacionados</h2>
            <ul className={styles.relacionadosLista}>
              {conGuia ? <TarjetaGuia como="li" /> : null}
              {relacionados.map((r, i) => (
                <TarjetaArticulo
                  key={r.slug}
                  como="li"
                  titulo={r.title}
                  href={`/${r.slug}/`}
                  categoria={r.categorySlug}
                  resumen={r.excerpt ?? r.resumen}
                  indice={i}
                />
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
