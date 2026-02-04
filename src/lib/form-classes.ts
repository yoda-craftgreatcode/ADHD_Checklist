import type { Mood } from "../types/database";

/**
 * Shared Tailwind/DaisyUI class names and option constants for check-in forms (morning, evening).
 */

export const formLabelClass =
  "label-text mb-2 block text-left text-base-content/80 font-medium";

export const formControlClass = "form-control py-2 w-full";

export const textareaClass = "textarea textarea-bordered w-[95%] max-w-full";

export const flexRowClass = "flex min-h-[32px] flex-wrap items-center gap-2";

export const inputJoinClass = "input join-item min-w-[7rem]";

export const selectJoinClass = "select join-item";

export const stepBaseClass = "step";
export const stepPrimaryClass = "step-primary";

export const moodOptions: Mood[] = [1, 2, 3, 4, 5];

export const moodHeartColors: Record<Mood, string> = {
  1: "bg-red-400",
  2: "bg-orange-400",
  3: "bg-yellow-400",
  4: "bg-lime-400",
  5: "bg-green-400",
};

export const sleepHoursOptions: number[] = [4, 5, 6, 7, 8, 9, 10, 11, 12];
