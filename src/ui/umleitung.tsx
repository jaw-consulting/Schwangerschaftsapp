import { Redirect } from "expo-router";

/** Seiten, die ein Profil brauchen, schicken ohne Profil zum Einstieg. */
export function ZumEinstieg() {
  return <Redirect href="/einstieg" />;
}
