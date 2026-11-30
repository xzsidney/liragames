import type {
  ActiveIdleMissionResponse,
  CharacterDetail,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';

export interface MapPoint {
  x: number;
  y: number;
}

export interface ResponsiveMapPoint {
  desktop: MapPoint;
  mobile: MapPoint;
}

export type NocturnaZoneSlug =
  | 'zona-norte'
  | 'zona-oeste'
  | 'zona-central'
  | 'zona-leste'
  | 'zona-sul';

export interface NocturnaZoneConfig {
  id: NocturnaZoneSlug;
  name: string;
  color: string;
  glow: string;
  desktopImage: string;
  mobileImage: string;
  description: string;
  macro: ResponsiveMapPoint;
  districtCoords: Record<string, ResponsiveMapPoint>;
}

export type TransitModeId = 'walk' | 'bike' | 'transit' | 'rideshare' | 'vehicle';

export interface TransitModeOption {
  id: TransitModeId;
  label: string;
  minutes: number;
  cost: number;
  unlocked: boolean;
  lockedReason?: string;
  note: string;
  arrivalHourFormatted: string;
  crossesSunrise: boolean;
  isLateNight?: boolean;
}

export interface TransitCalculationResponse {
  fromLocationName: string;
  toLocationName: string;
  transitMinutesInGame: number;
  isSameDistrict: boolean;
  isSameZone: boolean;
  distanceKm?: number;
  currentNightMinutes?: number;
  currentHourFormatted?: string;
  modes?: TransitModeOption[];
  recommendedModeId?: TransitModeId;
}

export type TransitCalculation = TransitCalculationResponse;

export interface TravelExecutionSummary {
  fromLocationName: string;
  toLocationName: string;
  distanceKm: number;
  modeId: TransitModeId;
  modeLabel: string;
  minutesSpent: number;
  costSpent: number;
  arrivalHourFormatted: string;
  isSunHazardTriggered: boolean;
}

export interface ExecuteTravelResponse {
  success: boolean;
  message: string;
  travel: TravelExecutionSummary;
  nightStatus: NightStatusResponse;
  characterMoney: number;
}

export interface StartReconResponse {
  success: boolean;
  message: string;
  activeMission: ActiveIdleMissionResponse;
}

export type HotelTierStars = 1 | 2 | 3 | 4 | 5;

export interface HotelTierDefinition {
  stars: HotelTierStars;
  name: string;
  cost: number;
  willpowerHeal: number;
  hungerBonus: number;
  description: string;
}

export interface BookHotelResponse {
  success: boolean;
  message: string;
  hotelName: string;
  moneySpent: number;
  willpowerHealed: number;
  hungerReduced: number;
  character: CharacterDetail;
}

export interface HuntSewerRatsResponse {
  success: boolean;
  message: string;
  hungerReduced: boolean;
  diceRolls: number[];
  successes: number;
  character: CharacterDetail;
}

export type EmergencyShelterType =
  | 'GO_HOME'
  | 'BUY_MOTEL'
  | 'BREACH_SEWER'
  | 'ALLY_HAVEN';

export interface TakeEmergencyShelterResponse {
  success: boolean;
  message: string;
  damageTaken: number;
  moneySpent: number;
  character: CharacterDetail;
}
