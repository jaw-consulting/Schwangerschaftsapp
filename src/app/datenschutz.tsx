import { Absatz, EntwurfHinweis, Seite, Titel } from "../ui/bausteine";
import { APP_NAME } from "../marke";

// Kurzfassung nach spec.md D-1 bis D-5. Die vollständige Datenschutzerklärung folgt nach rechtlicher Prüfung.
export default function Datenschutz() {
  return (
    <Seite>
      <EntwurfHinweis text="Entwurf: rechtlich noch nicht geprüft" />
      <Titel>Datenschutz in Kürze</Titel>
      <Absatz>{APP_NAME} speichert nur, was die App braucht:</Absatz>
      <Absatz>• dein Land, deine Rolle und den Geburtstermin{"\n"}• ob du auch Fakten zum Vater sehen möchtest{"\n"}• falls du es angibst: dass ihr Zwillinge oder mehr erwartet{"\n"}• deinen Lernfortschritt: welche Lektionen du gemacht hast, deine Punkte, Abzeichen und Wachstumskarten{"\n"}• falls du es angibst: dass deine Schwangerschaft geendet hat, mit Datum{"\n"}• nach der Geburt, falls du es einträgst: Geburtsdatum und freiwillig den Namen des Babys, nur für die Urkunde{"\n"}• falls du sie einschaltest: Uhrzeit und Art deiner Erinnerungen. Sie werden nur auf diesem Gerät eingeplant, ohne Server{"\n"}• falls du schreibst: deine Einträge im Brief ans Baby, je Woche mit Frage und Datum{"\n"}• falls du sie notierst: deine Fragen für den Arzttermin, mit Datum, ob sie erledigt sind, und deiner Antwort{"\n"}• falls du sie nutzt: was du in der Liste für die Kliniktasche abgehakt hast{"\n"}• falls du sie ausfüllst: deine Geburtswünsche{"\n"}• den Zeitpunkt deiner Einwilligung</Absatz>
      <Absatz>Weil es um eine Schwangerschaft geht, sind das Gesundheitsdaten. Sie liegen verschlüsselt im geschützten Speicher deines Geräts und werden nicht in iCloud- oder Google-Backups gesichert. Ohne Konto wird nichts an einen Server geschickt.</Absatz>
      <Absatz>Keine Werbung, kein Tracking, kein Verkauf von Daten.</Absatz>
      <Absatz>Du kannst deine Daten jederzeit in den Einstellungen exportieren oder löschen. Beim Exportieren gibst du sie selbst über das Teilen-Menü deines Handys weiter, zum Beispiel an dich per Mail. Mit dem Löschen widerrufst du auch deine Einwilligung.</Absatz>
      <Absatz>Für einen Handywechsel kannst du selbst eine Sicherung erstellen. Sie enthält alle Daten oben, ist mit deinem Passwort verschlüsselt und liegt nur dort, wo du sie ablegst. Ohne Passwort lässt sie sich nicht öffnen.</Absatz>
      <Absatz leise>Die vollständige Datenschutzerklärung folgt vor dem Start.</Absatz>
    </Seite>
  );
}
