import { Absatz, EntwurfHinweis, Seite, Titel } from "../ui/bausteine";
import { APP_NAME } from "../marke";

// Kurzfassung nach spec.md D-1 bis D-5. Die vollständige Datenschutzerklärung folgt nach rechtlicher Prüfung.
export default function Datenschutz() {
  return (
    <Seite>
      <EntwurfHinweis text="Entwurf: rechtlich noch nicht geprüft" />
      <Titel>Datenschutz in Kürze</Titel>
      <Absatz>{APP_NAME} speichert nur, was es für deine Wochenseite braucht: dein Land, deine Rolle und den Geburtstermin. Dazu kommt der Zeitpunkt deiner Einwilligung.</Absatz>
      <Absatz>Diese Angaben liegen verschlüsselt auf deinem Gerät. Ohne Konto wird nichts an einen Server geschickt.</Absatz>
      <Absatz>Keine Werbung, kein Tracking, kein Verkauf von Daten.</Absatz>
      <Absatz>Du kannst deine Daten jederzeit in den Einstellungen löschen. Deine Einwilligung kannst du damit auch widerrufen.</Absatz>
      <Absatz leise>Die vollständige Datenschutzerklärung folgt vor dem Start.</Absatz>
    </Seite>
  );
}
