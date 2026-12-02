// DoorCall Intercom - Seite in der Seitenleiste (2026-11-21): Klingeln, Geräte, Gruppen, Gesprächsrunde, Sprechen.
// Speichert jede Änderung sofort (doorcall/save bzw. doorcall/gruppen).
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Sprache (2026-12-02, GitHub-Issue #1): Quelltext bleibt deutsch; ist Home Assistant nicht auf Deutsch eingestellt,
// werden Texte, Tooltips und Platzhalter nach dem Zeichnen über diese Tabelle ins Englische übersetzt.
let SPRACHE = "en";
const EN = () => !String(SPRACHE).toLowerCase().startsWith("de");
const EN_TEXTE = {
  "Lade DoorCall …": "Loading DoorCall …",
  "Einstellungen wurden aus ESPHomeRemote übernommen.": "Settings were imported from ESPHomeRemote.",
  "Anleitung": "Guide",
  "Klingeln an der Tür kommt als echter Anruf auf Handys und Tablets (App „Türklingel“ und Home-Assistant-App nötig). Nach dem Annehmen: Live-Bild, Gegensprechen über go2rtc, Tür öffnen, Schalter und Ansagen. Mehrere Geräte bilden eine Gesprächsrunde.":
    "A ring at the door arrives as a real call on phones and tablets (needs the app \"Türklingel\" and the Home Assistant app). After answering: live video, two-way audio via go2rtc, open the door, switches and announcements. Several devices form a call round.",
  "Geräte für DoorCall": "Devices for DoorCall",
  "Einrichtung": "Setup",
  "Nur ausgewählte Geräte": "Only selected devices",
  "Alle Geräte automatisch": "All devices automatically",
  "Aus": "Off",
  "Alle automatisch:": "All automatically:",
  "Jedes Handy/Tablet mit Home-Assistant-App bekommt einen stillen Gruß (es klingelt nicht). Hat es die App „Türklingel“, ist es danach dabei (Probeanruf, Hausruf, Dazuholen).":
    "Every phone/tablet with the Home Assistant app gets a silent greeting (it does not ring). If it has the app \"Türklingel\", it takes part from then on (test call, intercom call, bring in).",
  "Aus:": "Off:",
  "Es wird kein Gerät mehr eingerichtet und keins nimmt neu teil – nur die angehakten Geräte bleiben nutzbar.":
    "No more devices are set up and none joins anew – only the ticked devices stay usable.",
  "Nur ausgewählte:": "Only selected:",
  "Nur angehakte Geräte bekommen den stillen Gruß und dürfen DoorCall nutzen. Andere werden abgewiesen, auch wenn sie die App haben, und tauchen nirgends auf (auch nicht beim Hausruf).":
    "Only ticked devices get the silent greeting and may use DoorCall. Others are rejected even if they have the app, and appear nowhere (not even for intercom calls).",
  "✓ = App verbunden.": "✓ = app connected.",
  "Jetzt Geräte suchen": "Search devices now",
  "Einstellungen je Gerät": "Per-device settings",
  "Lautstärke beim Klingeln:": "Ring volume:",
  "„wie Klingel“ nimmt die Mindestlautstärke der Klingel, „wie am Gerät“ klingelt normal (lautlos bleibt lautlos), „lautlos“ zeigt den Anruf nur an (kein Ton, keine Vibration), ein Wert erzwingt diese Lautstärke.":
    "\"as doorbell\" uses the doorbell's minimum volume, \"as on the device\" rings normally (silent stays silent), \"silent\" only shows the call (no sound, no vibration), a value forces that volume.",
  "Anzeige:": "Display:",
  "„Popup“ zeigt den Anruf als Meldung oben, „Vollbild“ öffnet gleich das Fenster mit Live-Bild (braucht „Über anderen Apps anzeigen“). Bei jeder Klingel lässt sich das je Gerät noch abweichend einstellen.":
    "\"Popup\" shows the call as a notification at the top, \"Full screen\" opens the live-video window right away (needs \"Display over other apps\"). Each doorbell can override this per device.",
  "Darf durchgestellt werden:": "May be put through:",
  "beim Hausruf „Direkt durchstellen“ nimmt dieses Gerät automatisch an (Mikro dort zuerst stumm).":
    "for an intercom call with \"Put through directly\" this device answers automatically (its mic starts muted).",
  "Lautstärke": "Volume",
  "Gilt, solange die Home-Assistant-App das Gerät zu Hause meldet": "Applies while the Home Assistant app reports the device at home",
  "Zu Hause": "At home",
  "wie Lautstärke": "as volume",
  "Anzeige": "Display",
  "Darf durchgestellt werden": "May be put through",
  "Ruhe-Zonen": "Quiet zones",
  "Ist ein Gerät in einer seiner Ruhe-Zonen (z. B. auf der Arbeit), klingelt DoorCall dort nicht – weder Haustür noch Hausruf, Dazuholen oder Mitschauen. Entscheidet Home Assistant über den Standort der Home-Assistant-App (device_tracker), unabhängig vom „Nicht stören“ des Handys. Ein Probeanruf an genau dieses Gerät klingelt trotzdem. Tipp: Zonen unter ~150 m Radius erkennt das Handy oft nicht zuverlässig.":
    "While a device is in one of its quiet zones (e.g. at work), DoorCall does not ring there – no door, intercom call, bring in or watch along. Home Assistant decides by the location of the Home Assistant app (device_tracker), independent of the phone's Do Not Disturb. A test call to exactly this device still rings. Tip: phones often don't detect zones with a radius below ~150 m reliably.",
  "Klingel hinzufügen": "Add doorbell",
  "Gruppen": "Groups",
  "Gruppen gelten für alle Klingeln. Eine Klingel kann eine Gruppe anrufen; im Gespräch kann die Leitung Gruppen „dazuholen“.":
    "Groups apply to all doorbells. A doorbell can call a group; during a call the lead can \"bring in\" groups.",
  "Name, z. B. Handys": "Name, e.g. Phones",
  "Gruppe löschen": "Delete group",
  "Gruppe": "Group",
  "Eigene Knöpfe im Anruf (z. B. Licht Treppenhaus)": "Own buttons in the call (e.g. staircase light)",
  "Schalter mit Status im Anruf, antippen schaltet um (z. B. „Nach Klingeln immer öffnen“)": "Switches with state in the call, tap to toggle (e.g. \"Always open after ringing\")",
  "Anzeigen im Anruf (z. B. Schloss, Türkontakt)": "Displays in the call (e.g. lock, door contact)",
  "Entfernen": "Remove",
  "Hinzufügen": "Add",
  "Klingel löschen": "Delete doorbell",
  "Wenn dieser Zustand auf „an“ geht (bei Knopf/Ereignis: bei jeder Änderung), wird angerufen": "Calls when this turns \"on\" (button/event: on every change)",
  "Auslöser": "Trigger",
  "Für das Anruferbild und das Foto bei „verpasst“": "For the caller picture and the photo of a missed call",
  "Kamera": "Camera",
  "— wählen —": "— choose —",
  "— keiner —": "— none —",
  "— keine —": "— none —",
  "— nicht —": "— none —",
  "— erste —": "— first —",
  "Geräte, die klingeln (Home-Assistant-App + App „Türklingel“):": "Devices that ring (Home Assistant app + app \"Türklingel\"):",
  "Kein Gerät mit Home-Assistant-App gefunden.": "No device with the Home Assistant app found.",
  "Gruppen:": "Groups:",
  "(leer)": "(empty)",
  "Adresse von go2rtc (z. B. aus Frigate)": "Address of go2rtc (e.g. from Frigate)",
  "Name des Streams in go2rtc": "Name of the stream in go2rtc",
  "z. B. haustur": "e.g. front_door",
  "Klingeln": "Ring",
  "Kameras im Gespräch umschaltbar (📷-Knopf; der Ton bleibt bei der Tür). Andere Klingeln mit demselben go2rtc sind automatisch dabei. Weitere Streams – bis 8:":
    "Cameras switchable in the call (📷 button; the sound stays with the door). Other doorbells on the same go2rtc are included automatically. Further streams – up to 8:",
  "Stream (z. B. garten)": "Stream (e.g. garden)",
  "Klingeln (für Geräte „wie Klingel“)": "Ring (for devices \"as doorbell\")",
  "wie Klingel": "as doorbell",
  "wie am Gerät": "as on the device",
  "wie am Gerät (normal)": "as on the device (normal)",
  "lautlos": "silent",
  "Mindestlautstärke der Klingel": "minimum volume of the doorbell",
  "Vollbild": "Full screen",
  "Klingeln und Anzeige bei dieser Klingel (leer = wie beim Gerät eingestellt):": "Ringing and display for this doorbell (empty = as set for the device):",
  "Ist ein Handy lautlos, auf Vibration oder leiser als dieser Wert, klingelt die App trotzdem – über den Wecker-Kanal (wie ein Wecker, auch bei „lautlos“) mit dieser Lautstärke. Nach dem Klingeln wird die Lautstärke zurückgestellt. „wie am Gerät“: es gilt die Lautstärke des Handys. „lautlos“: der Anruf wird nur angezeigt, ohne Ton und Vibration. Gilt für alle Geräte, die bei „Einstellungen je Gerät“ auf „wie Klingel“ stehen. „Nicht stören“ in der App Türklingel bleibt still.":
    "If a phone is silent, on vibrate or quieter than this value, the app rings anyway – through the alarm channel (like an alarm clock, even when \"silent\") at this volume. The volume is restored after ringing. \"as on the device\": the phone's volume applies. \"silent\": the call is only shown, without sound and vibration. Applies to all devices set to \"as doorbell\" under \"Per-device settings\". Do Not Disturb in the app Türklingel stays silent.",
  "Gesprächsrunde": "Call round",
  "Wer zuerst annimmt, leitet. Die anderen Geräte können als Gast mitschauen; die Leitung kann das sperren und Geräte dazuholen.":
    "Whoever answers first leads. The other devices can watch along as guests; the lead can lock that and bring in devices.",
  "Mitschauen auf den anderen Geräten erlauben": "Allow watching along on the other devices",
  "Sonst darf nur die Leitung Tür öffnen, Schalter, Ansagen und eigene Knöpfe benutzen": "Otherwise only the lead may open the door and use switches, announcements and own buttons",
  "Gäste dürfen bedienen (Tür, Schalter, Ansagen)": "Guests may operate (door, switches, announcements)",
  "Sprechen mehrerer Geräte": "Speaking of several devices",
  "Schnell – immer nur einer spricht": "Fast – one at a time",
  "Gemischt – alle gleichzeitig (mit Verzögerung)": "Mixed – everyone at once (with delay)",
  "Gemischt:": "Mixed:",
  "Jedes Gerät schickt sein Mikrofon an Home Assistant, HA mischt alle Stimmen und go2rtc spielt das Ergebnis an der Tür ab. Mehrere können gleichzeitig reden, die Stimme kommt aber etwa 0,3–0,8 s später draußen an (Puffer und Umwandlung). Bild und Ton von draußen sind nicht verzögert.":
    "Every device sends its mic to Home Assistant, HA mixes all voices and go2rtc plays the result at the door. Several can talk at once, but the voice arrives outside about 0.3–0.8 s later (buffering and conversion). Video and sound from outside are not delayed.",
  "Schnell:": "Fast:",
  "Das Mikrofon geht direkt per WebRTC an die Tür – kaum Verzögerung. Macht jemand anderes sein Mikrofon an, wird das vorige automatisch stumm (zwei Mikrofone direkt würden sich draußen zerhacken).":
    "The mic goes straight to the door via WebRTC – almost no delay. When someone else turns on their mic, the previous one is muted automatically (two direct mics would chop each other up outside).",
  "Die Leitung kann im Gespräch umstellen und einzelne Mikrofone sperren.": "The lead can switch this during the call and lock single microphones.",
  "Tür und Bedienung im Anruf": "Door and controls in the call",
  "Wird im Anruf mit „Tür öffnen“ (zweimal tippen) geschaltet": "Switched in the call with \"Open door\" (tap twice)",
  "Tür öffnen mit": "Open door with",
  "Knopf „Tür öffnen“ im Anruf freigeben": "Enable the \"Open door\" button in the call",
  "Auswahl, die beim Wählen eine Ansage abspielt (z. B. Reolink „Schnellantwort-Nachricht abspielen“)": "Select that plays an announcement when chosen (e.g. Reolink \"Play quick reply message\")",
  "Schnellantworten": "Quick replies",
  "Wenn in der App „danach Tür öffnen“ angehakt ist": "When \"open the door afterwards\" is ticked in the app",
  "Tür öffnen nach Ansage": "Open door after announcement",
  "Ist in der App schon ausgewählt": "Already selected in the app",
  "Vorausgewählte Schnellantwort": "Pre-selected quick reply",
  "Reihenfolge der Schnellantworten in der App (Pfeile), Haken = anzeigen:": "Order of the quick replies in the app (arrows), tick = show:",
  "Menü im Anruf (aufgezogenes Blatt): Reihenfolge und was sichtbar ist": "Menu in the call (pulled-up sheet): order and what is visible",
  "nach oben": "up",
  "nach unten": "down",
  "Tür öffnen": "Open door",
  "Gespräch (Leitung: dazuholen, mitschauen, sprechen)": "Call (lead: bring in, watch along, speaking)",
  "Schalter": "Switches",
  "Eigene Knöpfe": "Own buttons",
  "Die Leitung kann es im Gespräch jederzeit umschalten": "The lead can switch it at any time during the call",
  "Gäste dürfen mitleiten (dazuholen, Mitschauen sperren, Sprechen umstellen, Mikros sperren)": "Guests may co-lead (bring in, lock watching, switch speaking, lock mics)",
  "Probeanruf": "Test call",
  "klingelt auf allen eingestellten Geräten": "rings on all configured devices",
  "Alle Geräte sind schon bekannt.": "All devices are already known.",
  "„Tür öffnen“ im Anruf freigeben? Wer den Anruf angenommen hat – oder bei wem es gerade klingelt –, kann dann die Tür öffnen (zweimal tippen).":
    "Enable \"Open door\" in the call? Whoever answered the call – or whose device is ringing – can then open the door (tap twice).",
};
// Texte mit Werten darin
const EN_MUSTER = [
  [/^wie Gerät \((.*)\)$/, (m) => `as device (${tr(m[1])})`],
  [/^mindestens (\d+) %$/, (m) => `at least ${m[1]} %`],
  [/^(.*) – bis (\d+):$/, (m) => `${tr(m[1])} – up to ${m[2]}:`],
  [/^DoorCall nicht erreichbar: (.*)$/, (m) => `DoorCall not reachable: ${m[1]}`],
  [/^Nicht gespeichert: (.*)$/, (m) => `Not saved: ${m[1]}`],
  [/^Gruppen: (.*)$/, (m) => `Groups: ${m[1]}`],
  [/^Gerät: (.*)$/, (m) => `Device: ${m[1]}`],
  [/^Ruhe-Zonen: (.*)$/, (m) => `Quiet zones: ${m[1]}`],
  [/^Freigabe: (.*)$/, (m) => `Devices: ${m[1]}`],
  [/^Suchen: (.*)$/, (m) => `Search: ${m[1]}`],
  [/^Eingerichtet wird: (.*)$/, (m) => `Setting up: ${m[1]}`],
  [/^Gefragt: (.*) – Geräte mit App melden sich in ein paar Sekunden\.$/, (m) => `Asked: ${m[1]} – devices with the app report back in a few seconds.`],
  [/^Probeanruf „(.*)“ geschickt\.$/, (m) => `Test call "${m[1]}" sent.`],
  [/^Probeanruf: (.*)$/, (m) => `Test call: ${m[1]}`],
];
function tr(s) {
  if (!EN() || !s) return s;
  const k = String(s).replace(/\s+/g, " ").trim();
  if (!k) return s;
  let out = EN_TEXTE[k];
  if (out === undefined) for (const [re, f] of EN_MUSTER) { const m = k.match(re); if (m) { out = f(m); break; } }
  if (out === undefined) return s;
  return String(s).match(/^\s*/)[0] + out + String(s).match(/\s*$/)[0];
}
function uebersetzen(root) {
  if (!EN()) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentNode?.nodeName === "STYLE" ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  for (const el of root.querySelectorAll("[title],[placeholder]")) for (const a of ["title", "placeholder"]) {
    const v = el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
}
const AUSLOESER = ["binary_sensor", "input_boolean", "switch", "button", "input_button", "event"];
const TUEREN = ["switch", "button", "input_button", "lock", "script", "input_boolean"];
const LISTEN = {
  aktionen: ["Eigene Knöpfe im Anruf (z. B. Licht Treppenhaus)", 3, ["switch", "button", "input_button", "lock", "script", "input_boolean", "light", "scene"], 16],
  schalter: ["Schalter mit Status im Anruf, antippen schaltet um (z. B. „Nach Klingeln immer öffnen“)", 4, ["input_boolean", "switch", "light", "fan"], 20],
  anzeigen: ["Anzeigen im Anruf (z. B. Schloss, Türkontakt)", 3, null, 20],
};
const MENUE_NAMEN = { antwort: "Schnellantworten", tuer: "Tür öffnen", leitung: "Gespräch (Leitung: dazuholen, mitschauen, sprechen)", schalter: "Schalter", knoepfe: "Eigene Knöpfe" };
const MENUE_STD = [{ id: "tuer", an: true }, { id: "leitung", an: true }, { id: "schalter", an: true }, { id: "antwort", an: true }, { id: "knoepfe", an: true }];
const LEER = () => ({ geraete: [], gruppen: [], go2rtc: "", src: "", dauer: 30, oeffnen: "", oeffnen_frei: false, mitschauen: true,
  gaeste_bedienen: true, sprechen: "einer", laut: 70, antwort: "", antwort_oeffnen_s: 8, aktionen: [], schalter: [], anzeigen: [] });

class DoorCallPanel extends HTMLElement {
  set hass(h) { const erst = !this._hass; this._hass = h; SPRACHE = h.language || h.locale?.language || "en"; if (erst) this._laden(); }
  set narrow(n) { this._narrow = n; }

  async _laden() {
    this.innerHTML = `<div style="padding:24px">Lade DoorCall …</div>`; uebersetzen(this);
    try {
      const [d, info] = await Promise.all([this._hass.callWS({ type: "doorcall/get" }), this._hass.callWS({ type: "doorcall/info" })]);
      this.d = d; this.info = info; this.msg = d.uebernommen ? "Einstellungen wurden aus ESPHomeRemote übernommen." : "";
    } catch (e) { this.innerHTML = `<div style="padding:24px">DoorCall nicht erreichbar: ${esc(e.message || e)}</div>`; uebersetzen(this); return; }
    if (!this._an) {
      this._an = true;
      this.addEventListener("change", (e) => this._aenderung(e));
      this.addEventListener("click", (e) => this._klick(e));
    }
    this._zeigen();
  }

  _name(e) { return this._hass.states[e]?.attributes.friendly_name || e; }
  // Je Klingel und Gerät: Klingeln (laut/normal/lautlos) und Anzeige (Popup/Vollbild), sonst gilt die Einstellung des Geräts
  _proGeraet(k, ki, grs) {
    const a = k.anruf || {}, pg = a.pro_geraet || {};
    const alle = [...new Set([...(a.geraete || []), ...grs.filter((g) => (a.gruppen || []).includes(g.name)).flatMap((g) => g.geraete || [])])];
    if (!alle.length) return "";
    const lautName = (v) => v == null ? "wie Klingel" : v === 0 ? "wie am Gerät" : v === -1 ? "lautlos" : v + " %";
    return `<div class="note" style="margin-top:6px">Klingeln und Anzeige bei dieser Klingel (leer = wie beim Gerät eingestellt):</div>` + alle.map((g) => {
      const e = pg[g] || {}, ge = (this.info.geraete_einst || {})[g] || {};
      const lv = e.laut === undefined ? "" : String(e.laut);
      return `<div class="zeile"><span style="min-width:150px">${esc(this._gname(g))}</span>
        <label>Klingeln <select data-pg="laut" data-ki="${ki}" data-g="${esc(g)}">
          <option value="" ${lv === "" ? "selected" : ""}>wie Gerät (${esc(lautName(ge.laut))})</option>
          <option value="0" ${lv === "0" ? "selected" : ""}>wie am Gerät (normal)</option>
          <option value="-1" ${lv === "-1" ? "selected" : ""}>lautlos</option>
          <option value="klingel" ${lv === "klingel" ? "selected" : ""}>Mindestlautstärke der Klingel</option>
          ${[30, 40, 50, 60, 70, 80, 90, 100].map((v) => `<option value="${v}" ${lv === String(v) ? "selected" : ""}>${v} %</option>`).join("")}</select></label>
        <label>Anzeige <select data-pg="fenster" data-ki="${ki}" data-g="${esc(g)}">
          <option value="" ${e.fenster === undefined ? "selected" : ""}>wie Gerät (${ge.fenster ? "Vollbild" : "Popup"})</option>
          <option value="0" ${e.fenster === false ? "selected" : ""}>Popup</option>
          <option value="1" ${e.fenster === true ? "selected" : ""}>Vollbild</option></select></label></div>`; }).join("");
  }

  _gname(g) { return (this.info.namen || {})[g] || g.replace(/^mobile_app_/, "").split("_").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" "); }
  _ents(doms, wert) {
    const e = Object.keys(this._hass.states).filter((x) => !doms || doms.includes(x.split(".")[0])).sort((a, b) => this._name(a).localeCompare(this._name(b), this._hass.language || "en"));
    if (wert && !e.includes(wert)) e.unshift(wert);
    return e;
  }
  _sel(attr, wert, doms, leer = "— wählen —") {
    return `<select ${attr}><option value="">${esc(leer)}</option>${this._ents(doms, wert).map((x) => `<option value="${esc(x)}" ${x === wert ? "selected" : ""}>${esc(this._name(x))}</option>`).join("")}</select>`;
  }

  _zeigen() {
    const k = this.d.klingeln, grs = this.info.gruppen || [];
    const fg = this.info.freigabe || { modus: "auswahl", geraete: [] };
    const geraete = [...new Set([...(this.info.geraete || []), ...k.flatMap((x) => x.anruf?.geraete || [])])];
    this.innerHTML = `<style>
      :host, doorcall-panel { display:block; }
      .dc { padding:16px; max-width:1000px; margin:0 auto; color:var(--primary-text-color); font-family:var(--paper-font-body1_-_font-family, sans-serif); }
      .kopf { display:flex; align-items:center; gap:12px; margin:4px 0 12px; }
      .kopf h1 { font-size:24px; margin:0; font-weight:500; }
      .karte { background:var(--card-background-color); border-radius:12px; padding:16px; margin:0 0 16px; box-shadow:var(--ha-card-box-shadow, 0 1px 3px rgba(0,0,0,.2)); }
      .karte h2 { font-size:18px; margin:0 0 8px; font-weight:500; display:flex; align-items:center; gap:8px; }
      .zeile { display:flex; flex-wrap:wrap; gap:8px 16px; align-items:center; margin:8px 0; }
      label { display:inline-flex; align-items:center; gap:6px; }
      .note { color:var(--secondary-text-color); font-size:13px; line-height:1.4; }
      .erkl { background:var(--secondary-background-color); border-radius:8px; padding:8px 12px; margin:6px 0; }
      input, select { background:var(--input-fill-color, var(--secondary-background-color)); color:var(--primary-text-color); border:1px solid var(--divider-color); border-radius:6px; padding:6px 8px; font-size:14px; max-width:100%; }
      input[type=checkbox] { width:18px; height:18px; }
      button { background:var(--primary-color); color:var(--text-primary-color, #fff); border:0; border-radius:8px; padding:8px 14px; font-size:14px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
      button.ghost { background:transparent; color:var(--primary-color); border:1px solid var(--divider-color); }
      button.rot { background:transparent; color:var(--error-color); border:1px solid var(--divider-color); }
      button:disabled { opacity:.4; cursor:default; }
      .gruppe { border:1px solid var(--divider-color); border-radius:8px; padding:8px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:6px 0; }
      .msg { padding:8px 12px; border-radius:8px; background:var(--secondary-background-color); margin-bottom:12px; }
      .msg.err { color:var(--error-color); }
      hr { border:0; border-top:1px solid var(--divider-color); margin:12px 0; }
    </style>
    <div class="dc">
      <div class="kopf"><ha-icon icon="mdi:doorbell-video"></ha-icon><h1>DoorCall Intercom</h1><span style="flex:1"></span>
        <a href="https://github.com/Aggro600/DoorCall-Intercom/blob/main/docs/${EN() ? "GUIDE" : "ANLEITUNG"}.md" target="_blank" rel="noopener" style="color:var(--primary-color);text-decoration:none;display:inline-flex;align-items:center;gap:6px"><ha-icon icon="mdi:book-open-variant"></ha-icon>Anleitung</a></div>
      <div class="note" style="margin-bottom:12px">Klingeln an der Tür kommt als echter Anruf auf Handys und Tablets (App „Türklingel“ und Home-Assistant-App nötig).
        Nach dem Annehmen: Live-Bild, Gegensprechen über go2rtc, Tür öffnen, Schalter und Ansagen. Mehrere Geräte bilden eine Gesprächsrunde.</div>
      ${this.msg ? `<div class="msg ${this.msgErr ? "err" : ""}">${esc(this.msg)}</div>` : ""}
      <div class="karte"><h2><ha-icon icon="mdi:cellphone-check"></ha-icon>Geräte für DoorCall</h2>
        <div class="zeile"><label>Einrichtung <select data-fg="modus">
          <option value="auswahl" ${fg.modus === "auswahl" ? "selected" : ""}>Nur ausgewählte Geräte</option>
          <option value="alle" ${fg.modus === "alle" ? "selected" : ""}>Alle Geräte automatisch</option>
          <option value="aus" ${fg.modus === "aus" ? "selected" : ""}>Aus</option></select></label></div>
        <div class="note erkl">${fg.modus === "alle"
          ? "<b>Alle automatisch:</b> Jedes Handy/Tablet mit Home-Assistant-App bekommt einen stillen Gruß (es klingelt nicht). Hat es die App „Türklingel“, ist es danach dabei (Probeanruf, Hausruf, Dazuholen)."
          : fg.modus === "aus"
          ? "<b>Aus:</b> Es wird kein Gerät mehr eingerichtet und keins nimmt neu teil – nur die angehakten Geräte bleiben nutzbar."
          : "<b>Nur ausgewählte:</b> Nur angehakte Geräte bekommen den stillen Gruß und dürfen DoorCall nutzen. Andere werden abgewiesen, auch wenn sie die App haben, und tauchen nirgends auf (auch nicht beim Hausruf)."}
          <span>✓ = App verbunden.</span></div>
        <div class="zeile">${geraete.map((g) => `<label><input type="checkbox" data-fg="geraet" data-g="${esc(g)}" ${fg.modus === "alle" || (fg.geraete || []).includes(g) ? "checked" : ""} ${fg.modus === "alle" ? "disabled" : ""}>${esc(this._gname(g))}${(this.info.verbunden || []).includes(g) ? " ✓" : ""}</label>`).join("")}</div>
        <div class="zeile"><button class="ghost" data-a="suchen" ${fg.modus === "aus" ? "disabled" : ""}><ha-icon icon="mdi:magnify"></ha-icon>Jetzt Geräte suchen</button></div>
        <hr><div class="note">Einstellungen je Gerät</div>
        <div class="note erkl"><b>Lautstärke beim Klingeln:</b> „wie Klingel“ nimmt die Mindestlautstärke der Klingel, „wie am Gerät“ klingelt normal (lautlos bleibt lautlos), „lautlos“ zeigt den Anruf nur an (kein Ton, keine Vibration), ein Wert erzwingt diese Lautstärke.
          <b>Anzeige:</b> „Popup“ zeigt den Anruf als Meldung oben, „Vollbild“ öffnet gleich das Fenster mit Live-Bild (braucht „Über anderen Apps anzeigen“).
          Bei jeder Klingel lässt sich das je Gerät noch abweichend einstellen.
          <b>Darf durchgestellt werden:</b> beim Hausruf „Direkt durchstellen“ nimmt dieses Gerät automatisch an (Mikro dort zuerst stumm).</div>
        ${(fg.modus === "alle" ? geraete : (fg.geraete || [])).map((g) => { const e = (this.info.geraete_einst || {})[g] || {}; return `<div class="zeile"><span style="min-width:150px">${esc(this._gname(g))}</span>
          <label>Lautstärke <select data-ge="laut" data-g="${esc(g)}"><option value="" ${e.laut == null ? "selected" : ""}>wie Klingel</option><option value="0" ${e.laut === 0 ? "selected" : ""}>wie am Gerät</option><option value="-1" ${e.laut === -1 ? "selected" : ""}>lautlos</option>
            ${[30, 40, 50, 60, 70, 80, 90, 100].map((v) => `<option value="${v}" ${e.laut === v ? "selected" : ""}>${v} %</option>`).join("")}</select></label>
          <label title="Gilt, solange die Home-Assistant-App das Gerät zu Hause meldet">Zu Hause <select data-ge="zuhause" data-g="${esc(g)}"><option value="" ${e.zuhause == null ? "selected" : ""}>wie Lautstärke</option><option value="-1" ${e.zuhause === -1 ? "selected" : ""}>lautlos</option><option value="0" ${e.zuhause === 0 ? "selected" : ""}>wie am Gerät</option>
            ${[30, 50, 70, 100].map((v) => `<option value="${v}" ${e.zuhause === v ? "selected" : ""}>${v} %</option>`).join("")}</select></label>
          <label>Anzeige <select data-ge="fenster" data-g="${esc(g)}"><option value="" ${e.fenster ? "" : "selected"}>Popup</option><option value="1" ${e.fenster ? "selected" : ""}>Vollbild</option></select></label>
          <label><input type="checkbox" data-ge="auto" data-g="${esc(g)}" ${e.auto ? "checked" : ""}>Darf durchgestellt werden</label></div>`; }).join("")}
        <hr><div class="note">Ruhe-Zonen</div>
        <div class="note erkl">Ist ein Gerät in einer seiner Ruhe-Zonen (z. B. auf der Arbeit), klingelt DoorCall dort nicht – weder Haustür noch Hausruf, Dazuholen oder Mitschauen. Entscheidet Home Assistant über den Standort der Home-Assistant-App (device_tracker), unabhängig vom „Nicht stören“ des Handys. Ein Probeanruf an genau dieses Gerät klingelt trotzdem. Tipp: Zonen unter ~150 m Radius erkennt das Handy oft nicht zuverlässig.</div>
        ${(fg.modus === "alle" ? geraete : (fg.geraete || [])).map((g) => `<div class="zeile"><span style="min-width:150px">${esc(this._gname(g))}</span>
          ${(this.info.zonen || []).map((z) => `<label><input type="checkbox" data-ruhe="${esc(g)}" data-z="${esc(z.id)}" ${((this.info.ruhe || {})[g] || []).includes(z.id) ? "checked" : ""}>${esc(z.name)}</label>`).join("")}</div>`).join("")}
      </div>
      ${k.map((x, ki) => this._klingel(x, ki, geraete, grs)).join("")}
      ${k.length < 8 ? `<button class="ghost" data-a="add"><ha-icon icon="mdi:plus"></ha-icon>Klingel hinzufügen</button>` : ""}
      <div class="karte" style="margin-top:16px"><h2><ha-icon icon="mdi:account-group"></ha-icon>Gruppen</h2>
        <div class="note">Gruppen gelten für alle Klingeln. Eine Klingel kann eine Gruppe anrufen; im Gespräch kann die Leitung Gruppen „dazuholen“.</div>
        ${grs.map((g, gi) => `<div class="gruppe">
          <input data-gr="name" data-gi="${gi}" value="${esc(g.name || "")}" maxlength="24" placeholder="Name, z. B. Handys" style="width:140px">
          ${geraete.map((d) => `<label><input type="checkbox" data-gr="geraet" data-gi="${gi}" data-g="${esc(d)}" ${(g.geraete || []).includes(d) ? "checked" : ""}>${esc(this._gname(d))}</label>`).join("")}
          <button class="rot" data-a="gr_del" data-gi="${gi}" title="Gruppe löschen"><ha-icon icon="mdi:close"></ha-icon></button></div>`).join("")}
        ${grs.length < 12 ? `<button class="ghost" data-a="gr_add"><ha-icon icon="mdi:plus"></ha-icon>Gruppe</button>` : ""}
      </div>
    </div>`;
    uebersetzen(this);
  }

  _klingel(k, ki, geraete, grs) {
    const a = k.anruf || LEER();
    const lst = (key) => { const [titel, max, doms, nmax] = LISTEN[key], l = a[key] || [];
      return `<div class="zeile"><span class="note" style="width:100%">${esc(titel)} – bis ${max}:</span>
        ${l.map((x, ai) => `<span style="display:inline-flex;gap:6px;align-items:center"><input data-li="${key}" data-f="name" data-ki="${ki}" data-ai="${ai}" value="${esc(x.name || "")}" maxlength="${nmax}" placeholder="Name" style="width:120px">
          ${this._sel(`data-li="${key}" data-f="entity" data-ki="${ki}" data-ai="${ai}"`, x.entity, doms)}
          <button class="rot" data-a="li_del" data-li="${key}" data-ki="${ki}" data-ai="${ai}" title="Entfernen"><ha-icon icon="mdi:close"></ha-icon></button></span>`).join("")}
        ${l.length < max ? `<button class="ghost" data-a="li_add" data-li="${key}" data-ki="${ki}"><ha-icon icon="mdi:plus"></ha-icon>Hinzufügen</button>` : ""}</div>`; };
    const gem = a.sprechen === "gemischt";
    return `<div class="karte"><h2><ha-icon icon="mdi:doorbell"></ha-icon>
        <input data-k="name" data-ki="${ki}" value="${esc(k.name)}" maxlength="30" style="font-size:16px;width:200px">
        <span style="flex:1"></span><button class="rot" data-a="del" data-ki="${ki}" title="Klingel löschen"><ha-icon icon="mdi:delete-outline"></ha-icon></button></h2>
      <div class="zeile">
        <label title="Wenn dieser Zustand auf „an“ geht (bei Knopf/Ereignis: bei jeder Änderung), wird angerufen">Auslöser ${this._sel(`data-k="ausloeser" data-ki="${ki}"`, k.ausloeser, AUSLOESER, "— keiner —")}</label>
        <label title="Für das Anruferbild und das Foto bei „verpasst“">Kamera ${this._sel(`data-k="kamera" data-ki="${ki}"`, k.kamera, ["camera"], "— keine —")}</label>
      </div>
      <hr><div class="note">Geräte, die klingeln (Home-Assistant-App + App „Türklingel“):</div>
      <div class="zeile">${geraete.length ? geraete.map((g) => `<label><input type="checkbox" data-a2="geraet" data-ki="${ki}" data-g="${esc(g)}" ${(a.geraete || []).includes(g) ? "checked" : ""}>${esc(this._gname(g))}${(this.info.app || []).includes(g) ? " ✓" : ""}</label>`).join("")
        : `<span class="note">Kein Gerät mit Home-Assistant-App gefunden.</span>`}</div>
      ${this._proGeraet(k, ki, grs)}
      ${grs.filter((g) => g.name).length ? `<div class="zeile"><span class="note">Gruppen:</span>${grs.filter((g) => g.name).map((g) => `<label><input type="checkbox" data-a2="gruppe" data-ki="${ki}" data-g="${esc(g.name)}" ${(a.gruppen || []).includes(g.name) ? "checked" : ""}>${esc(g.name)} <span class="note">(${(g.geraete || []).map((d) => esc(this._gname(d))).join(", ") || "leer"})</span></label>`).join("")}</div>` : ""}
      <div class="zeile">
        <label title="Adresse von go2rtc (z. B. aus Frigate)">go2rtc <input data-a2="go2rtc" data-ki="${ki}" value="${esc(a.go2rtc || "")}" placeholder="${esc(this.info.go2rtc || "http://…:1984")}" style="width:210px"></label>
        <label title="Name des Streams in go2rtc">Stream <input data-a2="src" data-ki="${ki}" value="${esc(a.src || "")}" placeholder="z. B. haustur" style="width:120px"></label>
        <label>Klingeln <input type="number" data-a2="dauer" data-ki="${ki}" min="10" max="120" value="${a.dauer || 30}" style="width:64px"> s</label>
      </div>
      <div class="zeile"><span class="note" style="width:100%">Kameras im Gespräch umschaltbar (📷-Knopf; der Ton bleibt bei der Tür). Andere Klingeln mit demselben go2rtc sind automatisch dabei. Weitere Streams – bis 8:</span>
        ${(a.kameras || []).map((x, ai) => `<span style="display:inline-flex;gap:6px;align-items:center"><input data-kam="name" data-ki="${ki}" data-ai="${ai}" value="${esc(x.name || "")}" maxlength="20" placeholder="Name" style="width:110px">
          <input data-kam="src" data-ki="${ki}" data-ai="${ai}" value="${esc(x.src || "")}" placeholder="Stream (z. B. garten)" style="width:130px">
          <button class="rot" data-a="kam_del" data-ki="${ki}" data-ai="${ai}" title="Entfernen"><ha-icon icon="mdi:close"></ha-icon></button></span>`).join("")}
        ${(a.kameras || []).length < 8 ? `<button class="ghost" data-a="kam_add" data-ki="${ki}"><ha-icon icon="mdi:plus"></ha-icon>Kamera</button>` : ""}</div>
      <div class="zeile"><label>Klingeln (für Geräte „wie Klingel“) <select data-a2="laut" data-ki="${ki}">
        <option value="-1" ${a.laut === -1 ? "selected" : ""}>lautlos</option><option value="0" ${a.laut === 0 ? "selected" : ""}>wie am Gerät</option>
        ${[30, 40, 50, 60, 70, 80, 90, 100].map((v) => `<option value="${v}" ${(a.laut ?? 70) === v ? "selected" : ""}>mindestens ${v} %</option>`).join("")}</select></label></div>
      <div class="note erkl">Ist ein Handy lautlos, auf Vibration oder leiser als dieser Wert, klingelt die App trotzdem – über den Wecker-Kanal (wie ein Wecker, auch bei „lautlos“) mit dieser Lautstärke. Nach dem Klingeln wird die Lautstärke zurückgestellt. „wie am Gerät“: es gilt die Lautstärke des Handys. „lautlos“: der Anruf wird nur angezeigt, ohne Ton und Vibration. Gilt für alle Geräte, die bei „Einstellungen je Gerät“ auf „wie Klingel“ stehen. „Nicht stören“ in der App Türklingel bleibt still.</div>
      <hr><div class="note">Gesprächsrunde</div>
      <div class="zeile">
        <label title="Wer zuerst annimmt, leitet. Die anderen Geräte können als Gast mitschauen; die Leitung kann das sperren und Geräte dazuholen."><input type="checkbox" data-a2="mitschauen" data-ki="${ki}" ${a.mitschauen !== false ? "checked" : ""}>Mitschauen auf den anderen Geräten erlauben</label>
        <label title="Sonst darf nur die Leitung Tür öffnen, Schalter, Ansagen und eigene Knöpfe benutzen"><input type="checkbox" data-a2="gaeste_bedienen" data-ki="${ki}" ${a.gaeste_bedienen !== false ? "checked" : ""}>Gäste dürfen bedienen (Tür, Schalter, Ansagen)</label>
      </div>
      <div class="zeile"><label>Sprechen mehrerer Geräte <select data-a2="sprechen" data-ki="${ki}">
          <option value="einer" ${!gem ? "selected" : ""}>Schnell – immer nur einer spricht</option>
          <option value="gemischt" ${gem ? "selected" : ""}>Gemischt – alle gleichzeitig (mit Verzögerung)</option></select></label></div>
      <div class="note erkl">${gem
        ? "<b>Gemischt:</b> Jedes Gerät schickt sein Mikrofon an Home Assistant, HA mischt alle Stimmen und go2rtc spielt das Ergebnis an der Tür ab. Mehrere können gleichzeitig reden, die Stimme kommt aber etwa 0,3–0,8 s später draußen an (Puffer und Umwandlung). Bild und Ton von draußen sind nicht verzögert."
        : "<b>Schnell:</b> Das Mikrofon geht direkt per WebRTC an die Tür – kaum Verzögerung. Macht jemand anderes sein Mikrofon an, wird das vorige automatisch stumm (zwei Mikrofone direkt würden sich draußen zerhacken)."}
        <span>Die Leitung kann im Gespräch umstellen und einzelne Mikrofone sperren.</span></div>
      <hr><div class="note">Tür und Bedienung im Anruf</div>
      <div class="zeile">
        <label title="Wird im Anruf mit „Tür öffnen“ (zweimal tippen) geschaltet">Tür öffnen mit ${this._sel(`data-a2="oeffnen" data-ki="${ki}"`, a.oeffnen, TUEREN, "— nicht —")}</label>
        ${a.oeffnen ? `<label><input type="checkbox" data-a2="oeffnen_frei" data-ki="${ki}" ${a.oeffnen_frei ? "checked" : ""}>Knopf „Tür öffnen“ im Anruf freigeben</label>` : ""}
      </div>
      <div class="zeile">
        <label title="Auswahl, die beim Wählen eine Ansage abspielt (z. B. Reolink „Schnellantwort-Nachricht abspielen“)">Schnellantworten ${this._sel(`data-a2="antwort" data-ki="${ki}"`, a.antwort, ["select", "input_select"], "— keine —")}</label>
        ${a.antwort && a.oeffnen ? `<label title="Wenn in der App „danach Tür öffnen“ angehakt ist">Tür öffnen nach Ansage <input type="number" data-a2="antwort_oeffnen_s" data-ki="${ki}" min="0" max="60" value="${a.antwort_oeffnen_s ?? 8}" style="width:60px"> s</label>` : ""}
      </div>
      ${a.antwort ? `<div class="zeile"><label title="Ist in der App schon ausgewählt">Vorausgewählte Schnellantwort <select data-a2="antwort_standard" data-ki="${ki}">
        <option value="">— erste —</option>${(this._hass.states[a.antwort]?.attributes.options || []).filter((o) => !["off", "aus"].includes(o)).map((o) => `<option value="${esc(o)}" ${o === a.antwort_standard ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label></div>` : ""}
      ${a.antwort ? `<div class="note" style="margin-top:6px">Reihenfolge der Schnellantworten in der App (Pfeile), Haken = anzeigen:</div>
      <div class="zeile" style="flex-direction:column;align-items:flex-start;gap:4px">${this._reihe(a).map((r, ri, l) => `<span style="display:inline-flex;gap:6px;align-items:center">
        <button class="ghost" data-a="r_hoch" data-ki="${ki}" data-ri="${ri}" ${ri === 0 ? "disabled" : ""}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button class="ghost" data-a="r_runter" data-ki="${ki}" data-ri="${ri}" ${ri === l.length - 1 ? "disabled" : ""}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <label><input type="checkbox" data-reihe="${ki}" data-ri="${ri}" ${r.an !== false ? "checked" : ""}>${esc(r.text)}</label></span>`).join("")}</div>` : ""}
      ${lst("aktionen")}${lst("schalter")}${lst("anzeigen")}
      <hr><div class="note">Menü im Anruf (aufgezogenes Blatt): Reihenfolge und was sichtbar ist</div>
      <div class="zeile" style="flex-direction:column;align-items:flex-start;gap:4px">${(a.menue && a.menue.length ? a.menue : MENUE_STD).map((m, mi, l) => `<span style="display:inline-flex;gap:6px;align-items:center">
        <button class="ghost" data-a="m_hoch" data-ki="${ki}" data-mi="${mi}" ${mi === 0 ? "disabled" : ""} title="nach oben"><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button class="ghost" data-a="m_runter" data-ki="${ki}" data-mi="${mi}" ${mi === l.length - 1 ? "disabled" : ""} title="nach unten"><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <label><input type="checkbox" data-menue="${ki}" data-mi="${mi}" ${m.an !== false ? "checked" : ""}>${esc(MENUE_NAMEN[m.id] || m.id)}</label></span>`).join("")}</div>
      <div class="zeile"><label title="Die Leitung kann es im Gespräch jederzeit umschalten"><input type="checkbox" data-a2="gaeste_leiten" data-ki="${ki}" ${a.gaeste_leiten ? "checked" : ""}>Gäste dürfen mitleiten (dazuholen, Mitschauen sperren, Sprechen umstellen, Mikros sperren)</label></div>
      <div class="zeile"><button data-a="test" data-ki="${ki}" ${((a.geraete || []).length || (a.gruppen || []).length) && a.src ? "" : "disabled"}><ha-icon icon="mdi:phone-ring-outline"></ha-icon>Probeanruf</button>
        <span class="note">klingelt auf allen eingestellten Geräten</span></div>
    </div>`;
  }

  /** Schnellantworten der Klingel in gespeicherter Reihenfolge, neue Optionen hinten (wie in HA). */
  _reihe(a) {
    const alle = (this._hass.states[a.antwort]?.attributes.options || []).filter((o) => !["off", "aus"].includes(o));
    const r = (a.antworten_reihe || []).filter((x) => alle.includes(x.text)).map((x) => ({ text: x.text, an: x.an !== false }));
    return [...r, ...alle.filter((o) => !r.some((x) => x.text === o)).map((o) => ({ text: o, an: true }))];
  }

  _melden(t, err) { this.msg = t; this.msgErr = !!err; this._zeigen(); }

  async _speichern() {
    try { const r = await this._hass.callWS({ type: "doorcall/save", klingeln: this.d.klingeln }); this.d.klingeln = r.klingeln; this.msg = ""; this.msgErr = false; }
    catch (e) { this.msg = "Nicht gespeichert: " + (e.message || e); this.msgErr = true; }
    this._zeigen();
  }

  async _gruppenSpeichern() {
    try { const r = await this._hass.callWS({ type: "doorcall/gruppen", gruppen: (this.info.gruppen || []).filter((g) => g.name) });
      this.info.gruppen = [...r.gruppen, ...(this.info.gruppen || []).filter((g) => !g.name)]; }
    catch (e) { this.msg = "Gruppen: " + (e.message || e); this.msgErr = true; }
  }

  async _aenderung(e) {
    const t = e.target, ki = Number(t.dataset.ki), k = this.d.klingeln[ki];
    if (t.dataset.reihe !== undefined) {   // Schnellantwort ein-/ausblenden
      const kk = this.d.klingeln[Number(t.dataset.reihe)], an = (kk.anruf ||= LEER());
      an.antworten_reihe = this._reihe(an); an.antworten_reihe[Number(t.dataset.ri)].an = t.checked; return this._speichern();
    }
    if (t.dataset.menue !== undefined) {   // Menü-Bereich sichtbar/unsichtbar
      const kk = this.d.klingeln[Number(t.dataset.menue)], an = (kk.anruf ||= LEER());
      an.menue = (an.menue && an.menue.length ? an.menue : MENUE_STD).map((m) => ({ ...m }));
      an.menue[Number(t.dataset.mi)].an = t.checked; return this._speichern();
    }
    if (t.dataset.ge) {   // Einstellungen je Gerät (doorcall/geraet_einst)
      const e = this.info.geraete_einst ||= {}, g = t.dataset.g, x = (e[g] ||= {});
      if (t.dataset.ge === "laut") x.laut = t.value === "" ? null : Number(t.value);
      else if (t.dataset.ge === "zuhause") x.zuhause = t.value === "" ? null : Number(t.value);
      else if (t.dataset.ge === "fenster") x.fenster = t.value === "1"; else x[t.dataset.ge] = t.checked;
      try { this.info.geraete_einst = (await this._hass.callWS({ type: "doorcall/geraet_einst", einst: e })).geraete_einst; this.msg = ""; this.msgErr = false; }
      catch (err) { this.msg = "Gerät: " + (err.message || err); this.msgErr = true; }
      return this._zeigen();
    }
    if (t.dataset.ruhe) {   // Ruhe-Zonen je Gerät (doorcall/ruhe)
      const r = this.info.ruhe ||= {}, g = t.dataset.ruhe;
      r[g] = (r[g] || []).filter((z) => z !== t.dataset.z); if (t.checked) r[g].push(t.dataset.z);
      try { this.info.ruhe = (await this._hass.callWS({ type: "doorcall/ruhe", ruhe: r })).ruhe; this.msg = ""; this.msgErr = false; }
      catch (err) { this.msg = "Ruhe-Zonen: " + (err.message || err); this.msgErr = true; }
      return this._zeigen();
    }
    if (t.dataset.fg) {   // Freigabe der Geräte (doorcall/freigabe)
      const fg = this.info.freigabe ||= { modus: "auswahl", geraete: [] };
      if (t.dataset.fg === "modus") fg.modus = t.value;
      else { fg.geraete = (fg.geraete || []).filter((x) => x !== t.dataset.g); if (t.checked) fg.geraete.push(t.dataset.g); }
      try { const r = await this._hass.callWS({ type: "doorcall/freigabe", modus: fg.modus, geraete: fg.geraete });
        this.info.freigabe = r.freigabe;
        this.msg = r.gefragt.length ? `Eingerichtet wird: ${r.gefragt.map((g) => this._gname(g)).join(", ")}` : ""; this.msgErr = false;
        setTimeout(async () => { try { this.info = await this._hass.callWS({ type: "doorcall/info" }); this._zeigen(); } catch (x) { /* egal */ } }, 8000); }
      catch (err) { this.msg = "Freigabe: " + (err.message || err); this.msgErr = true; }
      return this._zeigen();
    }
    if (t.dataset.k) { k[t.dataset.k] = t.value.trim(); return this._speichern(); }
    if (t.dataset.gr) {
      const gr = (this.info.gruppen || [])[Number(t.dataset.gi)]; if (!gr) return;
      if (t.dataset.gr === "name") { const alt = gr.name; gr.name = t.value.trim().slice(0, 24);
        for (const x of this.d.klingeln) if (x.anruf?.gruppen) x.anruf.gruppen = x.anruf.gruppen.map((n) => n === alt ? gr.name : n);
        await this._gruppenSpeichern(); return this._speichern(); }
      gr.geraete = (gr.geraete || []).filter((x) => x !== t.dataset.g); if (t.checked) gr.geraete.push(t.dataset.g);
      await this._gruppenSpeichern(); return this._zeigen();
    }
    if (!k) return;
    const a = (k.anruf ||= LEER());
    if (t.dataset.pg) {   // je Klingel und Gerät
      const pg = (a.pro_geraet ||= {}), e = (pg[t.dataset.g] ||= {}), v = t.value;
      if (t.dataset.pg === "laut") { if (v === "") delete e.laut; else e.laut = v === "klingel" ? "klingel" : Number(v); }
      else { if (v === "") delete e.fenster; else e.fenster = v === "1"; }
      if (!Object.keys(e).length) delete pg[t.dataset.g];
      return this._speichern();
    }
    if (t.dataset.kam) {
      const x = (a.kameras ||= [])[Number(t.dataset.ai)]; if (!x) return;
      x[t.dataset.kam] = t.value.trim().slice(0, t.dataset.kam === "name" ? 20 : 64);
      if (t.dataset.kam === "src" && !x.name) x.name = x.src.slice(0, 20);
      if (!x.src) return this._zeigen();
      return this._speichern();
    }
    if (t.dataset.li) {
      const x = (a[t.dataset.li] ||= [])[Number(t.dataset.ai)]; if (!x) return;
      const nmax = LISTEN[t.dataset.li][3];
      if (t.dataset.f === "name") x.name = t.value.trim().slice(0, nmax);
      else { x.entity = t.value; if (!x.name && t.value) x.name = this._name(t.value).slice(0, nmax); }
      if (!x.entity) return this._zeigen();
      return this._speichern();
    }
    const f = t.dataset.a2; if (!f) return;
    if (f === "geraet" || f === "gruppe") { const key = f === "geraet" ? "geraete" : "gruppen";
      a[key] = (a[key] || []).filter((x) => x !== t.dataset.g); if (t.checked) a[key].push(t.dataset.g); }
    else if (f === "oeffnen_frei") {
      if (t.checked && !confirm(tr("„Tür öffnen“ im Anruf freigeben? Wer den Anruf angenommen hat – oder bei wem es gerade klingelt –, kann dann die Tür öffnen (zweimal tippen)."))) { t.checked = false; return; }
      a.oeffnen_frei = t.checked;
    } else if (f === "mitschauen" || f === "gaeste_bedienen" || f === "gaeste_leiten") a[f] = t.checked;
    else if (f === "dauer") a.dauer = Math.max(10, Math.min(120, Number(t.value) || 30));
    else if (f === "laut") a.laut = Math.max(-1, Math.min(100, Number(t.value) || 0));
    else if (f === "antwort_oeffnen_s") a.antwort_oeffnen_s = Math.max(0, Math.min(60, Number(t.value) || 0));
    else { a[f] = t.value.trim(); if (f === "oeffnen" && !a.oeffnen) a.oeffnen_frei = false; }
    if (f === "src" && a.src && !a.go2rtc && this.info.go2rtc) a.go2rtc = this.info.go2rtc;
    return this._speichern();
  }

  async _klick(e) {
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const a = b.dataset.a, ki = Number(b.dataset.ki), k = this.d.klingeln[ki];
    if (a === "add") { this.d.klingeln.push({ id: "", name: (EN() ? "Door " : "Tür ") + (this.d.klingeln.length + 1), ausloeser: "", kamera: "", anruf: LEER() }); return this._speichern(); }
    if (a === "del") { if (!confirm(EN() ? `Delete doorbell "${k.name}"?` : `Klingel „${k.name}“ löschen?`)) return; this.d.klingeln.splice(ki, 1); return this._speichern(); }
    if (a === "r_hoch" || a === "r_runter") {
      const an = (k.anruf ||= LEER()), l = this._reihe(an), i = Number(b.dataset.ri), j = a === "r_hoch" ? i - 1 : i + 1;
      [l[i], l[j]] = [l[j], l[i]]; an.antworten_reihe = l; return this._speichern();
    }
    if (a === "m_hoch" || a === "m_runter") {
      const an = (k.anruf ||= LEER()), l = (an.menue && an.menue.length ? an.menue : MENUE_STD).map((m) => ({ ...m }));
      const i = Number(b.dataset.mi), j = a === "m_hoch" ? i - 1 : i + 1;
      [l[i], l[j]] = [l[j], l[i]]; an.menue = l; return this._speichern();
    }
    if (a === "li_add") { (k.anruf ||= LEER())[b.dataset.li] ||= []; k.anruf[b.dataset.li].push({ name: "", entity: "" }); return this._zeigen(); }
    if (a === "kam_add") { ((k.anruf ||= LEER()).kameras ||= []).push({ name: "", src: "" }); return this._zeigen(); }
    if (a === "kam_del") { k.anruf.kameras.splice(Number(b.dataset.ai), 1); return this._speichern(); }
    if (a === "li_del") { k.anruf[b.dataset.li].splice(Number(b.dataset.ai), 1); return this._speichern(); }
    if (a === "gr_add") { (this.info.gruppen ||= []).push({ name: "", geraete: [] }); return this._zeigen(); }
    if (a === "gr_del") {
      const gr = this.info.gruppen[Number(b.dataset.gi)]; if (!gr) return;
      if (gr.name && !confirm(EN() ? `Delete group "${gr.name}"?` : `Gruppe „${gr.name}“ löschen?`)) return;
      this.info.gruppen.splice(Number(b.dataset.gi), 1);
      for (const x of this.d.klingeln) if (x.anruf?.gruppen) x.anruf.gruppen = x.anruf.gruppen.filter((n) => n !== gr.name);
      await this._gruppenSpeichern(); return this._speichern();
    }
    if (a === "suchen") {
      try { const r = await this._hass.callWS({ type: "doorcall/suchen" });
        this._melden(r.gefragt.length ? `Gefragt: ${r.gefragt.map((g) => this._gname(g)).join(", ")} – Geräte mit App melden sich in ein paar Sekunden.` : "Alle Geräte sind schon bekannt.");
        setTimeout(async () => { try { this.info = await this._hass.callWS({ type: "doorcall/info" }); this._zeigen(); } catch (e) { /* egal */ } }, 8000); }
      catch (err) { this._melden("Suchen: " + (err.message || err), true); }
      return;
    }
    if (a === "test") {
      try { await this._hass.callWS({ type: "doorcall/test", kid: k.id }); this._melden(`Probeanruf „${k.name}“ geschickt.`); }
      catch (err) { this._melden("Probeanruf: " + (err.message || err), true); }
    }
  }
}
customElements.define("doorcall-panel", DoorCallPanel);
