# Sama

Gebetszeiten, Qibla-Kompass und Quran als Web-App für den iPhone-Homescreen. Graphit, SF Pro, ein Akzent in Grün.

## Funktionen

- **Gebetszeiten:** Muslimische Weltliga, Asr nach Standardmethode, Siebtel der Nacht für kurze Sommernächte. Jede Zeit lässt sich antippen und um ±30 Minuten anpassen.
- **Andere Tage:** Über die Startseite nach links wischen für morgen, nach rechts für gestern; „Heute ›“ neben „Vorschau“ führt zurück.
- **Erinnerungen:** Über den iPhone-Kalender. Im Anpassen-Fenster „Erinnerung im Kalender“ antippen; das legt die Zeit für 30 Tage mit Alarm an. Eine Web-App wird im Hintergrund angehalten und kann selbst nicht zuverlässig benachrichtigen.
- **Standort:** Unten in der Fußzeile auf den Ortsnamen tippen fragt das GPS einmal ab; der letzte Ort bleibt gespeichert, bis du ihn wieder aktualisierst. Ist der Zugriff in Safari erlaubt, schaut Sama beim Öffnen leise nach und fragt bei mehr als 30 km Abstand „Du bist in … · Aktualisieren“ (✕ = später); geändert wird nie automatisch. Klappt das GPS nicht, steht unten kurz der Grund mit „Stadt wählen“ (öffnet eine Ortssuche zum Eintippen; der gewählte Ort bleibt wie ein per GPS ermittelter gespeichert).
- **Qibla:** Die Nadel direkt hinter dem Gebetsnamen antippen (in Ruhe zeigt sie die Richtung von Norden aus; auf Vorschau-Tagen fehlt sie). Beim Öffnen pendelt sie dreimal leise aus, bis du Qibla einmal benutzt hast; mit „Bewegung reduzieren“ bleibt sie still. Die Zeile „Asr in 1 Std.“ wird dann zum Live-Kompass („23° nach rechts drehen“, ausgerichtet grün); Nadel oder Text antippen beendet. Der Kompass rechnet die magnetische Missweisung nach dem Weltmagnetfeldmodell WMM 2025 ein (Bremen 2026: rund 4° Ost) und meldet, wenn das Handy nicht flach gehalten wird.
- **Islamische Tage:** Weiße Tage, Ramadan, letzte zehn Nächte (ab Maghrib am 20.), Eid, Arafah, Ashura und weitere nach Umm al-Qura. Lassen sich um bis zu zwei Tage verschieben, falls die eigene Moschee abweicht. Export als Kalenderdatei mit Erinnerung am Vorabend.
- **Quran:** Zeile „Quran“ unter dem Hadith antippen (zeigt „Weiter bei …“). Arabisch (Amiri Quran), Deutsch (Bubenheim & Elyas), Englisch (Saheeh International), Transliteration. Verse markieren, Lesezeichen, zuletzt gelesen, Sicherung als Datei.
- **Dhikr:** Tasbih nach dem Gebet (33 · 33 · 33 + 1) über das Ketten-Symbol oben rechts im Quran; ganze Fläche zählt, Stand bleibt bis zum nächsten Tag.
- **Hadith des Tages:** Sahih al-Bukhari, Sahih Muslim, 40 Hadith an-Nawawi.
- **Offline:** App, Schriften und einmal geöffnete Suren funktionieren ohne Netz. Markierungen und Einstellungen bleiben auf dem Gerät.

## Aufbau

Klassische Skripte ohne Build-Schritt. Sie teilen sich einen Gültigkeitsbereich und werden in dieser Reihenfolge geladen (siehe `index.html`):

| Datei | Inhalt |
|---|---|
| `js/basis.js` | Hilfsfunktionen, Speicher, Toast, Bewegung, Ansichten, Sheets |
| `js/zeiten.js` | Hijri, Gebetszeiten, Gebetsliste, andere Tage, islamische Tage, Minuten-Anpassung, Ort |
| `js/qibla.js` | Qibla-Kompass |
| `js/quran.js` | Quran, Markierungen, Anzeige, Sicherung |
| `js/dhikr.js` | Tasbih |
| `js/hadith.js` | Hadith des Tages |
| `js/start.js` | Start, muss zuletzt geladen werden |

## Sheets: Glas oder flach

Sheets (Ort, Anpassen, Islamische Tage, Anzeige, Vers markieren) sind standardmäßig Glas mit Abdunklung dahinter. Die flache Variante (Apple-Grau `#1c1c1e`, ohne Unschärfe) schaltet man mit einer Klasse am `<html>`-Element in `index.html` ein: `<html lang="de" class="sheets-flat">`. Bei „Transparenz reduzieren“ und „Kontrast erhöhen“ im iPhone greift automatisch die flache Fläche.

Neue Dateien auch in `sw.js` (Liste `SHELL`) eintragen und dort die Cache-Version `V` erhöhen.

## Geschwindigkeit: was man beibehalten sollte

- `times()` rechnet jeden Tag nur einmal (Zwischenspeicher `tCache`); `setAdj` und `setLoc` leeren ihn. Wer Ort oder Minuten-Anpassung anders ändert, muss `tCache.clear()` aufrufen.
- Der 15-Sekunden-Takt schreibt nur bei Änderung ins DOM: `setHTML` und `setText` (basis.js). Direktes `textContent=`/`innerHTML=` auf Elementen, die `renderTimes` pflegt, vermeiden.
- Datums- und Zeitformate laufen über einmal angelegte `Intl.DateTimeFormat` (`F_TIME`, `F_WDS` … in zeiten.js), nicht über `toLocale…String`.
- `events()` fragt das Hijri-Datum nur einmal je Monat bei Intl nach und zählt sonst hoch.
- Lange Suren erscheinen mit den ersten 30 Versen und werden danach blockweise ergänzt (`fillVerses` in quran.js). Kein `content-visibility` auf Versen: Safari hat kein Scroll-Anchoring, die Seite würde beim Hochscrollen springen.
- Skripte laden mit `defer` (Reihenfolge bleibt), die Hadith-Schrift ist vorgeladen.

## Quellen und Lizenzen

- Sama selbst: MIT-Lizenz (`LICENSE`)

- Gebetszeiten: [adhan-js](https://github.com/batoulapps/adhan-js) (MIT)
- Missweisung: [magvar](https://github.com/dpyeates/magvar), WMM 2025 (MIT)
- Quran-Texte: [alquran.cloud](https://alquran.cloud)
- Hadithe: [hadith-api](https://github.com/fawazahmed0/hadith-api)
- Schriften: Amiri und Amiri Quran, lokal eingebunden (SIL Open Font License, `fonts/OFL-Amiri.txt`)
- App-Icon: der Buchstabe „س“ aus „سماء“ (Sama, der Himmel), gesetzt in Aref Ruqaa (SIL Open Font License)
