"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  DIAGNOSTICO_RECURSOS,
  ENLACE_INDICE_IDIOMAS,
  ENLACE_TODOS_ARTICULOS,
  GUIA_RECURSOS,
  TEMAS_RECURSOS,
  ENLACES_EQUIPOS,
  ENLACES_IDIOMAS,
  ENLACE_CLIENTES,
  ENLACES_SUELTOS,
} from "./secciones";
import { irACasosDeExito } from "./irACasosDeExito";
import useModoLanding from "./useModoLanding";
import styles from "./nav.module.css";

/* El botón de menú y el panel a pantalla completa que abre.

   Sigue siendo un <dialog> con showModal(): el navegador resuelve el foco
   atrapado, el Escape, el fondo inerte y la devolución del foco al botón. Solo
   se escribe el cierre al hacer clic fuera y el cierre al navegar, y todos los
   caminos de cierre pasan por el evento `close`.

   Cuándo se ve el botón lo decide el CSS: por debajo de 961px. En modo landing
   no se pinta en ninguna medida.

   ---------- La composición ----------

   Una sola columna en todos los anchos donde existe: se ve la lista principal
   y, al tocar un elemento con submenú, su contenido la sustituye, con «Volver»
   y el nombre de la sección arriba. Ese cambio lo gobierna `data-detalle`.

   Todos los niveles son el mismo patrón: filas de lista con la misma letra,
   altura y separadores. Las que abren un submenú llevan chevron; las que
   llevan a otra página (Clientes, Conózcanos), una flecha. Recursos no usa
   las tarjetas del mega menú: es una lista más, con la guía primero (marcada
   con su etiqueta), los temas, «Todos los artículos» y el diagnóstico como
   único botón al final. */

type Enlace = { nombre: string; ruta: string };
/* Recursos no lleva `enlaces`: su submenú se escribe aparte, abajo. */
type Grupo = { clave: string; etiqueta: string; enlaces?: Enlace[] };

export default function MenuCompleto() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [seleccion, setSeleccion] = useState("");
  const [enDetalle, setEnDetalle] = useState(false);
  /* El foco sigue al cambio de vista: al entrar a un submenú pasa a «Volver»
     y al salir regresa a la fila que lo abrió. Solo cuando el cambio lo pide
     quien usa el menú, no al abrir el panel (ahí el foco lo pone showModal). */
  const moverFoco = useRef(false);
  const volver = useRef<HTMLButtonElement>(null);
  const filas = useRef<Record<string, HTMLButtonElement | null>>({});
  const ruta = usePathname();
  const landing = useModoLanding();

  const grupos: Grupo[] = [
    {
      clave: "idiomas",
      etiqueta: "Idiomas",
      enlaces: [ENLACE_INDICE_IDIOMAS, ...ENLACES_IDIOMAS],
    },
    { clave: "equipos", etiqueta: "Equipos", enlaces: ENLACES_EQUIPOS },
    { clave: "recursos", etiqueta: "Recursos" },
  ];

  const activo = grupos.find((g) => g.clave === seleccion) ?? grupos[0];

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierto && !d.open) {
      // Al abrir se muestra el primero de la lista, y en móvil se empieza por
      // la lista, no por un detalle.
      setSeleccion(grupos[0].clave);
      setEnDetalle(false);
      d.showModal();
      // El fondo se bloquea por partida doble, como en el modal de contacto:
      // overflow para el scroll nativo y Lenis detenido para el suave, que no
      // se entera del overflow.
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else if (!abierto && d.open) {
      d.close();
    }
    // `grupos` se reconstruye en cada render; la clave del primero no cambia
    // mientras no cambie la ruta, y la ruta ya cierra el panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  // Cerrar al navegar: el header sobrevive a la navegación. Se cierra el
  // diálogo, no el estado: el evento `close` es el único que sincroniza.
  useEffect(() => {
    const d = dialogo.current;
    if (d?.open) d.close();
  }, [ruta]);

  // Un solo sitio donde se restaura el scroll, venga el cierre de donde venga.
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    const alCerrar = () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      setAbierto(false);
    };
    d.addEventListener("close", alCerrar);
    return () => d.removeEventListener("close", alCerrar);
  }, []);

  const elegir = (clave: string) => {
    moverFoco.current = true;
    setSeleccion(clave);
    setEnDetalle(true);
  };

  const salir = () => {
    moverFoco.current = true;
    setEnDetalle(false);
  };

  // Después del render: el destino ya es visible y puede recibir el foco.
  useEffect(() => {
    if (!moverFoco.current) return;
    moverFoco.current = false;
    if (enDetalle) volver.current?.focus();
    else filas.current[seleccion]?.focus();
  }, [enDetalle, seleccion]);

  const cerrar = () => dialogo.current?.close();

  // Sin menú en modo landing: el botón se va con el panel. Va después de los
  // hooks, que no pueden quedar detrás de un return condicional.
  if (landing) return null;

  return (
    <>
      <button
        type="button"
        className={`${styles.toggle} sp-menu`}
        onClick={() => setAbierto(true)}
        aria-label="Abrir el menú"
        aria-haspopup="dialog"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18" />
          <path d="M3 12h18" />
          <path d="M3 18h18" />
        </svg>
      </button>

      <dialog
        ref={dialogo}
        className={styles.panel}
        aria-label="Menú"
        onClick={(e) => {
          if (e.target === dialogo.current) cerrar();
        }}
      >
        <div
          className={styles.panelInner}
          data-detalle={enDetalle ? "si" : "no"}
        >
          <button
            type="button"
            className={styles.cerrar}
            onClick={cerrar}
            aria-label="Cerrar el menú"
          >
            &times;
          </button>

          {/* La lista principal */}
          <nav className={styles.lista} aria-label="Menú principal">
            <ul className={styles.listaItems}>
              {grupos.map((g) => (
                <li key={g.clave}>
                  <button
                    ref={(nodo) => {
                      filas.current[g.clave] = nodo;
                    }}
                    type="button"
                    className={styles.listaBoton}
                    onClick={() => elegir(g.clave)}
                    aria-expanded={enDetalle && activo.clave === g.clave}
                  >
                    {g.etiqueta}
                  </button>
                </li>
              ))}

              {/* Estos dos no despliegan: llevan a otra página. Clientes: si la
                  página tiene casos de éxito, cierra el panel y suelta el fondo
                  en el mismo clic (como MenuAnclas) y baja a la sección; si no,
                  navega al home y el panel se cierra con el cambio de ruta. */}
              <li>
                <Link
                  className={styles.listaEnlace}
                  href={ENLACE_CLIENTES.ruta}
                  onClick={(e) =>
                    irACasosDeExito(e, () => {
                      document.body.style.overflow = "";
                      window.__lenis?.start();
                      cerrar();
                    })
                  }
                >
                  {ENLACE_CLIENTES.nombre}
                </Link>
              </li>
              {ENLACES_SUELTOS.map((e) => (
                <li key={e.ruta}>
                  <Link className={styles.listaEnlace} href={e.ruta}>
                    {e.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* El submenú */}
          <div className={styles.contenido}>
            <button
              ref={volver}
              type="button"
              className={styles.volver}
              onClick={salir}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Volver
            </button>

            {/* Párrafo y no encabezado: el panel va en el header, antes del
                <main>, y un encabezado aquí sería el primero de cada página,
                por delante de su H1. El aspecto lo da la clase. */}
            <p className={styles.contenidoTitulo}>{activo.etiqueta}</p>
            {activo.enlaces ? (
              <ul className={styles.listaItems}>
                {activo.enlaces.map((e) => (
                  <li key={e.ruta}>
                    <Link className={styles.panelEnlace} href={e.ruta}>
                      {e.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                {/* Los enlaces de Recursos cierran el panel al pulsarlos: los
                    temas llevan a /blog/ con otra query y, desde el propio
                    blog, la ruta no cambia y el cierre al navegar no salta. */}
                <ul className={styles.listaItems}>
                  <li>
                    <Link
                      className={`${styles.panelEnlace} ${styles.panelEnlaceGuia}`}
                      href={GUIA_RECURSOS.ruta}
                      onClick={cerrar}
                    >
                      <span className={styles.panelEtiqueta}>
                        {GUIA_RECURSOS.antetitulo}
                        <span className={styles.oculto}>: </span>
                      </span>
                      {GUIA_RECURSOS.titulo}
                    </Link>
                  </li>
                  {TEMAS_RECURSOS.map((t) => (
                    <li key={t.ruta}>
                      <Link className={styles.panelEnlace} href={t.ruta} onClick={cerrar}>
                        {t.nombre}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      className={`${styles.panelEnlace} ${styles.panelEnlaceFlecha}`}
                      href={ENLACE_TODOS_ARTICULOS.ruta}
                      onClick={cerrar}
                    >
                      {ENLACE_TODOS_ARTICULOS.nombre}
                    </Link>
                  </li>
                </ul>
                <Link
                  className={`sp-btn sp-btn--rojo ${styles.panelBoton}`}
                  href={DIAGNOSTICO_RECURSOS.ruta}
                  onClick={cerrar}
                >
                  {DIAGNOSTICO_RECURSOS.accionMenu}
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
