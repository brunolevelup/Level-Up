export interface WorkingHours {
  start: string; // "09:00"
  end: string; // "18:00"
  enabled: boolean;
}

export interface WeekSchedule {
  monday: WorkingHours;
  tuesday: WorkingHours;
  wednesday: WorkingHours;
  thursday: WorkingHours;
  friday: WorkingHours;
  saturday: WorkingHours;
  sunday: WorkingHours;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  timezone: string;
  color: string;
  schedule: WeekSchedule;
}

export interface ViewerSettings {
  timezone: string;
  timeFormat: '12h' | '24h';
  viewMode: 'day' | 'week'; // currently focused on day for MVP
}

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export const AVAILABLE_COLORS = [
  '#ff90e8', // Hot Pink
  '#80ffdb', // Aqua / Mint
  '#5e60ce', // Deep Periwinkle (looks good with white text, but we use black borders) -> Let's stick to pastels
  '#a2d2ff', // Baby Blue
  '#ffc8dd', // Cotton Candy
  '#cdb4db', // Lavender
  '#ffafcc', // Rose
  '#e9ff70', // Acid Green/Yellow
  '#ffadad', // Melon
  '#ffd6a5', // Apricot (Better orange substitute)
  '#fdffb6', // Pale Lemon
  '#9bf6ff', // Electric Cyan
  '#bdb2ff', // Purple
];

export const DEFAULT_SCHEDULE: WeekSchedule = {
  monday: { start: "09:00", end: "18:00", enabled: true },
  tuesday: { start: "09:00", end: "18:00", enabled: true },
  wednesday: { start: "09:00", end: "18:00", enabled: true },
  thursday: { start: "09:00", end: "18:00", enabled: true },
  friday: { start: "09:00", end: "18:00", enabled: true },
  saturday: { start: "09:00", end: "18:00", enabled: false },
  sunday: { start: "09:00", end: "18:00", enabled: false },
};