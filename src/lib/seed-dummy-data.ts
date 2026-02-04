import { format, subDays } from "date-fns";
import { supabase } from "./supabase";

const API_DATE_FORMAT = "yyyy-MM-dd";

/** Number of past days to seed (including today). */
const DAYS_TO_SEED = 14;

/**
 * Generates dummy morning and evening check-ins for the current user
 * for the last N days. Requires an active session.
 */
export async function seedDummyCheckIns(): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user?.id) {
    throw new Error("No session");
  }
  const userId = session.user.id;

  const morningRows: Array<{
    user_id: string;
    date: string;
    pill_taken: boolean | null;
    pill_taken_at: string | null;
    coffee_drank: boolean | null;
    coffee_drank_at: string | null;
    slept_well: boolean | null;
    sleep_hours: number | null;
    mood: number | null;
    notes: string | null;
  }> = [];
  const eveningRows: Array<{
    user_id: string;
    date: string;
    mood: number | null;
    notes: string | null;
  }> = [];

  const moodValues = [1, 2, 3, 4, 5] as const;
  const sleepHoursOptions = [6, 7, 8];
  const sampleNotes = [
    null,
    null,
    "Mă simt bine.",
    "Obosit.",
    null,
    "Focalizat azi.",
    null,
    "Dimineață grea. Am uitat pastila până la 11. Am luat-o târziu. Cafeaua a ajutat. Am dormit ok, cam 6h. Trebuie să pun un reminder mai bun.",
    "Zi foarte productivă. Am luat medicamentul la timp, am renunțat la cafea după 14, am dormit 7,5 ore. Stare stabilă. Vreau să păstrez rutina asta.",
    "Notă lungă pentru test: M-am trezit devreme, am luat pastila la 7:30. Două cafele înainte de prânz. Somn de după-amiază. Check-in seară. Starea a fost sus-jos. Am încercat să mă liniștesc cu mai puțin ecran. Câmpul de note ar trebui să se afișeze corect în istoric.",
  ];

  for (let i = 0; i < DAYS_TO_SEED; i++) {
    const d = subDays(new Date(), i);
    const date = format(d, API_DATE_FORMAT);
    const dayIndex = i % 7;

    const pillTaken = dayIndex !== 2;
    const coffeeDrank = dayIndex % 2 === 0;
    const sleptWell = dayIndex !== 1 && dayIndex !== 4;

    morningRows.push({
      user_id: userId,
      date,
      pill_taken: pillTaken,
      pill_taken_at: pillTaken ? `0${(8 + (i % 2))}:${i % 2 === 0 ? "15" : "45"}` : null,
      coffee_drank: coffeeDrank,
      coffee_drank_at: coffeeDrank ? `09:${i % 2 === 0 ? "00" : "30"}` : null,
      slept_well: sleptWell,
      sleep_hours: sleptWell ? sleepHoursOptions[i % 3] ?? 7 : null,
      mood: moodValues[i % 5] ?? 3,
      notes: sampleNotes[i % sampleNotes.length],
    });

    eveningRows.push({
      user_id: userId,
      date,
      mood: moodValues[(i + 1) % 5] ?? 3,
      notes: sampleNotes[(i + 2) % sampleNotes.length],
    });
  }

  const { error: morningError } = await supabase
    .from("check_ins_morning")
    .upsert(morningRows, { onConflict: "user_id,date" });
  if (morningError) throw morningError;

  const { error: eveningError } = await supabase
    .from("check_ins_evening")
    .upsert(eveningRows, { onConflict: "user_id,date" });
  if (eveningError) throw eveningError;
}
