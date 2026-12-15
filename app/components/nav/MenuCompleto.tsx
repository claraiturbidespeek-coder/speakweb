"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  ENLACE_INDICE_IDIOMAS,
  ENLACE_TODOS_ARTICULOS,
  GUIA_RECURSOS,
  TEMAS_RECURSOS,
  ENLACES_EQUIPOS,
  ENLACES_IDIOMAS,
  ENLACE_CLIENTES,
  ENLACES_SUELTOS,
} from "./secciones";
import Icono from "../Icono";
import { irACasosDeExito } from "./irACasosDeExito";
import { TarjetaDiagnostico } from "./PanelRecursos";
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
   llevan a otra página (Clientes, Conózcanos), una flecha. Los submenús son
   el mega menú en tamaño de teléfono, en una columna: Servicios son dos
   acordeones, «Soluciones por idioma» y «Soluciones por equipo», uno abierto
   a la vez, con la lista sangrada debajo de su fila; Recursos, primero
   la tarjeta de vidrio rosa del mega menú en versión compacta, los temas con
   su icono y «Todos los artículos». Los dos terminan con la tarjeta navy del
   diagnóstico del mega menú (TarjetaDiagnostico, en su versión compacta).
   Las filas de idioma llevan su bandera y las de equipo su icono, del tamaño
   de los iconos de los temas. */

type Grupo = { clave: "servicios" | "recursos"; etiqueta: string };

export default function MenuCompleto() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [seleccion, setSeleccion] = useState("");
  const [enDetalle, setEnDetalle] = useState(false);
  /* El foco sigue al cambio de vista: al entrar a un submenú pasa a «Volver»
     y al salir regresa a la fila que lo abrió. Solo cuando el cambio lo pide
     quien usa el menú, no al abrir el panel (ahí el foco lo pone showModal). */
  const moverFoco = useRef(false);
  /* El acordeón abierto de Servicios: ninguno al entrar, uno a la vez. */
  const [acordeon, setAcordeon] = useState<"idiomas" | "equipos" | null>(null);
  const idAcordeon = useId();
  /* Cómo se usa el menú: con teclado o con el dedo/ratón. Lo lee el CSS
     (`data-modo` en el panel) para mostrar los marcos de foco solo con
     teclado: al tocar «Servicios», el foco pasa a «Volver» por código y
     algunos navegadores lo pintaban como foco visible. Se escribe en el DOM
     y no en el estado: no hace falta volver a pintar nada. */
  const interior = useRef<HTMLDivElement>(null);
  const marcarModo = (modo: "teclado" | "puntero") => {
    if (interior.current) interior.current.dataset.modo = modo;
  };
  // Si el panel se abrió con teclado (Enter o espacio en el botón: un clic
  // con `detail` 0), empieza en modo teclado.
  const abiertoConTeclado = useRef(false);
  const volver = useRef<HTMLButtonElement>(null);
  const filas = useRef<Record<string, HTMLButtonElement | null>>({});
  const ruta = usePathname();
  const landing = useModoLanding();

  const grupos: Grupo[] = [
    { clave: "servicios", etiqueta: "Soluciones" },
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
      setAcordeon(null);
      marcarModo(abiertoConTeclado.current ? "teclado" : "puntero");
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
    setAcordeon(null);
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
        onClick={(e) => {
          abiertoConTeclado.current = e.detail === 0;
          setAbierto(true);
        }}
        aria-label="Abrir el menú"
        aria-haspopup="dialog"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18" />
          <path d="M3 12h18" />
          <path d="M3 18h18" />
        </svg>
      </button>

      {/* data-lenis-prevent: mientras el panel está abierto Lenis está detenido,
          y detenido cancela todo gesto de scroll (touchmove y rueda) que no
          venga de un elemento con este atributo. Sin él, en un teléfono el
          panel no se dejaba desplazar y la tarjeta del final quedaba fuera. */}
      <dialog
        ref={dialogo}
        className={styles.panel}
        aria-label="Menú"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialogo.current) cerrar();
        }}
      >
        <div
          ref={interior}
          className={styles.panelInner}
          onKeyDown={() => marcarModo("teclado")}
          onPointerDown={() => marcarModo("puntero")}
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
            {activo.clave === "servicios" ? (
              <>
                {/* Dos acordeones, uno abierto a la vez: cada fila es un botón
                    que despliega debajo su lista, sangrada. El contenido
                    cerrado lleva `inert`: no se ve, no se enfoca y los
                    lectores de pantalla no lo leen. */}
                <ul className={styles.listaItems}>
                  {[
                    { clave: "idiomas" as const, etiqueta: "Por idioma" },
                    { clave: "equipos" as const, etiqueta: "Por equipo" },
                  ].map((a) => {
                    const abiertoA = acordeon === a.clave;
                    const id = `${idAcordeon}-${a.clave}`;
                    return (
                      <li key={a.clave}>
                        <button
                          type="button"
                          className={`${styles.listaBoton} ${styles.acordeonBoton}`}
                          aria-expanded={abiertoA}
                          aria-controls={id}
                          onClick={() => setAcordeon(abiertoA ? null : a.clave)}
                        >
                          {a.etiqueta}
                        </button>
                        <div
                          id={id}
                          className={styles.acordeonPanel}
                          data-abierto={abiertoA ? "si" : "no"}
                          inert={!abiertoA}
                        >
                          <div className={styles.acordeonInterior}>
                            <ul className={styles.acordeonLista}>
                              {a.clave === "idiomas" ? (
                                <>
                                  {ENLACES_IDIOMAS.map((e) => (
                                    <li key={e.ruta}>
                                      <Link
                                        className={styles.panelEnlace}
                                        href={e.ruta}
                                        onClick={cerrar}
                                      >
                                        <span className={styles.panelEnlaceTexto}>
                                          {/* Decorativa: el nombre del idioma va al lado. */}
                                          <img
                                            className={styles.panelBandera}
                                            src={`/images/banderas/${e.bandera}.svg`}
                                            alt=""
                                            width="20"
                                            height="20"
                                            loading="lazy"
                                          />
                                          {e.nombre}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                                  <li>
                                    <Link
                                      className={`${styles.panelEnlace} ${styles.panelEnlaceFlecha}`}
                                      href={ENLACE_INDICE_IDIOMAS.ruta}
                                      onClick={cerrar}
                                    >
                                      {ENLACE_INDICE_IDIOMAS.nombre}
                                    </Link>
                                  </li>
                                </>
                              ) : (
                                ENLACES_EQUIPOS.map((e) => (
                                  <li key={e.ruta}>
                                    <Link
                                      className={styles.panelEnlace}
                                      href={e.ruta}
                                      onClick={cerrar}
                                    >
                                      <span className={styles.panelEnlaceTexto}>
                                        <span className={styles.panelIcono} aria-hidden="true">
                                          <Icono nombre={e.icono} />
                                        </span>
                                        {e.nombre}
                                      </span>
                                    </Link>
                                  </li>
                                ))
                              )}
                            </ul>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <TarjetaDiagnostico compacta alElegir={cerrar} />
              </>
            ) : (
              <>
                {/* Los enlaces de Recursos cierran el panel al pulsarlos: los
                    temas llevan a /blog/ con otra query y, desde el propio
                    blog, la ruta no cambia y el cierre al navegar no salta. */}
                {/* La guía: la tarjeta de vidrio rosa del mega menú, compacta. */}
                <Link
                  className={`${styles.panelTarjeta} ${styles.panelGuia} sp-vidrio-rosa`}
                  href={GUIA_RECURSOS.ruta}
                  onClick={cerrar}
                >
                  <span className={styles.panelTarjetaEtiqueta}>
                    {GUIA_RECURSOS.antetitulo}
                    <span className={styles.oculto}>: </span>
                  </span>
                  <span className={styles.panelTarjetaTitulo}>{GUIA_RECURSOS.titulo}</span>
                  <span className={styles.panelTarjetaTexto}>{GUIA_RECURSOS.texto}</span>
                  <span className={styles.panelTarjetaAccion}>
                    {GUIA_RECURSOS.accion} <span aria-hidden="true">→</span>
                  </span>
                </Link>
                <ul className={styles.listaItems}>
                  {TEMAS_RECURSOS.map((t) => (
                    <li key={t.ruta}>
                      <Link className={styles.panelEnlace} href={t.ruta} onClick={cerrar}>
                        <span className={styles.panelEnlaceTexto}>
                          <span className={styles.panelIcono} aria-hidden="true">
                            <Icono nombre={t.icono} />
                          </span>
                          {t.nombre}
                        </span>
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
                <TarjetaDiagnostico compacta alElegir={cerrar} />
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

