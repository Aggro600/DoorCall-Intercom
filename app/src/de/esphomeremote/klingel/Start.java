package de.esphomeremote.klingel;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Start der App (neu gegliedert 2026-11-22): vorne nur Hausruf (alle Ziele als Kacheln, ein Tipp) und ein kurzer Status;
 * Einstellungen, Rechte, Probeanruf und "Wer war da" liegen in eigenen Unterseiten (Zurück-Taste führt zur Startseite).
 */
public class Start extends Activity {
    private static final String START = "start", EINST = "einst", VERLAUF = "verlauf";
    private LinearLayout liste;
    private ScrollView sv;
    private String seite = START;
    private Object zurueck;   // OnBackInvokedCallback (API 33+), nur auf Unterseiten registriert
    private float d;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        App.ctx = getApplicationContext();
        Anruf.kanaele(this);
        Anruf.kontoAnmelden(this);
        d = getResources().getDisplayMetrics().density;
        sv = new ScrollView(this);
        sv.setBackgroundColor(Gespraech.BG);
        liste = new LinearLayout(this);
        liste.setOrientation(LinearLayout.VERTICAL);
        int p = (int) (20 * d);
        liste.setPadding(p, p, p, p * 2);
        sv.addView(liste);
        sv.setOnApplyWindowInsetsListener((v, ins) -> {   // randlos (targetSdk 36): nicht unter die Systemleisten
            android.graphics.Insets i = ins.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return ins;
        });
        setContentView(sv);
        if (b != null) seite = b.getString("seite", START);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("seite", seite); }

    @Override
    protected void onResume() {
        super.onResume();
        zeigen();
        if (START.equals(seite)) zieleHolen();
    }

    // ------------------------------------------------------------ Navigation
    private void gehe(String s) {
        seite = s;
        zeigen();
        sv.scrollTo(0, 0);
        if (START.equals(s)) zieleHolen();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {   // bis Android 12
        if (!START.equals(seite)) gehe(START); else super.onBackPressed();
    }

    private void zurueckTaste() {   // ab Android 13: Zurück-Geste/-Taste auf Unterseiten -> Startseite
        if (Build.VERSION.SDK_INT < 33) return;
        android.window.OnBackInvokedDispatcher disp = getOnBackInvokedDispatcher();
        if (zurueck != null) { disp.unregisterOnBackInvokedCallback((android.window.OnBackInvokedCallback) zurueck); zurueck = null; }
        if (!START.equals(seite)) {
            android.window.OnBackInvokedCallback cb = () -> gehe(START);
            disp.registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
            zurueck = cb;
        }
    }

    private void zeigen() {
        liste.removeAllViews();
        if (EINST.equals(seite)) einstellungen();
        else if (VERLAUF.equals(seite)) verlauf();
        else startseite();
        zurueckTaste();
    }

    // ------------------------------------------------------------ Startseite
    private void startseite() {
        // Kopf: Name links, Zahnrad rechts
        LinearLayout kopf = new LinearLayout(this);
        kopf.setGravity(Gravity.CENTER_VERTICAL);
        TextView titel = text("Türklingel", 28, Gespraech.SCHRIFT);
        kopf.addView(titel, new LinearLayout.LayoutParams(0, -2, 1));
        TextView zahnrad = text("⚙", 30, Gespraech.SCHRIFT);
        zahnrad.setPadding((int) (12 * d), (int) (4 * d), (int) (4 * d), (int) (4 * d));
        zahnrad.setContentDescription(T.s("Einstellungen", "Settings"));
        zahnrad.setOnClickListener(v -> gehe(EINST));
        kopf.addView(zahnrad);
        liste.addView(kopf);
        linie();

        JSONObject l = Anruf.letzter(this);
        if (l.length() == 0) {
            hinweis(T.s("Noch nicht mit Home Assistant verbunden", "Not connected to Home Assistant yet"), T.s("DoorCall richtet das Gerät von selbst ein (beim Start von Home Assistant, ", "DoorCall sets up the device by itself (when Home Assistant starts, ")
                    + T.s("neue Geräte binnen 10 Minuten) – oder in Home Assistant › DoorCall › „Jetzt Geräte suchen“.", "new devices within 10 minutes) – or in Home Assistant › DoorCall › \"Search devices now\"."), Gespraech.GRAU, null);
            fehlendeRechte();
            return;
        }
        fehlendeRechte();
        long bis = Anruf.prefs(this).getLong("stumm_bis", 0);
        if (System.currentTimeMillis() < bis)
            hinweis(T.s("🔕  Nicht stören bis ", "🔕  Do not disturb until ") + android.text.format.DateFormat.format("HH:mm", bis),
                    T.s("Klingeln kommt nur still. Antippen: wieder klingeln lassen.", "Rings arrive silently. Tap: ring again."), 0xFFFBBF24,
                    () -> { Anruf.prefs(this).edit().putLong("stumm_bis", 0).apply(); zeigen(); });

        // Ziele (zuletzt bekannte sofort, frische von Home Assistant kommen nach)
        JSONArray z;
        try { z = new JSONArray(Anruf.prefs(this).getString("ziele_cache", "[]")); } catch (Exception e) { z = new JSONArray(); }
        java.util.List<String[]> tueren = new java.util.ArrayList<>(), haus = new java.util.ArrayList<>();
        for (int i = 0; i < z.length(); i++) {
            JSONObject o = z.optJSONObject(i);
            if (o == null) continue;
            String id = o.optString("id"), name = o.optString("name");
            if (id.startsWith("klingel:")) {
                String sym = name.startsWith("📹") ? "📹" : "🚪";
                tueren.add(new String[]{id, name.replaceFirst("^\\S+\\s+", "").replaceFirst("\\s+anrufen$", ""), sym});
            } else if ("alle".equals(id)) haus.add(0, new String[]{id, T.s("Alle", "All"), "📢"});
            else if (id.startsWith("gruppe:")) haus.add(new String[]{id, name.replaceFirst("^Gruppe\\s+", ""), "👥"});
            else haus.add(new String[]{id, name, "📱"});
        }
        abschnitt(T.s("📢  Hausruf", "📢  Intercom"));
        if (haus.isEmpty()) zeile(z.length() == 0 ? T.s("Hole Geräte …", "Loading devices …") : T.s("Keine anderen Geräte", "No other devices"), 15, Gespraech.GRAU);
        else kacheln(haus, Gespraech.BLAU);
        if (!tueren.isEmpty()) {
            abschnitt(T.s("Türen & Kameras", "Doors & cameras"));
            kacheln(tueren, Gespraech.KACHEL);
        }
        abschnitt(T.s("Mehr", "More"));
        java.util.List<Object[]> mehr = new java.util.ArrayList<>();
        if (Anruf.verlaufListe(this).length() > 0) mehr.add(new Object[]{"🕘", T.s("Wer war da", "Who was there"), (Runnable) () -> gehe(VERLAUF)});
        if (System.currentTimeMillis() >= bis) mehr.add(new Object[]{"🔕", T.s("Nicht stören", "Do not disturb"), (Runnable) this::nichtStoerenWahl});
        mehr.add(new Object[]{"⚙", T.s("Einstellungen", "Settings"), (Runnable) () -> gehe(EINST)});
        klein(mehr);
        long zeit = Anruf.prefs(this).getLong("zeit", 0);
        zeile(l.optBoolean("einrichten") ? T.s("● Mit Home Assistant verbunden", "● Connected to Home Assistant") : T.s("● Verbunden · zuletzt geklingelt: ", "● Connected · last ring: ") + l.optString("name")
                + " (" + android.text.format.DateFormat.format("dd.MM. HH:mm", zeit) + ")", 13, Gespraech.GRAU);
    }

    /** Ziele von Home Assistant holen und merken; Startseite neu zeichnen, wenn sich etwas geändert hat. */
    private void zieleHolen() {
        if (Anruf.letzter(this).length() == 0) return;
        Anruf.anHa(this, "hausruf_ziele", null, r -> {
            JSONArray z = r == null ? null : r.optJSONArray("ziele");
            if (z == null) return;
            String neu = z.toString();
            if (neu.equals(Anruf.prefs(this).getString("ziele_cache", ""))) return;
            Anruf.prefs(this).edit().putString("ziele_cache", neu).apply();
            if (START.equals(seite) && !isFinishing()) zeigen();
        });
    }

    /** Kachel angetippt: Tür/Kamera sofort, sonst erst fragen wie (normal/laut/lautlos/durchstellen, ggf. wer rangeht). */
    private void rufen(String id, String name) {
        HausrufWahl.artWaehlen(this, name, id, (art, runde) -> {
            JSONObject x = new JSONObject();
            try { x.put("ziele", new JSONArray().put(id)).put("art", art).put("runde", runde); } catch (Exception ignored) {}
            android.widget.Toast.makeText(this, id.startsWith("klingel:") ? T.s("Verbinde mit ", "Connecting to ") + name + " …" : T.s("Rufe ", "Calling ") + name + " …",
                    android.widget.Toast.LENGTH_SHORT).show();
            Anruf.anHa(this, "hausruf_start", x, rr -> {
                if (rr == null || !rr.optBoolean("ok", true))
                    android.widget.Toast.makeText(this, rr == null ? T.s("Home Assistant nicht erreichbar", "Home Assistant not reachable") : rr.optString("text"),
                            android.widget.Toast.LENGTH_LONG).show();
            });
        }, null);
    }

    /** Fehlende Rechte deutlich zeigen (führt in die Einstellungen). */
    private void fehlendeRechte() {
        java.util.List<String> fehlt = new java.util.ArrayList<>();
        if (!mikOk()) fehlt.add(T.s("Mikrofon", "Microphone"));
        if (!benOk()) fehlt.add(T.s("Benachrichtigungen", "Notifications"));
        if (!vollOk()) fehlt.add(T.s("Vollbild-Anrufe", "Full-screen calls"));
        if (!ueberOk()) fehlt.add(T.s("Fenster über anderen Apps", "Window over other apps"));
        if (!fehlt.isEmpty()) hinweis(T.s("⚠  Einrichtung unvollständig", "⚠  Setup incomplete"), T.s("Es fehlt: ", "Missing: ") + String.join(", ", fehlt) + T.s(". Antippen zum Erlauben.", ". Tap to allow."),
                Gespraech.ROT, () -> gehe(EINST));
    }

    // ------------------------------------------------------------ Einstellungen
    private void einstellungen() {
        unterKopf(T.s("Einstellungen", "Settings"));
        String ver = "";
        try { ver = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception ignored) {}

        abschnitt(T.s("Berechtigungen", "Permissions"));
        boolean mik = mikOk(), ben = benOk(), voll = vollOk(), ueber = ueberOk();
        zeile((mik ? "✓ " : "✗ ") + T.s("Mikrofon", "Microphone"), 16, mik ? Gespraech.GRUEN : Gespraech.ROT);
        zeile((ben ? "✓ " : "✗ ") + T.s("Benachrichtigungen", "Notifications"), 16, ben ? Gespraech.GRUEN : Gespraech.ROT);
        zeile((voll ? "✓ " : "✗ ") + T.s("Anruf im Vollbild (auch gesperrt)", "Call in full screen (also when locked)"), 16, voll ? Gespraech.GRUEN : Gespraech.ROT);
        zeile((ueber ? "✓ " : "✗ ") + T.s("Hausruf-Fenster sofort zeigen (über anderen Apps)", "Show the intercom window right away (over other apps)"), 16, ueber ? Gespraech.GRUEN : Gespraech.ROT);
        if (!mik || !ben) knopf(T.s("Rechte erteilen", "Grant permissions"), () -> requestPermissions(new String[]{
                Manifest.permission.RECORD_AUDIO, Manifest.permission.POST_NOTIFICATIONS}, 1));
        if (!voll) knopf(T.s("Vollbild-Anrufe erlauben", "Allow full-screen calls"), () -> startActivity(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                Uri.parse("package:" + getPackageName()))));
        if (!ueber) knopf(T.s("Fenster über anderen Apps erlauben", "Allow window over other apps"), () -> startActivity(
                new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))));

        abschnitt(T.s("Nicht stören", "Do not disturb"));
        long bis = Anruf.prefs(this).getLong("stumm_bis", 0);
        if (System.currentTimeMillis() < bis) {
            zeile(T.s("🔕 Aktiv bis ", "🔕 Active until ") + android.text.format.DateFormat.format("HH:mm", bis) + T.s(" – Klingeln kommt nur still", " – rings arrive silently"), 15, 0xFFFBBF24);
            knopf(T.s("Wieder klingeln lassen", "Ring again"), () -> { Anruf.prefs(this).edit().putLong("stumm_bis", 0).apply(); zeigen(); });
        } else {
            int dauer = Anruf.prefs(this).getInt("stumm_dauer_min", 60), bisMin = Anruf.prefs(this).getInt("stumm_bis_min", 7 * 60);
            knopf(T.s("Für ", "For ") + dauerText(dauer) + " …", () -> stummFuer(dauer));
            knopf(String.format(java.util.Locale.GERMANY, T.s("Bis %02d:%02d Uhr …", "Until %02d:%02d …"), bisMin / 60, bisMin % 60), () -> stummBis(bisMin));
        }
        erklaerung(T.s("Nur für diese App auf diesem Gerät: Klingeln und Hausruf kommen dann als stille Benachrichtigung.", "Only for this app on this device: rings and intercom calls then arrive as a silent notification."));

        abschnitt(T.s("Gespräch", "Call"));
        boolean schwebend = "schwebend".equals(Anruf.prefs(this).getString("dock_stil", "durchgehend"));
        knopf(T.s("Knopfleiste: ", "Button bar: ") + (schwebend ? T.s("schwebend (runde Knöpfe)", "floating (round buttons)") : "durchgehend") + "  ⇄", () -> {
            Anruf.prefs(this).edit().putString("dock_stil", schwebend ? "durchgehend" : "schwebend").apply(); zeigen();
        });
        boolean medien = "medien".equals(Anruf.prefs(this).getString("ton_kanal", "anruf"));
        knopf(T.s("Lautstärketasten: ", "Volume keys: ") + (medien ? T.s("Medien-Lautstärke", "Media volume") : T.s("Anruf-Lautstärke (Medien folgt)", "Call volume (media follows)")) + "  ⇄", () -> {
            Anruf.prefs(this).edit().putString("ton_kanal", medien ? "anruf" : "medien").apply(); zeigen();
        });
        String sp = Anruf.prefs(this).getString("sprechen", "ha");
        knopf(T.s("Sprechen mit mehreren: ", "Talking with several: ") + ("einer".equals(sp) ? T.s("immer nur einer (schnell)", "one at a time (fast)") : "gemischt".equals(sp)
                ? T.s("alle gleichzeitig", "everyone at once") : T.s("wie in Home Assistant", "as in Home Assistant")) + " …", () -> wahl(T.s("Wie sollen mehrere sprechen?", "How should several people talk?"),
                new String[]{T.s("Wie in Home Assistant eingestellt", "As set in Home Assistant"), T.s("Immer nur einer (schnell)", "One at a time (fast)"), T.s("Alle gleichzeitig (gemischt)", "Everyone at once (mixed)")},
                new String[]{"ha", "einer", "gemischt"}, sp, w -> Anruf.prefs(this).edit().putString("sprechen", w).apply()));
        erklaerung(T.s("Schnell: dein Mikrofon geht direkt an die Tür, kaum Verzögerung – es spricht immer nur einer. Gemischt: ", "Fast: your microphone goes straight to the door, almost no delay – only one talks at a time. Mixed: ")
                + T.s("mehrere können gleichzeitig reden, die Stimme kommt etwa 0,3–0,8 s später an. Gilt, wenn du das Gespräch leitest.", "several can talk at once, the voice arrives about 0.3–0.8 s later. Applies when you lead the call."));
        String sp2 = Anruf.prefs(this).getString("sparen", "aus");
        knopf(T.s("Datensparmodus: ", "Data saver: ") + ("immer".equals(sp2) ? "immer" : "mobil".equals(sp2) ? T.s("nur mit mobilen Daten", "only on mobile data") : "aus") + " …",
                () -> wahl(T.s("Datensparmodus", "Data saver"), new String[]{T.s("Aus – immer Live-Video", "Off – always live video"), T.s("Nur mit mobilen Daten (unterwegs)", "Only on mobile data (away)"), T.s("Immer", "Always")},
                        new String[]{"aus", "mobil", "immer"}, sp2, w -> Anruf.prefs(this).edit().putString("sparen", w).apply()));
        erklaerung(T.s("Standbild der Tür mit „Aktualisieren“ statt Live-Video; „Live starten“ schaltet Video und Sprechen trotzdem ein.", "Still image of the door with \"Refresh\" instead of live video; \"Start live\" still turns on video and talking."));
        int ks = Anruf.prefs(this).getInt("klingel_s", 0);
        knopf(T.s("Klingeln: ", "Ringing: ") + (ks > 0 ? ks + T.s(" Sekunden", " seconds") : T.s("wie in Home Assistant (", "as in Home Assistant (") + Anruf.letzter(this).optInt("dauer", 30) + " s)") + " …", () -> {
            final int[] werte = {0, 15, 20, 30, 45, 60, 90, 120};
            String[] namen = new String[werte.length], ws = new String[werte.length];
            for (int i = 0; i < werte.length; i++) { namen[i] = werte[i] == 0 ? T.s("wie in Home Assistant", "as in Home Assistant") : werte[i] + T.s(" Sekunden", " seconds"); ws[i] = "" + werte[i]; }
            wahl(T.s("Wie lange klingeln?", "How long to ring?"), namen, ws, "" + ks, w -> Anruf.prefs(this).edit().putInt("klingel_s", Integer.parseInt(w)).apply());
        });

        JSONObject l = Anruf.letzter(this);
        if (l.length() > 0) {
            abschnitt(T.s("Testen", "Test"));
            knopf(T.s("Probeanruf", "Test call"), () -> {   // erst HA (echter Anruf: Foto, Tür öffnen, Schalter); geht das nicht, nur hier üben
                android.widget.Toast.makeText(this, T.s("Probeanruf wird angefordert …", "Requesting test call …"), android.widget.Toast.LENGTH_SHORT).show();
                Anruf.probeAnfordern(l, r -> {
                    if (r == null) probeLokal(l);
                    else if (!r.isEmpty()) android.widget.Toast.makeText(this, "Home Assistant: " + r, android.widget.Toast.LENGTH_LONG).show();
                });
            });
            erklaerung(T.s("Lässt nur dieses Gerät klingeln – mit Bild der Tür, wie bei einem echten Klingeln.", "Rings only this device – with the door picture, like a real ring."));
        }

        abschnitt(T.s("Über", "About"));
        zeile(l.length() == 0 ? T.s("Noch nicht mit Home Assistant verbunden", "Not connected to Home Assistant yet") : T.s("Mit Home Assistant verbunden", "Connected to Home Assistant"), 15, Gespraech.GRAU);
        knopf(T.s("Nach Update suchen (Play Store)", "Check for updates (Play Store)"), () -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + getPackageName()))); }
            catch (Exception e) { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + getPackageName()))); }
        });
        zeile("Türklingel " + ver + " · DoorCall Intercom", 13, Gespraech.GRAU);
    }

    private void nichtStoerenWahl() {
        int dauer = Anruf.prefs(this).getInt("stumm_dauer_min", 60), bisMin = Anruf.prefs(this).getInt("stumm_bis_min", 7 * 60);
        String[] namen = {T.s("Für ", "For ") + dauerText(dauer), String.format(java.util.Locale.GERMANY, T.s("Bis %02d:%02d Uhr", "Until %02d:%02d"), bisMin / 60, bisMin % 60),
                T.s("Andere Dauer …", "Other duration …"), T.s("Andere Uhrzeit …", "Other time …")};
        new android.app.AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(T.s("Nicht stören", "Do not disturb"))
                .setItems(namen, (dd, w) -> {
                    if (w == 0) stummSetzen(System.currentTimeMillis() + dauer * 60_000L);
                    else if (w == 1) stummSetzen(bisZeit(bisMin));
                    else if (w == 2) stummFuer(dauer);
                    else stummBis(bisMin);
                }).setNegativeButton(T.s("Abbrechen", "Cancel"), null).show();
    }

    private void stummFuer(int dauer) {
        rad(T.s("Wie lange nicht stören? (Std : Min)", "Do not disturb for how long? (h : min)"), dauer, m -> {
            if (m <= 0) return;
            Anruf.prefs(this).edit().putInt("stumm_dauer_min", m).apply();
            stummSetzen(System.currentTimeMillis() + m * 60_000L);
        });
    }

    private void stummBis(int bisMin) {
        rad(T.s("Nicht stören bis (Uhrzeit)", "Do not disturb until (time)"), bisMin, m -> { Anruf.prefs(this).edit().putInt("stumm_bis_min", m).apply(); stummSetzen(bisZeit(m)); });
    }

    private static long bisZeit(int m) {
        java.util.Calendar k = java.util.Calendar.getInstance();
        k.set(java.util.Calendar.HOUR_OF_DAY, m / 60); k.set(java.util.Calendar.MINUTE, m % 60); k.set(java.util.Calendar.SECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(java.util.Calendar.DAY_OF_MONTH, 1);
        return k.getTimeInMillis();
    }

    private void stummSetzen(long bis) { Anruf.prefs(this).edit().putLong("stumm_bis", bis).apply(); zeigen(); }

    private void wahl(String titel, String[] namen, String[] werte, String akt, java.util.function.Consumer<String> ok) {
        new android.app.AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert).setTitle(titel)
                .setSingleChoiceItems(namen, Math.max(0, java.util.Arrays.asList(werte).indexOf(akt)), (dd, w) -> {
                    ok.accept(werte[w]); dd.dismiss(); zeigen();
                }).setNegativeButton(T.s("Abbrechen", "Cancel"), null).show();
    }

    private boolean mikOk() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }
    private boolean benOk() { return Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED; }
    private boolean vollOk() { NotificationManager nm = Anruf.nm(this); return Build.VERSION.SDK_INT < 34 || nm.canUseFullScreenIntent(); }
    private boolean ueberOk() { return Settings.canDrawOverlays(this); }

    private static String dauerText(int m) {
        return m % 60 == 0 ? (m / 60) + (m == 60 ? T.s(" Stunde", " hour") : T.s(" Stunden", " hours")) : m < 60 ? m + T.s(" Min", " min") : (m / 60) + T.s(" Std ", " h ") + (m % 60) + T.s(" Min", " min");
    }

    /** Uhrzeit-Rad (Drehräder, 24 h); Ergebnis in Minuten. */
    private void rad(String titel, int min, java.util.function.IntConsumer ok) {
        android.app.TimePickerDialog dlg = new android.app.TimePickerDialog(this, android.R.style.Theme_Holo_Dialog,
                (v, h, m) -> ok.accept(h * 60 + m), min / 60, min % 60, true);
        dlg.setTitle(titel);
        dlg.show();
    }

    /** Probeanruf ohne HA: altes Foto aus dem Verlauf, Tür öffnen geht dabei nicht. Wird nicht als "Zuletzt" gespeichert. */
    private void probeLokal(JSONObject l) {
        android.widget.Toast.makeText(this, T.s("Home Assistant nicht erreichbar – Probe nur auf diesem Gerät", "Home Assistant not reachable – test only on this device"), android.widget.Toast.LENGTH_LONG).show();
        try {
            JSONObject j = new JSONObject(l.toString()).put("id", "probe_" + System.currentTimeMillis()).put("webhook", "")
                    .put("webhook_extern", "").put("oeffnen", false);
            JSONArray v = Anruf.verlaufListe(this);
            for (int i = 0; i < v.length(); i++) {
                String f = v.optJSONObject(i) == null ? "" : v.optJSONObject(i).optString("bild");
                if (!f.isEmpty()) { j.put("bild_lokal", new java.io.File(new java.io.File(getFilesDir(), "verlauf"), f).getPath()); break; }
            }
            Anruf.klingeln(this, j);
        } catch (Exception ignored) {}
    }

    // ------------------------------------------------------------ Wer war da
    private void verlauf() {
        unterKopf(T.s("Wer war da", "Who was there"));
        JSONArray v = Anruf.verlaufListe(this);
        if (v.length() == 0) { zeile(T.s("Noch niemand.", "Nobody yet."), 15, Gespraech.GRAU); return; }
        java.io.File ordner = new java.io.File(getFilesDir(), "verlauf");
        for (int i = 0; i < v.length(); i++) {
            JSONObject e = v.optJSONObject(i);
            if (e == null) continue;
            LinearLayout z = new LinearLayout(this);
            z.setGravity(Gravity.CENTER_VERTICAL);
            z.setPadding(0, (int) (6 * d), 0, (int) (6 * d));
            android.widget.ImageView b = new android.widget.ImageView(this);
            b.setScaleType(android.widget.ImageView.ScaleType.CENTER_CROP);
            String f = e.optString("bild");
            if (!f.isEmpty()) b.setImageBitmap(android.graphics.BitmapFactory.decodeFile(new java.io.File(ordner, f).getPath()));
            else b.setImageResource(R.drawable.ic_launcher);
            z.addView(b, new LinearLayout.LayoutParams((int) (112 * d), (int) (84 * d)));
            String aus = e.optString("ausgang");
            int farbe = aus.equals("verpasst") ? Gespraech.ROT : aus.equals("angenommen") ? Gespraech.GRUEN : Gespraech.GRAU;
            TextView t = text(e.optString("name") + "\n" + android.text.format.DateFormat.format("EEE dd.MM. HH:mm", e.optLong("t")) + " · " + aus, 15, farbe);
            t.setPadding((int) (14 * d), 0, 0, 0);
            z.addView(t);
            liste.addView(z);
        }
    }

    // ------------------------------------------------------------ Bausteine
    private void unterKopf(String titel) {
        LinearLayout kopf = new LinearLayout(this);
        kopf.setGravity(Gravity.CENTER_VERTICAL);
        TextView pfeil = text("‹", 34, Gespraech.SCHRIFT);
        pfeil.setPadding(0, 0, (int) (14 * d), (int) (4 * d));
        pfeil.setContentDescription(T.s("Zurück", "Back"));
        pfeil.setOnClickListener(v -> gehe(START));
        kopf.addView(pfeil);
        kopf.addView(text(titel, 26, Gespraech.SCHRIFT));
        kopf.setOnClickListener(v -> gehe(START));
        liste.addView(kopf);
        linie();
    }

    private void linie() {
        View linie = new View(this);   // blaue Linie wie auf der Remote
        linie.setBackgroundColor(Gespraech.BLAU);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, (int) (3 * d));
        lp.bottomMargin = (int) (8 * d);
        liste.addView(linie, lp);
    }

    private void abschnitt(String t) {
        TextView v = text(t, 20, Gespraech.SCHRIFT);
        v.setPadding(0, (int) (18 * d), 0, (int) (4 * d));
        liste.addView(v);
    }

    private void erklaerung(String t) {
        TextView v = text(t, 13, Gespraech.GRAU);
        v.setPadding((int) (4 * d), (int) (4 * d), (int) (4 * d), 0);
        liste.addView(v);
    }

    private TextView text(String t, int sp, int farbe) {
        TextView v = new TextView(this);
        v.setTypeface(Gespraech.schrift(this));
        v.setText(t); v.setTextSize(sp); v.setTextColor(farbe);
        return v;
    }

    private void zeile(String t, int sp, int farbe) {
        TextView v = text(t, sp, farbe);
        v.setPadding(0, (int) (6 * d), 0, (int) (6 * d));
        liste.addView(v);
    }

    private GradientDrawable form(int farbe, int rand) {
        GradientDrawable g = new GradientDrawable();
        g.setCornerRadius(14 * d);
        g.setColor(farbe);
        if (rand != 0) g.setStroke((int) d, rand);
        return g;
    }

    /** Farbiger Hinweis-Kasten (Titel + Text), optional antippbar. */
    private void hinweis(String titel, String text, int farbe, Runnable r) {
        LinearLayout k = new LinearLayout(this);
        k.setOrientation(LinearLayout.VERTICAL);
        k.setPadding((int) (16 * d), (int) (12 * d), (int) (16 * d), (int) (12 * d));
        k.setBackground(form(Gespraech.KACHEL, farbe));
        k.addView(text(titel, 17, farbe));
        TextView t = text(text, 14, Gespraech.GRAU);
        t.setPadding(0, (int) (4 * d), 0, 0);
        k.addView(t);
        if (r != null) k.setOnClickListener(v -> r.run());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = (int) (10 * d);
        liste.addView(k, lp);
    }

    /** Große Ziel-Kacheln im Raster (Symbol oben, Name darunter); Spalten nach Bildschirmbreite. */
    private void kacheln(java.util.List<String[]> ziele, int farbe) {
        int breiteDp = (int) (getResources().getDisplayMetrics().widthPixels / d) - 40;
        int spalten = Math.max(2, Math.min(5, breiteDp / 170));
        LinearLayout reihe = null;
        for (int i = 0; i < ziele.size(); i++) {
            if (i % spalten == 0) {
                reihe = new LinearLayout(this);
                LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(-1, -2);
                rp.topMargin = (int) (10 * d);
                liste.addView(reihe, rp);
            }
            String[] z = ziele.get(i);
            LinearLayout k = new LinearLayout(this);
            k.setOrientation(LinearLayout.VERTICAL);
            k.setGravity(Gravity.CENTER);
            k.setPadding((int) (8 * d), (int) (16 * d), (int) (8 * d), (int) (14 * d));
            k.setBackground(form(farbe, farbe == Gespraech.KACHEL ? Gespraech.RAND : 0));
            TextView sym = text(z[2], 30, Gespraech.SCHRIFT);
            sym.setGravity(Gravity.CENTER);
            k.addView(sym, new LinearLayout.LayoutParams(-1, -2));
            TextView n = text(z[1], 15, Gespraech.SCHRIFT);
            n.setGravity(Gravity.CENTER);
            n.setMaxLines(2);
            n.setEllipsize(android.text.TextUtils.TruncateAt.END);
            n.setPadding(0, (int) (6 * d), 0, 0);
            k.addView(n, new LinearLayout.LayoutParams(-1, -2));
            k.setOnClickListener(v -> rufen(z[0], z[1]));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, (int) (112 * d), 1);
            if (i % spalten > 0) lp.leftMargin = (int) (10 * d);
            reihe.addView(k, lp);
        }
        if (reihe != null) for (int r = ziele.size() % spalten; r > 0 && r < spalten; r++) {   // letzte Reihe auffüllen
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, (int) (112 * d), 1);
            lp.leftMargin = (int) (10 * d);
            reihe.addView(new View(this), lp);
        }
    }

    /** Kleine Kacheln in einer Reihe (Symbol + Text nebeneinander). */
    private void klein(java.util.List<Object[]> eintraege) {
        LinearLayout reihe = new LinearLayout(this);
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(-1, -2);
        rp.topMargin = (int) (10 * d);
        liste.addView(reihe, rp);
        for (int i = 0; i < eintraege.size(); i++) {
            Object[] e = eintraege.get(i);
            TextView k = text(e[0] + "  " + e[1], 15, Gespraech.SCHRIFT);
            k.setGravity(Gravity.CENTER);
            k.setPadding((int) (8 * d), (int) (14 * d), (int) (8 * d), (int) (14 * d));
            k.setBackground(form(Gespraech.KACHEL, Gespraech.RAND));
            k.setOnClickListener(v -> ((Runnable) e[2]).run());
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1);
            if (i > 0) lp.leftMargin = (int) (10 * d);
            reihe.addView(k, lp);
        }
    }

    /** Breite Kachel (Liste in den Einstellungen). */
    private void knopf(String t, Runnable r) {
        TextView b = text(t, 16, Gespraech.SCHRIFT);
        b.setGravity(Gravity.CENTER_VERTICAL);
        b.setPadding((int) (16 * d), (int) (14 * d), (int) (16 * d), (int) (14 * d));
        b.setBackground(form(Gespraech.KACHEL, Gespraech.RAND));
        b.setOnClickListener(v -> r.run());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = (int) (8 * d);
        liste.addView(b, lp);
    }
}
