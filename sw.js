/* Service worker: toont alleen meldingen. Hij bewaart geen pagina's, dus een nieuwe versie van de app is altijd meteen zichtbaar. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", e => e.waitUntil((async () => {
  let d = {};
  try { d = e.data.json(); } catch {}

  /* Kijk je al naar de app, dan is een melding dubbel. Safari eist dat elke melding zichtbaar is. */
  const seen = /Chrome|Firefox/.test(navigator.userAgent) && d.tag === "chat" && (await windows()).some(c => c.focused);
  if (seen) return;

  await self.registration.showNotification(String(d.title || "Thuisinventaris"), {
    body: String(d.body || ""),
    tag: d.tag,
    renotify: !!d.tag,
    icon: "icon-192.png",
    data: { url: /^#[a-z]+$/.test(d.url) ? d.url : "" }
  });
})()));

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "";
  e.waitUntil((async () => {
    const open = (await windows()).find(c => c.url.startsWith(self.registration.scope));
    if (!open) return self.clients.openWindow("./" + url);
    await open.focus();
    open.postMessage({ url });
  })());
});
