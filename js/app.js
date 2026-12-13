let P = [], cart = JSON.parse(localStorage.cart || "[]");
const $ = s => document.querySelector(s), app = $("#app");
const EM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PH = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Crect width='300' height='200' fill='%23ddd'/%3E%3C/svg%3E";
const money = n => "$" + n.toLocaleString("es-MX") + " MXN";
const user = () => sessionStorage.user;
const toast = (t, ok = true) => Toastify({ text: t, duration: 3000, gravity: "top", position: "right", style: { background: ok ? "#16a34a" : "#dc2626" } }).showToast();
const save = () => { localStorage.cart = JSON.stringify(cart); nav(); };
const cerrar = () => $("#modal").classList.remove("on");
const vacio = d => Object.values(d).some(v => !v.trim());

/* ---------- Navegación ---------- */
function nav() {
  const h = location.hash.slice(1).split("?")[0] || "inicio",
    a = (k, t) => `<a href="#${k}" class="${h == k ? "on" : ""}">${t}</a>`,
    n = cart.reduce((s, c) => s + c.n, 0);
  $("#nav").innerHTML = `<b class="logo">Cool Center</b><nav>${a("inicio", "Inicio")}${a("inventario", "Ver Inventario")}${a("contacto", "Contacto")}</nav>
  <div class="right">${user()
    ? `<span>Hola, ${user()}</span><button class="out" onclick="salir()">Salir</button>`
    : `<a class="btn ${h == "login" ? "" : "out"}" href="#login">Login</a><a class="btn ${h == "registro" ? "" : "out"}" href="#registro">Registro</a>`}
  <a class="btn ${h == "carrito" ? "" : "out"}" href="#carrito">Carrito (${n})</a></div>`;
}
const R = { inicio: vInicio, inventario: vInicio, login: vLogin, registro: vRegistro, contacto: vContacto, carrito: vCarrito };
function route() {
  const h = location.hash.slice(1).split("?")[0] || "inicio";
  cerrar(); nav(); (R[h] || vInicio)(h); scrollTo(0, 0);
}
addEventListener("hashchange", route);
function salir() { sessionStorage.removeItem("user"); toast("Sesión cerrada"); location.hash = "inicio"; route(); }

/* ---------- Inicio / Inventario (búsqueda en tiempo real) ---------- */
function vInicio(h) {
  app.innerHTML = (h == "inicio" ? `<section class="hero"><div><h1>Arma tu setup gamer</h1><p>Los mejores componentes y accesorios al mejor precio</p></div>
  <div><a class="btn" href="#inventario">Ver Inventario</a> <a class="btn out" href="#contacto">Contacto</a></div></section>` : "") +
  `<div class="filtros"><input id="q" placeholder="Buscar componentes...">
  <select id="cat"><option value="">Categorías: Todas</option>${[...new Set(P.map(p => p.categoria))].map(c => `<option>${c}</option>`).join("")}</select>
  <select id="ord"><option value="">Ordenar por: Predeterminado</option><option value="a">Precio: menor a mayor</option><option value="d">Precio: mayor a menor</option></select></div>
  <h2 id="tit"></h2><div class="grid" id="grid"></div>`;
  ["q", "cat", "ord"].forEach(i => $("#" + i).oninput = lista);
  lista();
}
function lista() {
  const q = $("#q").value.toLowerCase(), c = $("#cat").value, o = $("#ord").value;
  const L = P.filter(p => (!c || p.categoria == c) && (p.nombre + " " + p.categoria).toLowerCase().includes(q));
  if (o) L.sort((a, b) => o == "a" ? a.precio - b.precio : b.precio - a.precio);
  $("#tit").textContent = `Catálogo (${L.length} productos)`;
  $("#grid").innerHTML = L.map(p => `<div class="card"><img src="${p.imagen}" onerror="this.onerror=null;this.src=PH"><h3>${p.nombre}</h3><small>${p.categoria}</small><b>${money(p.precio)}</b>
  <div class="row"><button class="out" onclick="detalle(${p.id})">Ver detalles</button><button onclick="add(${p.id})">+ Carrito</button></div></div>`).join("") || "<p>No se encontraron productos.</p>";
}

/* ---------- Detalle del producto ---------- */
function detalle(id) {
  const p = P.find(x => x.id == id);
  $("#modal").innerHTML = `<div class="box"><button class="x out" onclick="cerrar()">✕</button><img src="${p.imagen}" onerror="this.onerror=null;this.src=PH">
  <div><h2>${p.nombre}</h2><h3 class="pr">${money(p.precio)}</h3><p class="ok">Disponibilidad: En existencia (${p.stock} ${p.stock == 1 ? "pieza" : "piezas"})</p>
  <p><b>Descripción:</b> ${p.descripcion}</p><b>Especificaciones:</b><ul>${Object.entries(p.especificaciones).map(([k, v]) => `<li><b>${k}:</b> ${v}</li>`).join("")}</ul>
  <b>Cantidad</b><div class="qty"><button class="out" onclick="this.nextElementSibling.stepDown()">−</button><input id="qd" type="number" value="1" min="1" max="${p.stock}"><button class="out" onclick="this.previousElementSibling.stepUp()">+</button></div>
  <button class="full" onclick="add(${p.id},+$('#qd').value);cerrar()">Agregar al carrito</button>
  <a class="btn out full" href="#contacto?p=${p.id}">Contactar por este producto</a></div></div>`;
  $("#modal").classList.add("on");
}

/* ---------- Carrito ---------- */
function add(id, n = 1) {
  n = Math.max(1, n || 1);
  const p = P.find(x => x.id == id), i = cart.find(x => x.id == id);
  if (i) i.n = Math.min(i.n + n, p.stock); else cart.push({ id, n: Math.min(n, p.stock) });
  save(); toast("Producto agregado al carrito");
}
function cant(id, d) {
  const c = cart.find(x => x.id == id), p = P.find(x => x.id == id);
  c.n = Math.max(1, Math.min(p.stock, c.n + d)); save(); vCarrito();
}
const quitar = id => { cart = cart.filter(c => c.id != id); save(); vCarrito(); toast("Producto eliminado"); };
const vaciar = () => { cart = []; save(); vCarrito(); };
function pagar() {
  if (!user()) { toast("Inicia sesión para finalizar tu compra", 0); return location.hash = "login"; }
  cart = []; save(); vCarrito(); toast("¡Compra realizada con éxito!");
}
function vCarrito() {
  const L = cart.map(c => ({ ...P.find(p => p.id == c.id), n: c.n })), t = L.reduce((s, p) => s + p.precio * p.n, 0);
  app.innerHTML = `<div class="panel"><h2>Tu carrito (${L.length} productos)</h2>${L.length ? `<div class="tw"><table>
  <tr><th>Producto<th>Precio<th>Cantidad<th>Subtotal<th>Quitar
  ${L.map(p => `<tr><td>${p.nombre}<td>${money(p.precio)}<td><button class="out" onclick="cant(${p.id},-1)">−</button> ${p.n} <button class="out" onclick="cant(${p.id},1)">+</button><td>${money(p.precio * p.n)}<td><button class="red" onclick="quitar(${p.id})">X</button>`).join("")}
  </table></div><div class="resumen"><h3>Resumen del pedido</h3><p>Subtotal: ${money(t)}</p><p>Envío: Gratis</p><h3>Total: ${money(t)}</h3><button class="full" onclick="pagar()">Finalizar compra</button></div>` : "<p>Tu carrito está vacío.</p>"}
  <p><a class="btn out" href="#inventario">+ Añadir más productos</a> ${L.length ? `<button class="red" onclick="vaciar()">Vaciar carrito</button>` : ""}</p></div>`;
}

/* ---------- Contacto (mensaje automático según el producto) ---------- */
function vContacto() {
  const id = new URLSearchParams(location.hash.split("?")[1]).get("p"), p = P.find(x => x.id == id);
  app.innerHTML = `<div class="panel"><h2>Contáctanos</h2><small>Los campos con * son obligatorios</small>
  <form id="f" novalidate><label>Nombre completo *<input name="n" placeholder="Ej. Julio Alberto"></label>
  <label>Correo electrónico *<input name="e" type="email" placeholder="correo@ejemplo.com"></label>
  <label>Producto de interés *<input name="p" value="${p ? p.nombre.replace(/"/g, "&quot;") : ""}" placeholder="Producto de interés"></label>
  <label>Mensaje *<textarea name="m" rows="5" placeholder="Mensaje...">${p ? `Hola, me interesa el producto "${p.nombre}". ¿Me pueden enviar más información?` : ""}</textarea></label>
  <div class="row"><button>Enviar mensaje</button><button type="button" class="out" onclick="location.hash='inicio'">Cancelar</button></div></form></div>`;
  $("#f").onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    if (vacio(d)) return toast("Todos los campos son obligatorios", 0);
    if (!EM.test(d.e.trim())) return toast("Correo electrónico no válido", 0);
    toast("Mensaje enviado correctamente"); e.target.reset();
  };
}

/* ---------- Registro ---------- */
function vRegistro() {
  app.innerHTML = `<div class="panel auth"><h2>Crear cuenta</h2><small>Los campos con * son obligatorios</small>
  <form id="f" novalidate><label>Nombre completo *<input name="n" placeholder="Ej. Julio Alberto"></label>
  <label>Correo electrónico *<input name="e" type="email" placeholder="correo@ejemplo.com"></label>
  <label>Contraseña *<input name="p" type="password" placeholder="Ingresa tu contraseña"></label>
  <label>Confirmar contraseña *<input name="c" type="password" placeholder="Confirma tu contraseña"></label>
  <button class="full">Registrarme</button></form><p>¿Ya tienes cuenta? <a href="#login">Inicia sesión</a></p></div>`;
  $("#f").onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), em = d.e.trim().toLowerCase();
    if (vacio(d)) return toast("Todos los campos son obligatorios", 0);
    if (!EM.test(em)) return toast("Correo electrónico no válido", 0);
    if (d.p.length < 6) return toast("La contraseña debe tener al menos 6 caracteres", 0);
    if (d.p != d.c) return toast("Las contraseñas no coinciden", 0);
    if (await getU(em)) return toast("Ese correo ya está registrado", 0);
    await addU({ email: em, nombre: d.n.trim(), pass: await hash(d.p) });
    toast("¡Registro exitoso!"); setTimeout(() => location.hash = "login", 1500);
  };
}

/* ---------- Login ---------- */
function vLogin() {
  app.innerHTML = `<div class="panel auth"><h2>Iniciar sesión</h2><small>Bienvenido de nuevo</small>
  <form id="f" novalidate><label>Correo electrónico *<input name="e" type="email" placeholder="Ingresa tu email"></label>
  <label>Contraseña *<input name="p" type="password" placeholder="Ingresa tu contraseña"></label>
  <button class="full">Iniciar sesión</button></form><p>¿No tienes cuenta? <a href="#registro">Regístrate</a></p></div>`;
  $("#f").onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    if (vacio(d)) return toast("Todos los campos son obligatorios", 0);
    if (!EM.test(d.e.trim())) return toast("Correo electrónico no válido", 0);
    const u = await getU(d.e.trim().toLowerCase());
    if (!u || u.pass != await hash(d.p)) return toast("Correo o contraseña incorrectos", 0);
    sessionStorage.user = u.nombre; toast(`¡Bienvenido, ${u.nombre}!`); location.hash = "inicio";
  };
}

/* ---------- Inicio de la app: carga el JSON (AJAX con fetch) ---------- */
fetch("data/productos.json").then(r => r.json()).then(d => { P = d; route(); })
  .catch(() => app.innerHTML = "<p>No se pudo cargar data/productos.json. Abre el proyecto con el servidor local.</p>");
