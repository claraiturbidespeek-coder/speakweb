"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, FormEvent, MouseEvent } from "react";
import { usePathname } from "next/navigation";
import Icono from "@/app/components/Icono";
import CampoIdioma from "./CampoIdioma";
import CampoTelefono, { telefonoInternacional } from "./CampoTelefono";
import styles from "./ModalContacto.module.css";
import {
  enviarLead,
  idiomaDeRuta,
  NO_ESPECIFICADO,
  recogerAtribucion,
  type PayloadLead,
} from "@/lib/atribucion";
import {
  leerObref,
  leerOppref,
  medirLeadOpenAI,
  nuevoIdEvento,
} from "@/lib/pixelOpenAI";

// Evento propio, distinto del conversion_whatsapp del flotante: este clic llega
// después de un lead ya registrado y no debe contarse como otra conversión.
const CONTACTO_WHATSAPP = "https://wa.me/525585265520";
function registrarWhatsappPostLead() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "whatsapp_post_lead" });
}

/* Modal de contacto del sitio. Uno solo, montado por ProveedorContacto.

   Es un <dialog> abierto con showModal(), y esa decisión es la que resuelve la
   accesibilidad: el navegador atrapa el foco dentro, cierra con Escape, deja
   inerte el fondo y devuelve el foco al botón que lo abrió. Lo único que hay
   que escribir a mano es el cierre al hacer clic fuera.

   Todos los caminos de cierre —Escape, clic fuera, la cruz— pasan por close(),
   así que el evento `close` es el único sitio donde se restaura el scroll y se
   avisa al proveedor.

   UN SOLO PASO. Todos los campos en una pantalla, por filas: nombre; correo y
   teléfono; empresa y puesto; idioma (si aplica) y número de personas. El
   componente no se desmonta al cerrar, así que lo escrito sobrevive a cerrar
   y reabrir.

   IDIOMA. En las seis páginas de idioma (/idioma/<idioma>-para-empresas/, con
   o sin #landing) el idioma es el de la página: no se pregunta y viaja en un
   campo oculto. En el resto se pregunta con el select de CampoIdioma,
   obligatorio, que es también el que declara `idioma` al WebMCP; un botón con
   idioma asignado lo deja preseleccionado.

   PERSONAS. Un select, como el de idioma: campo real del formulario, así que
   el WebMCP lo declara y un agente lo puede llenar. Ya no
   hay campo de mensaje: el rango viaja en `mensaje` como «Colaboradores: …»,
   que es como llegaba a Kommo y al correo. */

const ESTADO_INICIAL = { enviando: false, error: false, exito: false };

/* Los textos que cambian según la página. El sitio pide cotización; en
   /diagnostico/ el modal pide el diagnóstico sin costo, lo abra el botón que
   lo abra. Los campos y el envío son los mismos. `preguntaContacto` es el
   subtítulo sobre los datos de contacto: solo lo lleva el diagnóstico.
   `herramienta` y `descripcionHerramienta` son el nombre y la descripción que
   el formulario declara a los asistentes de IA (WebMCP); `nombreParametro`, la
   del campo de nombre, que también hablaba de cotización. */
const TEXTOS_COTIZACION = {
  titulo: "Solicite una Cotización",
  subtitulo: "Un asesor se pondrá en contacto en menos de 24 horas hábiles.",
  enviar: "Solicite Cotización",
  exito: "Nuestro equipo está atendiendo su solicitud. Le contactaremos muy pronto.",
  preguntaContacto: null as string | null,
  herramienta: "solicitar_cotizacion",
  descripcionHerramienta:
    "Solicite cotización de capacitación en idiomas para su empresa con S-Peak: idioma, número de personas y datos de contacto. Un asesor se pondrá en contacto en menos de 24 horas hábiles. Una persona revisa y confirma el envío.",
  nombreParametro: "Nombre y apellido de la persona que solicita la cotización.",
};

const TEXTOS_DIAGNOSTICO = {
  titulo: "Solicite su diagnóstico sin costo",
  subtitulo:
    "Le escribimos en menos de 24 horas hábiles para definir el idioma y enviarle los accesos para su equipo.",
  enviar: "Solicitar diagnóstico",
  exito:
    "Recibimos su solicitud. Le escribimos en menos de 24 horas hábiles para enviarle los accesos para su equipo.",
  preguntaContacto: "¿A quién le enviamos los accesos para su equipo?" as string | null,
  herramienta: "solicitar_diagnostico",
  descripcionHerramienta:
    "Solicite un diagnóstico de nivel de idioma sin costo para el equipo de su empresa con S-Peak: idioma, número de personas y datos de contacto. Cada colaborador presenta un examen en línea; le escribimos en menos de 24 horas hábiles para definir el idioma y enviarle los accesos para su equipo. Una persona revisa y confirma el envío.",
  nombreParametro: "Nombre y apellido de la persona que solicita el diagnóstico.",
};

const RANGOS_COLABORADORES = ["1 a 10", "11 a 50", "51 a 200", "Más de 200"];

const CAMPOS_CONTACTO = ["nombre", "empresa", "correo"] as const;
type CampoContacto = (typeof CAMPOS_CONTACTO)[number];

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Dominios mal escritos que se repiten en los leads. Solo se sugiere la
   corrección: el visitante decide si la toma. */
const DOMINIOS_CORREGIDOS: Record<string, string> = {
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "yahoo.con": "yahoo.com",
  "yaho.com": "yahoo.com",
};

function sugerirCorreo(valor: string): string {
  const arroba = valor.lastIndexOf("@");
  if (arroba < 1) return "";
  const dominio = valor.slice(arroba + 1).toLowerCase();
  const corregido =
    DOMINIOS_CORREGIDOS[dominio] ??
    (dominio.endsWith(".con") ? dominio.slice(0, -4) + ".com" : "");
  return corregido ? valor.slice(0, arroba + 1) + corregido : "";
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export default function ModalContacto({
  abierto,
  idiomaBoton,
  alCerrar,
}: {
  abierto: boolean;
  idiomaBoton: string | null;
  alCerrar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const [estado, setEstado] = useState(ESTADO_INICIAL);
  const ruta = usePathname();
  const textos = ruta.startsWith("/diagnostico") ? TEXTOS_DIAGNOSTICO : TEXTOS_COTIZACION;

  /* El idioma de la página, si es una de las seis de idioma. Entonces no se
     pregunta: viaja oculto. */
  const idiomaPagina = idiomaDeRuta(ruta);
  const idiomaOculto = idiomaPagina !== NO_ESPECIFICADO;

  // El idioma elegido en el select (o el que trajo un botón con idioma).
  const [idioma, setIdioma] = useState("");
  const [colaboradores, setColaboradores] = useState("");
  const [faltaIdioma, setFaltaIdioma] = useState(false);
  const [faltanColaboradores, setFaltanColaboradores] = useState(false);
  const [errores, setErrores] = useState<Partial<Record<CampoContacto, string>>>({});
  const [sugerencia, setSugerencia] = useState("");
  /* El último idioma de botón que se aplicó. Si al reabrir sigue siendo el
     mismo, no se vuelve a imponer: respeta lo que el visitante eligió
     después. `undefined` es que todavía no se ha aplicado ninguno. */
  const [presetAplicado, setPresetAplicado] = useState<string | null | undefined>(
    undefined
  );
  const [abiertoPrevio, setAbiertoPrevio] = useState(abierto);
  // Campos en los que ya se escribió: solo esos se validan al salir.
  const tocados = useRef(new Set<string>());

  /* Al abrir, el idioma del botón, si lo trae, preseleccionado en el select.
     Se ajusta durante el render y no en un efecto, para no pintar un cuadro
     con el select vacío. En las páginas de idioma no hace falta: va oculto. */
  if (abierto !== abiertoPrevio) {
    setAbiertoPrevio(abierto);
    if (abierto && !idiomaOculto && idiomaBoton !== presetAplicado) {
      setPresetAplicado(idiomaBoton);
      if (idiomaBoton) {
        setIdioma(idiomaBoton);
        setFaltaIdioma(false);
      }
    }
  }

  // Abrir. Se restablece el estado por si se reabre después de un envío.
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierto && !d.open) {
      setEstado(ESTADO_INICIAL);
      d.showModal();
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else if (!abierto && d.open) {
      d.close();
    }
  }, [abierto]);

  /* Foco al abrir: el primer campo con error si lo hay, si no el primer
     control del formulario. El foco natural sería la cruz de cerrar. */
  useEffect(() => {
    const form = formulario.current;
    if (!abierto || !dialogo.current?.open || !form) return;
    const destino =
      form.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      form.querySelector<HTMLElement>("select, input:not([type=hidden]):not(.sp-trampa)");
    destino?.focus();
  }, [abierto]);

  /* El select refleja siempre el idioma del estado. Hace falta por dos casos:
     CampoIdioma remonta el select al navegar (llega vacío) y un botón con
     idioma asignado lo impone. El otro sentido lo cubre alEscribir: el cambio
     del select, sea de una persona o de un agente por el WebMCP, entra al
     estado. */
  useLayoutEffect(() => {
    const campo = formulario.current?.elements.namedItem("idioma");
    if (campo instanceof HTMLSelectElement && campo.value !== idioma) {
      campo.value = idioma;
    }
  }, [idioma, ruta, estado.exito]);

  // Cerrar: un solo sitio, sea quien sea quien lo haya provocado.
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    const alCerrarNativo = () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      alCerrar();
    };
    d.addEventListener("close", alCerrarNativo);
    return () => d.removeEventListener("close", alCerrarNativo);
  }, [alCerrar]);

  const valorDe = (nombre: string): string => {
    const campo = formulario.current?.elements.namedItem(nombre);
    return campo && "value" in campo ? String(campo.value).trim() : "";
  };

  /* Si ya hay algo capturado, el clic fuera no cierra: un clic de más no debe
     tirar lo escrito. Quedan la cruz y Escape. Un idioma impuesto por la
     página o por el botón no cuenta como capturado. */
  const hayAlgoCapturado = () =>
    Boolean(colaboradores) ||
    (!idiomaOculto && Boolean(idioma) && idioma !== presetAplicado) ||
    ["nombre", "empresa", "correo", "telefono", "puesto"].some(
      (nombre) => valorDe(nombre) !== ""
    );

  // Clic fuera: el destino es el propio <dialog> cuando se pincha su relleno.
  const alHacerClic = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogo.current && (estado.exito || !hayAlgoCapturado())) {
      dialogo.current?.close();
    }
  };

  const validarCampo = (nombre: CampoContacto): string => {
    const valor = valorDe(nombre);
    if (nombre === "nombre") return valor ? "" : "Escriba su nombre y apellido.";
    if (nombre === "empresa") return valor ? "" : "Escriba el nombre de su empresa.";
    if (!valor) return "Escriba su correo electrónico.";
    return FORMATO_CORREO.test(valor)
      ? ""
      : "Revise el correo: debe tener la forma nombre@empresa.com.";
  };

  const esCampoContacto = (nombre: string): nombre is CampoContacto =>
    (CAMPOS_CONTACTO as readonly string[]).includes(nombre);

  // Los errores aparecen al salir del campo, nunca mientras se escribe.
  const alSalirDeCampo = (e: FocusEvent<HTMLFormElement>) => {
    const objetivo = e.target;
    if (!(objetivo instanceof HTMLInputElement)) return;
    const nombre = objetivo.name;
    if (!esCampoContacto(nombre) || !tocados.current.has(nombre)) return;
    setErrores((previos) => ({ ...previos, [nombre]: validarCampo(nombre) }));
    if (nombre === "correo") setSugerencia(sugerirCorreo(valorDe("correo")));
  };

  // Mientras se escribe solo se retira un error que ya quedó resuelto.
  const alEscribir = (e: FormEvent<HTMLFormElement>) => {
    const objetivo = e.target;
    if (!(objetivo instanceof HTMLInputElement || objetivo instanceof HTMLSelectElement)) {
      return;
    }
    const nombre = objetivo.name;
    if (nombre === "idioma") {
      setIdioma(objetivo.value);
      if (objetivo.value) setFaltaIdioma(false);
      return;
    }
    if (nombre === "colaboradores") {
      setColaboradores(objetivo.value);
      setFaltanColaboradores(false);
      return;
    }
    tocados.current.add(nombre);
    if (nombre === "correo") setSugerencia("");
    if (esCampoContacto(nombre) && errores[nombre] && !validarCampo(nombre)) {
      setErrores((previos) => ({ ...previos, [nombre]: "" }));
    }
  };

  const aplicarSugerencia = () => {
    const campo = formulario.current?.elements.namedItem("correo");
    if (campo instanceof HTMLInputElement) {
      campo.value = sugerencia;
      campo.focus();
    }
    setSugerencia("");
    setErrores((previos) => ({ ...previos, correo: validarCampo("correo") }));
  };

  const alEnviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formulario.current;
    if (!form || estado.enviando) return;

    const datos = new FormData(form);
    const texto = (clave: string) => (datos.get(clave)?.toString() ?? "").trim();

    /* Todo se revisa a la vez, en el orden de la pantalla, y el foco va al
       primero que falte. Lo mismo para un envío de una persona que de un
       agente por el WebMCP. */
    const idiomaElegido = idiomaOculto ? idiomaPagina : texto("idioma");
    const rango = texto("colaboradores");
    const nuevos: Partial<Record<CampoContacto, string>> = {};
    for (const nombre of CAMPOS_CONTACTO) {
      const mensaje = validarCampo(nombre);
      if (mensaje) nuevos[nombre] = mensaje;
    }
    setFaltaIdioma(!idiomaElegido);
    setFaltanColaboradores(!rango);
    setErrores(nuevos);
    // El primero que falte, en el orden de la pantalla.
    const faltantes = [
      nuevos.nombre && "nombre",
      nuevos.correo && "correo",
      nuevos.empresa && "empresa",
      !idiomaElegido && "idioma",
      !rango && "colaboradores",
    ].filter(Boolean) as string[];
    const primero = faltantes.length ? form.elements.namedItem(faltantes[0]) : null;
    if (primero) {
      if (primero instanceof HTMLElement) primero.focus();
      return;
    }

    // Uno por envío: viaja en el payload y en el píxel, para deduplicar.
    const idEvento = nuevoIdEvento();

    const payload: PayloadLead = {
      nombre: texto("nombre"),
      empresa: texto("empresa"),
      correo: texto("correo"),
      telefono: telefonoInternacional(form.elements.namedItem("telefono")),
      puesto: texto("puesto"),
      /* Ya no hay campo de mensaje: el rango de personas viaja aquí, con el
         mismo texto con que llegaba antes a la nota de Kommo y al correo. */
      mensaje: `Colaboradores: ${rango}.`,
      sitio_web: texto("sitio_web"),
      recibir_novedades: texto("recibir_novedades"),
      origen: "Formulario principal",
      event_id: idEvento,
      obref: leerObref(),
      oppref: leerOppref(),
      /* La marca del diagnóstico, con el mismo criterio que los textos: el
         modal abierto en /diagnostico/. El endpoint la convierte en la
         etiqueta «Diagnóstico» de Kommo. */
      ...(textos === TEXTOS_DIAGNOSTICO ? { formulario: "diagnostico" as const } : {}),
      ...recogerAtribucion(idiomaElegido),
    };

    setEstado({ enviando: true, error: false, exito: false });
    try {
      await enviarLead(payload);
      form.reset();
      // El siguiente formulario empieza de cero.
      setIdioma("");
      setColaboradores("");
      setFaltaIdioma(false);
      setFaltanColaboradores(false);
      setErrores({});
      setSugerencia("");
      setPresetAplicado(undefined);
      tocados.current.clear();
      setEstado({ enviando: false, error: false, exito: true });
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "lead_formulario_principal" });
      medirLeadOpenAI(idEvento);
    } catch {
      setEstado({ enviando: false, error: true, exito: false });
    }
  };

  // Atributos de accesibilidad y mensaje de error de un campo de contacto.
  const conError = (nombre: CampoContacto) => ({
    "aria-invalid": errores[nombre] ? true : undefined,
    "aria-describedby": errores[nombre] ? `contacto-${nombre}-error` : undefined,
  });
  const mensajeError = (nombre: CampoContacto) =>
    errores[nombre] ? (
      <p id={`contacto-${nombre}-error`} className={styles.error}>
        {errores[nombre]}
      </p>
    ) : null;

  return (
    <dialog
      ref={dialogo}
      className={`sp-modal-overlay ${styles.overlay}`}
      aria-labelledby="modal-contacto-titulo"
      // Lenis detenido cancela los gestos de scroll fuera de un elemento con
      // este atributo: sin él, en un teléfono el formulario no se desplazaba.
      // Ver MenuCompleto.tsx.
      data-lenis-prevent
      onClick={alHacerClic}
    >
      <div className={`sp-modal ${styles.modal}`}>
        {estado.exito ? (
          <div className="sp-form-exito" role="status" aria-live="polite">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1b7a3d"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="sp-form-exito-check"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="11" />
              <path d="M7 12.5l3.5 3.5L17 9" />
            </svg>
            <h3 id="modal-contacto-titulo">¡Solicitud enviada!</h3>
            <p>{textos.exito}</p>
            <p className="sp-form-exito-prisa">
              ¿Tiene prisa? Le atendemos de inmediato.
            </p>
            <a
              className="sp-btn sp-btn--whatsapp"
              href={CONTACTO_WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              onClick={registrarWhatsappPostLead}
            >
              <span className="sp-icono sp-icono--sm">
                <Icono nombre="whatsapp" />
              </span>
              Escríbanos por WhatsApp
            </a>
          </div>
        ) : (
          <>
            <div className={styles.cabecera}>
              <div>
                <h2 id="modal-contacto-titulo" className={styles.titulo}>
                  {textos.titulo}
                </h2>
                <p className={styles.subtitulo}>{textos.subtitulo}</p>
              </div>
              <button
                className={`sp-modal-cerrar ${styles.cerrar}`}
                type="button"
                onClick={() => dialogo.current?.close()}
                aria-label="Cerrar"
              >
                &times;
              </button>
            </div>

            <form
              ref={formulario}
              className={`sp-form ${styles.form}`}
              onSubmit={alEnviar}
              onBlur={alSalirDeCampo}
              onChange={alEscribir}
              noValidate
              toolname={textos.herramienta}
              tooldescription={textos.descripcionHerramienta}
            >
              {/* Cuerpo: lo único que hace scroll. */}
              <div className={styles.cuerpo}>
                {textos.preguntaContacto && (
                  <h3 className={styles.pregunta}>{textos.preguntaContacto}</h3>
                )}

                {/* Idioma oculto en las páginas de idioma: no se pregunta. */}
                {idiomaOculto && <input type="hidden" name="idioma" value={idiomaPagina} />}

                {/* En escritorio, por filas: nombre; correo y teléfono; empresa
                    y puesto; idioma y personas. En celular, una columna en el
                    mismo orden, que es el del DOM. */}
                <div className={styles.campos}>
                  <div className={`sp-form-group ${styles.anchoCompleto}`}>
                    <label htmlFor="contactoNombre">Nombre y apellido *</label>
                    <input
                      type="text"
                      id="contactoNombre"
                      name="nombre"
                      toolparamdescription={textos.nombreParametro}
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      {...conError("nombre")}
                    />
                    {mensajeError("nombre")}
                  </div>
                  <div className="sp-form-group">
                    <label htmlFor="contactoCorreo">Correo electrónico *</label>
                    <input
                      type="email"
                      id="contactoCorreo"
                      name="correo"
                      toolparamdescription="Correo electrónico de contacto."
                      autoComplete="email"
                      enterKeyHint="next"
                      required
                      {...conError("correo")}
                    />
                    {(errores.correo || sugerencia) && (
                      <div>
                        {mensajeError("correo")}
                        {sugerencia && (
                          <p className={styles.sugerencia}>
                            ¿Quiso decir{" "}
                            <button
                              type="button"
                              className={styles.enlace}
                              onClick={aplicarSugerencia}
                            >
                              {sugerencia}
                            </button>
                            ?
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="sp-form-group">
                    <label htmlFor="contactoTelefono">
                      Teléfono <span className={styles.opcional}>(opcional)</span>
                    </label>
                    <CampoTelefono
                      id="contactoTelefono"
                      activo={abierto}
                      toolparamdescription="Teléfono de contacto. Opcional."
                      enterKeyHint="next"
                    />
                  </div>
                  <div className="sp-form-group">
                    <label htmlFor="contactoEmpresa">Empresa *</label>
                    <input
                      type="text"
                      id="contactoEmpresa"
                      name="empresa"
                      toolparamdescription="Nombre de la empresa que solicita la capacitación."
                      autoComplete="organization"
                      enterKeyHint="next"
                      required
                      {...conError("empresa")}
                    />
                    {mensajeError("empresa")}
                  </div>
                  <div className="sp-form-group">
                    <label htmlFor="contactoPuesto">
                      Puesto que desempeña{" "}
                      <span className={styles.opcional}>(opcional)</span>
                    </label>
                    <input
                      type="text"
                      id="contactoPuesto"
                      name="puesto"
                      toolparamdescription="Puesto que desempeña la persona en la empresa. Opcional."
                      autoComplete="organization-title"
                      enterKeyHint="next"
                    />
                  </div>
                  {!idiomaOculto && (
                    <CampoIdioma id="contactoIdioma">
                      {faltaIdioma && (
                        <p className={styles.error}>Elija el idioma que le interesa.</p>
                      )}
                    </CampoIdioma>
                  )}
                  {/* Sin idioma al lado, las personas ocupan la fila entera. */}
                  <div
                    className={`sp-form-group${idiomaOculto ? ` ${styles.anchoCompleto}` : ""}`}
                  >
                    <label htmlFor="contactoColaboradores">
                      ¿Cuántas personas capacitaremos? *
                    </label>
                    <select
                      id="contactoColaboradores"
                      name="colaboradores"
                      required
                      defaultValue=""
                      toolparamdescription={`Cuántas personas tomarían la capacitación. Opciones: ${RANGOS_COLABORADORES.join(", ")}.`}
                      aria-invalid={faltanColaboradores || undefined}
                    >
                      <option value="" disabled>
                        Seleccione una opción
                      </option>
                      {RANGOS_COLABORADORES.map((rango) => (
                        <option key={rango} value={rango}>
                          {rango}
                        </option>
                      ))}
                    </select>
                    {faltanColaboradores && (
                      <p className={styles.error}>Elija cuántas personas la tomarían.</p>
                    )}
                  </div>
                </div>

                <p
                  className={`sp-form-estado${estado.error ? " is-error" : ""}`}
                  role="status"
                  aria-live="polite"
                  hidden={!estado.enviando && !estado.error}
                >
                  {estado.enviando
                    ? "Enviando su solicitud…"
                    : estado.error
                      ? "No pudimos enviar su solicitud. Inténtelo de nuevo o escríbanos por WhatsApp."
                      : ""}
                </p>

                <p className="sp-form-nota">
                  Al enviar acepto recibir comunicaciones de <strong>S-Peak</strong>.
                  Consulte nuestro{" "}
                  <a
                    href="/aviso-de-privacidad/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--color-muted)", textDecoration: "underline" }}
                  >
                    Aviso de privacidad
                  </a>
                  .
                </p>

                {/* Campo trampa: invisible para una persona, irresistible para un
                    bot que rellena todo lo que encuentra. Si llega con contenido,
                    /api/lead/ descarta el envío. No lleva label ni entra en el
                    tabulador a propósito. */}
                <input
                  type="text"
                  name="sitio_web"
                  className="sp-trampa"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                {/* Casilla trampa: la misma idea en casilla. Una persona no puede
                    marcarla —fuera de pantalla, fuera del tabulador y oculta al
                    lector de pantalla—; un bot que marca todo lo que encuentra,
                    sí. Si llega marcada, /api/lead/ descarta el envío. */}
                <input
                  type="checkbox"
                  name="recibir_novedades"
                  value="si"
                  className="sp-trampa"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
              </div>

              {/* Pie fijo: la nota a la izquierda y el envío a la derecha. */}
              <div className={styles.pie}>
                <p className={styles.pieNota}>Le toma menos de un minuto.</p>
                <button
                  className={`sp-btn sp-btn--rojo ${styles.enviar}`}
                  type="submit"
                  disabled={estado.enviando}
                >
                  {estado.enviando ? "Enviando…" : textos.enviar}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
