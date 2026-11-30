import httpClient from '@/shared/api/httpClient';
import type {
  BookHotelResponse,
  EmergencyShelterType,
  HotelTierStars,
  HuntSewerRatsResponse,
  StartReconResponse,
  TakeEmergencyShelterResponse,
  TransitCalculationResponse,
} from '@/features/map/types/mapTypes';

export async function calculateTransit(
  fromLocationId: string | null,
  toLocationId: string,
): Promise<TransitCalculationResponse> {
  const { data } = await httpClient.post<TransitCalculationResponse>(
    '/api/night-cycle/transit',
    { fromLocationId, toLocationId },
  );
  return data;
}

export async function startReconMission(
  locationId: string,
  characterId: string,
): Promise<StartReconResponse> {
  const { data } = await httpClient.post<StartReconResponse>(
    `/api/radar/locations/${locationId}/start-recon`,
    { characterId },
  );
  return data;
}

export async function bookHotelShelter(
  characterId: string,
  stars: HotelTierStars,
): Promise<BookHotelResponse> {
  const { data } = await httpClient.post<BookHotelResponse>(
    `/api/night-cycle/${characterId}/hotel/book`,
    { stars },
  );
  return data;
}

export async function huntSewerRats(characterId: string): Promise<HuntSewerRatsResponse> {
  const { data } = await httpClient.post<HuntSewerRatsResponse>(
    `/api/night-cycle/${characterId}/sewer/hunt`,
  );
  return data;
}

export async function takeEmergencyShelter(
  characterId: string,
  shelterType: EmergencyShelterType,
): Promise<TakeEmergencyShelterResponse> {
  const { data } = await httpClient.post<TakeEmergencyShelterResponse>(
    `/api/night-cycle/${characterId}/shelter`,
    { shelterType },
  );
  return data;
}
