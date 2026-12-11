/* Portada (index.html): línea «Actualizado…» (con la fecha del último BOE y el número
   de convocatorias abiertas), enlace a las abiertas
   y pestañas de «Hoy en el BOE». Lee lo que escribe el bot entre las marcas
   CONVOCATORIAS de index.html; sin JavaScript se ve todo sin pestañas. */
(function () {
  function iniciar() {
    var nota = document.querySelector(".conv-actualizado");

    // «Actualizado hoy con el BOE» (o la fecha del último BOE si no es de hoy).
    // Sin fecha se queda el texto fijo: «Actualizado de lunes a sábado con el BOE del día».
    var linea = document.getElementById("actualizado");
    var contenedor = document.getElementById("actualizado-linea");
    if (linea && nota) {
      var iso = nota.getAttribute("data-fecha");
      if (!iso) { // formato antiguo: «Actualizado con el BOE del dd/mm/aaaa»
        var m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(nota.textContent);
        if (m) iso = m[3] + "-" + m[2] + "-" + m[1];
      }
      if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        var d = new Date();
        var hoy = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        var p = iso.split("-");
        if (iso === hoy) {
          linea.textContent = "Actualizado hoy con el BOE";
          if (contenedor) contenedor.classList.add("actualizado--hoy");
        } else {
          linea.textContent = "Actualizado con el BOE del " + p[2] + "/" + p[1] + "/" + p[0];
        }
      }
    }

    // «· N convocatorias abiertas» junto a la línea de arriba y «Ver las N convocatorias abiertas».
    // Si el bot no da el número (data-abiertas), no se muestra nada.
    var enlace = document.getElementById("ver-abiertas");
    var cifra = document.getElementById("abiertas-portada");
    var n = nota && parseInt(nota.getAttribute("data-abiertas"), 10);
    if (cifra && n > 0) {
      cifra.textContent = " · " + n.toLocaleString("es-ES") + (n === 1 ? " convocatoria abierta" : " convocatorias abiertas");
      cifra.hidden = false;
    }
    if (enlace && n > 0) {
      enlace.textContent = "Ver " + (n === 1 ? "la convocatoria abierta" : "las " + n.toLocaleString("es-ES") + " convocatorias abiertas");
    }

    // Pestañas por categoría
    var lista = document.querySelector(".tabs[role='tablist']");
    if (!lista) return;
    var tabs = Array.prototype.slice.call(lista.querySelectorAll("[role='tab']"));
    var filas = Array.prototype.slice.call(document.querySelectorAll("#hoy-panel .fila"));
    if (tabs.length < 3 || !filas.length) return; // con una sola categoría no hacen falta

    function elegir(tab, foco) {
      var filtro = tab.getAttribute("data-filtro") || "";
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute("aria-selected", String(sel));
        t.tabIndex = sel ? 0 : -1;
      });
      filas.forEach(function (f) {
        var cats = (f.getAttribute("data-cat") || "").split(/\s+/);
        f.hidden = filtro !== "" && cats.indexOf(filtro) < 0;
      });
      if (foco) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { elegir(t, false); });
      t.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = tabs.length - 1;
        if (j === null) return;
        e.preventDefault();
        elegir(tabs[j], true);
      });
    });
    lista.hidden = false;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
