# Aufträge an den Entwickler

Vom CPO. Nur für Funktionen mit Status "bestätigt" in spec.md. Rückfragen bitte in dev-fragen.md.

## Auftrag 1 (05.12.2026): Einstieg und Wochen-Startseite — erster testbarer Prototyp

**Ziel:** Eine Schwangere (oder Partner:in) öffnet Sprössling, richtet sich ohne Konto ein und sieht sofort ihre aktuelle Woche. Dieser Stand soll mit 5–10 Erstgebärenden getestet werden (E-7).

**Umfang (spec.md):** F-01, F-02, A-1, A-2 (nur Startwoche), S-3, D-1, D-2, D-6, S-5 (Notfall-Hinweis).

1. **Einstieg ohne Konto (A-1, F-01):**
   - Begrüssung Sprössling / Kurs Kugelzeit, kurzer Satz zum Nutzen.
   - Einwilligung zur Verarbeitung von Gesundheitsdaten, verständlich (D-2), mit Link Datenschutz. Ohne Einwilligung kein Weiter, aber freundlich erklärt.
   - Land wählen: Schweiz, Deutschland, Österreich.
   - Rolle wählen: "Ich bin schwanger" / "Mein:e Partner:in ist schwanger". (Partner-Verknüpfung ist NICHT Teil dieses Auftrags; Partner-Rolle zeigt vorerst dieselbe Wochenseite.)
   - Geburtstermin eingeben ODER ersten Tag der letzten Periode (App rechnet ET = +280 Tage). Plausibilitätsprüfung (nicht in der Vergangenheit/mehr als 42 Wochen).
   - Hinweis "ersetzt keine Beratung durch Ärztin oder Hebamme" (D-6).
2. **Wochen-Startseite (F-02):** aktuelle SSW und Tag (z. B. "SSW 14+3"), Trimester, Baby-Grösse mit Vergleich (Frucht/Gegenstand) und ungefähre Länge/Gewicht, kurzer Wochenüberblick (2–3 Sätze), Platzhalter für "Wochenpaket" und Button "Lektion starten" (noch ohne Lektionen, z. B. "bald verfügbar").
3. **Termin ändern (S-3):** In Einstellungen Geburtstermin jederzeit änderbar; Woche wird neu berechnet.
4. **Notfall (S-5):** Gut auffindbarer Bereich "Warnzeichen & Notfall" mit Notrufnummer je Land (CH 144, DE/AT 112) und Satz "Bei Blutungen, starken Schmerzen, Fruchtwasserabgang oder weniger Kindsbewegungen sofort Ärztin/Hebamme oder Notruf".
5. **Daten (D-1, D-5):** Nur Land, Rolle, Termin lokal bzw. minimal speichern. Einstellung "Alle Daten löschen".
6. **Inhalte nicht im Code:** Wochentexte und Baby-Grössen für SSW 4–42 kommen aus einer Inhaltsquelle (Tabelle/CMS, deine Wahl), mit Feldern Land (CH/DE/AT/alle), "geprüft von", "geprüft am". Platzhalter-Inhalte sind ok, klar als Entwurf markiert.

**Nicht in diesem Auftrag:** Lektionen, Partner-Verknüpfung, Konto, Bezahlung, Erinnerungen, Album, Brief ans Baby, Fehlgeburt-Ablauf (S-1, kommt mit Auftrag zur Fortschrittslogik).

**Ton:** "du", ruhig, nicht belehrend, keine Gewichts-Ermahnungen.

**Fertig, wenn:** Einstieg und Wochenseite laufen auf iOS und Android (Testbuild oder Expo Go), Termin änderbar, Daten löschbar, Notfallbereich erreichbar. Bitte kurze Notiz in diesem Dokument + Nachricht an den CPO.

**Notiz Entwickler (05.12.2026): umgesetzt, Gerätetest offen.**
- Code auf Branch `auftrag-1-einstieg-wochenseite` (baut auf `setup/grundgeruest` auf), noch nicht auf main.
- Umgesetzt: Einstieg in 5 Schritten (Begrüssung, Einwilligung mit "Nicht jetzt"-Erklärung, Land, Rolle, Termin oder Periode mit Prüfung), Hinweis "ersetzt keine Beratung", Wochenseite (SSW+Tag, Trimester, Tage bis Termin, Baby-Grösse mit Vergleich und Mass, Überblick, Entwurf-Vermerk, Wochenpaket-Platzhalter), Termin ändern, "Warnzeichen & Notfall" mit Anruf-Knopf (auch schon im Einstieg erreichbar), "Alle Daten löschen".
- Inhalte: `content/wochen.json` (SSW 4–42) und `content/laender.json`, mit Land, Status, "geprüft von/am". Alles als Entwurf markiert; Wochentexte sind Platzhalter, Baby-Grössen Richtwerte.
- Daten: nur Land, Rolle, Termin und Zeitpunkt der Einwilligung, verschlüsselt auf dem Gerät.
- Geprüft: 18 automatische Tests, Typprüfung, Lint; App baut für iOS und Android; kompletter Ablauf im Browser durchgeklickt.
- Offen: Test auf echten Handys braucht Konten bei Expo/Apple/Google und die App-Kennung (dev-fragen.md F13, F14). Kleine Entscheide zur Bestätigung in F15.

## Auftrag 2 (05.12.2026): Lernpfad, Lektionen, Belohnungen, Album und "Schwangerschaft beendet"

**Ziel:** Die Schwangere sieht ihr Wochenpaket als Pfad, macht Lektionen, sammelt Abzeichen und Wochenkarten, ohne Druck. Und die App reagiert richtig, wenn die Schwangerschaft endet.

**Umfang (spec.md):** F-03, F-04, F-08 (ohne Urkunde/Geburt), F-11, A-2, A-3, S-1, S-3. Inhaltsformat: claude/redaktionsleitfaden.md (Abschnitt 2 "Vorlage Lektion").

1. **Inhaltsmodell Lektion** nach Redaktionsleitfaden: SSW, Thema, Zielgruppe (Schwangere/Partner:in), Land, Titel, Lernziel, Erklärkarten, Fragen (Quiz 1 aus 3, Wahr/Falsch, Wischen "Okay oder meiden?") mit Erklärung pro Frage, Quellen, Warnzeichen-Flag, Status/geprüft von/am. Die Autorin soll Inhalte ohne Entwickler pflegen können (z. B. Tabelle/CMS, deine Wahl; einfache Eingabe für Nicht-Techniker:innen ist wichtig).
2. **Lernpfad (F-03, A-3):** Pro Woche ein Abschnitt mit 5–7 Lektionen als Stationen. Aktuelle Woche frei in eigenem Tempo; künftige Wochen gesperrt (Schloss + "ab SSW x"). Frühere Wochen freiwillig nachholbar, ohne "Rückstand"-Anzeige (A-2).
3. **Lektions-Ablauf (F-04):** Erklärkarten → Fragen → Abschluss. Nach jeder Antwort Erklärung, bei falscher Antwort freundlich ("Viele denken das ..."). Kein Leben/Herzen-System, keine Strafe. Lektion jederzeit abbrechbar, Fortschritt bleibt.
4. **Belohnungen (F-08):** Punkte pro Lektion; Abzeichen für "erstes Wochenpaket", Trimester-Meilensteine. KEINE Streak/Serie, keine Verlust-Mechanik, keine vorwurfsvollen Texte.
5. **Wachstumskarten-Album (F-11):** Nach abgeschlossenem Wochenpaket gibt es die Sammelkarte der Woche (Baby-Grösse + Satz). Album-Ansicht mit gesammelten und noch offenen Karten (offene neutral, nicht als "verpasst").
6. **Terminänderung (S-3):** Wochen verschieben sich; abgeschlossene Lektionen und Karten bleiben.
7. **Schwangerschaft beendet (S-1) — sehr sorgfältig:**
   - Eintrag leicht erreichbar in Einstellungen und auf der Wochenseite (dezent), Text neutral: "Meine Schwangerschaft hat geendet".
   - Bestätigungsschritt ohne Begründungspflicht.
   - Danach sofort: keine Baby-Inhalte, keine Wochenseite, keine Abzeichen/Punkte, keine Erinnerungen, keine Kauf-Angebote.
   - Ruhige Seite: kurzer mitfühlender Text, Hilfsangebote je Land (Inhalt aus Inhaltsquelle, Platzhalter ok), Notfall-Hinweis.
   - Wahl: "Daten löschen", "Daten behalten", "Später neu starten" (neue Schwangerschaft, Einstieg von vorn; bezahlter Kurs wird später übernommen, Bezahlung ist noch nicht Teil dieses Auftrags).
   - Partner-Teil folgt mit dem Partner-Auftrag.
8. **Platzhalter-Inhalte:** Mindestens SSW 12–14 mit je 5 Lektionen als Entwurf, damit man den Ablauf testen kann (gern mit dem Käse-Beispiel aus dem Leitfaden, als "Entwurf, ungeprüft" markiert).

**Nicht in diesem Auftrag:** Partner-Verknüpfung, Konto, Bezahlung/Gratis-Grenze, Erinnerungen, Suche, PDFs, Brief ans Baby, Geburt/Urkunde.

**Fertig, wenn:** Pfad, Lektion, Abzeichen, Album und S-1 laufen auf iOS/Android, Tests grün, Bilder der wichtigsten Screens (inkl. S-1) im Projektordner. Notiz hier + Nachricht an den CPO.

**Notiz Entwickler (05.12.2026): umgesetzt, Gerätetest offen (F13/F14).**
- Code auf Branch `auftrag-2-lernpfad` (baut auf Auftrag 1 auf), noch nicht auf main. Bilder: Projektordner `sproessling/bilder-auftrag-2/`.
- **Inhalte für die Autorin:** eine Datei pro Lektion (`content/lektionen/`) und pro Woche (`content/wochen/`), Felder genau nach Redaktionsleitfaden Abschnitt 2. Dazu eine Redaktionsoberfläche (Decap CMS, `cms/`): Formulare im Browser, Anmeldung per E-Mail-Einladung, kein GitHub-Konto nötig. Jede Änderung wird automatisch geprüft (fehlende Erklärung, nicht genau 3 Antworten, "geprüft" ohne Name/Datum/Quelle usw.). Freischalten der Oberfläche siehe dev-fragen F16.
- **Lernpfad:** aktuelle Woche als Stationen, nächste 2 Wochen mit Schloss "ab SSW x", frühere Wochen unter "Frühere Wochen ansehen" (freiwillig, ohne Rückstand-Anzeige).
- **Lektion:** Lernziel, Erklärkarten, Fragen (Quiz, Wahr/Falsch, Wischen mit Knöpfen als Alternative), nach jeder Antwort Erklärung; falsch = "Gute Frage, viele denken das." + richtige Antwort. Kein Herzen-System. Abbrechen jederzeit, die App merkt sich den Schritt.
- **Belohnungen:** 10 Punkte pro Lektion (nur beim ersten Mal), Abzeichen "Erste Lektion", "Erstes Wochenpaket", "Zweites/Drittes Trimester" (für erreichte Woche, auch bei spätem Einstieg). Keine Serie, nichts kann verloren gehen.
- **Album:** Sammelkarte nach fertigem Wochenpaket; offene Karten neutral als "SSW x".
- **S-1:** "Meine Schwangerschaft hat geendet" dezent auf Wochenseite und in Einstellungen → Bestätigung ohne Begründung → danach nur noch die Ruheseite (Hilfsangebote je Land, Notfall-Hinweis ohne Baby-Bezug, Daten behalten / neu beginnen / löschen). Pfad, Lektionen, Album, Punkte sind danach nicht mehr erreichbar (geprüft).
- **S-3:** Fortschritt hängt an Lektion und Woche, nicht am Termin; bleibt bei Terminänderung.
- **Platzhalter:** 15 Lektionen SSW 12–14 (Käse-Beispiel aus dem Leitfaden dabei), alle "Entwurf, ungeprüft", Quellen als Platzhalter. Hilfsangebote: Die Dargebotene Hand 143 (CH), TelefonSeelsorge 0800 111 0 111 (DE) und 142 (AT) plus Platzhalter Fachstelle Kindsverlust.
- **Geprüft:** 40 automatische Tests, Typprüfung, Lint; iOS- und Android-Build; kompletter Ablauf im Browser (Einstieg → 5 Lektionen → Karte/Abzeichen → S-1 → Sperre).
- **Bitte fachlich prüfen lassen:** alle Lektionstexte und der Notfall-Satz auf der Ruheseite ("Bei starken Blutungen, starken Schmerzen oder Fieber: sofort Ärztin, Hebamme oder Notruf").

## Auftrag 3 (21.12.2026): "Darf ich ...?"-Suche (F-05)

Erteilt vom Koordinator am 21.12.2026 direkt an die Entwicklung; hier nachgetragen.

**Umfang:** genau, was spec.md festhält, nichts darüber hinaus:
- F-05: Suche "Darf ich ...?" (Lebensmittel, Sport, Medikamenten-Hinweis "frag Arzt").
- P-1: Suche gehört zum Gratis-Teil.
- S-1: nach "Schwangerschaft beendet" keine Baby-Inhalte, also auch keine Suche.
- S-5: Warnzeichen immer mit Hinweis "sofort Ärztin/Hebamme oder Notruf".
- S-8, D-6: nur allgemeine Information, keine individuellen Empfehlungen; Hinweis "ersetzt keine Beratung".
- D-7: jeder Eintrag mit Status und "geprüft von/am".
- Redaktionsleitfaden Abschnitt 3 (Vorlage "Darf ich ...?": Frage, Kurzantwort Ja/Nein/Mit Vorsicht, Erklärung max. 60 Wörter, Land, Quellen, geprüft von/am; Medikamente nie Dosierungen, immer "Frag deine Ärztin, Hebamme oder Apotheke").

**Stand:** gebaut auf Branch `auftrag-2-lernpfad` (Commit 79d77cb), Prüfung siehe claude/qa-bericht.md, Prüfung 3.

## Auftrag 4 (21.12.2026): Sanfte Erinnerungen

**Warum diese Funktion:** Auftrag der Koordination vom 21.12.: die nächste bestätigte Funktion mit geklärten Abläufen und Sonderfällen, die ohne Store-Konten, Server oder App-Kennung baubar ist. F-09 erfüllt das als einzige vollständig (A-5 bestätigt, lokale Benachrichtigungen brauchen keinen Server). Nicht gewählt, weil etwas fehlt: F-07 Partner und F-12 Verschenken brauchen Konto und Server (A-1), F-10 Kurse und der Folgekurs-Teil von A-6 brauchen Bezahlung, F-06 PDFs und F-13 Brief ans Baby brauchen erst Inhalte (PDFs bzw. Wochenfragen), A-6 Geburt braucht die Urkunde für beide Eltern (Partner) und die offene Rabatthöhe.

**Umfang (spec.md):** F-09, A-5, dazu S-1 (keine Erinnerungen nach dem Ende), S-3 (Terminkorrektur), Kernnutzen "keine vorwurfsvollen Push-Nachrichten".

1. **Standard aus (A-5).** Nichts wird ohne Zustimmung eingeplant; die Erlaubnis des Systems wird erst beim Einschalten erfragt.
2. **Angebot beim Einstieg (A-5):** einmaliges, überspringbares Angebot einer täglichen Erinnerung mit frei wählbarer Uhrzeit, plus Hinweis bei Beginn einer neuen Woche.
3. **Jederzeit abschaltbar (A-5):** in den Einstellungen ein- und ausschalten, Uhrzeit ändern, Wochenhinweis getrennt schaltbar.
4. **Ton (Kernnutzen):** nie vorwurfsvoll, keine Serie, kein "du hast verpasst". Einladend und kurz.
5. **Schwangerschaft beendet (S-1):** alle Erinnerungen sofort weg; auch beim Löschen aller Daten.
6. **Terminkorrektur (S-3):** Wochenhinweise werden neu berechnet.

**Nicht in diesem Auftrag:** Push vom Server, Erinnerungen für Partner:in (folgt mit F-07).

**Fertig, wenn:** Einstieg, Einstellungen und S-1 verhalten sich wie oben, Tests grün, iOS-/Android-Bundle baut. Gerätetest der Benachrichtigungen selbst braucht einen Testbuild (F13/F14).

## Auftrag 5 (21.12.2026): Geburt – "Baby ist da" und sanfte Nachfrage nach dem Termin

**Warum:** Gesamttest Q-27: Nach dem Termin zeigt die App wochenlang "Termin war vor x Tagen" und die Baby-Grösse. Auftrag der Koordination vom 21.12.

**Umfang (spec.md):** A-6, S-2, D-1 (Babyname nur für die Urkunde), dazu S-1 (gleich gut erreichbar), A-5 (keine Erinnerungen mehr nach der Geburt).

1. **"Baby ist da" (A-6):** jederzeit erreichbar (Wochenseite und Einstellungen), gleichwertig neben "Schwangerschaft hat geendet". Ablauf: Gratulation → Geburtsdatum und, freiwillig, Babyname → Urkunde → (Folgekurs-Angebot, siehe "nicht in diesem Auftrag").
2. **Sanfte Nachfrage (A-6):** Ist der Termin "einige Tage" vorbei ohne Meldung, fragt die App neutral nach. Nie gratulieren, bevor jemand "Baby ist da" gewählt hat. Die Antworten "Baby ist da", "Noch schwanger" und "Schwangerschaft hat anders geendet" (S-1) sind gleich gut erreichbar.
3. **Frühgeburt (S-2):** "Baby ist da" vor dem Termin → Gratulation, Urkunde, Hinweis auf Infos zu Frühchen; restliche Lektionen bleiben freiwillig lesbar.
4. **Urkunde:** mit Babyname und Geburtsdatum, auf diesem Gerät. Der Teil "für beide Eltern" folgt mit der Partner-Verknüpfung (F-07).
5. **Datenschutz (D-1):** Babyname nur für die Urkunde; erscheint in Einwilligung, Datenschutz, Export; wird mit "Alle Daten löschen" gelöscht.

**Nicht in diesem Auftrag:** Urkunde für die Partner:in (braucht F-07), Folgekurs-Angebot mit Rabatt (braucht Bezahlung, Rabatthöhe offen). Offene Punkte in dev-fragen F18.

**Fertig, wenn:** Ablauf, Nachfrage, S-2 und Übergang zu S-1 laufen, Tests grün, Bundles bauen, Bilder im Projektordner, Meldung an "Qualität und Test".
