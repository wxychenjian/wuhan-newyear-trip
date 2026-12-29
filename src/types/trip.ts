export type TabId = 'itinerary' | 'logistics' | 'food' | 'checklist';

export type AppViewMode = 'trip' | 'hub';

export interface TripOverviewItem {
  id: string;
  label: string;
  value: string;
}

export type AmapNavMode = 'bus' | 'car' | 'walk';

export interface RouteLeg {
  fromName: string;
  fromCoord: string;
  toName: string;
  toCoord: string;
  recommendedMode: AmapNavMode;
  recommendedLabel: string;
  alternativeLabel?: string;
  reason?: string;
}

export type WeatherSeverity = 'clear' | 'cloudy' | 'sleet';

export interface DayWeather {
  dateLabel: string;
  condition: string;
  tempRange: string;
  wind: string;
  precipNote: string;
  sunTimes: string;
  strategy: string;
  outfit: string;
  severity: WeatherSeverity;
}

export interface TrainCandidate {
  code: string;
  departTime: string;
  departStation: string;
  arriveTime: string;
  arriveStation: string;
  duration: string;
  priceRef: string;
  tag?: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  duration: string;
  title: string;
  district: string;
  transport: string;
  cost: string;
  tip: string;
  bookingRequired?: boolean;
  coupleNote?: string;
  routeLeg?: RouteLeg;
  image?: string;
  imageAlt?: string;
  highlight?: string;
  visualTags?: string[];
  statusBadge?: string;
  statusTone?: 'booked' | 'free' | 'paid' | 'drive';
}

export interface RouteNode {
  icon: string;
  label: string;
  transitNote?: string;
}

export interface ItineraryDay {
  day: number;
  label: string;
  date: string;
  weekday: string;
  theme: string;
  pace: string;
  areaRoute: string;
  description: string;
  items: ScheduleItem[];
  weather?: DayWeather;
  dailyRouteTotal?: string;
  routeNodes?: RouteNode[];
}

export interface TrainSegment {
  id: string;
  direction: string;
  dateLabel: string;
  route: string;
  recommendedWindow: string;
  duration: string;
  priceRef: string;
  tip: string;
  candidates?: TrainCandidate[];
  windowLabel?: string;
  durationLabel?: string;
  priceLabel?: string;
  navUrl?: string;
}

export interface StationComparison {
  id: string;
  station: string;
  badge: string;
  metro: string;
  pros: string;
  bestFor: string;
}

export interface HotelArea {
  id: string;
  area: string;
  tag: string;
  transport: string;
  priceRef: string;
  why: string;
}

export type BudgetTier = 'comfort' | 'upscale';

export interface BudgetItem {
  id: string;
  label: string;
  note: string;
  comfort: [number, number];
  upscale: [number, number];
}

export interface PracticalTip {
  id: string;
  tag: string;
  title: string;
  detail: string;
  urgent?: boolean;
}

export type FoodCategory = '全部' | '早餐饮品' | '地道正餐' | '街头夜宵' | '伴手礼';

export interface FoodSpot {
  id: string;
  name: string;
  category: Exclude<FoodCategory, '全部'>;
  neighborhood: string;
  bestTime: string;
  priceForTwo: string;
  tip: string;
  orderTip: string;
  image?: string;
  imageAlt?: string;
  tags?: string[];
}

export type ChecklistCategory = '行前预约' | '穿衣保暖' | '随身必备';

export interface ChecklistItem {
  id: string;
  text: string;
  category: ChecklistCategory;
  done: boolean;
  isCustom?: boolean;
}

export interface BuiltInTripGuide {
  id: string;
  title: string;
  shortTitle: string;
  destination: string;
  origin: string;
  dateRange: string;
  travelers: string;
  badge: string;
  heroImage: string;
  heroAlt: string;
  heroKicker: string;
  heroSubtitle: string;
  overview: TripOverviewItem[];
  itinerary: ItineraryDay[];
  trainSegments: TrainSegment[];
  stationComparisons: StationComparison[];
  hotelAreas: HotelArea[];
  budgetItems: BudgetItem[];
  practicalTips: PracticalTip[];
  foodTipBanner: string;
  foodSpots: FoodSpot[];
  defaultChecklist: ChecklistItem[];
  footerNote: string;
  weatherUpdatedAt?: string;
  weatherSummary?: string;
  travelerCount?: number;
  itineraryMeta?: string;
  noteLabel?: string;
  priceGroupLabel?: string;
  transportSectionTitle?: string;
  transportSectionMeta?: string;
  totalBudgetLabel?: string;
  posterImage?: string;
}

export interface CustomTrip {
  id: string;
  ownerId: string;
  title: string;
  destination: string;
  origin: string;
  dateRange: string;
  travelers: string;
  summary: string;
}
