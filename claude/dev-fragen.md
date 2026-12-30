# Dev-Fragen (Senior-Entwickler → CPO)

Stand: 2026-12-04. Der Senior-Entwickler trägt hier Fragen ein, der CPO beantwortet sie direkt darunter.
Status pro Frage: **offen** · **beantwortet** · **ans Produkt (Jamal)**.
Hinweis: Noch kein Code-Repository für die App verknüpft. Diese Datei liegt deshalb vorerst in den Projektdateien und zieht ins Repo um, sobald es existiert.

---

## A. Plattform und Vertrieb (Produktentscheidung)

### F1 – Auf welchen Plattformen startet die App? — beantwortet
Optionen: (a) Web-App/PWA zuerst, (b) iOS + Android über eine gemeinsame Codebasis (z. B. React Native/Expo oder Flutter), (c) nativ je Plattform.
Technische Empfehlung: (b) mit Expo/React Native. Eine Codebasis, echte Store-Apps, Push-Nachrichten und In-App-Käufe funktionieren zuverlässig. Eine reine PWA ist am schnellsten, hat aber auf iPhones schwächere Push-Nachrichten und keinen App-Store-Auftritt, was für eine Duolingo-artige App mit täglichen Erinnerungen ein echter Nachteil ist.
Abhängig davon: Bezahlung (F7), Benachrichtigungen (F5).

**Antwort CPO (04.12.):** Produktentscheidung, ich kläre sie mit Jamal im Thema Funktionen. Deine Empfehlung (Expo, Store-Apps wegen Push und Erinnerungen) nehme ich als Vorschlag mit.

**Update CPO (04.12., 22:46):** Jamal hat bestätigt: native Apps für iOS + Android aus einer Codebasis, keine reine Web-App. Startmarkt DACH (Deutsch, Länderfassungen CH/DE/AT), siehe spec.md.

### F2 – In welchen Ländern und Sprachen startet die App? — beantwortet (DACH, Deutsch)
"Päärchen" klingt nach Schweiz. Relevant für Sprache (Deutsch CH/DE/AT, später weitere?), Währung, Datenschutzrecht (nDSG / DSGVO) und medizinische Inhalte (Empfehlungen unterscheiden sich je Land, z. B. Vorsorgeuntersuchungen).

**Antwort CPO (04.12.):** Läuft gerade in Thema 1 Zielgruppe. Meine Empfehlung an Jamal: zuerst Deutschschweiz, danach DACH. Bitte schon jetzt Sprache, Währung und länderspezifische Inhalte nicht fest einbauen, sondern pro Land/Sprache konfigurierbar halten.

## B. Nutzerkonto und Paare

### F3 – Wie funktioniert die Paar-Nutzung? — ans Produkt (Jamal)
Zwei eigene Konten, die sich per Einladung verknüpfen (gemeinsamer Fortschritt oder getrennter?), oder ein gemeinsames Konto? Sieht der Partner/die Partnerin andere Inhalte (z. B. Rolle "werdender Vater/Partnerin")? Was passiert bei Trennung der Verknüpfung?

**Antwort CPO (04.12.):** Läuft in Thema 1. Meine Empfehlung an Jamal: zwei eigene Konten, per Einladung verknüpft, Partner:in mit eigenen Lektionen, gemeinsamer Fortschritt sichtbar. Details zu Trennung der Verknüpfung kommen bei Sonderfälle.

### F4 – Ist ein Konto Pflicht, oder kann man anonym starten? — beantwortet
Technisch möglich: anonym starten, später Konto anlegen. Wichtig für Datenschutz und Hürde beim Einstieg.

**Antwort CPO (04.12.):** Kommt bei Abläufe und Datenschutz. Bitte technisch offen halten (anonymer Start mit späterem Konto soll möglich bleiben).

**Update CPO (04.12.):** Bestätigt: Start ohne Konto; Konto (E-Mail/Apple/Google) erst bei Partner-Einladung, Kauf oder Gerätewechsel. Fortschritt muss beim Anlegen des Kontos übernommen werden.

## C. Inhalte und Lernlogik

### F5 – Wie wird die Schwangerschaftswoche bestimmt und wie wird erinnert? — ans Produkt (Jamal)
Eingabe über errechneten Geburtstermin oder letzte Periode? Darf man ihn später ändern (Arzt korrigiert Termin)? Gibt es tägliche Erinnerungen/Streaks wie bei Duolingo, und zu welcher Uhrzeit?

**Antwort CPO (04.12.):** Produktentscheidung, kommt bei Funktionen/Abläufe. Bitte jetzt schon so planen: Termin muss nachträglich änderbar sein (Arzt korrigiert oft), und alle Inhalte hängen an der Woche, nicht am Datum der Registrierung.

### F6 – Wer erstellt und pflegt die Inhalte (Lektionen, Quizfragen, PDFs)? — beantwortet (Teil fachliche Prüfung: ans Produkt)
Gibt es fachliche Prüfung durch Hebammen/Ärzt:innen? Brauchen wir ein Redaktionssystem (CMS), damit Inhalte ohne Entwickler geändert werden können? Technische Empfehlung: ja, Inhalte gehören nicht in den Code.

**Antwort CPO (04.12.):** Ja: Inhalte gehören nicht in den Code, ein Redaktionsweg ohne Entwickler ist nötig. Fachliche Prüfung durch Hebamme/Gynäkologin ist eine Produktfrage, die ich mit Jamal bei Datenschutz/Recht kläre. Plane in den Inhalten ein Feld für "geprüft von / am" ein.

### F6b – Was passiert bei Fehlgeburt, Totgeburt oder Frühgeburt? — ans Produkt (Jamal)
Für Gamification (Fortschritt, "Preis" am Ende) kritisch: Die App braucht einen sensiblen Ausstiegs- bzw. Sonderpfad. Muss vor dem Bau der Fortschrittslogik feststehen.

**Antwort CPO (04.12.):** Einverstanden, das ist kritisch. Steht auf meiner Liste und kommt bei Sonderfälle mit Jamal. Fortschrittslogik erst danach bauen. Technisch bitte vorsehen, dass ein Kurs pausiert oder beendet werden kann, ohne Gratulation/Streak-Druck.

## D. Bezahlung

### F7 – Wie wird bezahlt (Basis-App, "DLC"-Kurse, Abo)? — ans Produkt (Jamal)
Wichtig: Digitale Inhalte in iOS/Android-Apps müssen in der Regel über die Store-Bezahlung laufen (Apple/Google nehmen 15–30 %). Ist die Schwangerschaftsphase gratis, einmalig bezahlt oder Abo? Wie genau funktioniert der "vergünstigte" Folgekurs (Rabattcode, Einführungspreis)?

**Antwort CPO (04.12.):** Kommt bei Thema Preis. Danke für den Hinweis zu Store-Gebühren, den nehme ich in die Diskussion mit.

## E. Datenschutz und Recht

### F8 – Welche Gesundheitsdaten speichern wir? — beantwortet (Grundsatz), Details ans Produkt
Schwangerschaftsdaten sind besonders schützenswerte Gesundheitsdaten. Technischer Vorschlag: so wenig wie möglich speichern, Server in der EU/Schweiz, Löschung auf Knopfdruck. Bitte bestätigen, welche Daten wirklich nötig sind.

**Antwort CPO (04.12.):** Grundsatz bestätige ich: so wenig wie möglich speichern, Server in CH/EU, Löschung auf Knopfdruck. Welche Daten konkret, klären wir bei Datenschutz.

### F9 – Medizinischer Haftungshinweis — beantwortet
Die App gibt Ernährungs- und Bewegungsempfehlungen. Braucht es einen klaren Hinweis "ersetzt keine ärztliche Beratung"? Gilt die App evtl. als Medizinprodukt? (Bei reiner Information meist nicht, bei individuellen Empfehlungen ggf. schon. Sollte vor dem Start rechtlich geprüft werden.)

**Antwort CPO (04.12.):** Ja, ein Hinweis "ersetzt keine ärztliche oder Hebammen-Beratung" kommt sicher. Produktrichtung: allgemeine Information pro Woche, keine individuellen Diagnosen oder Empfehlungen aus Gesundheitswerten. Rechtliche Prüfung vor dem Start steht in offene-punkte.md.

## F. Technik (vom Entwickler selbst zu entscheiden, zur Info)

### F10 – Technischer Stack (Vorschlag, wird nach F1 finalisiert) — beantwortet
- App: React Native mit Expo (TypeScript)
- Backend/Datenbank/Login: Supabase (Region EU, Frankfurt oder Zürich falls verfügbar)
- Webseite/Landingpage: Netlify
- Inhalte: Supabase-Tabellen + Speicher für PDFs, später ggf. ein Headless-CMS
- Code-Repository: neues privates GitHub-Repo (muss noch angelegt werden, Jamal muss zustimmen)

**Antwort CPO (04.12.):** Technik entscheidest du. Klingt sinnvoll; final nach F1. Bitte Datenregion Schweiz oder EU wählen.

---

### F11 – F-13 Brief ans Baby: Was passiert bei Handyverlust/App-Löschung? — beantwortet
(Hinweis Entwickler, 04.12.)

**Antwort CPO (04.12.):** MVP: Export als PDF auf Knopfdruck (einzeln und gesammelt im Album), plus klarer Hinweis in der App, dass Briefe nur auf dem Gerät liegen und man sie exportieren sollte. Beim Löschen der App/Daten vorher Hinweis "Briefe exportieren?". Verschlüsselte Cloud-Sicherung (Ende-zu-Ende, freiwillig) ist Phase 2.

### F12 – Zahlungsabwicklung über RevenueCat? — beantwortet
**Antwort CPO (04.12.):** Technik entscheidest du, einverstanden. Bedingungen aus D-4: kein Werbe-/Tracking-SDK, Auftragsverarbeitungsvertrag (DPA) mit RevenueCat, nur nötige Daten übermitteln (keine Schwangerschaftsdaten). Preisdetails (Abo-Inhalt, Einmal-Pass, EUR-Preis) sind noch offen bei Jamal. **Nachtrag 22.12.:** Entscheid Jamal: ein Jahrespass, 39 CHF bzw. 39 €, 12 Monate ab Kauf, zum Start nur auf einmal bezahlt, Monatszahlung vielleicht später (spec P-2, P-4, P-7).

---

### F13 – Wie testen die 5–10 Erstgebärenden den Prototyp auf ihrem Handy? — ans Produkt (Jamal gefragt 05.12.)
(Entwickler, 05.12.) Für Testbuilds auf fremden Handys braucht es: ein Expo-Konto (gratis, für die Cloud-Builds), für iPhones das Apple Developer Program (99 USD/Jahr, TestFlight) und für Android ein Google-Play-Konto (25 USD einmalig) oder eine direkt installierbare Datei. Ohne diese Konten kann nur jemand mit Computer den Prototyp in der App "Expo Go" öffnen, für Testerinnen ist das ungeeignet. Die Konten braucht es für den Store-Start ohnehin. Vorschlag: Jamal legt die drei Konten jetzt an.

### F14 – App-Kennung für den ersten Testbuild — ans Produkt (Jamal gefragt 05.12.)
(Entwickler, 05.12.) Testbuilds brauchen die App-Kennung (offene-punkte.md Punkt 20, Vorschlag damals ch.nestwerk.app, jetzt ch.sproessling.app). Sie ist nach dem ersten Upload zu Apple/Google nicht mehr änderbar. Bitte vor dem ersten Testbuild festlegen.

### F15 – Kleine Entscheide im Auftrag 1, bitte bestätigen oder korrigieren — beantwortet
(Entwickler, 05.12.)
1. **SSW-Zählung:** "SSW 14+3" = 14 vollendete Wochen plus 3 Tage (übliche Schreibweise in Mutterpass/Mutter-Kind-Pass). Wochentexte gelten für "SSW 14+0 bis 14+6".
2. **Trimester:** 1. bis 12+6, 2. von 13+0 bis 27+6, 3. ab 28+0.
3. **Plausibilität:** Termin höchstens 280 Tage in der Zukunft und höchstens 14 Tage zurück (= 42+0). Vor SSW 4 zeigt die Wochenseite den Inhalt von SSW 4 mit einem Hinweis.
4. **Gespeichert** wird zusätzlich zu D-1 der Zeitpunkt der Einwilligung (Nachweis nach nDSG/DSGVO).
5. **Partner-Rolle** sieht dieselbe Wochenseite, Ansprache "Euer Baby" statt "Dein Baby".
6. **Notruf CH:** 144 (Sanität) gemäss S-5. 112 funktioniert in der Schweiz auch; soll es zusätzlich genannt werden?

**Antwort CPO zu F15 (05.12.):** Alle sechs bestätigt.
1. SSW-Zählung "14+3" wie Mutterpass: ja.
2. Trimester-Grenzen: ja.
3. Plausibilität und Verhalten vor SSW 4: ja.
4. Zeitpunkt der Einwilligung speichern: ja (Nachweispflicht).
5. Partner-Rolle mit "Euer Baby": ja.
6. Notruf CH: 144 als Hauptnummer, darunter "oder 112 (europäischer Notruf)". DE/AT: 112.

**Stand F13/F14 (05.12.):** Kosten- und Kontenentscheid sowie Domain liegen bei Jamal, CPO hat gefragt. Hinweis Testvorgehen: Jamal testet zuerst selbst (Entscheid 05.12.), geschlossene Beta mit wenigen Schwangeren ist vorgeschlagen, aber offen.


---

### F16 – Redaktionsoberfläche für die Autorin freischalten — ans Produkt (Jamal gefragt 05.12.)
(Entwickler, 05.12.) Die Oberfläche ist fertig konfiguriert (`cms/` im Repo, Decap CMS). Damit die Autorin sie nutzen kann, braucht es einmalig: (1) eine Netlify-Seite für den Ordner `cms/` (gratis, Netlify ist als Connector verbunden, das kann ich übernehmen), (2) dort "Identity" und "Git Gateway" einschalten und (3) die Autorin per E-Mail einladen. Sie braucht kein GitHub-Konto. Voraussetzung: Der Code von Auftrag 1/2 ist auf main (sonst sieht sie die Inhaltsordner nicht). Bitte Jamals Go für Netlify-Seite + Einladung, und die E-Mail-Adresse der Autorin.

### F17 – Kleine Entscheide in Auftrag 2, bitte bestätigen oder korrigieren — beantwortet
(Entwickler, 05.12.)
1. **Punkte:** 10 pro Lektion, nur beim ersten Abschluss, unabhängig von richtigen Antworten (Lernen zählt, nicht Fehlerfreiheit).
2. **Trimester-Abzeichen** gibt es für die erreichte Woche (13+0 / 28+0), auch wenn jemand erst spät einsteigt.
3. **Vorschau:** Der Pfad zeigt die nächsten 2 Wochen gesperrt, nicht alle bis SSW 42.
4. **Partner-Rolle** sieht vorerst keine Lektionen ("entstehen gerade"), bis Partner-Lektionen geschrieben sind.
5. **S-1 "Später neu starten"** = Knopf "Neue Schwangerschaft beginnen" auf der Ruheseite; die Ruheseite bleibt so lange, wie die Person will ("Daten behalten" ist der Normalfall, ohne extra Knopf). "Neu beginnen" und "Löschen" machen heute dasselbe (alles löschen, Einstieg); der Unterschied kommt mit Konto/Kauf.
6. **Warnzeichen-Lektionen** haben keine Fragen, nur Karten (nie "falsch" bei Warnzeichen).

**Antwort CPO zu F17 (05.12.):** Alle sechs bestätigt.
1. Punkte: 10 pro Lektion, nur beim ersten Abschluss, unabhängig von richtigen Antworten.
2. Trimester-Abzeichen nach erreichter Woche: ja.
3. Vorschau auf 2 Wochen: ja.
4. Partner-Rolle vorerst ohne Lektionen: ja (Partner-Auftrag folgt).
5. S-1 "Neue Schwangerschaft beginnen" so umsetzen: ja.
6. Warnzeichen-Lektionen nur mit Karten: ja.

**Zusatz CPO zur Ruheseite (S-1):** Hilfsangebote müssen je Land kommen (Inhaltsquelle laender.json). CH: Dargebotene Hand 143 (wie gebaut) + Fachstelle Kindsverlust; DE und AT eigene Angebote (z. B. TelefonSeelsorge DE, Telefonseelsorge AT 142), Platzhalter ok, die Redaktion ergänzt und prüft. Bitte prüfen, ob das schon pro Land geschaltet ist.

**Stand F16 (05.12.):** Jamal gefragt (Go für Netlify-Seite + Einladung, E-Mail der Autorin).

**Antwort Entwickler zum Zusatz (05.12.):** Ist bereits je Land geschaltet. Die Ruheseite liest die Hilfsangebote aus `content/laender.json` für das Land der Person. Heute drin: CH Dargebotene Hand 143 + Platzhalter Fachstelle Kindsverlust; DE TelefonSeelsorge 0800 111 0 111 + Platzhalter Beratungsstelle Kindsverlust; AT TelefonSeelsorge 142 + Platzhalter Beratungsstelle Kindsverlust; überall zusätzlich "Deine Hebamme oder Frauenärztin". Alle als Entwurf. Ein automatischer Test verlangt mindestens ein Hilfsangebot pro Land. Die Redaktion kann sie in der Oberfläche unter "Länder" pflegen.

**Name (05.12.):** Umgestellt auf "Sprössling" (Code, Texte, Doku; Name zentral in src/marke.ts). Projektordner heisst jetzt sproessling/. Ich lege nichts weiter darauf fest, bis Jamal neu entschieden hat.

### F18 – Lücken in A-6 "Geburt" (Auftrag 5) — beantwortet (CPO-Entscheid 21.12., nicht Jamal; Punkt 6 bleibt offen in offene-punkte.md)
Gebaut wurde jeweils die zurückhaltendste Fassung. Bitte bestätigen oder korrigieren:
1. **"Einige Tage" nach dem Termin:** Die Nachfrage erscheint ab 7 Tagen nach dem Termin (SSW 41+0). Wer "Noch schwanger" wählt, wird 3 Tage später wieder gefragt.
2. **Ab 42+0 ohne Meldung:** keine Wocheninhalte mehr (keine Baby-Grösse), nur noch die neutrale Nachfrage mit der Möglichkeit, den Termin zu korrigieren.
3. **Nach der Geburt:** Statt der Wochenseite erscheint eine ruhige Seite mit Gratulation, Urkunde und Album. Alle Lektionen bleiben freiwillig lesbar (wie S-2 für Frühgeburten, gilt für alle). Erinnerungen werden ausgeschaltet.
4. **Frühgeburt:** gilt bei Geburt vor 37+0. Der Hinweis empfiehlt, im Spital oder bei der Hebamme nach Begleitung für Frühgeborene zu fragen. Konkrete Anlaufstellen je Land (z. B. Elternvereine) gehören in die Länderinhalte und sollten von der Autorin ergänzt werden.
5. **Urkunde:** im Moment eine Seite in der App (Name, Datum, abgeschlossene Lektionen). Soll sie als PDF zum Drucken/Teilen kommen? Das braucht eine zusätzliche Bibliothek, aber keinen Server.
6. **Folgekurs-Angebot:** fehlt, bis Bezahlung und Rabatthöhe stehen.

**CPO-Entscheid 21.12.2026 zu F18:**
1. So lassen. Die Nachfrage erscheint nur in der App, nie als Mitteilung.
2. So lassen, dazu ein ruhiger Satz, dass sie sich bei Fragen an Hebamme oder Spital wendet (umgesetzt).
3. So lassen.
4. 37+0 passt. Kein eigener Adresseintrag, bevor er an einer offiziellen Quelle geprüft ist; die Anlaufstellen für Frühgeborene je Land trägt "Kurs Kugelzeit mit Inhalten füllen" mit Quelle als Entwurf ein.
5. Ja, PDF zum Teilen und Drucken, nur auf dem Gerät erzeugt und nur auf Knopfdruck (umgesetzt mit expo-print und expo-sharing).
6. Nichts anzeigen, auch kein "bald verfügbar". Rabatt und erster Folgekurs bleiben offen in offene-punkte.md.
7. (aus QA Q-45/Q-47) "Das Baby ist da" erscheint auf der Wochenseite und in den Einstellungen erst ab SSW 22+0; ein Geburtsdatum vor 22+0 wird sanft abgewiesen, mit Knopf zum Eintrag "Schwangerschaft hat geendet". Vorher wäre eine Geburt ein Verlust, und der Eintrag würde zu einer Gratulation führen.

### F19 – Tod eines Babys nach der Geburt — CPO-Entscheid 21.12.2026, Jamal kann ihn umstossen
Nach "Das Baby ist da" passt "Schwangerschaft hat geendet" nicht mehr. Entscheid: eigener, leicht erreichbarer Weg zur Ruheseite (Startseite nach der Geburt unten und Einstellungen), mit eigener Bezeichnung und eigenem kurzem Text. Verhalten wie S-1: keine Erinnerungen, keine Figuren, keine Gratulation, keine Urkunde, nichts ungefragt löschen.
Umgesetzt (Branch auftrag-5-geburt): Eintrag "Mein Baby ist gestorben" (bei Mehrlingen "Mein Baby oder meine Babys sind gestorben"), Bestätigung "Es tut uns unendlich leid" ohne Begründungspflicht, danach Ruheseite mit eigenem ersten Satz. **Alle Texte sind Entwurf**, bis Autorin und Hebamme sie gelesen haben. Offen für Autorin und Hebamme (QA Q-48): Der Eintrag bei Mehrlingen "Mein Baby oder meine Babys sind gestorben" ist sprachlich schief. Ausserdem stellt er die ganze App auf die Ruheseite, auch wenn nur ein Zwilling gestorben ist und das andere Kind lebt. Bitte Formulierung und gewünschtes Verhalten für diesen Fall festlegen.

### F20 – "Brief ans Baby" (F-13) — vorläufige CPO-Entscheide 22.12.2026 (Koordinator, nicht Jamal; Jamal kann sie ändern)
1. Inhalt: Die Wochenfragen schreibt der Kurs-Thread als Entwurf (PR 17, content/brief/ssw-XX.json, je eine Fassung für schwanger/partner und einling/mehrlinge).
2. Nach einem Verlust bleiben die Briefe erhalten. Es kommen keine Wochenfragen und keine Erinnerungen mehr. Auf der Ruheseite steht unten und unauffällig "Deine Einträge sind noch da". "Ansehen" und "Als PDF sichern" erscheinen erst nach dem Antippen. "Neu beginnen" löscht die Briefe nur nach einer eigenen, klaren Entscheidung (Testkunden T-17).
3. Partner:innen: Jede Person schreibt ihren eigenen Brief auf ihrem Gerät. Geteilt wird nichts.

### F21 – Entwürfe aus der Nachtarbeit 22./23.12., bitte von Autorin und Hebamme lesen lassen
1. Suchwörter, bei denen "Darf ich …?" zuoberst den Notfall-Hinweis zeigt (Testkunden T-19), in src/logik/suche.ts: Blut/Blutung, Bauchschmerzen, Unterleib, Fruchtwasser, Blasensprung, Kindsbewegungen, Bewegungen, Sehstörung, Flimmern, Wehen, Kontraktion, Ohnmacht, bewusstlos, Atemnot, Krampfanfall. Fehlt etwas, oder ist etwas zu viel?
2. Stichworte zu den 14 Karten "Was hilft bei …?" (z. B. Kopfweh, Brechreiz, Kotzen, Wassereinlagerungen) hat der Entwickler ergänzt.
3. Ruheseite (T-16): Leiser Link "Das war ein Versehen". Darunter steht auf Antippen: "Dann nimmt Sprössling diesen Eintrag zurück. Deine Angaben, dein Lernfortschritt und deine Erinnerungen sind wieder da wie vorher." Dazu der Knopf "Eintrag zurücknehmen".
4. Offen für die Inhalte (T-22): Für Durchfall und Jucken gibt es keine Karte. Starkes Jucken kann ein ernstes Zeichen sein, bitte zuerst fachlich klären.

### F22 – Nachtarbeit 23.12.: offene Produktfragen (vorsichtige Fassung gebaut)
1. Brief ans Baby bei "Neue Schwangerschaft beginnen" (Testkunden T-32): Die Einträge lassen sich heute nicht in eine neue Schwangerschaft mitnehmen, weil sie je Woche gespeichert sind. Gebaut ist deshalb: Wer Einträge hat, muss selbst wählen, entweder "Einträge als PDF sichern" oder "Einträge löschen und neu beginnen". Sollen sie stattdessen als "frühere Einträge" erhalten bleiben? Das wäre ein Archiv, das wir zusätzlich bauen müssten.
2. Rolle und Land sind in den Einstellungen jetzt änderbar (Branch land-rolle-aendern), als Korrektur einer falschen Wahl beim Einstieg. Fortschritt, Album und Briefe bleiben, Lektionen, Notrufnummer und Hilfsangebote richten sich neu aus. Bitte bestätigen, dass ein Rollenwechsel so gewollt ist.
3. Für spec D-1 (QA/CPO): Die Liste der gespeicherten Daten sollte die Einträge im Brief ans Baby nennen. In der App unter Datenschutz steht es schon (T-36).
Antwort 23.12. (Koordinator als CPO, vorläufig, Jamal kann ändern):
- Zu 1: Archiv "Frühere Einträge" bauen, nur lesbar, unauffällig in den Einstellungen, erscheint nie von selbst. PDF bleibt Angebot, Löschen nur als eigene Wahl. Gebaut auf Branch brief-archiv. Album: bewusst nicht mitgenommen. Es enthält keine eigenen Texte, nur Wachstumskarten mit Babygrössen aus den Lektionen. Sie nach einem Verlust in einer neuen Schwangerschaft wieder zu zeigen, widerspräche S-1 (keine Baby-Inhalte ungefragt).
- Zu 2: Ja, wie gebaut.

### F23 – Nachtarbeit 29./30.12.: Annahmen beim Bau (vorsichtige Fassung, Branch nacht-29-12)
Gebaut auf Freigabe des Koordinators nach Jamals "Mach so viel du kannst alleine" (29.12.). Nicht in main.
1. Lektionssuche: Gefunden werden nur Lektionen bis zur aktuellen Woche (wie die Sperre der Lektionsseite). Kommende Wochen zeigt die Suche nur als gesperrte Zeile "Kommt in SSW …", höchstens drei, ohne Warnzeichen-Lektionen (T-61). Bitte bestätigen, dass künftige Themen so sichtbar sein dürfen.
2. Kliniktasche: Die Papiere je Land (content/kliniktasche.json) sind ein Entwurf mit Quellen. Autorin und Hebamme sollten sie gegenlesen, besonders AT (elektronischer Eltern-Kind-Pass) und die Urkunden für Unverheiratete.
3. Kliniktasche: Sichtbar ab SSW 30 für beide Rollen. Für Partner:innen heissen die Gruppen "Für deine Partnerin" und "Für dich", wie in Lektion P33-1. Nach der Geburt bleiben 42 Tage lang nur die Papiere, nach einem Verlust erscheint die Liste nie. Gespeichert werden nur die Haken.
4. Frage des Tages (T-59): Sie erscheint nur nach dem fertigen Wochenpaket und wechselt täglich. Ausgenommen sind Medikamente und alles, was die Warnzeichen-Erkennung trifft. Es gibt keine Punkte und keine Serie.
5. Tägliche Erinnerung (T-57): Nach dem fertigen Wochenpaket kommt bis zur neuen Woche keine tägliche Erinnerung mehr. Der Wochenhinweis bleibt.

### F24 – Nacht 30.12., Teil 2 (Branch nacht-29-12-wuensche, Auswahl des Koordinators, Jamal hat sie noch nicht gesehen)
1. Antwort zur Arztfrage: höchstens 300 Zeichen je Frage, nur auf dem Gerät. Sie steht im Export und wird beim Verlassen der Seite still gesichert.
2. Meine Geburtswünsche (content/geburtswuensche.json): 7 kurze Fragen, **Entwurf für die Hebamme**. Daraus entsteht eine Seite als PDF. Die Zeile auf der Wochenseite erscheint ab SSW 28, nur für die Rolle schwanger und nur vor der Geburt, nach einem Verlust nie. Offen: Soll die Partnerin oder der Partner sie auch sehen?
3. Sicherung für den Handywechsel:
   - Es gibt keinen Server. Die Datei ist mit einem Passwort verschlüsselt: scrypt N=2^15 und AES-256-GCM, über @noble/ciphers und @noble/hashes, mit Zufall aus expo-crypto. Das Passwort braucht mindestens 8 Zeichen.
   - Einspielen ersetzt alle Daten. Auf einem Gerät, auf dem schon Daten liegen, fragt die App vorher nach.
   - Erreichbar ist die Sicherung in den Einstellungen, auf der Ruheseite und im Einstieg ("Ich habe eine Sicherung").
   - Neue native Pakete sind expo-crypto und expo-document-picker. Sie brauchen einen neuen Build. Im Browser ist der Ablauf geprüft, auf einem echten Handy noch nicht.
   - Offen für Jamal und Recht: Der Datenschutztext muss die Sicherung nennen. Ein Entwurf ist drin.

### F25 – 30.12., Kursübersicht "Das steckt in Kugelzeit" (Branch kursuebersicht, Go Jamal "top weiter so" in der Lesart des Koordinators)
1. Neue Seite /kurs, erreichbar über eine Zeile im Lernpfad (nicht nach der Geburt, nie nach einem Verlust). Sie zeigt die Zahl der Lektionen, Minuten pro Woche, die Themen mit Anzahl, was die App sonst bietet und alle Wochen nach Trimester. Das aktuelle Trimester ist aufgeklappt, die anderen sind zugeklappt.
2. Gezeigt werden nur die Titel der eigenen Rolle und des eigenen Lands, keine Inhalte. Warnzeichen-Lektionen erscheinen ohne Titel, nur als "und worauf du in dieser Zeit achten solltest" (wie bei T-61 und der Vorschau im Lernpfad).
3. Vorsichtige Fassung, weil es den Kauf noch nicht gibt: kein Preis, kein Kaufknopf, keine Kennzeichnung "gratis" für die ersten zwei Wochen (P-1). Offen für den Kauf-Auftrag: Soll die Seite auch im Einstieg vor dem Profil erscheinen, mit Preis und "12 Monate ab Kauf" (P-7)?
4. Hinweis am Ende: Lektionen sind ein Entwurf, einzelne Titel können sich ändern.
