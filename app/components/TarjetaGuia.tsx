import Link from "next/link";
import Icono from "@/app/components/Icono";
import { TEMAS_EN_LINEA } from "@/lib/categorias";

/* La tarjeta fija de la guía completa: abre todo bloque de notas del sitio
   (el carrusel del Centro de Recursos, los relacionados de cada nota y el
   índice /blog/). La guía es también una nota de content/blog/, así que donde
   sale esta tarjeta se quita de la lista de notas para que no salga dos veces,
   y en la propia nota de la guía no sale. */
export const GUIA = {
  slug: "capacitacion-de-idiomas-para-empresas",
  antetitulo: "Guía completa",
  titulo: "Capacitación de idiomas para empresas",
  // Los cinco temas en orden, de lib/categorias.ts.
  texto: TEMAS_EN_LINEA,
  accion: "Leer la guía",
  ruta: "/capacitacion-de-idiomas-para-empresas/",
};

/* En el carrusel va suelta, junto al track. En una rejilla (`como="li"`) va
   dentro de un <li> que toma el sitio y la proporción de una tarjeta de nota;
   el enlace lo llena entero. `data-fija` lo usa el filtro del blog para no
   ocultarla nunca. */
export default function TarjetaGuia({
  como,
  className,
}: {
  como?: "li";
  className?: string;
}) {
  const enlace = (
    <Link
      className={`sp-recursos-guia sp-vidrio-rosa${como ? " sp-recursos-guia--celda" : ""}`}
      href={GUIA.ruta}
      draggable={false}
    >
      {/* La composición de las tarjetas de nota: arriba, el antetítulo y la
          flecha en su círculo; el texto centrado; la acción al pie. */}
      <span className="sp-recursos-guia-cabecera">
        <span className="sp-recursos-guia-antetitulo">{GUIA.antetitulo}</span>
        <span className="sp-icono sp-icono--md sp-recursos-guia-flecha">
          <Icono nombre="flechaEnlace" />
        </span>
      </span>
      <div className="sp-recursos-guia-texto">
        <h3 className="sp-recursos-guia-titulo">{GUIA.titulo}</h3>
        <p className="sp-recursos-guia-temas">{GUIA.texto}</p>
      </div>
      <span className="sp-recursos-guia-accion">
        {GUIA.accion} <span aria-hidden="true">→</span>
      </span>
    </Link>
  );

  if (!como) return enlace;
  return (
    <li
      className={`sp-recursos-guia-celda${className ? ` ${className}` : ""}`}
      data-fija=""
    >
      {enlace}
    </li>
  );
}
