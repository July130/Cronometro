/* ============================================================
   script.js
   ============================================================ */
"use strict";

/* ============================================================
   CLASE CRONOMETRO
   - Cuenta desde 00:00 hasta el tiempo límite ingresado
   - Muestra "Ejecutando..." al iniciar, "En Pausa" al terminar
   ============================================================ */
class Cronometro {
  /**
   * @param {string} displayId  - ID del div .led
   * @param {string} pausaId    - ID del span "En Pausa"
   * @param {string} execId     - ID del span "Ejecutando..."
   * @param {number} limite     - Tiempo máximo en segundos
   */
  constructor(displayId, pausaId, execId, limite) {
    this.display   = document.getElementById(displayId);
    this.spanPausa = document.getElementById(pausaId);
    this.spanExec  = document.getElementById(execId);
    this.limite    = limite;
    this.actual    = 0;
    this.timer     = null;
  }

  /* Convierte segundos a "MM:SS" */
  static fmt(s) {
    return String(Math.floor(s / 60)).padStart(2, "0")
      + ":" +
      String(s % 60).padStart(2, "0");
  }

  /* Muestra solo el mensaje correcto */
  _setEstado(estado) {
    if (estado === "ejecutando") {
      this.spanPausa.classList.remove("show");
      this.spanExec.classList.add("show");
      this.display.classList.add("corriendo");
    } else {
      this.spanExec.classList.remove("show");
      this.spanPausa.classList.add("show");
      this.display.classList.remove("corriendo");
    }
  }

  /* Inicia el conteo */
  iniciar() {
    if (this.timer) return;          // ya corre
    if (this.limite <= 0) return;    // sin tiempo

    this.actual = 0;
    this.display.textContent = Cronometro.fmt(0);
    this._setEstado("ejecutando");

    this.timer = setInterval(() => {
      this.actual++;
      this.display.textContent = Cronometro.fmt(this.actual);

      if (this.actual >= this.limite) {
        this._detener();
      }
    }, 1000);
  }

  /* Detiene y muestra "En Pausa" */
  _detener() {
    clearInterval(this.timer);
    this.timer = null;
    this._setEstado("pausa");
  }

  /* Reinicia completamente */
  resetear() {
    this._detener();
    this.actual = 0;
    this.display.textContent = "00:00";
  }
}


/* ============================================================
   UTILIDAD — Lee MM y SS de dos inputs y devuelve segundos
   ============================================================ */
function leerSegundos(idMin, idSeg) {
  const mm = Math.max(0, parseInt(document.getElementById(idMin).value, 10) || 0);
  const ss = Math.max(0, Math.min(59, parseInt(document.getElementById(idSeg).value, 10) || 0));
  return mm * 60 + ss;
}


/* ============================================================
   WEB 1
   El usuario ingresa UN tiempo → los DOS cronómetros
   cuentan exactamente hasta ese tiempo.
   ============================================================ */
let c1a = null, c1b = null;

function iniciarWeb1() {
  const total = leerSegundos("w1-min", "w1-seg");

  if (total === 0) {
    alert("Ingresa un tiempo mayor a 00:00.");
    return;
  }

  // Reiniciar si ya existían
  if (c1a) c1a.resetear();
  if (c1b) c1b.resetear();

  // Crear con el mismo tiempo
  c1a = new Cronometro("d1a", "p1a", "e1a", total);
  c1b = new Cronometro("d1b", "p1b", "e1b", total);

  c1a.iniciar();
  c1b.iniciar();

  // Bloquear botón hasta que terminen
  const btn = document.getElementById("btn-w1");
  btn.disabled = true;
  setTimeout(() => { btn.disabled = false; }, total * 1000 + 300);
}


/* ============================================================
   WEB 2
   Cada cronómetro tiene su PROPIO tiempo ingresado por el usuario.
   Un solo botón play inicia los TRES al mismo tiempo.
   ============================================================ */
let c2a = null, c2b = null, c2c = null;

function iniciarWeb2() {
  const tA = leerSegundos("w2a-min", "w2a-seg");
  const tB = leerSegundos("w2b-min", "w2b-seg");
  const tC = leerSegundos("w2c-min", "w2c-seg");

  if (tA === 0 && tB === 0 && tC === 0) {
    alert("Ingresa al menos un tiempo mayor a 00:00.");
    return;
  }

  // Reiniciar si ya existían
  if (c2a) c2a.resetear();
  if (c2b) c2b.resetear();
  if (c2c) c2c.resetear();

  // Crear cada uno con su propio tiempo
  c2a = new Cronometro("d2a", "p2a", "e2a", tA);
  c2b = new Cronometro("d2b", "p2b", "e2b", tB);
  c2c = new Cronometro("d2c", "p2c", "e2c", tC);

  // Iniciar los tres
  c2a.iniciar();
  c2b.iniciar();
  c2c.iniciar();

  // Bloquear hasta que el más largo termine
  const maximo = Math.max(tA, tB, tC);
  const btn = document.getElementById("btn-w2");
  btn.disabled = true;
  setTimeout(() => { btn.disabled = false; }, maximo * 1000 + 300);
}