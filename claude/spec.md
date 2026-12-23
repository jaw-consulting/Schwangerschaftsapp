# Spezifikation Sprössling (früher Arbeitstitel "Schwangerschaftsapp", dann "Nestwerk")

**Name (05.12.2026, Jamal):** App/Dachmarke **Sprössling**, Domain sprössling.ch. Schwangerschaftskurs **Kugelzeit**. Maskottchen-Idee: ein Sprössling, der mit allen Kursen mitwächst (Samen in der Schwangerschaft bis Bäumchen beim Kleinkind). Offen: zusätzlich sproessling.ch sichern (Umlaut-Domain), Markenprüfung (TMview), App-Kennung (Vorschlag ch.sproessling.app, ohne Umlaut).

## Produktidee (Ausgangslage, noch nicht bestätigt)
Gamifizierter Schwangerschaftsbegleiter im Stil von Duolingo: Schritt für Schritt durch die Schwangerschaft,
für Einzelpersonen und Paare. Pro Schwangerschaftswoche: Grösse des Babys, Ernährung (empfohlen/meiden),
Bewegung (gut/nicht gut), Ratgeber-PDFs. Abschluss mit Gratulation und Belohnung. Danach vergünstigte
Folgekurse ("DLC", Abo/Miete): Wochenbett/Rückbildung, Erziehung, Ernährung usw. Mehrere "Kurse" in einer App,
zwischen denen man wechseln kann (wie Sprachen bei Duolingo).

## 1. Zielgruppe — bestätigt (04.12.2026)
- **Hauptnutzerin:** die Schwangere, Fokus auf **Erstgebärende** (grösster Lernbedarf). Mehrgebärende können die App nutzen, werden aber nicht gezielt angesprochen.
- **Paare:** Partner:in hat ein eigenes Konto mit **eigenen Lektionen** (Partner-Perspektive), verbunden mit der Schwangeren; gemeinsamer Fortschritt sichtbar.
- **Einzelpersonen:** voll nutzbar ohne Partner:in.
- **Startmarkt:** **DACH** (Schweiz, Deutschland, Österreich), Sprache Deutsch. Länderspezifische Inhalte (Vorsorgeplan, Hebammenleistungen, Krankenkasse, Mutterschutz/Elternzeit) müssen **je Land** korrekt sein; Land wird beim Einstieg gewählt.
- **Zeitraum:** Kern ist die Schwangerschaft (ca. 40 Wochen). Danach Folgekurse (Wochenbett/Rückbildung, Erziehung, Ernährung usw.) als eigene, kostenpflichtige Kurse.
- CPO-Hinweis: DACH statt Deutschschweiz erhöht den Inhaltsaufwand (3 Länderfassungen bei rechtlichen/medizinischen Themen). Jamal hat bewusst DACH gewählt.

## 2. Problem — bestätigt (04.12.2026)
Grundlage: claude/recherche-problem.md (CPO-Recherche, von Jamal beauftragt).
1. **Unsicherheit statt Wissenslücke:** Erstgebärende sorgen sich häufiger und suchen fast täglich Infos. Google und Foren liefern widersprüchliche oder Angst machende Antworten (Horrorgeschichten). Online-Infos gehen mit mehr Angst einher.
2. **Vertrauenswürdige, geordnete Infos fehlen:** Bestehende Apps sind passive Feeds mit Werbung, versteckten Bezahlschranken, wiederholten Inhalten und teils belehrendem Ton (Gewicht). Viele werden nach kurzer Zeit gelöscht.
3. **Partner:innen sind aussen vor:** Sie sehen sich als "nur Begleitperson" und bekommen kaum eigene, verständliche Infos.
Annahme (unbelegt, früh testen): Kurze, spielerische Lerneinheiten passend zur Woche verankern Wissen besser und beruhigen eher als Lese-Feeds.

## 3. Kernnutzen — bestätigt (04.12.2026)
- **Nutzenversprechen (bestätigt 04.12.):** "Sicher und gelassen durch die erste Schwangerschaft: täglich 5 Minuten geprüftes Wissen, passend zur Woche, für beide Eltern."
- **Gamification ohne Druck (bestätigt 04.12.):** Belohnungen fürs Lernen; keine Strafe bei Pausen (kein Verlust von Streaks), keine vorwurfsvollen Push-Nachrichten.
- **Abgrenzung (bestätigt 04.12.):** werbefrei; Inhalte fachlich geprüft (Hebamme/Gynäkologie) und mit "geprüft von/am"; Länderfassung CH/DE/AT; eigener Partner-Pfad; ruhiger, nicht belehrender Ton.

## 4. Funktionen — bestätigt (04.12.2026), Details folgen in Abläufe/Sonderfälle
**Plattform (bestätigt 04.12.):** Native Apps für iOS und Android aus einer gemeinsamen Codebasis (Store-Apps, zuverlässige Push-Erinnerungen). Keine reine Web-App.

**MVP-Funktionsliste (Umfang bestätigt 04.12.)**
Status "bestätigt" gilt für den Umfang. Entwickler-Aufträge je Funktion erst, wenn auch Abläufe/Sonderfälle dazu bestätigt sind (in der Tabelle als "bereit für Auftrag" markiert).
| # | Funktion | Status |
|---|----------|--------|
| F-01 | Einstieg: Land (CH/DE/AT), Rolle (Schwangere / Partner:in), Geburtstermin oder letzte Periode | beauftragt (Auftrag 1, 05.12.) |
| F-02 | Wochen-Startseite: aktuelle SSW, Baby-Grösse mit Vergleich, Wochenüberblick. Neu (Wunsch Jamal 21.12.): pro Woche ein Bild, wie das Baby in dieser Entwicklungsstufe ungefähr aussieht (Embryo bis Fötus), zusätzlich zur Frucht-Figur. Umsetzungsvorschlag Gestaltung, noch nicht bestätigt: eigene anatomisch stimmige Zeichnungen, keine Fotos; in der App als "ungefähre Darstellung" bezeichnet; bis zum Hebammen-Gegenlesen als Entwurf markiert; nie auf Notfallseite und Ruheseite (S-1); Quellen je Stufe im Repo. Neu (Wunsch Jamal 21.12.): jede Woche 3 neue anatomische Fakten, je 1 über Mutter, Vater und Kind. Umsetzungsvorschlag, noch nicht bestätigt: SSW 4–42 (117 Fakten ohne Wiederholung), jeder mit Quelle, Entwurf bis zum Gegenlesen; beim Vater auch allgemeine Körper-/Biologie-Fakten; nie auf Notfallseite und Ruheseite (S-1). Entscheid Jamal 21.12.: Vater-Fakt nur bei Bedarf. Umsetzung (gebaut 21.12., PR 3): Der Einstieg fragt nur, welche Fakten man sehen möchte ("Zu Mutter und Kind" / "Zu Mutter, Vater und Kind"), nicht ob es einen Vater gibt (S-7); überspringbar = ohne Vater-Fakt; in den Einstellungen änderbar. | beauftragt (Auftrag 1, 05.12.) |
| F-03 | Lernpfad: pro Woche kurze Lektionen (ca. 5 Min) zu Ernährung, Bewegung, Körper, Vorsorge, Geburtsvorbereitung, Recht/Finanzen je Land | beauftragt (Auftrag 2, 05.12.) |
| F-04 | Lektionstypen: Quiz, Wahr/Falsch, "Essen: okay oder meiden?" zum Wischen, kurze Erklärkarten | beauftragt (Auftrag 2, 05.12.) |
| F-05 | Nachschlagen: Suche "Darf ich ...?" (Lebensmittel, Sport, Medikamenten-Hinweis "frag Arzt") | bestätigt, gebaut, in Prüfung (Auftrag 3, 21.12.) |
| F-06 | Ratgeber-PDFs passend zur Woche | bestätigt (Umfang) |
| F-07 | Partner-Pfad mit eigenen Lektionen + Verknüpfung per Einladung, gemeinsamer Fortschritt | bestätigt (Umfang) |
| F-08 | Belohnungen ohne Druck: Abzeichen, Trimester-Meilensteine, Abschluss mit Gratulation; Preis = persönliche Urkunde für beide Eltern (Babyname, Geburtsdatum) + Rabatt auf Folgekurs | beauftragt (Auftrag 2, 05.12.) |
| F-09 | Sanfte Erinnerungen (Uhrzeit wählbar, abschaltbar, kein Vorwurf) | bestätigt (Umfang) |
| F-10 | Kurs-Übersicht: mehrere Kurse in einer App, Folgekurs-Angebot nach Abschluss | bestätigt (Umfang) |
| F-11 | Wachstumskarten-Album: pro abgeschlossenem Wochenpaket eine Sammelkarte (Baby-Grösse der Woche); am Ende vollständiges Erinnerungsalbum zusammen mit der Urkunde. Album beginnt bei der Einstiegswoche; Karten früherer Wochen erscheinen erst, wenn ein früheres Paket freiwillig gemacht wird (bestätigt 21.12.) | beauftragt (Auftrag 2, 05.12.) |
| F-12 | Kurs verschenken: Schwangerschaftskurs als Geschenk kaufen und per Link/Code weitergeben (z. B. Babyparty, Grosseltern) | bestätigt (Umfang, 04.12.) |
| F-13 | Brief ans Baby: pro Woche eine freiwillige Frage; Antworten nur auf dem Gerät gespeichert; fliessen ins Album; Export als PDF, Hinweis vor Löschen; verschlüsselte Sicherung erst Phase 2 | bestätigt (Umfang, 04.12.) |
| F-14 | Nachschlagen "Was hilft bei ...?": Karten zu Alltagsbeschwerden mit Hausmitteln, im Tab "Darf ich?" mit gemeinsamer Suche. Regeln in S-9, Beispiele im Konzept: https://claude.ai/artifact/V9SjV9CdueQNczstkBfjRu | bestätigt (Umfang, Jamal 22.12.): zum Start, gratis, 14 Karten für Schwangere. Noch kein Entwickler-Auftrag |
| — | Phase 2: Atemübungen und Klänge zur Geburtsvorbereitung | bestätigt |
| F-15 | Gesunde Rezepte (Entscheid Jamal 22.12.): Auswahl nach Alter, von der Schwangerschaft über Baby und Kleinkind bis Kind. Bei Babys stehen Brei und gedämpftes Gemüse im Mittelpunkt, bei Kindern sättigende Mahlzeiten statt vieler Snacks. Motto (Jamal 22.12.): so unverarbeitet wie möglich, aber trotzdem simpel; kein Ernährungsguide, sondern ein Begleiter im Ton von Grosseltern, die es gut meinen. Unverarbeitet heisst nicht roh: Rohmilch, rohes Fleisch, roher Fisch und rohe Eier bleiben für Schwangere und kleine Kinder tabu. Wer sie bekommt: P-11. Vorschläge, noch nicht bestätigt: Leitidee "einmal kochen, alle essen mit"; weiche Stücke ergänzen den Brei; geplante Zwischenmahlzeiten (Znüni, Zvieri) bleiben, Knabbern dazwischen nicht; kein Versprechen, dass wenig Snacks geduldiger machen (nicht belegt); keine Kalorien, keine Heilversprechen, kein Druck beim Essen; Start mit 12 Rezepten. Jedes Rezept wird zweimal nachgekocht und von einer anerkannten Ernährungsfachperson geprüft (Personen und Budget offen). Konzept: https://claude.ai/artifact/BYEMrqgBXwCSs3SajXX3s5 | bestätigt (Umfang, 22.12.), noch kein Auftrag, erst nach dem Kauf |
| — | Nicht vorgesehen: KI-Begleiter/Chat (Risiko falscher medizinischer Antworten, Medizinprodukt-Einstufung, Haftung); Einstufungen/Etiketten wie "Risiko hoch" im Profil; Streak-Anzeige | bestätigt (04.12.) |
| — | Nicht im MVP: Community/Forum (Angst durch Horrorgeschichten, Moderationsaufwand), Tracker (Gewicht, Kindsbewegungen, Wehen) | bestätigt |

## 5. Abläufe — bestätigt (04.12.2026)
- **A-1 Konto (bestätigt 04.12.):** Start ohne Konto möglich. Konto (E-Mail, Apple, Google) erst nötig für Partner-Einladung, Kauf oder Geräte-Wechsel.
- **A-2 Einstieg mitten in der Schwangerschaft (bestätigt 04.12.):** Start in der aktuellen SSW. Frühere Wochen freiwillig nachholbar, ohne "Rückstand"-Anzeige oder Druck.
- **A-3 Tempo (bestätigt 04.12.):** Pro Woche ein Paket mit 5–7 Lektionen, frei im eigenen Tempo. Künftige Wochen gesperrt (Inhalte passen zur Woche).
- **A-4 Partner-Verknüpfung (bestätigt 04.12.):** Schwangere lädt per Link ein; Geburtstermin wird für beide übernommen und von der Schwangeren gesteuert. Beide sehen nur, welche Lektionen der/die andere abgeschlossen hat, keine Antworten. Gemeinsames Wochenziel ("beide haben das Wochenpaket fertig").
- **A-5 Erinnerungen (bestätigt 04.12.):** Standard aus. Beim Einstieg Angebot einer täglichen Erinnerung mit frei wählbarer Uhrzeit, plus Hinweis bei Beginn einer neuen Woche. Jederzeit abschaltbar, nie vorwurfsvoll.
- **A-6 Geburt (bestätigt 04.12.):** Button "Baby ist da" → Gratulation → Eingabe Babyname und Geburtsdatum → Urkunde für beide Eltern → Angebot Folgekurs mit Rabatt. Läuft der Termin ohne Meldung ab, fragt die App nach einigen Tagen sanft nach.

## 6. Sonderfälle — bestätigt (05.12.2026)
- **S-1 Fehlgeburt, Totgeburt, Abbruch:** Eintrag "Schwangerschaft beendet" jederzeit leicht erreichbar (Einstellungen und Wochenseite), neutral formuliert. Danach sofort: keine Baby-Inhalte, keine Abzeichen, keine Erinnerungen, nie ein Verkaufsangebot. Stattdessen ruhige Seite mit Hilfsangeboten je Land (Hebamme, Beratungsstellen zu Kindsverlust). Verknüpfte:r Partner:in wird schonend umgestellt (gleiche Ruhe-Ansicht, ohne Details). Wahl: Daten löschen, behalten oder später neu starten. Bezahlter Kurs kann bei einer neuen Schwangerschaft wieder genutzt werden, solange der Pass läuft. Danach gilt P-9.
- **S-2 Frühgeburt:** "Baby ist da" vor dem Termin → Gratulation, Urkunde, Hinweis auf Infos zu Frühchen; restliche Lektionen bleiben freiwillig lesbar.
- **S-3 Terminkorrektur:** Termin jederzeit änderbar (Ärztin korrigiert oft). Wochen verschieben sich, abgeschlossene Lektionen bleiben erhalten.
- **S-4 Mehrlinge:** MVP-Inhalte für Einlinge. Bei Angabe "Mehrlinge" klarer Hinweis, dass einiges abweicht, und Empfehlung zur engen ärztlichen Begleitung.
- **S-5 Warnzeichen und Notfall:** Inhalte zu Warnzeichen (Blutung, starke Schmerzen, weniger Kindsbewegungen, Fruchtwasser) immer mit klarem Hinweis "sofort Ärztin/Hebamme oder Notruf" und Nummer je Land (CH und AT: 144, darunter "oder 112 (europäischer Notruf)"; DE: 112; AT bestätigt 21.12.). Nie als Quiz mit "falscher Antwort". CPO-Entscheid 22.12. (Bestätigung durch Jamal offen): Die Liste der Warnzeichen umfasst wie im Redaktionsleitfaden (Abschnitt 5) auch starke Kopfschmerzen und Sehstörungen (Zeichen einer Präeklampsie). CPO-Entscheid 22.12.: dazu regelmässige Wehen vor der 37. Woche (Zeichen einer Frühgeburt). Beide Ergänzungen für die Hebamme als besonders wichtig markiert. Notfallseite, Notfall-Hinweis in den Lektionen, Leitfaden und Warnzeichen-Lektionen nennen dieselben Zeichen.
- **S-6 Trennung der Partner-Verknüpfung:** Beide können jederzeit trennen; danach sieht niemand mehr etwas vom anderen. Nur Hinweis "Verknüpfung beendet".
- **S-7 Alleinerziehende und alle Familienformen:** Voll nutzbar ohne Partner:in; Rolle "Partner:in" unabhängig vom Geschlecht. Ansprache "du", schlicht und respektvoll.
- **S-8 Risikoschwangerschaft/Vorerkrankung:** Inhalte bleiben allgemein, mit Hinweis "bei dir kann es anders sein, frag deine Ärztin/Hebamme". Keine individuellen Empfehlungen.
- **S-9 Beschwerden und Hausmittel (F-14; Umfang bestätigt 22.12., Einzelregeln Vorschlag CPO aus dem Konzept):**
  - Aufbau jeder Karte: "Hol dir Hilfe, wenn ..." immer zuoberst mit Weg zur Notfallseite, dann "Das kann guttun", "Lieber lassen oder vorher fragen", Quelle mit Stand und Link, "geprüft von/am".
  - Zwei der 14 Karten (Fieber, Brennen beim Wasserlassen) führen direkt zur Ärztin. Ausruhen und Trinken stehen dort nur als Überbrückung bis zum Anruf oder Termin, nie als Behandlung (CPO-Entscheid 22.12., Q-60, von Jamal änderbar).
  - Keine Dosierungen, keine Medikamententipps, keine Heilversprechen. Keine Symptom-Abfrage und keine Auswertung (D-6), keine Speicherung von Suchen (D-1). Alle sehen dieselbe Karte, unabhängig von der Woche.
  - Quellen: Behörden, dann Fachverbände, dann gesetzliche Krankenkassen. Keine Foren. In eigenen Worten schreiben und das Original im Browser öffnen, nicht einbetten, keine Behördenlogos. Widersprechen sich Quellen, gilt die vorsichtigere Fassung, bis die Fachperson entscheidet.
  - Freigabe: Hebamme liest alles, eine Gynäkologin zusätzlich den Teil "Hol dir Hilfe, wenn ...". Ohne Freigabe keine Karte an echte Nutzerinnen.
  - Nach einem Verlust ausgeblendet wie die übrige Suche (S-1). Karten für Baby und Kind entstehen je Alter neu in den Folge-Leveln, nie aus diesen Karten übernommen.

## 7. Datenschutz und Recht — bestätigt (05.12.2026)
- **D-1 Datensparsamkeit:** Gespeichert werden nur Land, Rolle, Geburtstermin, Lernfortschritt, Verknüpfung; mit Konto zusätzlich E-Mail. Ergänzt 21.12.: Einstellungen "Fakten auch zum Vater" (ja/nein) und Uhrzeit/Art der Erinnerungen (F-09), Zeitpunkt der Einwilligung, ggf. "Schwangerschaft beendet" mit Datum. Babyname nur für die Urkunde. Ergänzt 23.12.: die freiwilligen Antworten im "Brief ans Baby" (F-13), je Woche höchstens 600 Zeichen, nur auf dem Gerät, im Datenexport enthalten und beim Löschen aller Daten mit Hinweis auf das PDF mitgelöscht. Keine Symptome, kein Gewicht (keine Tracker im MVP).
- **D-2 Recht:** Schwangerschaftsdaten sind besonders schützenswerte Gesundheitsdaten (nDSG CH, DSGVO DE/AT). Ausdrückliche Einwilligung beim Einstieg, verständlich erklärt.
- **D-3 Speicherort:** Server in der Schweiz oder EU.
- **D-4 Keine Werbung, kein Datenverkauf:** Keine Werbe- oder Tracking-SDKs von Dritten. Nutzungsstatistik nur anonymisiert.
- **D-5 Kontrolle:** Daten exportieren und löschen auf Knopfdruck, auch für Partner:in separat.
- **D-6 Haftung:** Gut sichtbarer Hinweis "ersetzt keine Beratung durch Ärztin oder Hebamme". Die App gibt nur allgemeine Information pro Woche, keine Diagnosen und keine individuellen Empfehlungen aus Gesundheitswerten; damit ist sie nach erster Einschätzung kein Medizinprodukt (MDR stellt auf die Zweckbestimmung ab). Store-Texte und Werbung dürfen keine medizinischen Versprechen machen. Rechtliche Prüfung vor dem Start.
- **D-7 Fachliche Prüfung:** (bestätigt 05.12.: Inhalte schreibt eine Autorin aus Jamals Team (Fachfrau Gesundheit) nach claude/redaktionsleitfaden.md; eine freischaffende Hebamme prüft blockweise gegen, bezahlt auf Stundenbasis) Jeder Inhalt wird vor Veröffentlichung von einer Hebamme oder Gynäkologin geprüft, Länder-Inhalte von einer Fachperson des jeweiligen Landes. Vermerk "geprüft von/am" sichtbar.

## 8. Preis — bestätigt (05.12.2026, Pass 39 und Rabatt zweites Kind am 22.12.2026); Preise der Zusatzpakete siehe Abschnitt 10
Marktvergleich (App Store DE, Dez. 2026): keleya/Glimmer Premium 34,99 €/Monat bzw. 104,99 €/6 Monate, Geburtsvorbereitungskurs 49,99 €, von vielen Krankenkassen erstattet; Pregnancy+ ca. 34,99 $/Jahr, mit Werbung. Nutzer:innen kritisieren versteckte Bezahlschranken.
**Entscheid Jamal (22.12.):** Ein Jahrespass, 39 CHF bzw. 39 €, ein Jahr gültig, nicht für immer. Präzisiert am selben Tag: "ein einmaliges Jahresabo, das man monatlich oder einmalig zahlt". Danach gewählt: zum Start nur 39 auf einmal. Ersetzt die Vorgabe vom 04.12. (Abo 12.90/Monat, Pass 79). Zusätzliche Kurse ("DLC") bleiben Einmalkäufe. Grundlage: Marktvergleich in "Verkaufsauftritt Sprössling" (https://claude.ai/artifact/Deb87GAQP24gwey1NFqCuc).
- **P-1 Gratis:** Wochenseite mit Baby-Grösse, "Darf ich ...?"-Suche, "Was hilft bei ...?" (F-14, bestätigt 22.12.) und die ersten 2 Wochenpakete. Von Anfang an klar sichtbar, was kostet. (bestätigt 05.12.)
- **P-2 Schwangerschafts-Pass (Jahrespass):** 39 CHF bzw. 39 € (DE/AT), einmal bezahlt, gültig 12 Monate ab Kauf. Die Einmalzahlung verlängert sich nicht automatisch (Lesart von "einmalig"). Das reicht auch bei einem Kauf in SSW 4 über die Geburt hinaus. Inhalt: Schwangerschaftskurs Kugelzeit komplett inkl. Partner:in und alle Funktionen. (bestätigt 22.12.)
- **P-3 DLC-Kurse:** Einmalkauf je Kurs (Wochenbett/Rückbildung, Erziehung, Ernährung ...). Auch ohne Pass kaufbar, für Käufer:innen des Passes und Absolvent:innen vergünstigt. (bestätigt 05.12., Preise seit 22.12. in L-2 und L-6; "Abonnent:innen" am 22.12. auf den Pass übertragen)
- **P-4 Monatliche Zahlung:** nicht zum Start (Entscheid 22.12.), kann später dazukommen. Abklärung in offenem Punkt 33.
- **P-7 Laufzeit zeigen:** Vor dem Kauf steht gut sichtbar "12 Monate ab Kauf, verlängert sich nicht automatisch". Nie "für immer" oder "unbegrenzt" schreiben. Umsetzung: bei Apple ein nicht verlängerbares Abonnement (die App berechnet das Ablaufdatum selbst und muss Käufe wiederherstellen können), bei Google voraussichtlich ein Prepaid-Tarif, da die Miete bei Google höchstens 60 Tage dauert.
- **P-8 Nach Ablauf (bestätigt 22.12.):** Der bezahlte Kurs endet. Offen bleiben Album, eigene Einträge, Urkunde, Datenexport, Gratis-Teil, Notfallseite und Ruheseite, dazu die Rezepte (P-11).
- **P-9 Neue Schwangerschaft nach einem Verlust (Entscheid Jamal 22.12.):** Läuft der Pass noch, gilt er ohne Zahlung weiter. Ist er abgelaufen, gilt dieselbe Regel wie beim zweiten Kind: 40 % weniger (P-10). Das Angebot erscheint erst, wenn die Person selbst eine neue Schwangerschaft startet, nie auf der Ruheseite (S-1).
- **P-10 Zweites Kind (Entscheid Jamal 22.12.):** Wer Sprössling schon hatte und ein weiteres Kind bekommt, zahlt für jeden Kurs, den er schon hatte, 40 % weniger. Kugelzeit kostet dann rechnerisch 23.40 statt 39 (CHF und €). Für die Zusatzpakete gilt L-6. Noch nicht bewerben. Umsetzung:
  - In beiden Stores ein zweites, günstigeres Angebot desselben Passes, das die App nur früheren Käufer:innen zeigt. Bei Google ein zweiter Prepaid-Tarif, da Google Rabattangebote für Prepaid-Tarife nicht erlaubt.
  - Erkennung über das Konto, das beim Kauf ohnehin nötig ist (A-1). Der Server merkt sich je Konto, welcher Kurs gekauft wurde. Ohne Konto geht es nicht verlässlich: Google gibt der App keine Liste früherer Käufe mehr. Der Kauf-Vermerk muss deshalb den Ablauf des Passes überdauern (Aufbewahrung in der Datenschutzerklärung nennen, D-Punkte).
  - Apple nennt zwischen 10 und 50 Dollar Preisschritte von 0.50. 23.40 geht dort darum vermutlich nicht genau. Vorschlag: 23.00 in beiden Stores. Im Konto prüfen, sobald es eines gibt.
- **P-11 Rezepte (Entscheid Jamal 22.12.):** Wer irgendeinen Sprössling-Kurs gekauft hat, bekommt alle Rezepte (F-15) ohne Aufpreis. Sie bleiben auch nach Ablauf des Kugelzeit-Passes offen. Vorschläge, noch nicht bestätigt: 3 Rezepte schon vor dem Kauf; Sicherheitshinweise (Honig, Verschlucken, Allergene) immer gratis; gilt auch für verknüpfte Partner:in und geschenkte Kurse; auf der Ruheseite nie Rezepte (S-1).
- **P-5 Zahlung:** Apple/Google In-App-Kauf (15 % im Small-Business-Programm, sonst 30 %).
- **P-6 Später prüfen:** Kostenübernahme durch Krankenkassen (wie keleya).
- CPO-Hinweis: Bei 39 statt 79 braucht es gut doppelt so viele Käufe für denselben Umsatz. Preis im ersten Nutzertest abfragen. Vor dem Kauf klar zeigen, was der Pass enthält und dass Folgekurse extra kosten.

## 9. Erfolgsmessung — bestätigt (05.12.2026), Zielwerte nach erstem Nutzertest
Zielwerte werden nach dem ersten Nutzertest festgelegt.
- **E-1 Kernziel "fühle mich sicherer":** kurze Frage in der App alle 4 Wochen ("Wie sicher fühlst du dich gerade?", 1–5). Erfolg = Wert steigt über die Schwangerschaft.
- **E-2 Aktivierung:** Anteil, der den Einstieg abschliesst und die erste Lektion macht.
- **E-3 Dranbleiben:** aktiv nach 1 und 4 Wochen; Anteil abgeschlossener Wochenpakete.
- **E-4 Paare:** Anteil Schwangerer mit verknüpfter:m Partner:in.
- **E-5 Umsatz:** Kauf-Quote nach den Gratis-Wochen; Folgekurs-Quote nach der Geburt.
- **E-6 Vertrauen:** Bewertungen im Store, Löschquote.
- **E-7 Validierung:** Jamal und Team testen selbst (Entscheid 05.12.). Vorschlag CPO (offen): zusätzlich geschlossene Beta mit wenigen Schwangeren vor dem öffentlichen Start.

## 10. Folge-Level nach Kugelzeit — Reihenfolge und Verkauf bestätigt (22.12.2026), Inhalt offen
Konzept: https://claude.ai/artifact/Agxw6CqXRE7StYAsFMGjtH. Noch kein Entwickler-Auftrag. Kauf und geprüfte Texte für Kugelzeit gehen vor.
- **L-1 Reihenfolge (bestätigt 22.12.):** Drei Zusatzpakete nach Alter: zuerst das Babyjahr (0 bis 12 Monate), dann Kleinkind (1 bis 3 Jahre), dann Kind (3 Jahre bis Schulstart).
- **L-2 Verkauf (bestätigt 22.12.):** Je Level 29 CHF bzw. 29 €, einmal bezahlt, läuft nicht ab. Wer schon einen Sprössling-Kurs gekauft hat, zahlt 20. Legt die offene Rabatthöhe aus P-3 und Punkt 24 der offenen Punkte fest. Der Jahrespass für Kugelzeit bleibt bei 12 Monaten.
- **L-3 Themenkurse (Vorschlag, offen):** Die Kurse aus P-3 (Wochenbett/Rückbildung, Erziehung, Ernährung) werden Themen innerhalb der Level.
- **L-4 Namen (bestätigt 22.12.):** Kuschelzeit (Baby), Wackelzeit (Kleinkind), Warumzeit (Kind). Registersuche in TMview am 22.12. für CH, DE, AT und EU: kein gültiger Eintrag für Apps oder Kurse. Kuschelzeit ist in Deutschland für Möbel, Textilien und Handel geschützt (3020200212243). Vor dem Start prüft eine Fachperson für Markenrecht die Namen, auch Kugelzeit (eine Hebammenpraxis in Emsdetten nutzt den Namen für Kurse).
- **L-5 Themen, Aufbau, Gratis-Teil und Sonderfälle (Vorschlag, offen):** siehe Konzept. S-1 gilt in jedem Level: nach einem Verlust nie ein Angebot.
- **L-6 Zweites Kind (Entscheid Jamal 22.12.):** Ein Zusatzpaket gilt pro Kind. Beim zweiten Kind kostet jedes Paket, das man schon hatte, 40 % weniger. Grund: wirtschaftlich sinnvoller als gratis für Geschwister, und später grosszügiger zu werden ist einfach, umgekehrt nicht. Einzelheiten (Vorschläge, noch nicht bestätigt):
  - 17 CHF bzw. 17 € statt 17.40, wegen der Preisstufen in den Stores. Der Preis von 20 aus L-2 kommt nicht zusätzlich zum Abzug.
  - Mehrlinge zählen als ein Kauf.
  - Vor dem Kauf steht klar "Gilt für ein Kind". Was für das erste Kind gekauft ist, bleibt für dieses offen.
  - Damit der zweite Kauf einen Gegenwert hat, enthält er ein eigenes Profil mit passender Etappe, Album und Urkunde für das neue Kind. Die Lektionen selbst bleiben über das erste Kind lesbar. Die App sperrt sie nicht.
  - Nach einem Verlust geht ein gekauftes Paket ohne neue Zahlung auf ein späteres Kind über, weil es nicht abläuft (gleiche Logik wie P-9). Das Angebot erscheint nie von selbst nach einem Verlust und nie auf der Ruheseite (S-1).
- **L-7 Eigene Geschichte je Kind (Entscheid Jamal 22.12.):** Jeder Kauf steht für ein Kind mit eigenem Verlauf. Die Tipps unterscheiden sich nach dem Charakter. Mädchen und Jungen unterscheiden sich nur bei Anrede und Körperpflege, eigene Erziehungspfade gibt es nicht. Einzelheiten (Vorschläge, noch nicht bestätigt, siehe Konzept):
  - Drei freiwillige, jederzeit änderbare Beobachtungen (Umgang mit Neuem, Bewegung oder Ruhe, Gefühle laut oder leise) steuern kurze Bausteine in den Lektionen. Daraus entsteht nie ein Typ, ein Wert oder ein Vergleich.
  - Beobachtungen bleiben auf dem Gerät, sind exportier- und löschbar und steuern kein Angebot. Warnzeichen sehen immer alle Eltern.
  - Das Begleiter-Gefühl entsteht ohne KI: Name, Themenwahl, Rückfrage und Chronik.
  - Erste Fassung nur in der Kuschelzeit ab dem 4. Monat, mit 16 Bausteinen. Eine Fachperson für Kinderpsychologie prüft Fragen und Bausteine.
- **L-8 Leitwerte (Ziel Jamal 22.12.):** Die App hilft Familien, Kinder mit wenig Medien und Fernsehen und mit gesunder Ernährung aufzuziehen, und gibt Verhaltenstipps für Eltern und Kinder. Gesunde Rezepte sind ab dem ersten Kauf gratis (eigenes Konzept). Umsetzung (Vorschläge, noch nicht bestätigt, siehe Konzept):
  - In allen drei Levels je Etappe eine Lektion zu Medien und zwei zu Verhalten, dazu je Level 10 Karten "Statt Bildschirm". Das zählt zu den geplanten 200 Lektionen und 120 Karten.
  - Die App zeigt die offizielle Empfehlung zur Bildschirmzeit des eigenen Landes mit Quelle. Unterschiede werden nicht geglättet.
  - Texte machen keine Vorwürfe und nennen immer eine Alternative für den Alltag.
  - Die App lebt es vor: keine Inhalte für Kinder am Bildschirm, nach einer Lektion kein Vorschlag für die nächste, keine Belohnung für Dauer oder tägliches Öffnen.
