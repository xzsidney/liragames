import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Droplets,
  Loader2,
  Play,
  ShieldAlert,
  Skull,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import { Step1IdentityProfession } from '@/features/character-creation/components/Step1IdentityProfession';
import { Step2ClanEmbrace } from '@/features/character-creation/components/Step2ClanEmbrace';
import { Step3LineageSire } from '@/features/character-creation/components/Step3LineageSire';
import { Step4PredatorStyle } from '@/features/character-creation/components/Step4PredatorStyle';
import { Step5PhilosophyMemory } from '@/features/character-creation/components/Step5PhilosophyMemory';
import { Step6AwakeningSummary } from '@/features/character-creation/components/Step6AwakeningSummary';
import {
  useAvailableSiresQuery,
  useCreateVampireMutation,
  useCreationCatalogsQuery,
  useUploadPortraitMutation,
} from '@/features/character-creation/hooks/useCharacterCreation';
import {
  buildVampirePayload,
  computeVampirePreview,
} from '@/features/character-creation/model/buildVampirePayload';
import type { WizardFormState } from '@/features/character-creation/types/creationTypes';
import { useMyVampiresQuery } from '@/features/vampire/api/vampireApi';
import { AppShell } from '@/shared/layout/AppShell';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useAuthStore } from '@/stores/authStore';

const STEP_LABELS = [
  'Identidade',
  'Clã',
  'Linhagem',
  'Predador',
  'Filosofia',
  'Despertar',
] as const;

const INITIAL_FORM: WizardFormState = {
  name: '',
  concept: '',
  apparentAge: '',
  avatarUrl: '',
  professionPackageId: '',
  clanId: '',
  sire: '',
  backgroundPackageId: '',
  predatorPackageId: '',
  predatorId: '',
  ambition: '',
  desire: '',
  touchstone: '',
  history: '',
};

export default function CreateVampirePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isNarratorOrAdmin = user?.role === 'MESTRE' || user?.role === 'ADMIN';

  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<WizardFormState>(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const vampiresQuery = useMyVampiresQuery();
  const catalogsQuery = useCreationCatalogsQuery();
  const siresQuery = useAvailableSiresQuery(form.clanId);
  const uploadMutation = useUploadPortraitMutation();
  const createMutation = useCreateVampireMutation();

  const existingVampire = vampiresQuery.data?.[0] ?? null;
  const isBlockedByOneCharRule = Boolean(!isNarratorOrAdmin && existingVampire);

  const catalogs = catalogsQuery.data;

  const professions = useMemo(
    () => (catalogs?.packages ?? []).filter((p) => p.packageType === 'PROFESSION'),
    [catalogs],
  );
  const backgroundBundles = useMemo(
    () => (catalogs?.packages ?? []).filter((p) => p.packageType === 'BACKGROUND_BUNDLE'),
    [catalogs],
  );
  const predatorPackages = useMemo(
    () => (catalogs?.packages ?? []).filter((p) => p.packageType === 'PREDATOR_CHOICE'),
    [catalogs],
  );

  const selectedProfession = useMemo(
    () => professions.find((p) => p.id === form.professionPackageId) ?? null,
    [professions, form.professionPackageId],
  );
  const selectedClan = useMemo(
    () => (catalogs?.clans ?? []).find((c) => c.id === form.clanId) ?? null,
    [catalogs, form.clanId],
  );

  const preview = useMemo(() => {
    if (!catalogs) return null;
    return computeVampirePreview(form, catalogs);
  }, [form, catalogs]);

  const updateField = <K extends keyof WizardFormState>(field: K, value: WizardFormState[K]) => {
    setErrorMsg(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleUploadPortrait = (file: File) => {
    setErrorMsg(null);
    uploadMutation.mutate(file, {
      onSuccess: (res) => {
        setForm((prev) => ({ ...prev, avatarUrl: res.url }));
      },
      onError: (err) => {
        setErrorMsg(extractApiError(err, 'Não foi possível enviar o retrato.'));
      },
    });
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (!form.name.trim()) return 'Informe o nome do seu Membro.';
      if (!form.concept.trim()) return 'Informe o conceito do personagem.';
      if (!form.professionPackageId && professions.length > 0) {
        return 'Selecione uma Profissão Mortal para compor seus atributos iniciais.';
      }
    }
    if (targetStep === 2) {
      if (!form.clanId) return 'Escolha o Clã do seu Abraço.';
    }
    if (targetStep === 3) {
      if (!form.sire.trim()) return 'Informe ou selecione o nome do seu Senhor (Sire).';
      if (!form.backgroundPackageId && backgroundBundles.length > 0) {
        return 'Selecione um Pacote de Antecedentes.';
      }
    }
    if (targetStep === 4) {
      if (predatorPackages.length > 0 && !form.predatorPackageId) {
        return 'Selecione um Estilo de Caça (Predador).';
      }
      if (predatorPackages.length === 0 && !form.predatorId) {
        return 'Selecione um Estilo de Caça (Predador).';
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setStep((s) => Math.min(6, s + 1));
  };

  const handleBack = () => {
    setErrorMsg(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleAwakenSubmit = () => {
    if (!catalogs) return;
    setErrorMsg(null);
    const payload = buildVampirePayload(form, catalogs);

    createMutation.mutate(payload, {
      onSuccess: (created) => {
        navigate(`/personagem/${created.id}/setup-refugio`, { replace: true });
      },
      onError: (err) => {
        setErrorMsg(extractApiError(err, 'Não foi possível despertar seu vampiro.'));
      },
    });
  };

  if (vampiresQuery.isLoading || catalogsQuery.isLoading) {
    return (
      <AppShell>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 px-4">
          <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
          <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
            Preparando o Ritual do Abraço...
          </p>
        </div>
      </AppShell>
    );
  }

  if (isBlockedByOneCharRule && existingVampire) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl px-4 py-16">
          <Card variant="blood" className="p-8 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold-antique/50 bg-obsidian text-gold-bright">
              <Skull className="h-7 w-7" />
            </div>
            <Badge variant="gold">Regra de 1 Personagem Ativo</Badge>
            <h1 className="font-decorative text-2xl font-bold text-gold-bright">
              Você já possui um Membro em Nocturna
            </h1>
            <p className="font-lore text-sm sm:text-base text-parchment-warm leading-relaxed">
              Seu personagem ativo é <strong className="text-parchment">{existingVampire.name}</strong>{' '}
              ({existingVampire.DefinitionClan?.name ?? 'Caitiff'}). Cada jogador pode manter apenas
              1 personagem ativo por conta. Caso deseje iniciar uma nova crônica, exclua o atual
              pela Ficha.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link to="/jogar" className={buttonVariants({ variant: 'gold', size: 'md' })}>
                <Play className="h-4 w-4" />
                Ir para Meu Personagem
              </Link>
              <Link to="/dashboard" className={buttonVariants({ variant: 'outline', size: 'md' })}>
                Voltar ao Portal
              </Link>
            </div>
          </Card>
        </div>
      </AppShell>
    );
  }

  if (catalogsQuery.isError || !catalogs || !preview) {
    return (
      <AppShell>
        <div className="mx-auto max-w-xl px-4 py-16">
          <Card variant="blood" className="p-8 text-center space-y-4">
            <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
            <h1 className="font-decorative text-xl font-bold text-gold-bright">
              Falha ao Carregar Catálogos V5
            </h1>
            <p className="font-lore text-sm text-parchment-warm">
              {extractApiError(
                catalogsQuery.error,
                'Não foi possível carregar os clãs e pacotes de criação do servidor.',
              )}
            </p>
            <Button variant="gold" size="md" onClick={() => void catalogsQuery.refetch()}>
              Tentar Novamente
            </Button>
          </Card>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Cabeçalho + Stepper */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="blood" className="mb-2">
              Vampiro: A Máscara V5 • Criação Lore-First
            </Badge>
            <h1 className="font-decorative text-2xl sm:text-3xl font-bold text-gold-bright">
              O Abraço em Nocturna
            </h1>
          </div>
          <Link
            to={isNarratorOrAdmin ? '/vampire' : '/dashboard'}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="h-4 w-4" />
            {isNarratorOrAdmin ? 'Voltar à Cripta' : 'Voltar ao Portal'}
          </Link>
        </div>

        {/* Barra de Passos */}
        <nav aria-label="Etapas da Criação" className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STEP_LABELS.map((label, idx) => {
            const stepNum = idx + 1;
            const isCurrent = step === stepNum;
            const isDone = step > stepNum;
            return (
              <button
                key={label}
                type="button"
                disabled={stepNum > step}
                onClick={() => {
                  if (stepNum < step) {
                    setErrorMsg(null);
                    setStep(stepNum);
                  }
                }}
                className={cn(
                  'rounded-xl border px-3 py-2 text-left transition-all',
                  isCurrent
                    ? 'border-gold-bright bg-blood/25 text-gold-bright'
                    : isDone
                      ? 'border-emerald-600/50 bg-emerald-950/30 text-emerald-200 hover:border-emerald-400/70'
                      : 'border-lead/70 bg-obsidian/50 text-parchment-muted opacity-65 cursor-not-allowed',
                )}
              >
                <span className="block font-mono text-[10px] uppercase tracking-wider">
                  Passo {stepNum}/6
                </span>
                <span className="block font-serif text-xs font-bold truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        {errorMsg && (
          <AlertBanner variant="error" onDismiss={() => setErrorMsg(null)}>
            {errorMsg}
          </AlertBanner>
        )}

        {/* Conteúdo da Etapa */}
        <Card variant="accent" className="p-5 sm:p-8">
          {step === 1 && (
            <Step1IdentityProfession
              form={form}
              professions={professions}
              isUploadingPortrait={uploadMutation.isPending}
              onChangeField={updateField}
              onUploadPortrait={handleUploadPortrait}
            />
          )}

          {step === 2 && (
            <Step2ClanEmbrace
              form={form}
              clans={catalogs.clans}
              selectedProfession={selectedProfession}
              onSelectClan={(clanId) => {
                setErrorMsg(null);
                setForm((prev) => ({ ...prev, clanId, sire: '' }));
              }}
            />
          )}

          {step === 3 && (
            <Step3LineageSire
              form={form}
              sires={siresQuery.data ?? []}
              loadingSires={siresQuery.isLoading}
              backgroundBundles={backgroundBundles}
              onChangeField={updateField}
            />
          )}

          {step === 4 && (
            <Step4PredatorStyle
              form={form}
              predatorPackages={predatorPackages}
              predators={catalogs.predators}
              onSelectPredatorPackage={(packageId, predatorId) => {
                setErrorMsg(null);
                setForm((prev) => ({
                  ...prev,
                  predatorPackageId: packageId,
                  predatorId,
                }));
              }}
              onSelectPredatorDirect={(predatorId) => {
                setErrorMsg(null);
                setForm((prev) => ({
                  ...prev,
                  predatorPackageId: '',
                  predatorId,
                }));
              }}
            />
          )}

          {step === 5 && <Step5PhilosophyMemory form={form} onChangeField={updateField} />}

          {step === 6 && (
            <Step6AwakeningSummary form={form} clan={selectedClan} preview={preview} />
          )}

          {/* Rodapé de Navegação */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-lead/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="outline"
              size="md"
              onClick={handleBack}
              disabled={step === 1 || createMutation.isPending}
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>

            {step < 6 ? (
              <Button variant="gold" size="md" onClick={handleNext}>
                Avançar
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="blood"
                size="lg"
                onClick={handleAwakenSubmit}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Despertando...
                  </>
                ) : (
                  <>
                    <Droplets className="h-4 w-4" />
                    Despertar em Nocturna
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
