export interface UsageEvent {
  type: "VIEW" | "CLICK" | "TIME";
  path: string;
  label?: string;
  seconds: number;
}

export interface UsageReport {
  totals: { views: number; clicks: number; seconds: number; users: number };
  screens: { path: string; views: number; seconds: number; visitors: { name: string; views: number; seconds: number }[] }[];
  users: { id: number; name: string; views: number; clicks: number; seconds: number; lastAt: string }[];
  buttons: { label: string; path: string; clicks: number; users: number }[];
  days: { date: string; views: number; seconds: number }[];
  hours: { hour: number; views: number }[];
  recent: { name: string; path: string; at: string }[];
  people: { id: number; name: string }[];
}

export interface StudentUsageReport {
  totals: { checkIns: number; students: number; activeStudents: number; neverCame: number };
  days: { date: string; checkIns: number }[];
  weekdays: { slot: number; checkIns: number }[];
  hours: { slot: number; checkIns: number }[];
  frequent: { id: number; name: string; checkIns: number; lastAt: string }[];
  absent: { id: number; name: string; lastAt: string }[];
}

export interface StudentActivityReport {
  totals: { students: number; seconds: number; views: number; clicks: number };
  screens: { screen: string; source: string; views: number; seconds: number; students: number }[];
  buttons: { label: string; screen: string; clicks: number; students: number }[];
  usage: { id: number; name: string; views: number; clicks: number; seconds: number; lastAt: string }[];
  workouts: { id: number; name: string; date: string; sheet: string; division: string; series: number; repetitions: number; exercisesDone: number; exercisesStarted: number; pauses: number; restSkips: number; startedAt: string; lastAt: string }[];
}
