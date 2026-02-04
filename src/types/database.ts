export type UserMedication = {
  user_id: string;
  medication_name: string;
  dose: string;
  created_at: string;
  updated_at: string;
};

/** Time of day when pill was taken (HH:mm or HH:mm:ss from DB). Null when pill not taken. */
export type CheckInMorning = {
  id: string;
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
  created_at: string;
  updated_at: string;
};

export type CheckInEvening = {
  id: string;
  user_id: string;
  date: string;
  mood: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Mood = 1 | 2 | 3 | 4 | 5;

/** Per-user reminder preferences. Backend cron reads this to send push at morning_time/evening_time. */
export type UserReminders = {
  user_id: string;
  morning_enabled: boolean;
  morning_time: string; // HH:mm
  evening_enabled: boolean;
  evening_time: string; // HH:mm
  created_at: string;
  updated_at: string;
};

/** Web Push subscription per user/device. Backend uses endpoint + keys to send push. */
export type UserPushSubscription = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
  updated_at: string;
};
