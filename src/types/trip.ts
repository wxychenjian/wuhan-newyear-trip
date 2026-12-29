export type TabId = 'itinerary' | 'food' | 'checklist';

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  district: string;
  tip: string;
}

export interface ItineraryDay {
  day: number;
  label: string;
  date: string;
  theme: string;
  description: string;
  items: ScheduleItem[];
}

export type FoodCategory = '全部' | '过早' | '正餐' | '小吃夜市';

export interface FoodSpot {
  id: string;
  name: string;
  category: Exclude<FoodCategory, '全部'>;
  neighborhood: string;
  tip: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  isCustom?: boolean;
}
