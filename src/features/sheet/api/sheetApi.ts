import httpClient from '@/shared/api/httpClient';
import type {
  BuyEquipmentResponse,
  DefinitionAttributeItem,
  DefinitionDisciplineItem,
  DefinitionEquipmentItem,
  DefinitionSkillItem,
  UpdateCharacterPayload,
  UpdateCharacterResponse,
  UploadAvatarResponse,
} from '@/features/sheet/types/sheetTypes';
import type { CharacterEquipmentEntry } from '@/features/character/types/characterDetail';

/* ===================== Catálogos (Dicionário de Regras) ===================== */

export async function fetchDefinitionAttributes(): Promise<DefinitionAttributeItem[]> {
  const { data } = await httpClient.get<DefinitionAttributeItem[]>('/api/definition-attributes');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionSkills(): Promise<DefinitionSkillItem[]> {
  const { data } = await httpClient.get<DefinitionSkillItem[]>('/api/definition-skills');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionDisciplines(): Promise<DefinitionDisciplineItem[]> {
  const { data } = await httpClient.get<DefinitionDisciplineItem[]>('/api/definition-disciplines');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionEquipments(): Promise<DefinitionEquipmentItem[]> {
  const { data } = await httpClient.get<DefinitionEquipmentItem[]>('/api/definition-equipments');
  return Array.isArray(data) ? data : [];
}

/* ===================== Mutações do Personagem ===================== */

/**
 * PUT parcial do personagem. Coleções (`attributes`, `skills`, `disciplines`)
 * devem ser enviadas COMPLETAS — o apilira executa destroy + bulkCreate.
 * Chaves `undefined` são descartadas pelo JSON e ignoradas pelo Sequelize.
 */
export async function updateCharacter(
  characterId: string,
  payload: UpdateCharacterPayload,
): Promise<UpdateCharacterResponse> {
  const { data } = await httpClient.put<UpdateCharacterResponse>(
    `/api/character-vampires/${characterId}`,
    payload,
  );
  return data;
}

/**
 * Upload físico do retrato. O campo `folder` é anexado ANTES do arquivo para
 * que o multer do apilira já o enxergue em `req.body` ao resolver o destino.
 */
export async function uploadAvatarFile(file: File): Promise<UploadAvatarResponse> {
  const formData = new FormData();
  formData.append('folder', 'characters');
  formData.append('avatar', file);

  const { data } = await httpClient.post<UploadAvatarResponse>('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function buyEquipment(
  characterId: string,
  definitionEquipmentId: string,
): Promise<BuyEquipmentResponse> {
  const { data } = await httpClient.post<BuyEquipmentResponse>(
    `/api/character-vampires/${characterId}/equipments`,
    { definitionEquipmentId },
  );
  return data;
}

/** O parâmetro `:equipmentId` da rota é o `definitionEquipmentId`. */
export async function toggleEquipEquipment(
  characterId: string,
  definitionEquipmentId: string,
): Promise<CharacterEquipmentEntry> {
  const { data } = await httpClient.put<CharacterEquipmentEntry>(
    `/api/character-vampires/${characterId}/equipments/${definitionEquipmentId}/equip`,
  );
  return data;
}

export async function deleteCharacter(characterId: string): Promise<void> {
  await httpClient.delete(`/api/character-vampires/${characterId}`);
}
