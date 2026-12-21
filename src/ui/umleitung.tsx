import { Redirect } from "expo-router";

/** Seiten, die ein Profil brauchen, schicken ohne Profil zum Einstieg. */
export function ZumEinstieg() {
  return <Redirect href="/einstieg" />;
}

/** Nach beendeter Schwangerschaft (S-1) sind Baby- und Lerninhalte nicht mehr erreichbar. */
export function ZumStart() {
  return <Redirect href="/" />;
}
