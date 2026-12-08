/* Filtros de /convocatorias/ y /convocatorias/<categoría>/ (páginas generadas por el bot).
   GENERADO por el bot (web.py, desde web_estatico/convocatorias.js): no lo edites en la web.
   Sin JavaScript se ven todas. Los filtros quedan en la URL:
   ?categoria=sanidad&provincia=sevilla&q=enfermero&abiertas=1 */
(function () {
  var filtros = document.getElementById("filtros");
  var lista = document.getElementById("lista");
  if (!filtros || !lista) return;
  var chips = filtros.querySelectorAll(".chip");
  var soloAbiertas = document.getElementById("solo-abiertas");
  var buscar = document.getElementById("buscar");
  var provincia = document.getElementById("provincia");
  var estado = document.getElementById("filtros-estado");
  var vacio = document.getElementById("sin-resultados");
  var items = Array.prototype.slice.call(lista.querySelectorAll(".conv-item"));

  // Sin tildes ni mayúsculas: «tecnico» encuentra «Técnico/a».
  function normalizar(t) {
    return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  var textos = items.map(function (li) { return normalizar(li.textContent); });

  var params = new URLSearchParams(location.search);
  var actual = (params.get("categoria") || "").replace(/[^a-z0-9-]/g, "");
  if (!chips.length || !filtros.querySelector('.chip[data-filtro="' + actual + '"]')) actual = "";
  soloAbiertas.checked = params.get("abiertas") === "1";
  if (buscar) buscar.value = params.get("q") || "";
  if (provincia) {
    provincia.value = params.get("provincia") || "";
    if (provincia.selectedIndex < 0) provincia.value = "";
  }

  function aplicar() {
    var palabras = normalizar(buscar ? buscar.value : "").split(/\s+/).filter(Boolean);
    var prov = provincia ? provincia.value : "";
    var visibles = 0;
    items.forEach(function (li, i) {
      var cats = " " + li.getAttribute("data-cat") + " ";
      var ok = (!actual || cats.indexOf(" " + actual + " ") !== -1) &&
               (!prov || li.getAttribute("data-prov") === prov) &&
               (!soloAbiertas.checked || li.getAttribute("data-plazo") === "abierto") &&
               palabras.every(function (p) { return textos[i].indexOf(p) !== -1; });
      li.hidden = !ok;
      if (ok) visibles++;
    });
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-filtro") === actual)); });
    vacio.hidden = visibles > 0;
    estado.textContent = visibles === 1 ? "1 convocatoria" : visibles + " convocatorias";
    var p = new URLSearchParams();
    if (actual) p.set("categoria", actual);
    if (prov) p.set("provincia", prov);
    if (buscar && buscar.value.trim()) p.set("q", buscar.value.trim());
    if (soloAbiertas.checked) p.set("abiertas", "1");
    var q = p.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q : ""));
  }

  chips.forEach(function (c) {
    c.addEventListener("click", function () { actual = c.getAttribute("data-filtro"); aplicar(); });
  });
  soloAbiertas.addEventListener("change", aplicar);
  if (buscar) buscar.addEventListener("input", aplicar);
  if (provincia) provincia.addEventListener("change", aplicar);
  filtros.hidden = false;
  aplicar();
})();
