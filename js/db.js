// IndexedDB: base "coolcenter", almacén "usuarios" (clave: email)
const DB = new Promise((res, rej) => {
  const r = indexedDB.open("coolcenter", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("usuarios", { keyPath: "email" });
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const tx = async (modo, fn) => {
  const d = await DB;
  return new Promise((res, rej) => {
    const q = fn(d.transaction("usuarios", modo).objectStore("usuarios"));
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
  });
};
const getU = email => tx("readonly", s => s.get(email));
const addU = user => tx("readwrite", s => s.add(user));
// Encripta la contraseña con SHA-256 (nunca se guarda en texto plano)
const hash = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))]
  .map(b => b.toString(16).padStart(2, "0")).join("");
