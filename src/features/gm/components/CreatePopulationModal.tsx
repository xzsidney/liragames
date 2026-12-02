import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Loader2, Plus, Upload } from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  uploadGmImage,
  useCreatePopulationMutation,
  useDefinitionClansQuery,
  useHunterCatalogQuery,
  useMageCatalogQuery,
  useWerewolfCatalogQuery,
} from '@/features/gm/api/gmApi';
import {
  SCHEDULE_OPTIONS,
  SPECIES_LIST,
  SPECIES_META,
  type ActiveScheduleType,
  type CompendiumLocation,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import { buildLocationHierarchy } from '@/features/gm/utils/gmHelpers';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Modal } from '@/shared/ui/Modal';

export interface CreatePopulationModalProps {
  open: boolean;
  onClose: () => void;
  locations: CompendiumLocation[];
  defaultDistrictId?: string;
  onCreated: (species: WorldSpeciesType, id: string) => void;
}

export function CreatePopulationModal({
  open,
  onClose,
  locations,
  defaultDistrictId,
  onCreated,
}: CreatePopulationModalProps) {
  const hierarchy = useMemo(() => buildLocationHierarchy(locations), [locations]);
  const createMutation = useCreatePopulationMutation();

  const clansQuery = useDefinitionClansQuery();
  const wwCatalog = useWerewolfCatalogQuery();
  const hunterCatalog = useHunterCatalogQuery();
  const mageCatalog = useMageCatalogQuery();

  const [species, setSpecies] = useState<WorldSpeciesType>('VAMPIRE');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [concept, setConcept] = useState('');
  const [districtId, setDistrictId] = useState(defaultDistrictId ?? '');
  const [threatTier, setThreatTier] = useState(2);
  const [activeSchedule, setActiveSchedule] = useState<ActiveScheduleType>('NIGHT');
  const [isNpc, setIsNpc] = useState(true);
  const [history, setHistory] = useState('');
  const [appearance, setAppearance] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Campos primários por espécie
  const [clanId, setClanId] = useState('');
  const [sire, setSire] = useState('');
  const [generation, setGeneration] = useState(11);
  const [occupation, setOccupation] = useState('');
  const [isGhoul, setIsGhoul] = useState(false);
  const [creedId, setCreedId] = useState('');
  const [cellName, setCellName] = useState('');
  const [tribeId, setTribeId] = useState('');
  const [auspiceId, setAuspiceId] = useState('');
  const [packName, setPackName] = useState('');
  const [traditionId, setTraditionId] = useState('');
  const [cabalName, setCabalName] = useState('');

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDistrictId(defaultDistrictId || hierarchy.districts[0]?.id || '');
      setErrorMsg(null);
    }
  }, [open, defaultDistrictId, hierarchy.districts]);

  const handleUpload = async (file: File) => {
    setUploadingAvatar(true);
    setErrorMsg(null);
    try {
      const url = await uploadGmImage(file, 'characters');
      setAvatarUrl(url);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Erro ao enviar retrato.'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Informe o nome do personagem.');
      return;
    }

    const chosenDistrict = districtId || null;
    const payload: Record<string, unknown> = {
      name: name.trim(),
      isNpc,
      concept: concept.trim() || title.trim() || null,
      threatTier: Math.max(1, Math.min(5, Number(threatTier) || 1)),
      homeLocationId: chosenDistrict,
      currentLocationId: chosenDistrict,
      history: history.trim() || null,
      appearance: appearance.trim() || null,
      avatarUrl: avatarUrl.trim() || null,
      status: 'ALIVE',
    };

    if (species !== 'VAMPIRE') {
      payload.title = title.trim() || null;
      payload.activeSchedule = activeSchedule;
    }

    if (species === 'VAMPIRE') {
      payload.clanId = clanId || clansQuery.data?.[0]?.id || null;
      payload.generation = Number(generation) || 11;
      payload.sire = sire.trim() || null;
      payload.distinguishingFeatures = title.trim() || null;
    } else if (species === 'HUMAN') {
      payload.occupation = occupation.trim() || title.trim() || null;
      payload.isGhoul = isGhoul;
      payload.supernaturalAwareness = isGhoul ? 'AWARE' : 'OBLIVIOUS';
    } else if (species === 'HUNTER') {
      payload.creedId = creedId || hunterCatalog.data?.creeds?.[0]?.id || null;
      payload.cellName = cellName.trim() || null;
      payload.drive = 'CURIOSITY';
    } else if (species === 'WEREWOLF') {
      payload.tribeId = tribeId || wwCatalog.data?.tribes?.[0]?.id || null;
      payload.auspiceId = auspiceId || wwCatalog.data?.auspices?.[0]?.id || null;
      payload.packName = packName.trim() || null;
    } else if (species === 'MAGE') {
      payload.traditionId = traditionId || mageCatalog.data?.traditions?.[0]?.id || null;
      payload.cabalName = cabalName.trim() || null;
      payload.arete = 2;
      payload.quintessence = 4;
    }

    setErrorMsg(null);
    createMutation.mutate(
      { species, payload },
      {
        onSuccess: (created) => {
          setName('');
          setTitle('');
          setConcept('');
          setHistory('');
          setAppearance('');
          setAvatarUrl('');
          onClose();
          if (created?.character?.id) {
            onCreated(created.species, created.character.id);
          }
        },
        onError: (err) => {
          setErrorMsg(extractApiError(err, 'Erro ao criar personagem.'));
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Criar Novo Habitante / NPC"
      description="Crie um personagem de qualquer uma das 5 espécies diretamente no banco de produção."
      className="max-w-4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <AlertBanner variant="error" onDismiss={() => setErrorMsg(null)}>
            {errorMsg}
          </AlertBanner>
        )}

        {/* Seletor de Espécie */}
        <div className="space-y-2">
          <span className="block font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
            1. Espécie
          </span>
          <div className="flex flex-wrap gap-2">
            {SPECIES_LIST.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpecies(sp)}
                className={cn(
                  'rounded-xl border px-3.5 py-2 font-sans text-xs font-bold transition-colors cursor-pointer',
                  species === sp
                    ? 'border-gold-bright bg-gold-antique/25 text-gold-bright'
                    : 'border-lead bg-obsidian text-parchment hover:border-gold-antique/60',
                )}
              >
                {SPECIES_META[sp].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nome Completo"
            placeholder="Ex: Delegado Tavares"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Título / Função no Bairro"
            placeholder="Ex: Informante do Terminal"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            label="Conceito Resumido"
            placeholder="Ex: Policial corrupto pago pelo Sabá"
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Bairro de Atuação
            </label>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            >
              {hierarchy.districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {hierarchy.getDistrictLabel(d.id)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Específicos */}
        {species === 'VAMPIRE' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Clã V5
              </label>
              <select
                value={clanId}
                onChange={(e) => setClanId(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
              >
                {(clansQuery.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Geração"
              type="number"
              min={5}
              max={15}
              value={String(generation)}
              onChange={(e) => setGeneration(Number(e.target.value))}
            />
            <Input
              label="Senhor (Sire)"
              placeholder="Opcional"
              value={sire}
              onChange={(e) => setSire(e.target.value)}
            />
          </div>
        )}

        {species === 'HUMAN' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Ocupação"
              placeholder="Ex: Padeiro, Repórter, Enfermeira..."
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
            />
            <div className="flex items-end pb-3">
              <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGhoul}
                  onChange={(e) => setIsGhoul(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                É Carniçal (Ghoul)
              </label>
            </div>
          </div>
        )}

        {species === 'HUNTER' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Credo H5
              </label>
              <select
                value={creedId}
                onChange={(e) => setCreedId(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
              >
                {(hunterCatalog.data?.creeds ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Nome da Célula"
              value={cellName}
              onChange={(e) => setCellName(e.target.value)}
            />
          </div>
        )}

        {species === 'WEREWOLF' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Tribo W5
              </label>
              <select
                value={tribeId}
                onChange={(e) => setTribeId(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
              >
                {(wwCatalog.data?.tribes ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Augúrio
              </label>
              <select
                value={auspiceId}
                onChange={(e) => setAuspiceId(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
              >
                {(wwCatalog.data?.auspices ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Matilha"
              value={packName}
              onChange={(e) => setPackName(e.target.value)}
            />
          </div>
        )}

        {species === 'MAGE' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
                Tradição / Convenção M20
              </label>
              <select
                value={traditionId}
                onChange={(e) => setTraditionId(e.target.value)}
                className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
              >
                {(mageCatalog.data?.traditions ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Cabala"
              value={cabalName}
              onChange={(e) => setCabalName(e.target.value)}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            label="Nível / Tier (1 a 5)"
            type="number"
            min={1}
            max={5}
            value={String(threatTier)}
            onChange={(e) => setThreatTier(Number(e.target.value))}
          />

          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Turno Ativo
            </label>
            <select
              value={activeSchedule}
              onChange={(e) => setActiveSchedule(e.target.value as ActiveScheduleType)}
              className="w-full rounded-xl border border-lead bg-obsidian px-3 py-3 font-sans text-sm text-parchment"
            >
              {SCHEDULE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-3">
            <label className="inline-flex items-center gap-2 font-sans text-sm text-parchment cursor-pointer">
              <input
                type="checkbox"
                checked={isNpc}
                onChange={(e) => setIsNpc(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
              Criar como NPC do Mundo
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              História & Missões que Oferece
            </label>
            <textarea
              rows={3}
              value={history}
              onChange={(e) => setHistory(e.target.value)}
              placeholder="Quem é, que esquema comanda no bairro e o que jogadores podem negociar com ele..."
              className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-serif text-xs font-bold uppercase tracking-wider text-parchment-warm">
              Aparência (Prompt de Imagem)
            </label>
            <textarea
              rows={3}
              value={appearance}
              onChange={(e) => setAppearance(e.target.value)}
              placeholder="Descrição física para gerar retrato depois..."
              className="w-full rounded-xl border border-lead bg-obsidian px-4 py-3 font-sans text-sm text-parchment focus:border-gold-antique focus:outline-none"
            />
          </div>
        </div>

        {/* Upload Opcional */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-gold-antique/60 bg-gold-antique/15 px-4 py-2 font-serif text-xs font-bold uppercase tracking-wider text-gold-bright cursor-pointer hover:bg-gold-antique/25">
            {uploadingAvatar ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Subir Foto Inicial (Opcional)
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUpload(f);
              }}
            />
          </label>
          {avatarUrl && (
            <span className="text-xs text-emerald-300">Imagem pronta: {avatarUrl}</span>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-lead">
          <Button variant="outline" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="blood" size="md" disabled={createMutation.isPending}>
            {createMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Criar Ficha e Abrir Editor
          </Button>
        </div>
      </form>
    </Modal>
  );
}
