import { Geplant } from "../logik/erinnerung";

export interface Benachrichtigungen {
  erlaubt(): Promise<boolean>;
  /** Fragt das System nur, wenn die Person Erinnerungen einschaltet (A-5: Standard aus). */
  erlaubnisAnfragen(): Promise<boolean>;
  allesAbsagen(): Promise<void>;
  /** Ersetzt alle eingeplanten Erinnerungen durch den neuen Plan. */
  einplanen(plan: Geplant[]): Promise<void>;
}
