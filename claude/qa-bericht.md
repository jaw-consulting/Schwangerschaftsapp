# Prüfbericht Qualität und Test

Rolle "Qualität und Test". Prüft gebaute Aufträge gegen claude/spec.md, claude/auftraege.md, die bestätigten Entscheide in claude/dev-fragen.md und claude/redaktionsleitfaden.md. Ändert keinen App-Code.

Schweregrad: **hoch** = verletzt eine bestätigte Regel zu Sicherheit, Recht oder Sonderfall, vor Test mit Schwangeren beheben. **mittel** = Abweichung von Spec, vor Store-Start beheben. **niedrig** = Schönheitsfehler oder Randfall.

---

## Prüfung 1 (19.12.2026): Auftrag 1 und 2

**Geprüfter Stand:** Branch `auftrag-2-lernpfad` (Commit f0b8091, enthält Auftrag 1). Code gelesen, 40 automatische Tests, Typprüfung und Lint selbst ausgeführt: alle grün. Nicht auf echtem Handy geprüft (Testbuilds fehlen, F13/F14).

**Gesamturteil:** Beide Aufträge sind weitgehend spec-treu. Einstieg, Einwilligung, Wochenseite, Termin ändern, Notfall, Lernpfad mit Sperre, Lektionsablauf ohne Strafe, Punkte ohne Streak, Album und S-1 (Ruheseite, keine Baby-Inhalte, Sperre aller Lernseiten) sind umgesetzt wie bestätigt. 1 Befund hoch, 2 mittel, 6 niedrig.

### Befunde

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-1 | S-5, Leitfaden 5 "Warnzeichen nie als Quiz mit falsch", F17.6 "Warnzeichen-Lektionen nur Karten" | Lektion SSW 13 "Wenn der Bauch wächst" ist als Warnzeichen markiert, hat aber 2 Fragen, u. a. Wahr/Falsch "Leichtes Ziehen kann normal sein". Wer "falsch" wählt, bekommt "Gute Frage, viele denken das." zu einem Warnzeichen-Thema. Die automatische Inhaltsprüfung erlaubt Fragen bei Warnzeichen-Lektionen, die Autorin kann den Fehler also wiederholen. Soll: Prüfung lehnt Fragen bei Warnzeichen-Lektionen ab; Lektion auf Karten umbauen oder Warnzeichen-Teil in eigene Karten-Lektion auslagern. | hoch |
| Q-2 | D-2 "verständlich erklärt", D-1 | Einwilligungstext und Datenschutzseite sagen "wir speichern drei Dinge: Land, Rolle, Geburtstermin". Tatsächlich gespeichert werden zusätzlich Lernfortschritt (welche Wochen bearbeitet) und ggf. "Schwangerschaft beendet" mit Datum. Beides ist Gesundheitsinformation. Soll: Text nennt alles, was gespeichert wird. | mittel |
| Q-3 | D-1/D-3, Text "bleibt nur auf diesem Gerät" | Profil liegt im Schlüsselbund (nur dieses Gerät, korrekt). Der Lernfortschritt liegt als Datei im App-Ordner; dieser wird standardmässig in iCloud- bzw. Google-Backups mitgesichert (Android-Backup ist in app.json nicht abgeschaltet). Die Aussage "nur auf diesem Gerät" stimmt so nicht. Soll: Datei vom Backup ausschliessen oder Text anpassen. | mittel |
| Q-4 | A-6, Auftrag 1 Plausibilität (max. 42+0) | Läuft die Zeit über 42+0 hinaus (Termin bei Eingabe gültig, Wochen vergehen), zeigt die App z. B. "SSW 44+2", im Pfad "SSW 45 ab SSW 45 verfügbar" und "Lektionen entstehen gerade". Auch ab SSW 41 werden gesperrte Wochen über 42 angezeigt. Bis "Baby ist da" (A-6) gebaut ist: ab 42+0 keine weiteren Wochen anzeigen. | niedrig |
| Q-5 | A-2 "ohne Rückstand-Anzeige", F-11 "offene Karten neutral" | Album zeigt immer alle 39 Karten ab SSW 4. Wer in SSW 20 einsteigt, sieht 16 leere Karten vor dem Einstieg. Neutral gestaltet, wirkt aber wie eine Lücke. Siehe Frage 1. | niedrig |
| Q-6 | F-08 "Trimester-Meilensteine" | Trimester-Abzeichen werden still im Hintergrund vergeben, ohne Hinweis oder kleine Gratulation. Man findet sie nur im Album. | niedrig |
| Q-7 | S-7, F15.5 Partner-Rolle | Partner:in sieht auf der Wochenseite und in den Einstellungen "Meine Schwangerschaft hat geendet". Passende Ansprache für die Partner-Rolle fehlt (z. B. "Die Schwangerschaft hat geendet"). | niedrig |
| Q-8 | S-1, D-5 | Nach "Schwangerschaft beendet" sind Einstellungen und Datenschutzseite nicht mehr erreichbar (nur Ruheseite). Löschen geht dort, aber die Datenschutz-Info fehlt. Soll: Link "Datenschutz" auf der Ruheseite. | niedrig |
| Q-9 | F-01 Einstieg | Datum wird als Text "TT.MM.JJJJ" getippt, keine Kalenderauswahl. Auf Android zeigt die Tastatur oft keine Punkte direkt. Fehlerquelle beim ersten Test mit Schwangeren. | niedrig |

### Hinweise ohne Befund
- Lektionen lassen sich per direktem Link auch für ein anderes Land oder die andere Rolle öffnen (nur technisch erreichbar, nicht über die Oberfläche). Bei Partner-Auftrag mitprüfen.
- Ruheseite beginnt mit "Es tut uns sehr leid". Für Fehlgeburt passend, bei einem Abbruch evtl. nicht für alle. Bitte beim Hebammen-Gegenlesen mitprüfen.
- Inhaltsprüfung erzwingt nicht 5–7 Lektionen pro Woche (A-3). Heute 5 pro Woche, ok; bei echten Inhalten beachten.
- Länder-Lektionen: "Deine Vorsorge-Termine" ist für alle Länder und verweist auf eine kommende Länder-Lektion. Ok als Entwurf.

### Nicht geprüft, weil nicht beauftragt
Erinnerungen (A-5, F-09), Konto (A-1), Partner-Verknüpfung (A-4, S-6), Bezahlung (P-1 bis P-5), Suche (F-05), PDFs (F-06), Geburt/Urkunde (A-6, S-2), Mehrlinge (S-4), Risiko-Hinweis (S-8), Daten-Export (D-5), Brief ans Baby (F-13).

### Produktfragen an Jamal (beide mit Ja beantwortet 21.12., in spec.md F-11 und S-5 eingetragen)
1. **Album:** Sollen Karten von Wochen vor dem Einstieg ausgeblendet werden (Empfehlung QA: ja, Album startet bei der Einstiegswoche; frühere Karten erscheinen, sobald man ein früheres Paket freiwillig macht)?
2. **Notruf Österreich** (neu als Q-10, niedrig: AT zeigt heute nur 112): In AT ist 144 die Rettung, 112 der Euro-Notruf. Wie bei CH "144, oder 112" anzeigen (Empfehlung QA: ja)?

---

## Prüfung 2 (21.12.2026): Korrekturen Q-1 bis Q-10

**Geprüfter Stand:** Branch `auftrag-2-lernpfad`, Commits 62576c6 und 0261d74. Änderungen gelesen, 52 Tests, Typprüfung und Lint selbst ausgeführt: alle grün. Bilder unter `sproessling/bilder-qa-befunde/` angesehen.

**Gesamturteil:** Alle 10 Befunde sind behoben. 1 neuer Befund mittel (aus der Korrektur Q-3), 1 neuer niedrig.

| # | Ergebnis |
|---|---|
| Q-1 | behoben: Lektion SSW 13 nur noch Karten; Inhaltsprüfung und Redaktionsoberfläche lehnen Fragen bei Warnzeichen ab. |
| Q-2 | behoben: Einwilligung und Datenschutz nennen Lernfortschritt und "Schwangerschaft beendet". |
| Q-3 | behoben: Lernfortschritt im Schlüsselbund (nur dieses Gerät), Android-Backup aus. Siehe Q-11. |
| Q-4 | behoben: ab 42+1 "über SSW 42", keine Wochen über 42 im Pfad. |
| Q-5 | behoben: Album beginnt bei der Einstiegswoche (bestätigt 21.12.). |
| Q-6 | behoben: Trimester-Gratulation auf der Wochenseite, mit "Schön" wegtippbar. |
| Q-7 | behoben: Partner:in liest "Die Schwangerschaft hat geendet". |
| Q-8 | behoben: Datenschutz-Link auf der Ruheseite. |
| Q-9 | behoben: Zifferntastatur, Punkte werden automatisch gesetzt. |
| Q-10 | behoben: AT Rettung 144, darunter "oder 112" (bestätigt 21.12.). |

### Neue Befunde

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-11 | F-08 "nichts kann verloren gehen", S-3 "abgeschlossene Lektionen bleiben" | Der Lernfortschritt wird in mehreren Teilen nacheinander gespeichert (nach jedem Lektionsschritt). Bricht die App mitten im Speichern ab (Akku leer, System beendet die App), passen die Teile nicht mehr zusammen; beim nächsten Start ist der ganze Fortschritt weg (Punkte, Abzeichen, Karten), ohne Hinweis. Selten, aber genau die Verlust-Erfahrung, die die App vermeiden will. Soll: so speichern, dass immer entweder der alte oder der neue Stand vollständig lesbar ist. | mittel |
| Q-12 | F-08 Trimester-Meilensteine | Wer spät einsteigt (z. B. SSW 30), sieht beim ersten Öffnen gleichzeitig "Willkommen im zweiten Trimester" und "Willkommen im dritten Trimester". Soll: nur das aktuelle Trimester feiern, das frühere Abzeichen still vergeben. | niedrig |

**Hinweis:** Lernfortschritt aus der alten Speicherdatei wird nicht übernommen. Betrifft nur bisherige Testgeräte, kein Handlungsbedarf.

---

## Prüfung 3 (21.12.2026): Q-11, Q-12 und Suche "Darf ich …?" (F-05)

**Geprüfter Stand:** Branch `auftrag-2-lernpfad`, Commit 79d77cb (CI grün, 60 Tests laut Entwicklung). Code und alle 13 Einträge in `content/darf-ich/` gelesen.

**Gesamturteil:** Q-11 und Q-12 behoben. Die Suche erfüllt F-05 und Redaktionsleitfaden Abschnitt 3 (Ja / Mit Vorsicht / Besser meiden, max. 60 Wörter, bei Medikamenten keine Dosierung und immer "Frag deine Ärztin, Hebamme oder Apotheke", nach S-1 gesperrt, Entwurf-Vermerk). 1 neuer Befund mittel, 2 niedrig.

| # | Ergebnis |
|---|---|
| Q-11 | behoben: zwei Ablagen im Wechsel, Zeiger erst nach allen Teilen; Absturz-Test vorhanden; altes Format wird gelesen. |
| Q-12 | behoben: nur das aktuelle Trimester wird gefeiert. |

### Neue Befunde

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-13 | D-5 Kontrolle, Einwilligungstext "Du kannst alles löschen" | Profil und Lernfortschritt liegen im iOS-Schlüsselbund. Dieser bleibt erhalten, wenn man die App vom iPhone löscht. Wer die App neu installiert (oder das Handy weitergibt, ohne es zurückzusetzen), sieht wieder die alte Schwangerschaft bzw. nach S-1 wieder die Ruheseite, ohne neue Einwilligung. Betrifft seit Auftrag 1 auch das Profil; in Prüfung 1 übersehen. Soll: Beim ersten Start nach einer Neuinstallation alte Einträge löschen. | mittel |
| Q-14 | F-05 Suche | Die Suche vergleicht Wortteile. Kurze Wörter treffen Unpassendes ("Ei" findet Alkohol wegen "Wein" und Camembert wegen "Weichkäse"), die Mehrzahl "Eier" findet dagegen nichts. Soll: Suchwort am Wortanfang vergleichen und einfache Mehrzahl erkennen (oder "Eier" als Stichwort ergänzen). | niedrig |
| Q-15 | D-5 Löschen | Bricht ein Speichervorgang ab, können in der Ablage einzelne alte Teile liegen bleiben, die "Alle Daten löschen" nicht entfernt (nur Teile über der aktuellen Anzahl). Sehr selten. Soll: beim Löschen beide Ablagen vollständig leeren. | niedrig |

### Hinweise
- **Ablauf:** F-05 steht in spec.md noch als "bestätigt (Umfang)", in claude/auftraege.md gibt es keinen Auftrag 3. Bitte Auftrag und Status nachtragen, damit die Prüfgrundlage feststeht.
- **Inhalte (Entwurf):** alle 13 Einträge ungeprüft. Fürs Hebammen-Gegenlesen: Kaffee "bis zu zwei Tassen" und Hartkäse aus Rohmilch "in der Regel okay" sind länderabhängig empfohlen (CH/DE/AT) und sollten gezielt geprüft werden.
- Gratis-Grenze (P-1) ist noch nicht gebaut; laut Spec ist die Suche gratis, also kein Konflikt.

**Nachtrag Prüfung 3 (Abgleich mit Auftrag 3):** Über Spec und Leitfaden hinaus gebaut: Kategorie "Alltag" (z. B. Fliegen, Katze) neben Essen, Bewegung, Medikamente, sowie Zusatz-Suchwörter je Eintrag. Beides ist eine naheliegende Auslegung von "Darf ich ...?", widerspricht nichts, ist aber nicht ausdrücklich bestätigt. Schweregrad: Hinweis, keine Korrektur nötig, ausser der CPO will die Suche auf die drei genannten Bereiche begrenzen.

---

## Prüfung 4 (21.12.2026): neue Gestaltung (PR 2)

**Geprüfter Stand:** Branch `claude/project-thread-92llna`, Commit 0047477 (baut auf 79d77cb auf). Code gelesen, 63 Tests, Typprüfung und Lint selbst ausgeführt: alle grün. Bilder unter `sproessling/gestaltung-2026-12-21/` angesehen. Nur im Browser bzw. auf Bildern, nicht auf dem Gerät.

**Gesamturteil:** Die Gestaltung hält die bestätigten Regeln ein. Gezielt geprüft:
- **S-1 Ruheseite:** ohne untere Leiste, ohne Maskottchen, ohne Punkte oder Angebote. Lernpfad, Suche, Album, Lektion, Einstellungen und Termin leiten nach "beendet" weiterhin auf die Ruheseite um. In Ordnung.
- **D-2 Einwilligung:** Liste enthält dieselben drei Punkte wie vorher, "Nicht jetzt" bleibt, Notfall-Link auf jedem Einstiegsschritt. In Ordnung, siehe Q-17.
- **Notfallseite "Sofort Hilfe holen":** Satz nach S-5 unverändert, Nummer je Land mit Anruf-Knopf, 112 darunter. In Ordnung.
- **S-5 in Warnzeichen-Lektionen:** Hinweis steht jetzt unter dem Text, siehe Q-16.
- Schriften sind in der App enthalten (keine Abfrage bei Google zur Laufzeit), keine neuen Tracking-Bausteine (D-4).

### Neue Befunde

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-16 | S-5 "immer mit klarem Hinweis", Leitfaden 5 | In Warnzeichen-Lektionen steht der Notfall-Hinweis am Ende des scrollbaren Bereichs, "Weiter" ist fest unten angeheftet. Bei längerem Kartentext, kleinem Handy oder grosser Schrift kann man durch die ganze Lektion tippen, ohne den Hinweis je zu sehen. Soll: Hinweis über dem Kartentext oder fest im unteren Bereich über "Weiter". | mittel |
| Q-17 | D-2 "verständlich erklärt" | Einwilligung: Die Knöpfe sind fest unten angeheftet und verdecken den Rest des Textes ("Du kannst alles jederzeit … löschen") und den Link "Mehr zum Datenschutz". Man kann einwilligen, ohne beides gesehen zu haben. Soll: Text so kürzen, dass alles sichtbar ist, oder Knöpfe ans Textende setzen. | niedrig |

---

## Prüfung 5 (21.12.2026): Q-13 bis Q-15

**Geprüfter Stand:** Branch `auftrag-2-lernpfad`, Commit 93e7fac (64 Tests laut Entwicklung). Änderungen gelesen.

| # | Ergebnis |
|---|---|
| Q-13 | behoben: Beim ersten Start ohne Markerdatei werden Profil und Fortschritt im Schlüsselbund gelöscht. Hinweis: Das gilt auch für das erste Update von einer Version ohne Marker. Bisherige Testgeräte starten also einmal leer. Für die öffentliche Version ist das kein Problem, weil es dort keine Vorversion gibt. |
| Q-14 | behoben: Vergleich am Wortanfang, einfache Mehrzahl. "Ei" und "Eier" finden Tiramisu, "Wein" und "Weichkäse" werden nicht mehr getroffen. |
| Q-15 | behoben: Beim Löschen werden beide Ablagen und das alte Format bis zur ersten Lücke geleert. |

Keine neuen Befunde. Offen sind nur noch Q-16 und Q-17 (Gestaltung).

---

## Prüfung 6 (21.12.2026): Q-16 und Q-17

**Geprüfter Stand:** PR 2, Branch `claude/project-thread-92llna`, Commit 05fefd3 (enthält 93e7fac). Änderungen gelesen.

| # | Ergebnis |
|---|---|
| Q-16 | behoben: Der Notfall-Hinweis steht in Warnzeichen-Lektionen auf jeder Karte ganz oben. |
| Q-17 | behoben: Die Einwilligungsknöpfe stehen am Textende nach dem Link "Mehr zum Datenschutz". |

**Stand nach Prüfung 6:** Alle Befunde Q-1 bis Q-17 sind behoben. Offen ist nur noch der Gerätetest auf echten Handys (F13/F14).

---

## Prüfung 7 (21.12.2026): Auftrag 4 Sanfte Erinnerungen (F-09, A-5)

**Geprüfter Stand:** Branch `auftrag-4-erinnerungen`, Commit 0c3bcc9. Code gelesen, 77 Tests, Typprüfung und Lint selbst ausgeführt: alle grün. Ob die Benachrichtigungen auf dem Gerät wirklich ankommen, lässt sich erst mit einem Testbuild prüfen (F13/F14).

**Gesamturteil:** A-5 ist sauber umgesetzt: Standard aus, Angebot beim Einstieg überspringbar, Uhrzeit wählbar, Wochenhinweis getrennt schaltbar, jederzeit abschaltbar. Die Texte sind ohne Vorwurf und ohne Serie. Nach S-1 und nach "Alle Daten löschen" wird sofort alles abgesagt, nach SSW 42 kommt nichts mehr, eine Terminänderung plant neu. Einwilligung und Datenschutz nennen die Uhrzeit. 1 Befund hoch, 1 mittel, 2 niedrig.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-18 | Q-16 (S-5), Q-17 (D-2) | Der Branch baut auf dem Stand vor 05fefd3 auf. Die Korrekturen Q-16 und Q-17 fehlen deshalb: In Warnzeichen-Lektionen steht der Notfall-Hinweis wieder unten, und die Einwilligungsknöpfe sind wieder unten angeheftet. Soll: 05fefd3 übernehmen, bevor gemergt wird. | hoch |
| Q-19 | D-2 Gesundheitsdaten, D-1 Datensparsamkeit | Benachrichtigungen erscheinen auf dem Sperrbildschirm mit "SSW 6 beginnt" und "Euer Baby ist jetzt etwa so gross wie …". Wer die Schwangerschaft (oft bis SSW 12) noch nicht öffentlich gemacht hat, wird so auf dem Sperrbildschirm sichtbar. Soll: neutrale Texte ohne SSW und ohne Baby (z. B. Titel "Kugelzeit", Text "Neues für dich ist da"). | mittel |
| Q-20 | F15.5 Ansprache, F17.4 Partner-Rolle | Der Wochenhinweis sagt immer "Euer Baby" (die Schwangere liest sonst "Dein Baby") und "Dein neues Wochenpaket ist da", auch für die Partner-Rolle, die noch keine Lektionen hat. Löst sich mit Q-19 weitgehend; sonst Text je Rolle. | niedrig |
| Q-21 | A-5 | Lehnt das System beim Einstieg die Mitteilungen ab, geht der Einstieg ohne Hinweis weiter. Die Person glaubt, die Erinnerung sei eingeschaltet. Der Hinweis erscheint erst auf der Einstellungsseite. Soll: kurzer Hinweis direkt im Einstieg. | niedrig |

---

## Prüfung 8 (21.12.2026): Entwicklungsbilder (F-02, Wunsch Jamal 21.12.)

**Geprüfter Stand:** PR 2, Branch `claude/project-thread-92llna`, Commit 91393a5. Code, 14 Stufentexte (`content/entwicklung/`) und Bildübersicht `sproessling/baby-entwicklung-2026-12-21/` angesehen. Fachliche Richtigkeit muss die Hebamme bestätigen (D-7).

**Gesamturteil:** Die Umsetzung entspricht dem Wunsch und dem Vorschlag in spec.md F-02: Zeichnungen statt Fotos, Hinweis "ungefähre Zeichnung, nicht in echter Grösse", als Entwurf markiert, mit Quelle je Stufe, nicht auf Ruhe- und Notfallseite (die Übersicht `/entwicklung` leitet nach S-1 um). Die Beschriftungen sind neutral ("Die ersten Zellen", "Embryo", "Fötus"). Die Texte zu SSW 4–10 passen zur Zählung ab der letzten Periode (Embryonalzeit bis SSW 10, danach Fötus). 2 Befunde niedrig, beide fürs Hebammen-Gegenlesen.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-22 | F-02, D-7 | SSW 6: "Das Herz beginnt zu schlagen". Das Herz schlägt nach gängigen Lehrbüchern ab etwa SSW 5+3, sichtbar im Ultraschall meist ab SSW 6. Vorschlag: "Das Herz schlägt schon". Beim Gegenlesen prüfen. | niedrig |
| Q-23 | F-02 "ungefähr aussieht" | Die Zeichnungen für SSW 9 und 10 sehen schon fast wie ein fertiges Baby aus (wie ab SSW 11). Text und Bezeichnung sagen "Embryo". Im Bild ist der Übergang kaum zu sehen. Beim Gegenlesen klären, ob die Proportionen für SSW 9–10 stimmen. | niedrig |

**Nachprüfung (Commit 6fb0d1d):** Q-22 ist behoben ("Das Herz schlägt schon."). Q-23 ist umgesetzt: Laut Code und Beschreibung haben SSW 9 und 10 jetzt einen grösseren Kopf und kürzere Gliedmassen. Auf dem neuen Übersichtsbild ist der Übergang jetzt sichtbar (grosser Kopf, kurze Gliedmassen, kein Wangenrot bis SSW 10). Behoben.

**Nachprüfung Auftrag 4 (Commit b592e4b):**

| # | Ergebnis |
|---|---|
| Q-18 | behoben: Der Branch enthält 05fefd3 und 91393a5. Der Notfall-Hinweis steht wieder oben, die Einwilligungsknöpfe stehen am Textende. |
| Q-19 | behoben: Der Titel lautet immer "Hallo", die Texte sind neutral und enthalten weder SSW noch Baby, Schwangerschaft oder Wochenpaket. Ein Test prüft das. |
| Q-20 | behoben: entfällt mit Q-19. |
| Q-21 | behoben: Lehnt das System ab, erscheint im Einstieg ein Hinweis mit Link zu den Handy-Einstellungen. |

Die Gerätetests der Mitteilungen stehen noch aus (F13/F14).

---

## Prüfung 9 (21.12.2026): Wochenfakten Mutter, Vater, Kind (F-02, Wunsch Jamal 21.12.)

**Geprüfter Stand:** PR 3, Branch `claude/project-thread-geke46`, Commit 2c13ac9 (baut auf PR 2, 6fb0d1d). Code und alle 117 Fakten (`sproessling/wochenfakten-entwurf.md`) gelesen. Fachliche Richtigkeit muss die Hebamme bestätigen (D-7).

**Gesamturteil:** Die Umsetzung entspricht Jamals Wunsch und seinem Entscheid "Vater nur bei Bedarf". Die Frage im Einstieg ist neutral und überspringbar (S-7), in den Einstellungen änderbar, in Einwilligung und Datenschutz genannt (D-1/D-2), ohne Fakten auf Ruhe- und Notfallseite. Jeder Fakt hat eine Quelle und ist als Entwurf markiert. Der Ton ist ruhig. Nichts ist belehrend, es gibt kein Gewichtsthema und keine Warnzeichen als Fakt. SSW 24 (Blutdruck) ist sachlich und beunruhigt nicht. 1 Befund mittel, 2 niedrig.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-24 | Integration Auftrag 4 | PR 3 baut auf PR 2 auf, aber nicht auf Auftrag 4 (Erinnerungen). Beide ändern den Einstieg (neuer Schritt "vaterfakt" bzw. "erinnerung"), die Einwilligungsliste und die Datenschutzseite. Beim Zusammenführen müssen beide Schritte und beide neuen Datenschutz-Angaben (Vater-Fakten, Uhrzeit der Erinnerungen) erhalten bleiben. Nach dem Zusammenführen erneut prüfen. | mittel |
| Q-25 | D-7 fachlich | SSW 5 Mutter: "hCG meldet den Eierstöcken, dass sie vorerst keine Eizellen mehr freigeben sollen." Stark vereinfacht: hCG erhält den Gelbkörper, dessen Progesteron den Eisprung unterdrückt. Vorschlag: "Das Hormon hCG sorgt dafür, dass der Eisprung jetzt Pause macht." Beim Gegenlesen prüfen. | niedrig |
| Q-26 | Ton, Kernnutzen "für beide Eltern" | Die Vater-Fakten SSW 5 bis 14 und 24 bis 30 drehen sich fast nur um Samenzellen, Hoden und Prostata. Sie sind sachlich richtig, haben aber wenig mit der Schwangerschaft zu tun und können manche befremden. Ab SSW 32 (Hormone, Bindung, Haut an Haut) sind sie deutlich näher am Kernnutzen. Vorschlag für die Redaktion: mehr Fakten zur Vaterrolle in der Schwangerschaft, weniger reine Männer-Anatomie. Kein Korrekturauftrag, nur ein Hinweis. | niedrig |

**Hinweis:** Die Vater-Fakten SSW 39 bis 42 ("Neugeborenes im Arm", "frisch gewordene Väter") setzen eine bereits erfolgte Geburt voraus. Das passt zu den späten Wochen, solange "Baby ist da" (A-6) noch nicht gebaut ist. Ab dann bitte prüfen, ob diese Fakten vor der Geburt noch gezeigt werden.

**Nachprüfung Wochenfakten (Commit 3aa65f7):**

| # | Ergebnis |
|---|---|
| Q-24 | behoben: Auftrag 4 (b592e4b) ist eingemergt. Der Einstieg hat die Schritte "vaterfakt" und "erinnerung", und Einwilligung und Datenschutz nennen beide Angaben. Q-16, Q-17 und Q-19 sind weiterhin vorhanden. |
| Q-25 | behoben. |
| Q-26 | teilweise: Die Vater-Fakten wechseln jetzt besser ab. In SSW 24–33 stehen aber weiterhin mehrere Fakten zu Prostata und Hoden. Das bleibt ein Hinweis für die Redaktion beim Überarbeiten der Inhalte, ein Korrekturauftrag ist nicht nötig. |

---

## Prüfung 10 (21.12.2026): Gesamttest main im Browser

**Geprüfter Stand:** main da9b5bc (PR 3 mit PR 2, Aufträgen 1, 2, 4, Babybildern, Wochenfakten). Web-Export, automatisierte Durchläufe mit Playwright bei 360×640 und 320×568 (iPhone SE). Durchgespielt: Einstieg SSW 6 DE ohne Vater-Fakten; später Einstieg SSW 30 CH als Partner:in mit Vater-Fakten; SSW 13 AT mit allen 5 Lektionen inkl. Warnzeichen-Lektion, Wochenpaket, Karte und Abzeichen; Erinnerungen ein; S-1 in DE mit Direktaufrufen aller Seiten; Termin ändern; vor SSW 4; über SSW 42 (Uhr vorgestellt); Notfallseite je Land. Barrierefreiheit: Kontraste aus `farben.ts` nachgerechnet (alle Textfarben ≥ 4,78:1), axe-Prüfung WCAG 2 AA auf den Hauptseiten. Keine Konsolenfehler.

**Gesamturteil:** Die bestätigten Abläufe funktionieren von Anfang bis Ende. S-1 ist dicht: Nach "beendet" führen alle Seiten ausser Notfall und Datenschutz auf die Ruheseite, die geplanten Erinnerungen fallen von 27 auf 0. Die Notrufnummern stimmen für alle drei Länder, und die Ansprache "dein/euer" passt je Rolle. 2 Befunde mittel (beide Umfang/Inhalt, nicht Code), 6 niedrig.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-27 | A-6 Geburt (bestätigt, noch nicht beauftragt) | Nach dem Termin läuft die App unverändert weiter: "Der Geburtstermin war vor 27 Tagen", "Dein Baby ist etwa so gross wie eine grosse Wassermelone", Vater-Fakten über Neugeborene. Es gibt weder "Baby ist da" noch die sanfte Nachfrage. Für Testerinnen im 3. Trimester fehlt so das Ende. Empfehlung: mindestens "Baby ist da" und die Nachfrage nach Ablauf des Termins vor einem Test mit Schwangeren beauftragen. | mittel |
| Q-28 | A-3 "pro Woche ein Paket mit 5–7 Lektionen", P-1 "die ersten 2 Wochenpakete gratis" | Lektionen gibt es nur für SSW 12–14. Wer früher oder später einsteigt, sieht überall "Für diese Woche entstehen die Lektionen gerade", und der Lernpfad ist leer. Das betrifft die Inhalte, nicht den Code: Für einen Test braucht es mindestens die Wochen der Testerinnen. | mittel |
| Q-29 | F-03, F17.4 | Ohne Lektionen in der Woche sagt die Wochenseite "Schau im Lernpfad, was du schon machen kannst". Für die Partner-Rolle und für Wochen ohne frühere Pakete ist der Lernpfad aber leer, man läuft also ins Leere. Soll: Text nur zeigen, wenn es frühere Lektionen gibt. | niedrig |
| Q-30 | F-01 Begrüssung (Nutzen) | Auf 320×568 liegt der Begrüssungstext unter dem angehefteten Knopf "Los geht's". Wer nicht scrollt, sieht nur Maskottchen, Titel und Knopf. Soll: Bild auf kleinen Bildschirmen verkleinern. | niedrig |
| Q-31 | Einstellungen | Auf 320 px Breite läuft "Meine Schwangerschaft hat geendet" über den rechten Kartenrand hinaus (kein Umbruch, Pfeil fehlt). | niedrig |
| Q-32 | F-08, Q-6 "kurz feiern" | Die Trimester-Gratulation steht auf der Wochenseite erst nach Babybild und Wochenfakten, weit unten. Viele sehen sie nie. Soll: direkt unter dem Wochenpaket. | niedrig |
| Q-33 | F15.3 "vor SSW 4 Inhalt von SSW 4 mit Hinweis" | Bei SSW 2 steht oben "Dein Baby ist etwa so gross wie ein Mohnsamen" und das Bild "SSW 4". Der Hinweis "Die Wocheninhalte beginnen mit SSW 4" steht erst weit unten. Soll: Hinweis direkt unter der SSW-Anzeige. | niedrig |
| Q-34 | Barrierefreiheit (grosse Schrift) | Die untere Leiste hat eine feste Höhe (60 pt). Bei grosser Systemschrift können die Beschriftungen abgeschnitten werden. Im Browser nicht prüfbar, beim Gerätetest ansehen. Knöpfe und Zeilen nutzen sonst Mindesthöhen, das ist gut. | niedrig |

### Hinweise
- **Im Browser nicht prüfbar:** "Alle Daten löschen" und "Neue Schwangerschaft beginnen" nutzen den System-Dialog, der im Web nichts anzeigt. Auf dem Gerät prüfen.
- **axe (nur Web):** `aria-label` an Fortschrittspunkten ohne Rolle und scrollbare Bereiche ohne Fokus. Auf iOS/Android lesen VoiceOver und TalkBack die Labels korrekt vor. Für die App ist nichts zu tun.
- **Vorlesen:** Alle Symbolknöpfe haben Beschriftungen, Antworten sind als Auswahl ausgezeichnet, und es gibt Knöpfe als Alternative zum Wischen. Auf dem Gerät mit VoiceOver/TalkBack gegenprüfen.

---

## Prüfung 11 (22.12.2026): Datenexport, Mehrlinge, Testbuild-Vorbereitung

**Geprüfter Stand:** Branch `mehrlinge` af00a1a (enthält `datenexport` 4670256) und Branch `testbuilds-vorbereiten` 24d2203, beide von main da9b5bc. 88 Tests grün, Typprüfung und Lint ohne Fehler. Im Browser bei 320×568 durchgespielt: Einstieg mit "Zwillinge oder mehr", Wochenseite, Einstellungen, Export über das Teilen-Menü (abgefangen und gelesen).

**Gesamturteil:** Bestanden. D-5 und S-4 sind wie in der Spec umgesetzt. Der Export enthält alles, was die App speichert (Profil, Erinnerungen, Lernfortschritt), lesbar und darunter als JSON, und er läuft ohne Server über das Teilen-Menü. Er steht in den Einstellungen und auf der Ruheseite (S-1). Die Mehrlinge-Angabe ist freiwillig, mit "nein" voreingestellt und lässt sich in den Einstellungen ändern. Einwilligungstext und Datenschutzseite nennen sie. Die Hinweiskarte steht auf der Wochenseite vor Notfall, und ihr Text deckt S-4 ab: Es weicht einiges ab, und eine enge ärztliche Begleitung wird empfohlen. Die Testbuild-Vorbereitung behält `allowBackup: false`, sperrt unnötige Berechtigungen und erzeugt die Inhalte vor dem Build (`eas-build-post-install`).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-35 | D-5 (Export richtig und verständlich) | Alle Daten im Export (Erstellt am, Einwilligung, Lektionen, Abzeichen) werden aus der UTC-Zeit abgeschnitten (`toISOString().slice`). In der Schweiz steht zwischen Mitternacht und 1 Uhr (Sommer 2 Uhr) der Vortag. Soll: das Datum in Ortszeit. | niedrig |

### Hinweise
- **Redaktion:** Den Text der Mehrlinge-Karte zur Liste "Hebamme liest gegen" nehmen (steht so im Code).
- **Für A-6 (Q-27):** "Baby ist da" muss bei "Zwillinge oder mehr" in der Mehrzahl sprechen ("Eure Babys sind da").
- **Hell/dunkel:** `app.json` hat `userInterfaceStyle: "light"`. Wenn die Gestaltung einen dunklen Modus baut, muss das auf `"automatic"` stehen, sonst bleibt die App auf dem Handy hell.
- **Gerät:** Teilen-Menü und Speichern des Exports (z. B. in Notizen oder per Mail) auf iOS und Android prüfen, sobald es Testbuilds gibt.

---

## Prüfung 12 (22.12.2026): Kurs-Entwürfe (PR 6)

**Geprüfter Stand:** Branch `claude/project-thread-u02uy8` 896cdb8 (Thread "Kurs Kugelzeit mit Inhalten füllen"): Wochentexte SSW 4–42, 61 Lektionsdateien SSW 4–14 (5 pro Woche, Länderfassungen für Vorsorge, Job, Geld), 72 "Darf ich …?"-Einträge, Hilfsangebote der Ruheseite. Inhalte bündeln ok, 89 Tests grün. Alle Dateien per Skript gegen den Redaktionsleitfaden geprüft (Titel ≤ 6 Wörter, 2–4 Karten à ≤ 40 Wörter, 3–5 Fragen, Erklärung 1–2 Sätze, "Darf ich" ≤ 60 Wörter, Quellen, Dosierungen, Warnwörter ausserhalb von Warnzeichen-Lektionen). Bei jeder Quizfrage die richtige Antwort nachgelesen, Ton nach "darfst nicht", "musst", "verboten" durchsucht.

**Gesamturteil:** Sehr gute Grundlage. Die Warnzeichen-Lektionen 5-5, 13-3 und 14-5 haben keine Fragen, decken die Warnzeichen aus Leitfaden 5 ab und sind als `warnzeichen` markiert, damit erscheint der Notfall-Hinweis mit der Nummer des Landes. Kein Medikamenten-Eintrag nennt eine Dosierung, und alle verweisen auf Ärztin, Hebamme oder Apotheke. Alle Quizlösungen stimmen. Der Ton ist ruhig, ohne Drohungen, und Verbote stehen nur dort, wo es um Recht oder Medikamente geht. Die Länderfassungen bei Käse, Vorsorge, Job und Geld greifen über die Suche bzw. den Lernpfad richtig. 2 Befunde mittel, 6 niedrig. Alles bleibt "Entwurf" bis zum Gegenlesen durch die Hebamme (D-7).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-36 | F-05, D-6 (Sicherheit) | "Darf ich Ibuprofen nehmen?" hat die Kurzantwort "Mit Vorsicht" für die ganze Schwangerschaft. Ab SSW 28 ist Ibuprofen laut Text aber nicht erlaubt. Die Suche kennt die Woche nicht, wer in SSW 30 nur die Kurzantwort liest, wird falsch beruhigt. Soll: Kurzantwort "Nein" mit dem ersten Satz "Bis SSW 27 nur nach Rücksprache", oder die Kurzantwort nach Woche (dann Auftrag an die Entwicklung). | mittel |
| Q-37 | S-1, Leitfaden 7 (offizielle Quellen) | Hilfsangebot DE "fehlgeburt.info" ist keine amtliche oder Verbands-Stelle, und "per Telefon, Chat oder E-Mail" ist ohne Nummer und Quelle angegeben. Gerade auf der Ruheseite muss jede Angabe stimmen. Soll: belegen oder eine offizielle Stelle nehmen (z. B. Schwangerschaftsberatungsstellen über familienplanung.de, die auch nach einem Verlust beraten). Telefonzeiten CH (Fachstelle Kindsverlust) vor dem Test gegenprüfen. | mittel |
| Q-38 | Leitfaden 2 (3–5 Fragen) | Sechs Lektionen haben nur 2 Fragen: 12-4, 12-5, 13-4, 14-1, 14-2, 14-4. | niedrig |
| Q-39 | Leitfaden 2/4 (Erklärung gilt für richtig und falsch) | Drei Erklärungen beginnen mit "Genau" und passen so nur zur richtigen Antwort: 7-4, 12-1, 13-4. | niedrig |
| Q-40 | Leitfaden 5 (Warnzeichen immer mit Notfall-Hinweis) | Lektion 6-5 (Bewegung) schreibt "Bei Schmerzen oder Blutungen hör auf und ruf deine Ärztin oder Hebamme an", aber ohne Notfall-Hinweis, weil die Lektion kein Warnzeichen-Inhalt ist. Soll: z. B. "Bei starker Blutung oder starken Schmerzen ruf den Notruf" ergänzen oder auf "Warnzeichen & Notfall" verweisen. | niedrig |
| Q-41 | Aktualität | Lektion 7-3 CH: "Bis Ende 2026 gilt das erst ab der 13. Woche" ist in 10 Tagen veraltet. Der Satz sollte vor dem ersten Test raus. Die Regel ab 1.1.2027 vorher an der Quelle (BAG) bestätigen. | niedrig |
| Q-42 | Leitfaden 1 (Wochenüberblick 2–3 Sätze) | SSW 13, 38 und 39 haben je 4 Sätze. | niedrig |
| Q-43 | Leitfaden 7 (bevorzugte Quellen DACH) | 45 Belege von Mayo Clinic (USA), dazu NHS und die Websites von Swiss und Lufthansa (Fliegen). Für Grösse und Gewicht ist das vertretbar, für Ratschläge sollten es CH/DE/AT-Stellen sein. Bitte beim Überarbeiten wo möglich ersetzen. | niedrig |

### Hinweise
- **Partner-Lektionen fehlen ganz** (alle 61 für Schwangere). Wer als Partner:in einsteigt, hat keinen Lernpfad (siehe Q-29). Leitfaden 9 plant sie erst später. Ob das vor einem Test mit Paaren nötig ist, ist eine Produktfrage an Jamal.
- **Leber ("alle")** begründet mit Vitamin A und nennt Österreich im Text. Der Grund ist laut Entwurfsliste unbelegt: entweder belegen oder Länderfassungen.
- Die Widersprüche zwischen den Quellen sind vorne in `/mnt/project-files/sproessling/kurs-inhalte-entwurf.md` offen aufgelistet. Das ist gut für die Hebamme, bitte so beibehalten.

---

## Prüfung 13 (22.12.2026): Neuer Einstieg, dunkle Fassung, Q-29 bis Q-34 (PR 7)

**Geprüfter Stand:** Branch `claude/project-thread-92llna` 5d3b515 (Thread "App hübsch und einfach machen", enthält `mehrlinge` bis af00a1a). 91 Tests grün, Typprüfung und Lint ohne Fehler. Im Browser bei 320×568 hell und dunkel durchgespielt: Einstieg als Partner:in mit Zeitzone Wien, SSW 30, Wochenseite, Einstellungen, Notfall. axe (WCAG 2 AA, inkl. Kontrast) auf Wochenseite, Einstellungen und Notfall in beiden Fassungen: keine Verstösse. Keine Konsolenfehler.

**Gesamturteil:** Bestanden, keine neuen Befunde.
- **D-1/D-2:** Die Einwilligung nennt in vier Punkten weiterhin alle gespeicherten Angaben (Land, Rolle, Termin; Vater-Fakten, Mehrlinge, Erinnerungszeit; Lektionen; Ende der Schwangerschaft) und dass es Gesundheitsdaten sind. Die Knöpfe stehen am Textende (Q-17 bleibt behoben).
- **F-02/S-7:** Vater-Fakten als Schalter "Wochenfakten auch zum Vater", aus voreingestellt, mit dem Satz "Fakten zu Mutter und Kind siehst du immer". Das entspricht dem Entscheid "Vater nur bei Bedarf".
- **Land aus Zeitzone:** Es wird nur ein Vorschlag berechnet, nichts gespeichert und kein Standort abgefragt. Der Vorschlag wird erst nach der Einwilligung angezeigt und lässt sich ändern. Wien schlägt Österreich vor, die Notfallseite zeigt dann 144 und 112.
- **Q-29** behoben (der Satz zum Lernpfad und der Knopf erscheinen nur, wenn es frühere Lektionen gibt). **Q-30** behoben (Text endet bei y=375 über dem Knopf bei 474). **Q-31** behoben. **Q-32** behoben (Gratulation direkt nach dem Wochenpaket). **Q-33** behoben (Hinweis direkt unter der SSW-Anzeige). **Q-34** im Code behoben: Die Leiste wächst mit der Schriftgrösse. Auf dem Gerät noch ansehen.
- **Dunkle Fassung:** `userInterfaceStyle: "automatic"` ist gesetzt (Hinweis aus Prüfung 11 erledigt), die Kontraste sind per Test und axe geprüft.

### Hinweise
- **Nur Web:** Die Auswahl-Knöpfe geben im Browser kein `aria-checked` aus. Auf iOS/Android liest VoiceOver bzw. TalkBack den Zustand über `accessibilityState` vor. Beim Gerätetest gegenprüfen.
- **Gerät:** dunkles Startbild, grosse Schrift (Q-34) und Wechsel hell/dunkel bei offener App.

---

## Prüfung 14 (22.12.2026): Auftrag 5 Geburt (A-6, S-2) und Q-35

**Geprüfter Stand:** Branch `auftrag-5-geburt` f3c3f2a (auf PR 7 und mehrlinge). 100 Tests grün, Typprüfung und Lint ohne Fehler. Im Browser mit gestellter Uhr (Zeitzone Zürich) durchgespielt: Termin vor 8 Tagen → Nachfrage, "Wir warten noch" → 3 Tage Ruhe → wieder Nachfrage → ab 42+0 nur noch die Nachfrage; Partner:in mit Zwillingen in SSW 30 → "Die Babys sind da", Namen, Urkunde, Startseite nach der Geburt, Einstellungen, Erinnerungsplan; Datumsprüfung (Zukunft, vor Beginn) und Geburt kurz vor dem Termin. Keine Konsolenfehler.

**Gesamturteil:** Bestanden. Der Ton ist ruhig. Die Nachfrage gratuliert nicht, sagt "Nur wenn du magst" und bietet "Das Baby ist da", "Wir warten noch" und den S-1-Eintrag gleichwertig an. Ab 42+0 verschwinden die Baby-Grösse und die Wocheninhalte, Notfall und Terminkorrektur bleiben. Gratuliert wird erst nach "Das Baby ist da". Bei Zwillingen spricht alles in der Mehrzahl, und die Frühgeburt (SSW 30) zeigt auf Urkunde und Startseite den Frühchen-Hinweis, eine Geburt bei 39+5 nicht. Nach der Geburt fällt der Erinnerungsplan auf 0. Der Babyname steht in Einwilligung, Datenschutz und Export und wird mit "Alle Daten löschen" gelöscht. Eine S-1-Meldung nach der Geburt blendet die Urkunde aus. **Q-35 behoben** (Export in Ortszeit, mit Test).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-44 | S-7, A-6 (Auftrag 5: "Noch schwanger") | Der Knopf heisst "Wir warten noch", obwohl sonst bewusst "du" gilt, damit es auch für Alleinerziehende passt. Soll: "Noch schwanger" (für beide Rollen passend). | niedrig |
| Q-45 | A-6, S-1/S-2 (Ton) | "Das Baby ist da" steht ab SSW 4 unten auf der Wochenseite. Vor etwa SSW 22 ist eine Geburt medizinisch ein Verlust, nicht eine Frühgeburt. Wer dann tippt, landet bei "Herzlichen Glückwunsch!". Empfehlung: Auf der Wochenseite erst ab SSW 22+0 zeigen, in den Einstellungen wie bisher immer. Die genaue Grenze bitte mit F18 bestätigen lassen. | niedrig |

### Hinweise
- **Tod nach der Geburt:** Nach der Geburt bleibt in den Einstellungen nur "Die/Meine Schwangerschaft hat geendet". Stirbt ein Baby nach der Geburt, passt diese Bezeichnung nicht. Der Weg zur Ruheseite funktioniert aber. Bezeichnung und Ruheseiten-Text für diesen Fall sollten Autorin und Hebamme formulieren (Frage an Jamal gesammelt).
- **Termin ändern nach der Geburt** ist weiter möglich und verschiebt die Frühchen-Einordnung. Das ist harmlos, wäre aber nach der Geburt verzichtbar.
- **Gerät:** Abbestellen der geplanten Erinnerungen nach "Baby ist da" auf iOS/Android prüfen.

---

## Prüfung 15 (22.12.2026): Kurs-Nachprüfung und Lektionen SSW 15–20 (PR 6)

**Geprüfter Stand:** `claude/project-thread-u02uy8` 6d835df. 97 Lektionsdateien (SSW 4–20, je 5), 89 Tests grün. Gleiches Prüfskript wie in Prüfung 12, dazu die vom Kurs-Thread genannten Stellen von Hand gelesen.

**Nachprüfung:** Q-36 behoben (Ibuprofen "Nein", erster Satz "Bis SSW 27 nur nach Rücksprache, ab SSW 28 gar nicht mehr"). Q-37 behoben: Die Beratungsstellensuche von familienplanung.de steht jetzt vorne. fehlgeburt.info bleibt, weil das Familienportal des Bundes es empfiehlt, und die Angaben der Fachstelle Kindsverlust CH sind an deren Seite geprüft. Q-38 bis Q-42 behoben. Q-43 bleibt bewusst offen (Mayo Clinic für die Entwicklung je Woche, bis eine gleich genaue DACH-Quelle da ist). Das ist ok, solange die Hebamme die Zahlen gegenliest.

**Neue Lektionen:** Die Warnzeichen-Lektionen 17-4 (Ausfluss, Fruchtwasser, Niere) und 20-3 (Präeklampsie, alle Warnzeichen, "Du störst niemanden") sind ohne Quiz und gut. 16-4 (Juckreiz) nennt starkes Jucken an Händen und Füssen mit "noch am selben Tag anrufen" richtig als Abklärung, nicht als Notfall. Die Länderfassungen 16-3 (Kurskosten), 18-3 (zweiter Ultraschall) und 19-4 (Papamonat AT, Vaterschaftsurlaub CH, Elternzeit DE) sind je Land stimmig und belegt.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-46 | Leitfaden 5 (wie Q-40) | Lektion 15-3 (Rücken): "Starke Rückenschmerzen, Fieber, Blutungen … Ruf dann deine Ärztin oder Hebamme an", ohne Notruf. Soll wie in 6-5: "Bei starken Beschwerden ruf den Notruf." | niedrig |

---

## Prüfung 16 (22.12.2026): Wochenfakten am Original geprüft, Q-26 (PR 8)

**Geprüfter Stand:** PR 8, 4843f02, nur `content/fakten/`. 85 Tests grün, alle 117 Fakten haben eine Quelle.

**Ergebnis:** Bestanden, **Q-26 behoben**. Bei den Vater-Fakten geht es nur noch fünfmal um Fortpflanzung (Erbanlagen, Samenzelle, Geschlecht, Hormone). Der Rest sind Körperfakten (Knochen, Lunge, Darm, Nieren, Blut, Muskeln) und Studien zu werdenden Vätern (Schlaf, Gehirn, Haut an Haut). Der Ton ist sachlich und freundlich. Nichts wertet, und nichts setzt eine bestimmte Familienform voraus (S-7). Studien sind als "in einer Studie" eingeordnet. S-5 ist nicht betroffen (keine Warnzeichen in den Fakten).

### Hinweis
- Der Vater-Fakt SSW 41 spricht von "frisch gewordenen Vätern". Mit Auftrag 5 erscheint ab 41+0 die Nachfrage, die Fakten laufen aber weiter. Das ist vertretbar, könnte aber "werdende Väter" heissen.

---

## Prüfung 17 (22.12.2026): Lektionen und Geburt neu gestaltet, Nachträge Auftrag 5 (PR 7 1eb7376, auftrag-5-geburt d87219d)

**Geprüfter Stand:** PR 7 9a27df4 (Lektionen: Wischen, Rückmeldung, Vibration, Blätterregen; Geburt: Gratulation, Urkunde) und 1eb7376 (mit auftrag-5-geburt 21932af: Q-44, Q-45, F18.2, PDF-Urkunde F18.5, Tod nach der Geburt F19). Dazu auftrag-5-geburt d87219d (Frühchen-Stellen F18.4). 102 bzw. 108 Tests grün, Typprüfung und Lint ohne Fehler. Im Browser: alle 10 Lektionen SSW 13/14 durchgespielt, einmal normal und einmal mit "Bewegung reduzieren", das Wochenpaket SSW 13 absichtlich mit der Warnzeichen-Lektion abgeschlossen. Dazu Geburt mit Urkunde, Startseite danach, "Mein Baby ist gestorben" → Ruheseite, Direktaufruf /urkunde danach. Keine Konsolenfehler.

**Gesamturteil:** Bestanden. Blätterregen und Vibration gibt es nur beim fertigen Wochenpaket. Wird das Paket mit einer Warnzeichen-Lektion beendet, gibt es keinen Regen, keine Vibration und nur ein ruhiges Einblenden. Bei "Bewegung reduzieren" gibt es nie Regen. Eine falsche Antwort gibt nur ein leises Ticken. Nach einer Frühgeburt bleibt die Urkunde ohne Regen (S-2). **Q-44 behoben** ("Noch schwanger"). **Q-45 behoben** (auf der Wochenseite erst ab 22+0). Tod nach der Geburt: Der Eintrag "Mein Baby ist gestorben" ist auf der Startseite leise und in den Einstellungen erreichbar. Die Bestätigung sagt "Es tut uns unendlich leid", ohne Glückwunsch, und betont, dass nichts gelöscht wird. Die Ruheseite hat ihren eigenen ersten Satz, und die Urkunde ist danach gesperrt. Der Babyname wird im PDF maskiert. Die Frühchen-Stellen erscheinen erst bei geprüften Länderinhalten (F18.4).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-47 | A-6/S-2, Q-45 | Über die Einstellungen lässt sich "Das Baby ist da" weiterhin in jeder Woche wählen. Geprüft in SSW 20: Gratulation, Urkunde, "Dein Baby ist früher gekommen". Meine Empfehlung in Q-45 ("Einstellungen immer") war zu kurz gedacht. Soll: auch in den Einstellungen erst ab 22+0, und die Datumsprüfung weist ein Geburtsdatum vor 22+0 sanft ab (z. B. mit Hinweis auf den S-1-Eintrag). | niedrig |
| Q-48 | F19, S-4 | Bei Mehrlingen heisst der Eintrag "Mein Baby oder meine Babys sind gestorben" (Verb passt nicht zu "Mein Baby"). Stirbt nur eines von Zwillingen, sperrt die Bestätigung auch die Urkunde und alles für das lebende Kind. Wortlaut und dieser Fall gehören zur Gegenlese durch Autorin und Hebamme (F19). | niedrig |
| Q-49 | D-1, D-5 (alles löschen) | `printToFileAsync` legt das PDF mit dem Babynamen im Cache ab. Es bleibt nach dem Teilen liegen, und "Alle Daten löschen" erfasst es nicht. Soll: Datei nach dem Teilen löschen (z. B. `File`/`deleteAsync`). | niedrig |

### Hinweise
- Wird das Wochenpaket mit einer Warnzeichen-Lektion beendet, steht weiterhin "Wochenpaket geschafft!" mit Karte. Das ist ruhig und ohne Feier, also vertretbar.
- Die Frühchen-Stellen erscheinen erst bei geprüftem Land, die Hilfsangebote der Ruheseite stehen schon als Entwurf. Beides ist bewusst so (Ruheseite braucht immer Hilfe), soll aber vor dem Test gegengelesen werden.
- **Gerät:** Vibration, Wischgefühl, Teilen/Drucken des PDFs.

---

## Prüfung 18 (22.12.2026): Kurs SSW 21–27, Q-46 (PR 6 c6087c7)

**Geprüfter Stand:** `claude/project-thread-u02uy8` c6087c7 (136 Lektionsdateien, SSW 4–27). Prüfskript und die genannten Stellen von Hand gelesen.

**Ergebnis:** Bestanden. **Q-46 behoben.** 23-3 (Übungswehen), 24-2 (Kindsbewegungen, "Warte nicht bis zum nächsten Tag", kein Heim-Doppler) und 27-3 (Frühgeburt-Zeichen) sind Warnzeichen-Lektionen ohne Quiz und klar formuliert. 26-3 (Atemnot) nennt den Notruf bei plötzlicher Atemnot und Brustschmerz richtig, die Fragen betreffen nur das Harmlose. 27-4 (Rhesus) ist sachlich und nicht beunruhigend. 23-2 (Zuckertest) unterscheidet die Länder richtig (DE zweistufig, CH nüchtern, AT im Eltern-Kind-Pass) und hält mit "ist selbst schuld → falsch" ohne Schuld. 24-4 (Anerkennung, Sorgerecht, Obsorge) ist je Land stimmig und nennt zwei Mütter. Die Frühchen-Stellen in laender.json haben alle eine Quelle.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-50 | Leitfaden 7 | 26-3: Der Notruf-Satz hat noch keine Quelle. 23-2 CH stützt sich nur auf rosenfluh.ch (Fachverlag, keine offizielle Stelle). 27-4 hat nur eine deutsche Quelle für alle Länder. Bitte ergänzen (z. B. SGGG/BAG für CH). | niedrig |

---

## Prüfung 19 (22.12.2026): Nachprüfung Q-47 bis Q-49 (auftrag-5-geburt 8ff23da/ce557b3, PR 7 f9a87f1)

**Ergebnis:** Bestanden. **Q-47 behoben:** "Das Baby ist da" erscheint auch in den Einstellungen erst ab 22+0. Ein Geburtsdatum vor 22+0 wird in ruhiger Schrift (nicht rot) abgewiesen, mit einem Knopf zum S-1-Eintrag. **Q-48** steht als offener Punkt für Autorin und Hebamme in dev-fragen F19 (main 273acb2), so ist es richtig. **Q-49 behoben:** Das PDF wird nach dem Teilen gelöscht, auf Android erst 5 Sekunden nach der Rückkehr in den Vordergrund, damit Mail-Apps die Datei noch lesen können. 109 Tests (auftrag-5-geburt) bzw. 103 Tests (PR 7) grün, Typprüfung und Lint ohne Fehler.
- **Gerät:** Teilen der Urkunde an eine Mail-App auf Android, Löschen der Datei.

---

## Prüfung 20 (22.12.2026): "Darf ich …?" und Album neu gestaltet (Patch auf PR 7)

**Geprüfter Stand:** Patch `/mnt/project-files/sproessling/darf-ich-und-album-2026-12-22/` (340c8a0) auf 1eb7376, mit den 72 Einträgen aus PR 6 eingespielt. Typprüfung und Lint ohne Fehler. Im Browser bei 320×568 (CH, SSW 13): Suche nach "sushi", "ibuprofen", "käse", "feta", "Kaffee trinken", "camembert" und einem unbekannten Wort, Bereichs-Knöpfe, Album, /karte/13 ohne Karte, /karte/abc, S-1 → /karte/13 und /suche. Keine Konsolenfehler. (Mit den Inhalten aus PR 6 schlagen 6 Tests fehl, weil deren Test-Anpassungen noch nicht in PR 7 sind. Beim Zusammenführen beides zusammen nehmen.)

**Ergebnis:** Bestanden. Bis drei Treffer steht die Antwort sofort offen. Die Länderfassung gewinnt (Feta CH: "Besser meiden" mit Schweizer Text), Ibuprofen zeigt "Besser meiden" mit dem SSW-27-Satz, und bei Medikamenten steht der Satz zu Ärztin, Hebamme und Apotheke. Ohne Treffer kommt der Satz "Frag am besten deine Ärztin …", dazu "Alle Einträge ansehen" und "Warnzeichen & Notfall" (F-05, S-5). Treffer in der Frage stehen vor Stichwort-Treffern. Das Album beginnt bei der Einstiegswoche (F-11), Abzeichen stehen oben. Ungültige oder nicht gesammelte Karten führen ins Album, und nach S-1 führen /karte und /suche auf die Ruheseite (S-1 dicht).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-51 | Barrierefreiheit (Vorlesen) | Offene, noch nicht gesammelte Karten im Album werden nur als "SSW 15" vorgelesen. Wer nicht sieht, erkennt nicht, dass sie blass bzw. noch offen sind. Soll: "SSW 15, noch nicht gesammelt". | niedrig |

---

## Prüfung 21 (22.12.2026): Partner-Lektionen SSW 4–42 (PR 8 db0f550)

**Geprüfter Stand:** PR 8 db0f550, 84 Lektionsdateien `-p1`/`-p2` (2 pro Woche, Länderfassungen in SSW 17, 24, 38), Leseliste `/mnt/project-files/sproessling/partner-lektionen-entwurf.md`. 172 Tests grün. Alle Dateien per Prüfskript gegen den Leitfaden, die Warnzeichen- und Anruf-Stellen sowie die Länderfassungen von Hand gelesen.

**Ergebnis:** Bestanden, ohne neue Befunde. Das schliesst die Lücke "Partner-Lektionen fehlen" aus Prüfung 12 und Q-29.
- **Warnzeichen (SSW 5, 20, 24, 27, 35, 39):** ohne Quiz und als Warnzeichen markiert, damit erscheint die Notfallnummer des Landes. Gut für die Rolle: "Bleib bei ihr und übernimm das Telefon", "Vielleicht möchte sie abwarten. Du darfst trotzdem zum Telefon greifen". SSW 39 deckt das Wochenbett ab, auch Suizidgedanken ("bleib bei ihr und hol sofort Hilfe") und Warnzeichen beim Baby.
- **Anruf in Lektionen ohne Kennzeichen (SSW 6, 14, 28, 31, 34, 37, 40):** Bei Gefahr steht jeweils der Notruf (28: Atemnot in Ruhe; 31: Schütteln → Klinik). Bei weniger Bewegungen (40) und Wehen vor der 37. Woche (37) steht "sofort in der Klinik anrufen", das ist der richtige Weg. Keine Quizfrage macht ein Warnzeichen zur "falschen" Antwort.
- **S-7:** Die Partnerperson wird mit "du" angesprochen, ohne Geschlecht. Zwei Mütter und unverheiratete Paare sind in allen Rechtsfassungen genannt, mit Verweis auf die Beratung. "Der Papamonat ist nur für Männer → falsch" ist ein gutes Beispiel.
- **Länder (17, 24, 38):** Papamonat und Familienzeitbonus (AT), 2 Wochen Urlaub für den anderen Elternteil (CH), Elternzeit (DE), Anerkennung/Obsorge/Sorgeerklärung und Geburtsmeldung je Land sind stimmig und mit amtlichen Quellen belegt.

### Hinweise
- Die schwangere Person heisst in den Texten "deine Partnerin", "die Mutter" oder "sie". Die App selbst sagt neutral "Mein:e Partner:in ist schwanger". Für die allermeisten passt das. Falls Sprössling auch schwangere Männer ansprechen soll, wäre das ein Produktentscheid (nicht dringend).
- Die offenen Fachpunkte vorne in der Leseliste (Wehen-Faustregel, Blasensprung, Toxoplasmose-Test, Keuchhusten AT, Autositz-Quelle) gehören zur Gegenlese durch die Hebamme.

**Nachtrag 22.12. (PR 8 1a99449):** Die drei geänderten Lektionen sind ok. P23-1 ergänzt die Auffrischung "ab 60 alle fünf Jahre" (AT, impfen.gv.at), das stimmt mit dem österreichischen Impfplan überein. P24-2 AT nennt zwei Mütter nach § 144 ABGB (Fassung ab 2024). Der Satz lässt jetzt die Bedingungen weg, wie das Kind entstanden ist. Bitte bei der rechtlichen Gegenlese prüfen, ob "verheiratet oder verpartnert genügt" so allgemein stimmt. P32-1 hat nur zusätzliche Quellen.

**Gegenlese-Paket (Texte-zum-Gegenlesen.docx):** Teil A und B decken alle Warnzeichen-Lektionen, die Sicherheits-Lektionen, Notrufnummern, Anlaufstellen und alle Medikamente ab. Nicht in A/B, obwohl ein Fehler dort gefährlich wäre:
1. **Texte aus dem App-Code** (nicht in `content/`): Notfallseite ("Sofort Hilfe holen …" mit der Liste der Warnzeichen), der Notfall-Hinweis in Warnzeichen-Lektionen, Ruheseite (S-1) und die Texte zum Tod nach der Geburt (F19), der Mehrlinge-Hinweis (S-4), der Frühchen-Hinweis (S-2) und die Nachfrage nach dem Termin bzw. ab 42+0 (A-6). Am wichtigsten ist die Notfallseite.
2. **"Darf ich …?" mit Sicherheitsbezug, heute in Teil E:** Tauchen, Fliegen (Fristen, Mehrlinge), Lange Auto fahren (Thrombose), Sauna, Auf dem Rücken schlafen, Reiten, Ski fahren, Ballsport/Kampfsport. Diese gehören zu "Weitere Texte, bei denen Sicherheit zählt" in Teil A.

---

## Prüfung 22 (22.12.2026): Warnzeichen überall gleich? (Notfallseite, Hinweis, Leitfaden, Lektionen)

**Anlass:** CPO-Entscheid 22.12.: starke Kopfschmerzen und Sehstörungen gehören zu den Warnzeichen (in spec.md S-5 nachgetragen, Bestätigung durch Jamal offen). Verglichen: Leitfaden Abschnitt 5, `src/app/notfall.tsx` und `src/ui/NotfallHinweis.tsx` (main, PR 7, auftrag-5-geburt), Ruheseite, alle Warnzeichen-Lektionen aus PR 6 und PR 8.

| Zeichen | Leitfaden 5 | Notfallseite | Notfall-Hinweis | Lektionen (Warnzeichen) |
|---|---|---|---|---|
| Blutung | ja | ja | ja | 5-5, P5-2, 13-3, 14-5, 20-3, P20-2, 23-3, 27-3, P27-1, P35-2, P39-1 |
| starke (Bauch-)Schmerzen | ja | ja | ja | dieselben |
| Fruchtwasser | ja | ja | ja | 14-5, 17-4, 20-3, P20-2, 23-3, 27-3, P27-1, P35-2 |
| weniger Kindsbewegungen | ja | ja | ja | 14-5, 20-3, 24-2, P24-1, 27-3 |
| starke Kopfschmerzen, Sehstörungen | ja | **nein** | **nein** | 14-5, 20-3, P20-2, P39-1 |
| regelmässige Wehen vor SSW 37 | **nein** | **nein** | **nein** | 20-3, 23-3, 27-3, P27-1 |
| Oberbauchschmerz, plötzliche Schwellung (Präeklampsie) | nein | nein | nein | 20-3, P20-2 |

**Ergebnis:**
- Kopfschmerzen und Sehstörungen fehlen auf Notfallseite und Hinweis. Die Entwicklung ergänzt sie (Auftrag der Koordination), Nachprüfung folgt.
- **Q-52 (mittel):** Regelmässige oder schmerzhafte Wehen vor SSW 37 stehen in vier Warnzeichen-Lektionen, aber weder im Leitfaden noch auf Notfallseite oder Hinweis. Wer die Notfallseite öffnet, findet das häufigste Zeichen einer Frühgeburt nicht. Empfehlung: in Leitfaden 5, S-5, Notfallseite und Hinweis aufnehmen ("regelmässige Wehen vor der 37. Woche"). Oberbauchschmerz und plötzliche Schwellungen können als Teil von "starke Kopfschmerzen, Sehstörungen" in der Lektion bleiben.
- Die Ruheseite nennt nach dem Ende bewusst nur Blutung, starke Schmerzen und Fieber, das passt. Nach einem Tod nach der Geburt wären die Wochenbett-Zeichen aus P39-1 (Atemnot, Brustschmerz, geschwollenes Bein) ebenfalls wichtig. Das sollen Autorin und Hebamme mit F19 entscheiden.
- Die Lektionen decken je ihr Thema ab, die Übersichtslektionen 14-5 und 20-3 enthalten alle Zeichen. P20-2 nennt die Kindsbewegungen nicht, die folgen in P24-1. Das ist vertretbar.

**Nachprüfung Warnzeichen (notfall-warnzeichen a815170):** Kopfschmerzen/Sehstörungen und "Bauch vor der 37. Woche regelmässig hart" stehen auf Notfallseite und Hinweis, die Ruheseiten-Fassung ist unverändert, und ein neuer Test prüft alle Zeichen aus Leitfaden 5 (117 Tests grün). Ok, mit zwei Punkten:

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-53 | S-5 ("klarer Hinweis … mit Nummer") | Durch den längeren Text rutscht der Knopf "144 anrufen" auf 320×568 unter den Bildschirmrand (y=553–576). Wer im Notfall die Seite öffnet, sieht den Anruf-Knopf nicht ohne Scrollen. Bei 375×667 ist er sichtbar (y=481). Soll: Anruf-Knopf über oder direkt unter "Sofort Hilfe holen", die Liste darunter. | mittel |
| Q-54 | S-5, Verständlichkeit | "vor der 37. Woche" ist doppeldeutig: Die App zählt vollendete Wochen (36+6 ist noch "vor 37+0"). Wer "die 37. Woche" als 36+0 bis 36+6 liest, ruft in dieser Woche vielleicht nicht an (Hinweis aus dem Wochenfakten-Thread, im Gegenlese-Paket markiert). Vorschlag: "vor SSW 37+0", passend zur Anzeige "SSW 36+2" auf der Wochenseite, und dieselbe Schreibweise in 20-3, 27-3 und P27-1. Entscheid mit der Hebamme. | niedrig |

Die zusätzlichen Präeklampsie-Zeichen aus 20-3 (Oberbauchschmerz, plötzliche Schwellungen) gehören zur Entscheidung von Autorin und Hebamme, ob sie auf die Notfallseite kommen. Das ist bewusst noch nicht ergänzt.

## Prüfung 23: PR 7 auf 7ecbc22 (Unterschied zu f9a87f1), 22.12.2026

Neu: Warnzeichen auf Notfallseite als Liste, Notfall-Hinweis als Satz, Anruf-Knopf unten fest, wenn das Land bekannt ist. 117 Tests, tsc und eslint grün, keine Konsolenfehler, hell und dunkel im Browser bei 320×568 angesehen.

- Liste (Notfallseite) und Satz (Hinweis) nennen dieselben sieben Zeichen wie Leitfaden 5 und S-5. Der Test warnzeichen.test.ts sichert das für beide Dateien.
- Mit Profil: "144 anrufen" ist bei 320×568 ohne Scrollen sichtbar (y=514–537). **Q-53 für diesen Fall behoben.**
- **Q-53 bleibt offen für den Fall ohne Profil** (mittel): Der Einstieg verlinkt "Warnzeichen & Notfall" (einstieg.tsx:99). Ohne Land stehen alle drei Länder unter der Liste, der erste Anruf-Knopf liegt bei y=647, also unter dem Bildschirmrand. Wer vor dem Einrichten in Not ist, sieht keinen Knopf. Vorschlag: auch ohne Land einen festen Fuss mit zwei kompakten Knöpfen "144 anrufen (CH, AT)" und "112 anrufen (DE, EU)", die Länderdetails darunter.
- Q-54 ("vor der 37. Woche") bleibt bewusst wie in den Lektionen; Frage an die Hebamme steht im Gegenlese-Paket.
- axe (hell): region 4, scrollable-region-focusable 1 (Bildlaufbereich nicht per Tastatur fokussierbar). Niedrig, gleiche Ursache wie auf den anderen Seiten mit festem Fuss; nur bei Web/Tastatur relevant.

**Nachprüfung Q-53 (PR 7 bdeb877):** Ohne Profil stehen unten fest "144" (Schweiz, Österreich) und "112" (Deutschland), bei 320×568 ohne Scrollen sichtbar (y=498–552), hell und dunkel, Vorlesetexte "144 anrufen, Schweiz, Österreich" und "112 anrufen, Deutschland". 117 Tests, tsc und eslint grün, keine Konsolenfehler. **Q-53 behoben.**

**Nachprüfung Patch "Darf ich …?" und Album (neu auf PR 7 bdeb877):** Patch lässt sich sauber einspielen, 119 Tests, tsc und eslint grün, keine Konsolenfehler. Offene Albumkarten werden als "SSW 13, noch nicht gesammelt" vorgelesen. **Q-51 behoben.** Suche, Kartenlinks und Verhalten nach S-1 wie in Prüfung 20.

## Prüfung 24 (22.12.2026): Kurs SSW 28–42 und Q-50 (PR 6 f2e9c20)

**Geprüfter Stand:** `claude/project-thread-u02uy8` f2e9c20 (90 Dateien neu oder geändert, 221 Lektionsdateien). 89 Tests, tsc und eslint grün. Prüfskript über alle Lektionen, die genannten Schwerpunkte (35-2, 39-2, 28-5, 30-4, 41-2, 42-2) und alle Länderfassungen (28-3, 30-3, 31-4, 36-3, 38-2) sowie "Darf ich mich impfen lassen?" (AT) von Hand gelesen. Im Browser (320×568, SSW 35, Schweiz): Lernpfad zeigt die fünf Lektionen, 35-2 mit Notfall-Hinweis 144/112, Abschluss mit Punkten, 42-2 bleibt gesperrt, keine Konsolenfehler.

**Ergebnis:** Inhaltlich stark und ruhig im Ton. **Q-50 behoben** (26-3 NHS, 27-4 AT-Quelle, 23-2 AT nüchtern/8 Stunden; CH-Behördenseite fehlt, in der Leseliste vermerkt). 35-2, 39-2 und 28-5 sind Warnzeichen-Lektionen ohne Quiz, mit Notruf und Krisennummern (CH 143, DE 0800 111 0 111, AT 142). 30-4 entspricht den Empfehlungen zum sicheren Babyschlaf. 41-2 lässt die Entscheidung bei der Frau. Länderfassungen Mutterschutz, Papiere und Geburtsmeldung stimmen (AT 12 Wochen nach Kaiserschnitt/Frühgeburt/Mehrlingen, CH Meldung innert 3 Tagen, DE Vorname bis 1 Monat).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-55 | Leitfaden 5 ("nie als Quiz mit falsch, immer mit Notfall-Hinweis"), S-5 | Warnzeichen stehen in Lektionen ohne Warnzeichen-Kennzeichen, dort erscheint kein Notfall-Hinweis: 34-3 K3 (Wehen vor der 37. Woche, Blutung, Flüssigkeit), 35-1 K3 (weniger Bewegungen), 37-2 K3 (starke Blutung, Notruf), 37-3 K3 (Blutung, vor der 37. Woche), 40-2 K3 (weniger Bewegungen). 34-3, 35-1, 37-3 und 40-2 nennen keinen Notruf. 40-2 F3 fragt das Warnzeichen als Wahr/Falsch ab ("Bei weniger Bewegungen warte ich … → falsch"), 37-3 F2 streift es ("Bei mehr Blut ruf sofort an"). Soll: Warnsatz in der normalen Lektion ersetzen durch einen Verweis ("Wann du sofort anrufen solltest, steht unter Warnzeichen & Notfall") oder die Lektion als Warnzeichen-Lektion ohne Quiz führen; 40-2 F3 und 37-3 F2 durch harmlose Fragen ersetzen. | mittel |
| Q-56 | Leitfaden 2 (sachlich richtig) | 30-3 CH K2/F2: "ab dem achten Monat nachts nicht arbeiten". Das Arbeitsgesetz (Art. 35a Abs. 4 ArG) sagt "in den acht Wochen vor der Niederkunft". Darf-ich AT Impfen: "Lebendimpfstoffe … sind nicht erlaubt", besser "werden in der Schwangerschaft nicht gegeben". | niedrig |

Hinweis für F19: 39-2 (Warnzeichen im Wochenbett) wäre die passende Grundlage für die Ruheseite nach einem Tod nach der Geburt (siehe Prüfung 22). 42-2 ist geschrieben, aber nach F18 ab 42+0 nicht erreichbar.

**Nachprüfung Q-55/Q-56 (PR 6 c998ef6):** 34-3, 37-2, 37-3 und 40-2 verweisen jetzt auf «Warnzeichen & Notfall», statt Warnzeichen selbst zu nennen. Ihre Fragen betreffen nur Harmloses. 35-1 ist eine Warnzeichen-Lektion ohne Quiz und nennt den Notruf. 30-3 CH sagt "in den acht Wochen vor dem Termin", die vier Impf-Einträge sagen "werden jetzt nicht gegeben". 89 Tests grün. **Q-55 und Q-56 behoben.**

## Prüfung 25 (22.12.2026): main nach den Merges (527e81a)

**Geprüfter Stand:** main 527e81a (PR 4–8, Testbuilds, Frühgeborenen-Anlaufstellen hinter fachlicher Prüfung, Patch "Darf ich …?" und Album). 212 Tests, tsc und eslint grün. Im Browser bei 320×568: Einstieg und alle Tabs als Schwangere (SSW 8 und 30, hell) und als Partner:in (SSW 30, dunkel), Lektion öffnen, Notfallseite und Einstellungen. Keine Konsolenfehler. Die Partner:in sieht "Euer Baby" und die Partner-Lektionen (SSW 30: 2 Lektionen).

**Ergebnis:** Bestanden.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-57 | Barrierefreiheit (WCAG 4.1.2) | Wochenseite: Fortschrittsbalken `aria-label="0 von 2 Lektionen gemacht"` auf einem div ohne Rolle (axe aria-prohibited-attr), Vorleseprogramme ignorieren das Label. Soll: `accessibilityRole="progressbar"` (mit Wert) oder als Text. Ausserdem scrollable-region-focusable auf Album und Notfallseite (nur Web). | niedrig |

## Prüfung 26 (22.12.2026): PR 10 "Häufig gefragt" (3fa39ef)

**Geprüfter Stand:** PR 10 3fa39ef auf main 527e81a. 215 Tests, tsc und eslint grün. Im Browser mit Land Österreich (hell), Deutschland (dunkel) und Schweiz (hell).

**Ergebnis:** Bestanden, keine Befunde. Ohne Suche und Filter steht "Häufig gefragt" mit sechs Einträgen (2× Ja, 3× Mit Vorsicht, 1× Besser meiden), darunter "Alle von A bis Z". Die Länderfassung stimmt: Hartkäse in AT "Mit Vorsicht" mit AT-Text, in DE und CH "Ja" mit eigenem Text. Ein Eintrag, der oben und in der Liste steht, klappt nur dort auf, wo man tippt. Bei Suche oder Filter verschwindet "Häufig gefragt". Keine Konsolenfehler.

**Nachprüfung Q-57 (PR 10 2e9a33f):** Wochenseite ("0 von 5 Lektionen gemacht", 0–5), Einstieg ("Schritt 3 von 5", 1–5) und Lektion ("Schritt 1 von 7", Wert in Prozent) haben die Rolle progressbar mit Name und Werten. axe meldet auf der Wochenseite nichts mehr. 215 Tests, tsc und eslint grün, keine Konsolenfehler. **Q-57 behoben.** Gerätetest-Prüfpunkt: wie VoiceOver und TalkBack den Balken vorlesen. Offen bleibt nur scrollable-region-focusable auf Album und Notfallseite (nur Web).

## Prüfung 27 (22.12.2026): Farbwelt Rosenholz (PR 10 cfb06b1)

**Geprüfter Stand:** cfb06b1 auf 2e9a33f. 215 Tests (inkl. Kontrasttest mit gut/gutFlaeche), tsc und eslint grün. Im Browser bei 360×740 hell und dunkel: Start, Einstieg, Termin, Wochenseite, Warnzeichen-Lektion 14-5, Notfallseite, "Darf ich …?" und Einstellungen. axe color-contrast ohne Befund, keine Konsolenfehler. Icon (Spross auf Rosé), Startbild-Farben, Benachrichtigungsfarbe und Urkunden-CSS gelesen.

**Ergebnis:** Bestanden. Notfallkasten, Anruf-Knopf und "Besser meiden" heben sich hell wie dunkel klar vom Rosé ab (Farbabstand ΔE2000 Notfall zu Akzent: hell 22, dunkel 14; Notruf-Knopf zu Akzent: 21/35). "Ja" ist grün und eindeutig von "Mit Vorsicht" getrennt.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-58 | S-5 (Warnzeichen klar erkennbar), Gestaltung | Hell: notfallFlaeche #FDDCCF ist fast gleich wie felder.pfirsich #FAE0D3 (ΔE 2,5); das Etikett "Mutter" bei den Wochenfakten hat damit die Farbe des Warnkastens. Dunkel: Notfall-Schrift #FFB59F liegt nah am Akzent #EDB4C3 (ΔE 14), der Link "Warnzeichen & Notfall" im Einstieg wirkt fast wie ein normaler Link. Vorschlag: pfirsich gelblicher oder notfallFlaeche röter machen, Notfall-Schrift dunkel kräftiger orange-rot. Nicht blockierend. | niedrig |

Gerätetest-Prüfpunkt: Startbild und Icon auf iOS/Android, Urkunde-PDF in Rosé.

**Nachprüfung Q-58 (PR 10 4a9c6c7):** Drei Farbwerte geändert. notfallFlaeche hell #FFD3CB gegen pfirsich #FAE6D8 jetzt klar getrennt; Notfall-Schrift dunkel #FF9C80 deutlich oranger als Akzent. Kontraste nachgerechnet: #B02A1C auf #FFD3CB 4,83:1, #FF9C80 auf Hintergrund/Fläche/Notfallfläche dunkel 8,7/7,6/6,3:1. Farbtest, Lint grün. **Q-58 behoben.**

## Prüfung 28 (22./23.12.2026): "Was hilft bei …?" – 14 Entwurfskarten gegen PR 14 (S-9) und S-5

**Geprüfter Stand:** PR 14 9a0d7b2 (Spec F-14/S-9, Leitfaden-Vorlage, offene Punkte 38, nur Dokumente) und /mnt/project-files/sproessling/was-hilft-2026-12-22/karten.json (H1–H14). Alle Karten von Hand gelesen, mit Notfallseite (S-5), den Lektionen 17-4, 20-3, 26-4, 28-5, 35-2, 42-2 und den "Darf ich …?"-Einträgen (Ingwer, Kräutertee, Nasenspray) verglichen.

**Ergebnis:** Inhaltlich sorgfältig und meist strenger als die Quellen, wie S-9 es verlangt. Jede Karte beginnt mit "Hol dir Hilfe, wenn …", es gibt keine Dosierungen und keine Heilversprechen, und Tees, Öle und Mittel stehen immer unter "vorher fragen". Salbei ist bewusst weggelassen. Die Krisennummern in H13 stimmen mit 28-5 überein, Ingwer, Kräutertee und Salzwasserspray passen zu "Darf ich …?". PR 14 ist als Spec stimmig mit S-1 (ausgeblendet nach Verlust), D-1 und D-6.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-59 | S-5, Lektionen 35-2/37-2/42-2 ("Bei starker Blutung wähl den Notruf") | H11 Hämorrhoiden: "Es blutet stark, oder du weisst nicht, woher das Blut kommt: ruf sofort deine Ärztin oder Klinik an." Kein Notruf bei starker Blutung, anders als überall sonst. In der Schwangerschaft kann Blut unklarer Herkunft aus der Scheide kommen. Soll: "Bei starker Blutung wähl den Notruf" ergänzen. | mittel |
| Q-60 | S-9 ("Fieber, Brennen … nennen keine Hausmittel, sondern führen direkt zur Ärztin") | H1 und H2 haben je einen Eintrag unter "Das kann guttun" (Ausruhen, Trinken als Überbrückung). Inhaltlich sinnvoll, aber S-9 sagt "keine Hausmittel". Vorschlag: S-9 präzisieren ("nur Überbrückung bis zum Anruf, kein Hausmittel gegen die Ursache"). | niedrig |
| Q-61 | S-9 (bei Widerspruch gilt die vorsichtigere Fassung) | H2 sagt bei Brennen "ruf noch heute an", Lektion 17-4 "lass es bald abklären". Vorschlag: 17-4 auf "noch heute" angleichen. | niedrig |
| Q-62 | S-9 (Quelle mit Stand und Link) | 10 Quellenangaben ohne Stand (gesund.bund.de "Typische Schwangerschaftsbeschwerden" in H4–H6, H9–H14, NHS Itching in H13). H1 stützt sich für Fieber auf Seiten zu Listeriose und Kopfschmerzen und eine englische BAG-Pandemieseite. Eine Fieber-Quelle für Schwangere (z. B. familienplanung.de oder gesundheit.gv.at) wäre stärker. | niedrig |

**Für den Entwickler-Auftrag (Prüfpunkte):** Karten sagen "sofort Notruf" ohne Nummer; die Karte muss den Notfall-Hinweis mit der Nummer des Landes zeigen (Leitfaden 5) und zur Notfallseite führen (S-9). Karten nach S-1 ausblenden, Suchen nicht speichern.

**Für die Hebamme / Gynäkologin (gesammelt):** H4, H5 und H9 nennen Oberbauchschmerzen und plötzliche Schwellung von Gesicht und Händen als Präeklampsie-Zeichen, wie Lektion 20-3; auf der Notfallseite stehen sie nicht (offene Frage seit Prüfung 22). H3 "über der 20. Woche jeden Kopfschmerz melden" ist strenger als Notfallseite ("starke Kopfschmerzen"). "Vor der 37. Woche" wie Q-54.

**Nachprüfung Q-59 bis Q-62 (Karten Fassung 2, PR 14 4aab13c, PR 17 f92b600):** H11 nennt bei starker Blutung den Notruf und weist auf mögliches Blut aus der Scheide hin. H1, H6 und H10 sind gleich ergänzt. S-9 ist präzisiert (Ausruhen und Trinken nur als Überbrückung), H1 und H2 formulieren es so. Alle Quellen haben einen Stand, für Fieber gibt es neu die NHS-Seite für Schwangere. Lektion 17-4 sagt beim Brennen jetzt "noch heute" und stimmt damit mit H2 überein (PR 17, Tests grün). **Q-59, Q-60, Q-61 und Q-62 behoben.** Die Fragen an die Fachpersonen stehen in der Word-Datei Fassung 2.

## Prüfung 29 (23.12.2026): F-14 "Was hilft bei …?" (Branch was-hilft-bei 5e23488)

**Geprüfter Stand:** 5e23488 auf main c5b8acf. 219 Tests, tsc und eslint grün. Die 14 Dateien in content/was-hilft stimmen wörtlich mit karten.json Fassung 2 überein (Hilfe, Kann guttun, Lieber lassen). Im Browser bei 320×568 mit AT (hell), DE (dunkel) und CH (hell).

**Ergebnis:** Bestanden, keine Befunde. Gegen S-9 geprüft:
- "Was hilft bei …?" steht unter "Häufig gefragt", dazu gibt es den Filter "Beschwerden" mit allen 14 Karten, jede als Entwurf markiert.
- Die gemeinsame Suche findet Umgangswörter (kopfweh, brechreiz, wadenkrampf, hämorrhoiden). "fieber" zeigt die Karte und den Eintrag Paracetamol. Ohne Treffer kommt der Hinweis auf die Ärztin und die Notfallseite.
- Auf der Karte steht "Hol dir Hilfe, wenn …" zuoberst, mit Knopf zur Notfallseite und Notruf je Land (CH/AT "144 oder 112", DE "112"). Darunter folgen "Das kann guttun", "Lieber lassen", Quellen mit Stand und Abrufdatum, die sich in einem neuen Fenster öffnen, sowie "Noch nicht von einer Hebamme geprüft". Keine Prüfnotiz sichtbar.
- Suchen ändern den Gerätespeicher nicht (D-1), eine unbekannte Karten-Adresse führt zur Wochenseite. Nach S-1 sind Suche und Karten durch die Ruheseite ersetzt.
- axe ohne Befund, keine Konsolenfehler.

## Prüfung 30 (23.12.2026): PR 18 Wochenseite und Lektion nach Testkunden Runde 1 (426ac93)

**Geprüfter Stand:** PR 18 426ac93 auf main c5b8acf. 218 Tests, tsc und eslint grün. Im Browser bei 320×568 mit SSW 20+0, 21+6, 22+0, 36+6 (dunkel) und 37+0.

**Ergebnis:** Bestanden.
- Der Entwurf-Hinweis steht auf der Wochenseite einmal. "Notfall" steht oben rechts in der Kopfzeile, "Warnzeichen & Notfall" zusätzlich unten.
- "Das Baby ist da" fehlt bis 21+6, erscheint ab 22+0 bis 36+6 als Link unten und ab 37+0 als Knopf unter "Lektion starten" (F18, S-2).
- In der Lektion kann man zurückblättern. Eine beantwortete Frage bleibt mit Rückmeldung beantwortet, und nach dem Neuladen bleibt der weiteste Stand erhalten. Die Anzeige "Lektion 1 von 5 · etwa 1 Minute" ersetzt den Balken.
- Das neue "?" bei der SSW erklärt "20+0 heisst: 20 Wochen sind vorbei. Jetzt läuft die 21. Woche." Gut verständlich.
- axe auf der Wochenseite ohne Befund, keine Konsolenfehler. In der Lektion meldet axe bei Wahr/Falsch aria-required-attr (bekannte Web-Eigenheit: aria-checked fehlt im Web, siehe frühere Prüfungen).

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-63 | Barrierefreiheit (WCAG 4.1.2) | Der Erklär-Knopf bei der SSW heisst für Vorleseprogramme nur "SSW 20+0". Dass er eine Erklärung auf- und zuklappt, hört man nicht. Soll: Label "SSW 20+0, was heisst das?" mit Zustand aufgeklappt/zugeklappt (accessibilityState expanded). | niedrig |

## Prüfung 31 (23.12.2026): PR 19 Wochentexte für Partner:innen (b8d6620)

**Geprüfter Stand:** PR 19 b8d6620 auf main c5b8acf. 255 Tests, tsc und eslint grün. Alle 39 Texte `ueberblickPartner` neben dem bestehenden `ueberblick` gelesen, dazu die 13 geänderten Partner-Lektionen.

**Ergebnis:** Bestanden. Die Fakten sind in allen Wochen gleich wie im bestehenden Text: Grössen, Entwicklung, 200 g pro Woche, 37+0 nicht mehr Frühgeburt, Zuckertest, Ultraschall. Die Vorschläge für die Woche sind konkret, freundlich und drängen nicht (Massage nur "anbieten", Hand auflegen "wenn sie mag"). SSW 10 (Schwindel) stimmt, SSW 35 ("Wird es deutlich ruhiger, ruft sofort …") ebenfalls. In den 13 Lektionen ersetzt "deine Partnerin" das unklare "sie" sauber, ohne Sinnänderung.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-64 | S-5 (CPO 22.12.: regelmässige Wehen vor SSW 37) | SSW 32, beide Fassungen: "Der Bauch kann ab und zu kurz hart werden … Wenn das oft kommt oder in Ruhe nicht nachlässt, ruf(t) die Hebamme oder Ärztin an." Ohne "sofort" und ohne den Bezug zur 37. Woche, anders als die Notfallseite und Lektion 27-3. Vorschlag: "Wird er vor der 37. Woche regelmässig hart, ruf(t) sofort an." | niedrig |

Hinweis: Die Anzeige je Rolle ist noch nicht gebaut. Nach dem Einbau prüfe ich, dass Partner:innen den Partnertext sehen und Schwangere den bisherigen.

**Nachprüfung Q-64 (PR 19 5813813):** SSW 32 sagt in beiden Fassungen "Wird er vor der 37. Woche regelmässig hart … ruf(t) sofort …". Ein Test sichert "sofort" in SSW 32 und 35 für beide Rollen, 255 Tests sind grün. **Q-64 behoben.**

**Nachträge PR 18 (bis 852c314):** Der Erklär-Knopf heisst "SSW 20+0, was heisst das?" und erklärt die Abkürzung. Im Web fehlt aria-expanded, das ist bei echten Geräten erneut zu prüfen. /entwicklung öffnet bei der aktuellen Stufe (SSW 8, 18–21, 36–42), der Hinweis "Ungefähre Zeichnung" und der Entwurf-Hinweis stehen fest unten. 219 Tests grün. **Q-63 behoben.**

## Prüfung 32 (23.12.2026): Testkunden-Befunde, Branch testkunden-1 (0d02d93)

**Geprüfter Stand:** testkunden-1 0d02d93 (auf was-hilft-bei, mit PR 19). 266 Tests, tsc und eslint grün. Im Browser bei 320×568 mit 26 Suchwörtern aus den Testkunden-Berichten, Datumseingabe, Rolle Partner:in und Einstieg in SSW 14, 31 und 40.

**Ergebnis:** Weitgehend behoben.
- T-2: Falsche Treffer klappen nicht mehr auf, bei keinem Suchwort ist ein Eintrag von selbst offen.
- T-3: Tippfehler wie "Kafee", "mozarella" und "sushii" ergeben "Meintest du …?".
- T-19: "blut", "blutung", "bauchschmerzen", "wehen", "fruchtwasser" und "sehstörung" zeigen zuerst den Notfall-Satz.
- T-20: "mir ist schlecht", "kotzen", "rücken tut weh" und "wasser in den beinen" finden die passende "Was hilft"-Karte.
- T-9: "14.6.27" wird zu "14.06.27", "1.6.2027" zu "01.06.2027".
- T-10: Die Partnerin sieht "Ich kenne nur die letzte Periode".
- T-11: Wer in SSW 31 oder 40 einsteigt, wird nicht mehr zum Trimester begrüsst.
- T-21: Der Hilfe-Kasten zeigt den Anruf-Knopf klar. axe meldet auf der Karte nichts.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-65 | T-4, Rolle Partner:in | Auf testkunden-1 sieht die Partnerin in SSW 24 weiterhin "wird bei dir meist ein Test … angeboten". `wochentext()` ist gebaut, aber die Wochenseite liest noch `inhalt.ueberblick` (index.tsx:150). Die Anzeige kommt mit PR 18 (852c314). Beim Zusammenführen bitte darauf achten, dass beide Teile in main landen. Ich prüfe danach. | hoch (bis zum Zusammenführen) |
| Q-66 | T-1 | "Grüntee" zeigt "Meintest du … Kaffee trinken" und darunter "Genau dazu haben wir noch keinen Eintrag", obwohl der Kaffee-Eintrag Grüntee ausdrücklich nennt. Soll: als direkter Treffer (Stichwort). "reis" findet nur "Fliegen" und "Lange Auto fahren" (Reisen). Avocado, Honig, Bad, Hund, Eisen und Vitamin D fehlen noch, kommen aber mit PR 17. | niedrig |

## Prüfung 33 (23.12.2026): PR 18 nach der Geburt (4a6a2a4)

**Geprüfter Stand:** PR 18 4a6a2a4. 220 Tests, tsc und eslint grün. Im Browser bei 320×568 für beide Rollen: Geburt in SSW 30 (früh), Startseite danach, Notfallseite, Lektion SSW 36, dann Tod nach der Geburt (F19) und Ruheseite.

**Ergebnis:** Bestanden mit einem Befund.
- Nach der Geburt steht "Notfall" oben. Der Knopf "Warnzeichen nach der Geburt" führt je Rolle zur passenden Lektion (39-2 bzw. 39-p1), von der Startseite und von der Notfallseite.
- Spätere Lektionen (SSW 36) sind nach einer frühen Geburt offen (S-2, F18.3). Der Frühchen-Hinweis erscheint.
- Nach dem Tod des Babys zeigen Ruheseite und Notfallseite weder den Wochenbett-Knopf noch "Notfall" oben. Keine Konsolenfehler.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-67 | S-5, Leitfaden 5 (Hinweis passend zur Lage) | Wer nach der Geburt "Warnzeichen nach der Geburt" öffnet, sieht oben in der Lektion den Notfall-Hinweis der Schwangerschaft ("Fruchtwasserabgang, weniger Kindsbewegungen, … Bauch vor der 37. Woche"). Nach der Geburt passt das nicht und verwirrt im Ernstfall. Soll: Nach der Geburt eine Wochenbett-Fassung des Hinweises, zum Beispiel wie die Ruheseite "starke Blutungen, starke Schmerzen, Fieber" mit Notruf. Den genauen Wortlaut legt die Hebamme fest (T-27). | mittel |

**Nachprüfung Q-67 (PR 18, Meldung Gestaltung):** Ist eine Geburt eingetragen, zeigt der Hinweis den Satz der Ruheseite mit Link zur Notfallseite. Nachprüfung im Browser folgt mit dem nächsten Gesamtdurchlauf.

## Prüfung 34 (23.12.2026): PR 17 Inhalte (28c50b2)

**Geprüfter Stand:** PR 17 28c50b2 auf main. 215 Tests, tsc und eslint grün, Prüfskript ohne Befund bei "Darf ich …?" (keine Dosierungen, Medikamente immer mit Verweis auf Ärztin/Apotheke). Gelesen: 47 neue Einträge, 25 erweiterte Stichwortlisten, 39 Brief-Fragen, SSW 8, Lektion 17-4.

**Ergebnis:** Bestanden. Die Schwerpunkte stimmen:
- Schmerzgel: kein Diclofenac im letzten Drittel. Antibiotika: nur verschrieben, keine Reste. Hustenmittel: Alkohol in Säften erwähnt.
- Mückenschutz: Kleidung zuerst, Spray nach Beratung. Röntgen: sagen, dass man schwanger ist. Wärmflasche: nicht über starke Bauchschmerzen.
- Massage: bei Verdacht auf Thrombose nicht massieren. Schwer heben und Fasten mit ruhigem Ton, alkoholfreies Bier mit 0,0 %.
- Wer schon Achterbahn gefahren ist, Wein im Essen hatte oder Teig genascht hat, wird nicht beschuldigt.
- Die Brief-Fragen der frühen Wochen setzen kein gutes Ende voraus. Sie fragen nach Erlebtem und Gefühlen ("Alle dürfen hier stehen"). Die Mehrlingsfassungen stimmen.
- Die Stichworte Melatonin, Trampolin, Schlitteln, Schinken (in beiden Einträgen) und "rohes Fleisch" (Steak, Text nennt Tatar) passen.

| # | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-68 | S-9 / Konsistenz mit "Was hilft" H9, H14 | "Salbeitee" ist neu ein Stichwort von "Kräutertee trinken? Mit Vorsicht: Ja, in Massen". Die "Was hilft"-Karten lassen Salbei bewusst weg, weil er frühe Wehen auslösen könnte. Soll: Salbei im Kräutertee-Text als "besser meiden bzw. vorher fragen" nennen oder das Stichwort entfernen. Ähnlich "Speck" bei Salami ("besser meiden"): gebratener Speck ist wie Salami auf der Pizza okay. | niedrig |
| Q-69 | Leitfaden (Quellen: Behörden, Fachverbände, Kassen) | Mehrere neue Einträge stützen sich nur auf nicht-amtliche oder ausländische Seiten: Achterbahn (americanpregnancy.org), Honig (Cleveland Clinic), Bauchlage (Nationwide Children's), Kleintiere (Gesundheitsamt South Dakota), Antibiotika, Hustenmittel und Heuschnupfen (Apotheken-Portale). Ist in der Leseliste offen. Vor der Freigabe ersetzen oder durch die Hebamme bestätigen. | niedrig |
| Q-70 | Länderfassungen (Leitfaden 6) | "Vitamin D nehmen" (land: alle, "Ja") unterscheidet CH/DE/AT im Text; "schwer heben" nennt die Schweizer 5-Kilo-Regel für alle Länder. Besser je eine Länderfassung, wie bei Impfen. "Baden: nicht wärmer als 40 Grad" bitte von der Hebamme bestätigen lassen (oft genannt werden 37–38 Grad). | niedrig |

**Nachprüfung Q-67 (PR 18 d8f5a5e):** Nach der Geburt zeigt der Hinweis in "Warnzeichen nach der Geburt" je Rolle "Bei starken Blutungen, starken Schmerzen oder Fieber: sofort … Notruf 144 oder 112" mit Link zur Notfallseite. Vor der Geburt (14-5) bleibt die Schwangerschafts-Fassung, auf der Ruheseite ändert sich nichts. 220 Tests grün. **Q-67 behoben** (Wortlaut Entwurf, Hebamme).

**Nachprüfung Q-68 bis Q-70 (PR 17 1e341ea):** Kräutertee nennt Salbei unter "vorher fragen". Salami unterscheidet roh und ganz durchgebraten. "Schwer heben" gibt es je Land: CH 5 kg beschwerlich (SECO), DE regelmässig 5 kg und gelegentlich 10 kg (MuSchG), AT Verbot schwerer Lasten (AK). "Vitamin D" gibt es je Land: CH "Ja", DE und AT "Mit Vorsicht" mit Bedingungen. Honig stützt sich auf das BfR, Antibiotika zusätzlich auf familienplanung.de. 215 Tests grün. **Q-68 und Q-70 behoben**, Q-69 teilweise (Achterbahn, Bauchlage, Kleintiere, Husten und Heuschnupfen ohne Behördenquelle, in der Leseliste). Die 40 Grad beim Baden prüft die Hebamme.

## Prüfung 35 (23.12.2026): F-13 Brief ans Baby, Branch brief-ans-baby (e0bba60)

Grundlage: spec F-13 (pro Woche eine freiwillige Frage, nur auf dem Gerät, im Album, PDF, Hinweis vor Löschen), S-1 (Verlust), D-1/D-5. Der Branch baut auf testkunden-1 auf. Geprüft: 341 Tests, tsc und Lint grün, Web-Export im Browser (320 px), je Rolle schwanger und Partner:in, keine Konsolenfehler.

- Liste ab Einstiegswoche bis heute mit Entwurf-Hinweis und Satz "bleibt nur auf diesem Gerät". Schreiben, Speichern, Neuladen und direkter Aufruf zeigen den Text wieder. Mehr als 600 Zeichen lassen sich nicht eingeben. Jede Woche liegt unter eigenem Schlüssel (app.brief.12), sonst nichts Neues im Speicher.
- Album hat die Zeile "Brief ans Baby". Im PDF und im Export werden Sonderzeichen sicher umgewandelt (Test mit `<b>` und Anführungszeichen).
- "Alle Daten löschen" nennt die Briefe und rät zum PDF vorher (Text im Code, der Dialog ist im Web stumm).
- Nach dem Verlust: keine Wochenfrage, die Ruheseite zeigt unten leise "Deine Einträge sind noch da", erst nach dem Antippen "Ansehen" und "Als PDF sichern". Liste und Einzelseite sind nur zum Lesen.
- Mitgeprüft aus testkunden-1: T-24 (alle Warnzeichen-Wörter führen zum Notfall), T-25 (kein Fehlalarm bei Bauchlage, Bewegung, Blutorange, Blutzucker, Blutabnahme), T-26, T-28 (Krisennummer 143 bei "selbstmord", "ich will nicht mehr", "ich kann nicht mehr"; "kann nicht mehr schlafen" führt zur Schlafkarte) und T-31 ("1462027" wird 14.06.2027) sind behoben.
- Noch nicht prüfbar: Die Brief-Karte auf der Wochenseite baut die Gestaltung ein.

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-71 | F-13 "pro Woche eine Frage" | Über die Adresse /brief/30 lässt sich in SSW 12 schon die Frage von SSW 30 beantworten. Die Liste zeigt nur bis heute, darum ist das kaum erreichbar. Besser auf heute begrenzen oder bewusst so lassen. | niedrig |
| Q-72 | F-13 "passend zu Rolle" (Inhalt PR 17) | 14 von 39 Wochenfragen sind für Schwangere und Partner:innen gleich (z. B. SSW 12, 30, 38). Das passt, wenn die Frage für beide gilt; die Autorin sollte es beim Gegenlesen bewusst bestätigen. | niedrig |

Ergebnis: **bestanden**, keine Befunde hoch oder mittel.

**Nachprüfung Q-71 (brief-ans-baby 223bf84):** /brief/30 zeigt in SSW 12 "Für diese Woche gibt es noch keine Frage" und kein Textfeld; die aktuelle Woche bleibt beschreibbar. **Q-71 behoben.** Spec D-1 nennt jetzt die Briefe (F-13).

## Prüfung 36 (23.12.2026): Gesamtdurchlauf Testfassung testfassung-23-12 (0c6e792)

Inhalt: main + land-rolle-aendern (c938ca6) + PR 17, 18, 19 + brief-ans-baby + Brief-Karte der Gestaltung. 348 Tests, tsc und Lint grün, Web-Export im Browser (320 px), keine Konsolenfehler. axe meldet nur "region" (Web-Hülle).

- **Q-65 behoben:** Partner:in sieht in SSW 24 und 32 den Partner-Wochentext ("deiner Partnerin …", SSW 32 mit "ruft sofort die Hebamme oder Ärztin an"). Nach einem Rollenwechsel in den Einstellungen wechseln Wochentext und Lektionen ("Die Hand auf dem Bauch").
- **Q-66 behoben:** "Grüntee" zeigt direkt "Kaffee trinken" (Grüntee steht im Text). "reis" führt zu Fliegen und Lange Auto fahren, das passt zu "Reise".
- Suche: "hingefallen", "bin gefallen" führen zum Notfall, "alles sinnlos" zur Krisennummer 143, "Blutarmut" zu Eisen ohne Alarm, "Blutorange" ohne Alarm.
- Brief-Karte steht auf der Wochenseite; Brief ans Baby im Album mit Zahl der Einträge.
- Rolle und Land ändern (Einstellungen → "Rolle und Land"): Wechsel CH → DE zeigt auf der Notfallseite "Deutschland: Notruf 112". Brief und Album bleiben nach Land- und Rollenwechsel erhalten.

Ergebnis: **bestanden**, keine neuen Befunde. Die Testfassung kann aus QA-Sicht an Jamal.

## Prüfung 37 (23.12.2026): Frühere Einträge, Branch brief-archiv (15f6b09)

Grundlage: F-13, S-1 (Verlust), D-1, D-5 und der vorläufige CPO-Entscheid F22.1 (Einträge beim Neubeginn behalten). 347 Tests, tsc und Lint grün. Geprüft im Browser bei 320 px, keine Konsolenfehler.

- Ablauf: Brief in SSW 14, dann Verlust, "Neue Schwangerschaft beginnen". Zur Wahl stehen "Einträge behalten und neu beginnen", "Als PDF sichern", "Einträge löschen und neu beginnen" und "Abbrechen". Der Text sagt ehrlich, wo die Einträge danach liegen.
- Nach "Behalten" bleiben im Speicher nur die Ablage (app.briefarchiv.1.*) und der Installationsmarker. Profil, Fortschritt und Erinnerungen sind gelöscht. Der neue Einstieg startet leer, Briefliste und Album sind leer.
- Einstellungen zeigen "Frühere Einträge" nur, wenn es eine Ablage gibt. Die Seite ist nur zum Lesen (kein Textfeld) und hält das Neuladen aus. "Diese Einträge löschen" fragt auf der Seite nach ("Das lässt sich nicht rückgängig machen"). Danach steht "Hier liegen keine Einträge mehr", und die Zeile in den Einstellungen ist weg.
- Code: Die Ablage wird erst geschrieben, dann zurückgelesen und verglichen, und erst danach wird gelöscht. Bei einem Fehler bleibt alles, wie es war (eigener Test). "Alle Daten löschen" und die Neuinstallation nehmen die Ablage mit, und der Hinweis nennt "auch frühere". Im Datenexport stehen die früheren Einträge. Der Installationsmarker bleibt beim Behalten erhalten, deshalb löscht der Schutz bei einer Neuinstallation die Ablage nicht aus Versehen.
- Rolle nach der Geburt: "Ich habe geboren" / "Mein:e Partner:in hat geboren".
- Kleinigkeit ohne Befund: Nach dem Löschen der letzten Ablage bleibt der Zähler app.briefarchiv.anzahl stehen. Er enthält keine persönlichen Daten und verschwindet mit "Alle Daten löschen".

Ergebnis: **bestanden**, keine Befunde.

**Nachprüfung P37 / T-40 (brief-archiv b3de7b3, in testfassung-23-12 4b6e92a):** 355 Tests, tsc und Lint grün. Drei Neubeginne hintereinander im Browser durchgespielt. Beim ersten wurden die Einträge behalten, beim zweiten gelöscht, beim dritten wieder behalten. Die Ablage zeigt danach den ersten und den dritten Brief, den zweiten nicht. Der zweite Neubeginn hat die erste Ablage also nicht gelöscht. Nach dem Löschen beider Ablagen bleibt kein Schlüssel app.briefarchiv.* zurück, auch der Zähler nicht. Nur "Alle Daten löschen" und die Neuinstallation rufen das Löschen ohne archivBehalten auf. **T-40 behoben**, Testfassung aus QA-Sicht weiter bereit.

**Nachprüfung T-41 (testfassung-23-12 2becca9):** 355 Tests, tsc und Lint grün. Der Link "Frühere Einträge" auf der Ruheseite fehlt, solange es keine Ablage gibt. Nach Brief, Verlust, "behalten und neu beginnen" und einem zweiten Verlust erscheint er leise unten und führt zur Ablage mit dem ersten Brief. axe meldet nur "region" (nur im Web). **T-41 behoben**, Testfassung bereit.

## Prüfung 38 (23.12.2026): PR 18 grosse Schrift (7ea43b5, T-42/T-43, auch in testfassung-23-12 3a6785a)

220 Tests, tsc und Lint grün. Grosse Systemschrift ist im Web nicht direkt einstellbar. Ich habe sie deshalb mit schmaleren Fenstern nachgestellt: 246 px entsprechen etwa 130 % auf 320 pt, 213 px etwa 150 %. Bei 320 und 267 px ist alles sauber.

- Einstellungen bei etwa 130 %: Steht der Wert nicht mehr neben dem Titel, rückt er darunter, z. B. bei "Rolle / Ich bin schwanger" und "Geburtstermin". Nichts ist abgeschnitten, nichts scrollt seitlich. **T-42 ok.**
- Wochenseite: Die SSW-Anzeige ist mittig, und die Zeile "ca. 30 cm · ca. 600 g" ist ebenfalls mittig. Bei sehr schmaler Breite bricht "SSW 24+0" auf zwei Zeilen um. Es bleibt aber gut lesbar, darum ist das kein Befund. **T-43 ok.**

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-73 | Gestaltung, Barrierefreiheit (grosse Schrift) | Bei etwa 150 % Schrift auf 320 pt: Der Einstellungsknopf oben rechts in der Kopfzeile der Wochenseite ragt teilweise aus dem Bild ("Kugelzeit", "Notfall" und Knopf passen nicht nebeneinander). Ausserdem bricht in den Schalterzeilen "Wochenfakten" mitten im Wort um ("Wochenfa / kten"). Vorschlag: Kopfzeile mit maxFontSizeMultiplier begrenzen oder umbrechen lassen. Schalterzeilen wie die Listenzeile umbrechen lassen. | niedrig |

Ergebnis: **bestanden**, Q-73 niedrig an die Gestaltung.

**Nachprüfung Q-73 (PR 18 4c12bf8):** 220 Tests, tsc und Lint sind grün. Bei 213 px rücken die Schalter unter den Text, und "Wochenfakten auch zum Vater" bricht nicht mehr mitten im Wort um. Die Kopfleiste ist im Web auf das 1,2-Fache begrenzt (maxFontSizeMultiplier), das habe ich bei 267 px nachgestellt. "Kugelzeit", "Notfall" und das Einstellungszeichen passen dort nebeneinander. **Q-73 behoben.** Am Gerät noch prüfen: 150 % Systemschrift auf 320 pt.

## Prüfung 39 (23.12.2026): Zugänglichkeit, zugaenglichkeit-1 (ca09683) in testfassung-23-12 (f4ce968, dann c290885)

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-74 | Bauweise, Testbuild | Der Merge 041e9d0 in testfassung-23-12 nahm einen Symlink `node_modules` ins Repo (Ziel /home/claude/…). npm ci, tsc und der Branchwechsel schlugen fehl, ein EAS-Build wäre ebenso gescheitert. Ursache: .gitignore hatte "node_modules/", das keinen Symlink trifft. | hoch |

**Q-74 behoben** in c290885: Der Symlink ist entfernt, .gitignore enthält "node_modules". Jamals Testfassung (3a6785a) war nicht betroffen.

Browser bei 320 px, axe auf 13 Seiten (Einstieg, Woche, Notfall, Suche, Pfad, Album, Einstellungen, Brief, Was hilft, Ruheseite), 355 Tests grün:
- Alles Tippbare hat einen Namen. Rolle und Land sind Gruppen ("Deine Rolle", "Wo lebst du?"). Die Warnzeichen sind eine Liste. Die Ruheseite hat keine alert-Rolle mehr, und die Hilfsangebote sind Überschriften.
- Tippflächen sind ab 44 px gross. Ausnahmen: der Notfall-Knopf im Kopf (36 px, auf dem Gerät mit hitSlop 44) und der Link "Warnzeichen & Notfall" im Einstieg mit 43 px, das ist vernachlässigbar. Schalter sind im Web 40×20, auf dem Gerät gilt die ganze Zeile. Das bitte beim Gerätetest ansehen.
- axe meldet "aria-required-attr" bei den Auswahlknöpfen. Das ist bekannt und betrifft nur das Web.
- Hinweis ohne Befund: axe meldet "label-content-name-mismatch" bei "Häufig gefragt", Lernpfad und Brief. Der vorgelesene Name ist länger als der sichtbare Text, zum Beispiel "Darf ich Kaffee trinken? Mit Vorsicht" statt "Kaffee trinken". Für die Sprachsteuerung wäre es besser, wenn der Name mit dem sichtbaren Text beginnt.

Ergebnis: **bestanden.**

## Prüfung 40 (23.12.2026): Lernpfad mit Vorschau, PR 18 (8b263ac, e40519f)

221 Tests, tsc und Lint grün. Im Browser geprüft: schwanger in SSW 20 und 41, Partner:in in SSW 33.
- Im Kopf stehen Anzahl und Dauer ("5 Lektionen, zusammen etwa 5 Minuten"). Kommende Wochen zeigen einen Titel als Vorgeschmack, nie eine Warnzeichen-Lektion. SSW 42 ist die letzte Woche.
- "Frühere Wochen ansehen" klappt die Liste auf. Jede Woche klappt einzeln auf und zeigt alle Lektionen. Der Hinweis lautet "Ganz freiwillig".
- e40519f (T-44/T-46): Praktische Themen stehen vor "Körper & Baby". Bei einer zusätzlichen Lektion heisst es jetzt "und eine weitere" statt "und 1 weitere".

Ergebnis: **bestanden**, keine Befunde.

## Prüfung 41 (23.12.2026): Robustheit, robustheit (bf37a7d, 2909810) in testfassung-23-12 (17f05c1)

Alle 359 Tests laufen grün, und zwar in den Zeitzonen UTC, UTC+14 (Kiritimati), UTC−8 (Los Angeles) und Zürich. tsc und Lint sind ebenfalls grün. Der Symlink node_modules ist nicht mehr im Repo, und .gitignore enthält "node_modules".

Im Browser geprüft (320 px):
- **Speicher nicht lesbar:** Beim Neuladen schlägt das Lesen von app.* fehl. Die App zeigt dann "Deine Daten sind gerade nicht lesbar. Sie sind nicht gelöscht …", dazu "Nochmal versuchen" und die Knöpfe 144 und 112. Das Profil bleibt erhalten. Ist der Speicher wieder lesbar, führt "Nochmal versuchen" direkt zur Wochenseite (SSW 20+0). Vorher führte dieser Fall zum Einstieg, der die Daten überschrieben hätte. Das ist jetzt behoben.
- **Mitternacht:** Mit Browser-Uhr um 23:59:30 zeigt die Wochenseite SSW 19+6. Nach 60 Sekunden steht dort ohne Neuladen SSW 20+0, und der Lernpfad zeigt SSW 20.
- **Müll im Speicher:** Zeiger und Ablage des Fortschritts sowie app.brief.20 wurden mit kaputten Werten überschrieben. Die App startet trotzdem ohne Fehler, und Wochenseite und Brief-Liste erscheinen normal.

Ergebnis: **bestanden**, keine Befunde. Auf dem Gerät noch prüfen: gesperrtes iPhone mit Schlüsselbund nach dem ersten Entsperren.

**Nachprüfung "Was hilft bei …?"-Zeile (testfassung-23-12 467f8dc):** Geändert ist nur suche.tsx. Tests, tsc und Lint sind grün, es laufen 359 Tests (gemeldet waren 360). Im Browser ist die Zeile bei 320 und 390 px 98 px hoch. Darüber steht keine Lücke mehr, und "Häufig gefragt" sieht sauber aus. **Ok.**

## Prüfung 42 (23.12.2026): Jamals Testfassung, probe-main-23-12 (a4b8b0a)

Inhalt: main + PR 17, 18 (bis e40519f), 19 + Brief ans Baby, Frühere Einträge, Rolle und Land ändern, Zugänglichkeit, Robustheit. 360 Tests, tsc und Lint grün. Kein node_modules im Repo. Durchlauf im Browser bei 320 px, ohne Konsolenfehler:
- Partner:in SSW 24 und 32 mit Partner-Wochentext. Schwangere SSW 20 mit Brief-Karte. Künftige Briefwoche gesperrt.
- Suche: Grüntee führt zu Kaffee, "hingefallen" zum Notfall, "alles sinnlos" zur Nummer 143.
- Land CH → DE zeigt Notruf 112. Der Brief bleibt beim Wechsel erhalten.
- Ablauf Verlust → Behalten → zweiter Verlust zeigt den Link "Frühere Einträge" und führt zur Ablage.
- Geburt (Frühgeburt) mit Urkunde, Hinweis für Frühgeborene und "Warnzeichen nach der Geburt". Tod nach der Geburt führt zur Ruheseite ohne Glückwünsche und ohne Wochenbett-Knopf.

Ergebnis: **bestanden**. Aus QA-Sicht kann Jamal diese Fassung testen.

## Prüfung 43 (23.12.2026): Patch testrunde-9 (T-48, T-50, T-51) auf probe-main-23-12 (a4b8b0a), Schwerpunkt S-5

Der Patch lässt sich sauber anwenden. 360 Tests, tsc und Lint sind grün.

Abgleich mit S-5: Notfallseite und roter Hinweis nennen weiter alle sieben Zeichen. Keines fehlt, keines klingt schwächer.

| S-5 / Leitfaden 5 | Neu (einfache Worte) | Urteil |
|---|---|---|
| Blutungen | Blutungen | gleich |
| starke Schmerzen | starke Schmerzen | gleich |
| Fruchtwasserabgang | Flüssigkeit läuft aus der Scheide (Fruchtwasser) | verständlicher, Fachwort bleibt |
| weniger Kindsbewegungen | das Baby bewegt sich weniger als sonst | gleich stark, "als sonst" ist hilfreich |
| starke Kopfschmerzen | starke Kopfschmerzen | gleich |
| Sehstörungen wie Flimmern | Sehstörungen: Blitze, Flimmern oder unscharfes Sehen | etwas breiter, gut |
| regelmässige Wehen vor SSW 37 | der Bauch wird vor der 37. Woche regelmässig hart | gleich |

- Die Einleitung "Melde dich sofort … oder ruf den Notruf an, wenn du eines davon bemerkst" passt grammatisch zu den neuen Formen. "sofort" und die Nummer je Land bleiben, z. B. AT 144 und 112.
- warnzeichen.test.ts prüft alle sieben jetzt mit Mustern. Im Quellcode steht kein alter Wortlaut mehr (Fruchtwasserabgang, Sehstörungen wie Flimmern, weniger Kindsbewegungen).
- Folgearbeit nach S-5 ("dieselben Zeichen"): Die Zeichen sind dieselben, nur der Wortlaut ist neu. Leitfaden 5 und die Warnzeichen-Lektionen sollten beim nächsten Inhaltsdurchgang denselben einfachen Wortlaut bekommen. Bis dahin ist das kein Widerspruch.
- Für die Hebamme: Kann "Flüssigkeit läuft aus der Scheide" mit dem häufigen Urinverlust gegen Ende der Schwangerschaft verwechselt werden? Und sollen "Doppelbilder" bei den Sehstörungen dazu?

Ergebnis: **bestanden**, keine Befunde.

## Prüfung 44 (23.12.2026): runde-9 (1381a4c, über probe-main-23-12 a4b8b0a)

Inhalt: Warnsuche T-47, Hinweis bei Gefühlen T-53 und T-55, Einwilligung mit Brief T-52, weinen und fasten T-54, Patch testrunde-9 aus Prüfung 43. Tests: 364, tsc und Lint grün. Kein node_modules im Repo. Im Browser 320 px, CH, AT und DE, keine Konsolenfehler.

- **Gefühle:** "ich habe angst", "angst vor der geburt", "traurig", "panik", "ich weine nur noch" und "weinen" zeigen den ruhigen Hinweis auf weisser Karte ohne alert-Rolle. Der Knopf ruft je Land an: CH 143 (Die Dargebotene Hand), AT 142 und DE 0800 111 0 111 (TelefonSeelsorge). Wo es um mehr geht, hat der stärkere Hinweis Vorrang: "angst ich will nicht mehr" zeigt die Krisennummer, "angst und blutung" den Notfall. "weinessig", "weintrauben" und "fasten" lösen keinen Hinweis aus.
- **Warnsuche:** Folgende Suchen führen zum Notfall: "blutnug", "blut ung", "fruchtwaser", "fruchtblase geplatzt", "bleeding", "water broke", "contractions", "pain", "baby not moving" und "wehen". Kein Fehlalarm gibt es bei "blutorange", "bauchlage", "eisen" und "kaffee".
- Die Einwilligung nennt den Brief ans Baby.

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-75 | S-5 (Warnzeichen führen immer zum Notfall-Hinweis), T-47 | Lücken bei getrennter Schreibweise und auf Englisch: "frucht wasser", "baby moves less", "headache", "head ache" und "blurry vision" ergeben nur "kein Eintrag". Getrenntes "blut ung" klappt dagegen. Ausgerechnet die S-5-Zeichen Kopfschmerzen und Sehstörungen fehlen auf Englisch ganz. Der Notfall-Knopf bleibt sichtbar, darum ist das nicht hoch. | mittel |

Ergebnis: **bestanden mit Q-75** (mittel). Q-75 hält die Probe nicht auf, gehört aber in die nächste Runde.

**Nachprüfung Q-75 (probe-main-23-12 e4a47cb, testfassung-23-12 42b9b65 mit gleichem Inhalt):** Ergebnis: 364 Tests, tsc und Lint grün, kein node_modules im Repo. Diese Suchen zeigen jetzt den Notfall-Hinweis: "blurry vision", "headache", "head ache", "baby moves less", "frucht wasser" und "starke kopfschmerzen". "kopfweh" und "kopfschmerzen" führen wie gewollt zur Karte Kopfschmerzen (mit Hinweis, wann man anrufen soll, P28). Kein Alarm bei "head", "vision", "babymoon" und "weinessig". **Q-75 behoben.** Jamals Fassung e4a47cb ist damit geprüft.

## Prüfung 45 (23.12.2026): F-16 Fragen für den Arzttermin, Branch arztfragen (9e99194, dann dbb0216)

Grundlage: spec F-16 (bestätigt 23.12.), D-1, D-5. 369 Tests, tsc und Lint grün, kein node_modules im Repo. Im Browser bei 320 px geprüft, keine Konsolenfehler.

- Notieren: Leere Eingaben werden nicht übernommen. Mehr als 200 Zeichen lassen sich nicht eingeben. Sonderzeichen erscheinen als Text. Enter fügt hinzu. Jede Frage liegt unter einem eigenen Schlüssel (app.frage.0 …). Bei 30 Fragen ist Schluss mit "Die Liste ist voll".
- Abhaken verschiebt die Frage unter "Schon gefragt", und das überlebt ein Neuladen. "Erledigte entfernen" löscht nur die erledigten. Eine offene Frage wird erst nach "Diese Frage löschen? Ja, löschen / Abbrechen" gelöscht. Der Lösch-Knopf heisst "Frage löschen: …" und ist 44 px gross.
- Getippter Text ohne Tippen auf "Hinzufügen" wird beim Zurückgehen gesichert ("1 offene Frage").
- Wochenseite: Die schmale Zeile zeigt nur die Anzahl, nie den Text ("Notier dir, was du fragen möchtest" bzw. "30 offene Fragen").
- Datenschutz nennt die Fragen. Nach einem Verlust steht auf der Ruheseite ein leiser Link "Fragen für den Arzttermin" für die Nachkontrolle.
- Im Code geprüft: Export (Offene zuerst, Erledigte markiert), "Alle Daten löschen", Neubeginn und Neuinstallation löschen die Fragen mit. Kaputte Einträge werden verworfen.
- axe: nur "aria-required-attr" am Kästchen (aria-checked fehlt im Web, bekannt) und "region".
- Spec D-1 um die Fragen ergänzt.

Ergebnis: **bestanden**, keine Befunde. Offen bei Jamal laut F-16: Umsetzungsvorschlag Karte auf der Wochenseite und Link auf der Ruheseite.

## Prüfung 46 (29./30.12.2026): Nacht-Branch nacht-29-12 (8a4c4db, dann 9c9b951), vorläufig nach dev-fragen F23

Grundlage: Spec S-5, D-1, D-5 und S-1, dazu F-05 und F-16. Lektionssuche und Kliniktasche stehen noch nicht in der Spec und sind nach F23 geprüft. Tests: 386, auch in UTC+14 und UTC−8 grün. tsc und Lint grün, kein node_modules im Repo. Browser bei 320 px, CH, DE und AT, keine Konsolenfehler.

**Lektionssuche** (Lupe im Lernpfad, "In Lektionen suchen")
- Treffer kommen nur bis zur aktuellen Woche und nur aus der eigenen Rolle ("tasche" in SSW 34: schwanger 3 Lektionen, Partner:in nur "Die Tasche, auch deine").
- Kommende Wochen erscheinen als "Kommt in SSW …", höchstens 3 Zeilen, ohne Warnzeichen-Lektion.
- "wehen" und "blutung" zeigen den Notfall-Hinweis, "selbstmord" die Nummer 143, "ich habe angst" den Gefühls-Hinweis. Unter dem Hinweis stehen weiter passende Lektionen.
- Ohne Treffer: "Dazu haben wir bisher keine Lektion …". Gespeichert wird nichts, es entsteht kein neuer Schlüssel.
- "Darf ich …?" zeigt "In deinen Lektionen" mit bis zu 3 Treffern.

**Auf meine Fragenliste (T-56)**
- Der Knopf erscheint bei Kaffee, Ibuprofen, Übelkeit und Sodbrennen.
- Er fehlt bei "blutung" (Notfall), bei "selbstmord" und bei "Ja"-Antworten (Beckenboden).
- Nach dem Tippen steht "✓ Steht auf deiner Liste". Ein zweites Mal entsteht kein Doppel, in der Fragenliste steht "Darf ich Kaffee trinken?".

**Kliniktasche und Papiere**
- Die Zeile auf der Wochenseite gibt es ab SSW 30, nicht in SSW 29. Partner:innen sehen sie auch, mit "Packt / Hakt ab" und der Gruppe "Für deine Partnerin".
- Die Papiere richten sich nach dem Land: CH Familienbüchlein, DE Mutterpass, AT e-card und Eltern-Kind-Pass.
- Gespeichert werden nur die Haken unter app.kliniktasche, zum Beispiel {"gepackt":["de-mutterpass",…]}. Sie überstehen ein Neuladen.
- 3 Tage nach der Geburt: Die Zeile heisst "Papiere nach der Geburt", die Seite zeigt nur die 5 Papiere, der Haken bleibt. 43 Tage nach der Geburt: Die Zeile fehlt, und /kliniktasche führt zur Startseite.
- Nach einem Verlust: Auf der Ruheseite steht nichts davon, und /kliniktasche führt zur Ruheseite.

**Weiteres**
- Frage des Tages (T-59): Im Code ist sie nur nach dem fertigen Paket sichtbar, ohne Medikamente und ohne Warnzeichen-Treffer.
- Hinweis für den Inhaltsdurchgang: Der Text von Lektion 20 ("Warnzeichen in der zweiten Hälfte") sagt noch "Fruchtwasserabgang". Das gehört zur schon notierten Angleichung an die einfachen Worte (P43).

Ergebnis: **bestanden**, keine Befunde. Offen bei Jamal laut F23: Dürfen kommende Themen als gesperrte Zeile sichtbar sein? Autorin und Hebamme sollen die Papiere je Land gegenlesen.

## Prüfung 47 (30.12.2026): nacht-29-12-wuensche (11cb63f, dann 1551b8d), vorläufig nach dev-fragen F24

Ergebnis: 404 Tests, tsc und Lint sind grün, im Repo liegt kein node_modules. Im Browser (320 px) gab es keine Konsolenfehler.

**Antwort zur Arztfrage:** Mit "+ Antwort notieren" öffnet sich das Feld "Was wurde gesagt?". Es nimmt höchstens 300 Zeichen. Nach "Antwort speichern" steht die Antwort mit der Frage unter app.frage.N, ein Eintrag hat 402 Zeichen. Die Liste zeigt die Antwort an.

**Meine Geburtswünsche:** Die Zeile erscheint ab SSW 28, aber nicht in SSW 27 und nicht für Partner:innen. Gespeichert wird nur app.geburtswuensche, also Auswahl und Freitext. Sonderzeichen bleiben dabei Text. Die Fragen sind als Entwurf für die Hebamme markiert. Die Fussnote "Wenn es nötig ist, entscheiden wir gemeinsam neu" passt.

**Sicherung für den Handywechsel**
- Erstellen geht erst mit mindestens 8 Zeichen und gleicher Wiederholung. Die Datei heisst sproessling-sicherung-2026-12-30.sproessling und enthält keinen Klartext (keine Frage, kein Land, kein Termin).
- Auf einem leeren Gerät geht es über "Ich habe eine Sicherung" im Einstieg. Ein falsches Passwort zeigt "Das Passwort passt nicht". Mit dem richtigen Passwort kommen Wochenseite (SSW 30), Frage und Land (DE) mit.
- Eine fremde Datei mit ungültigem N meldet "keine gültige Sicherung".
- Code: Es werden nur bekannte Schlüssel eingespielt. Ohne Profil gibt es kein Einspielen. Scheitert das Schreiben, werden die alten Daten zurückgeschrieben (T-67).

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-76 | Robustheit, Sicherheit | Eine Datei darf scrypt bis N=2^18 und r=16 verlangen, das sind 512 MB Speicher. Im Desktop-Browser dauerte das 3 s. Auf einem Handy mit Hermes (reines JS) droht ein Absturz durch eine kaputte oder fremde Datei. Vorschlag: Grenze auf den Standard oder höchstens 64 MB (N=2^16, r=8). Auf dem Gerät prüfen, wie lange N=2^15 dauert. | niedrig |
| Q-77 | D-2 (ausdrückliche Einwilligung beim Einstieg) | "Ich habe eine Sicherung" spielt im Einstieg ein, ohne dass die Einwilligung auf diesem Gerät gezeigt wird. Das Profil bringt die alte Einwilligung mit. Seit damals kann der Text gewachsen sein (Brief, Fragen, Geburtswünsche, Sicherung). Vorschlag: vor dem Einspielen die aktuelle Einwilligung zeigen oder danach einmal bestätigen lassen. | mittel |

**Produktpunkt (an Koordinator):** In spec F-13 steht "verschlüsselte Sicherung erst Phase 2". Die Sicherung ist also ein Vorziehen und braucht Jamals Ja. Rechtlich ist sie ein neuer Datenweg, der im Datenschutztext stehen muss (Entwurf vorhanden).

Ergebnis: **bestanden mit Q-76 und Q-77.** Vor einem Merge braucht es Jamals Ja zur Sicherung und einen Gerätetest mit den neuen nativen Paketen.

**Nachtrag P47, Stand 4643a02:** Gegenüber 1551b8d gibt es zwei kleine Änderungen. T-69: Erinnerungen werden nach erteilter Erlaubnis sofort eingeplant. T-75: Der Satz auf der Briefseite steht nach einem Verlust nicht mehr doppelt und bleibt neutral. Geprüft: 404 Tests, tsc und Lint grün. Die Änderungen sind im Code nachvollzogen, es gibt keine neuen Befunde. Offen bleiben Q-76, Q-77 und das Ja von Jamal zur Sicherung.

**Nachprüfung Q-76/Q-77 (nacht-29-12-wuensche 03603ca):** Tests (405), tsc und Lint sind grün. **Q-76 behoben:** KDF_GRENZE liegt jetzt bei N 2^16, r 8, p 1. **Q-77 behoben:** "Ich habe eine Sicherung" zeigt zuerst die aktuelle Einwilligung. Sie nennt Brief, Fragen mit Antworten, Geburtswünsche und Kliniktasche. Erst nach "Ich willige ein" öffnet sich /sicherung. Wer /sicherung ohne Profil direkt aufruft, landet bei /einstieg?sicherung=1. Nach dem Einspielen stehen im Profil einwilligungAm (alt) und einwilligungErneutAm (jetzt).

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-78 | D-2 (Nachweis der Einwilligung) | Der Zeitpunkt der neuen Einwilligung wird als Parameter in der Adresse weitergegeben. Wer /sicherung?einwilligung=2020-01-01… direkt öffnet, auf dem Handy auch per Link sproessling://sicherung?einwilligung=…, überspringt die Einwilligung. Der falsche Zeitpunkt landet dann im Profil. Für einen Missbrauch braucht es die eigene Datei und das Passwort, darum ist das kein Datenleck, aber der Nachweis wird unzuverlässig. Vorschlag: Die Einwilligung im Speicher oder Kontext merken und nicht in der Adresse. Den Zeitpunkt beim Einspielen selbst setzen. | niedrig |

**Nachprüfung Q-78 (nacht-29-12-wuensche 4174ada, Grundlage für testfassung-4):** 405 Tests, tsc und Lint grün. /sicherung?einwilligung=2020-… ohne Profil führt jetzt zu /einstieg?sicherung=1 mit der Einwilligung. Die Adresse enthält keinen Zeitpunkt mehr. Der normale Weg funktioniert weiter: Einwilligung, Sicherung, Einspielen, Wochenseite. Im Profil steht einwilligungErneutAm mit dem tatsächlichen Zeitpunkt. **Q-78 behoben.** Damit ist P47 ohne offene Befunde. Es bleiben Jamals Ja zur Sicherung (F-13 sagt Phase 2) und der Gerätetest.

## Prüfung 48 (30.12.2026): Kursübersicht "Das steckt in Kugelzeit", Branch kursuebersicht (10c8b2a), vorläufig nach F25

Geprüft: 409 Tests, tsc und Lint grün, kein node_modules im Repo. Browser bei 320 px ohne Konsolenfehler.
- Der Lernpfad hat die Zeile "Das steckt in Kugelzeit". Schwanger (SSW 20) zeigt sie 195 Lektionen von SSW 4 bis 42, etwa 5 Minuten pro Woche, Themen mit Anzahl, "Dazu in der App" und alle Wochen nach Trimester. Die aktuelle Woche ist markiert.
- Partner:in (SSW 8) sieht nur die eigenen 78 Lektionen ("geschrieben für Partner:innen").
- Warnzeichen-Lektionen stehen nie mit Titel da, nur als "und worauf du in dieser Zeit achten solltest". Es gibt keinen Preis, keinen Kaufknopf und kein "gratis". Am Ende steht der Hinweis auf den Entwurf.
- Nach der Geburt fehlt die Zeile. Nach einem Verlust führt /kurs zur Ruheseite.

| Nr. | Spec-Stelle | Ist | Schweregrad |
|---|---|---|---|
| Q-79 | F-13 (Brief für beide Rollen) | Für Partner:innen fehlt "Brief ans Baby" unter "Dazu in der App". Sie haben aber eigene Wochenfragen (P35). Geburtswünsche fehlen dort zu Recht. | niedrig |

Hinweis ohne Befund: Nach der Geburt öffnet sich /kurs über die Adresse weiterhin. Das ist harmlos, weil keine Zeile dorthin führt.

Ergebnis: **bestanden mit Q-79** (niedrig). Offen bei Jamal laut F25.3: Soll die Seite im Einstieg mit Preis erscheinen?

**Nachprüfung P48 (kursuebersicht a473208):** 410 Tests, tsc und Lint grün. **Q-79 behoben:** Partner:innen sehen jetzt "Brief ans Baby" unter "Dazu in der App". Den Themenfilter habe ich für beide Rollen geprüft, mit "Vorsorge & Termine" und "Körper & Baby". Er zeigt nur Titel dieses Themas, und Warnzeichen-Titel bleiben auch gefiltert verborgen. "Alle Wochen zeigen" hebt den Filter auf. Der Entwurf-Hinweis steht oben. Kleinigkeit ohne Befund: Wochen, die im Thema nur eine Warnzeichen-Lektion haben, erscheinen gefiltert als "SSW 24 · und worauf du in dieser Zeit achten solltest". Das ist verständlich, aber etwas leer. **Bestanden.**
