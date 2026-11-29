import React, { useEffect, useState, useRef } from 'react';
import {
  Briefcase,
  CalendarHeart,
  Coins,
  Flame,
  Hand,
  Heart,
  Home,
  IceCream,
  Lock,
  MessageCircleHeart,
  Smile,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  CityResident,
  CityResidentSocialActionId,
  CityResidentSocialTone,
  HouseTier,
  IceCreamMenuItem,
  ParkOutingMode,
  ResidentLocationStatus,
} from '../types/game';
import {
  canInviteResidentForOuting,
  canUseSocialAction,
  getCohabitationStatus,
  getComplementaryBonds,
  getFriendshipStage,
  getHostilityStage,
  getRelationshipTierLabel,
  getResidentStatusLabel,
  getRomanceStage,
  ICE_CREAM_CART_META,
  ICE_CREAM_MENU,
  RESIDENT_SOCIAL_ACTIONS,
  WEEKDAY_NAMES_PT,
} from '../services/cityResidents';
import { drawPetResident } from '../world/canvasRenderer';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

interface ResidentPortraitProps {
  resident: CityResident;
  isVendorOnDuty: boolean;
  size?: number;
}

export const ResidentPortrait: React.FC<ResidentPortraitProps> = ({
  resident,
  isVendorOnDuty,
  size = 64,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const px = Math.round(size * dpr);
    if (canvas.width !== px || canvas.height !== px) {
      canvas.width = px;
      canvas.height = px;
    }
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);
    const portraitScale = (size / 60) * 0.89;
    drawPetResident({
      ctx,
      x: size / 2,
      y: size * 0.59,
      appearance: resident.appearance,
      isVendorOnDuty,
      timeSec: 0.4,
      scale: portraitScale,
      lookX: 0,
      lookY: 0.35,
    });
    ctx.restore();
  }, [resident, isVendorOnDuty, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="block pointer-events-none"
      aria-hidden="true"
    />
  );
};

export interface ParkResidentModalProps {
  isOpen: boolean;
  mode: 'resident' | 'cart_closed';
  resident: CityResident | null;
  status: ResidentLocationStatus | null;
  initialShowMenu?: boolean;
  petName: string;
  coins: number;
  isWorking: boolean;
  houseTier: HouseTier;
  adultMode: boolean;
  isOnOutingWithThisResident?: boolean;
  onClose: () => void;
  onGreet: (residentId: string) => {
    ok: boolean;
    speechLine: string;
    firstContact: boolean;
  };
  onSocialAction: (
    residentId: string,
    actionId: CityResidentSocialActionId
  ) => {
    ok: boolean;
    message: string;
    speechLine: string;
    tone: CityResidentSocialTone;
  };
  onInviteOuting: (
    residentId: string,
    mode: ParkOutingMode
  ) => {
    ok: boolean;
    message: string;
  };
  onBuyIceCream: (
    residentId: string,
    item: IceCreamMenuItem
  ) => {
    ok: boolean;
    message: string;
    speechLine?: string;
  };
}

const TONE_TABS: Array<{
  id: CityResidentSocialTone;
  label: string;
  emoji: string;
  activeCls: string;
}> = [
  {
    id: 'friendly',
    label: 'Amigável',
    emoji: '💛',
    activeCls: 'bg-emerald-700 text-white',
  },
  {
    id: 'funny',
    label: 'Engraçado',
    emoji: '😂',
    activeCls: 'bg-amber-600 text-white',
  },
  {
    id: 'romantic',
    label: 'Romântico',
    emoji: '💘',
    activeCls: 'bg-pink-600 text-white',
  },
  {
    id: 'hostile',
    label: 'Hostil',
    emoji: '💢',
    activeCls: 'bg-rose-700 text-white',
  },
];

const BOND_TONE_CLASSES = {
  sky: 'bg-sky-50 border-sky-200 text-sky-900',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  amber: 'bg-amber-50 border-amber-200 text-amber-900',
  rose: 'bg-rose-50 border-rose-200 text-rose-900',
} as const;

export const ParkResidentModal: React.FC<ParkResidentModalProps> = ({
  isOpen,
  mode,
  resident,
  status,
  initialShowMenu = false,
  petName,
  coins,
  isWorking,
  houseTier,
  adultMode,
  isOnOutingWithThisResident = false,
  onClose,
  onGreet,
  onSocialAction,
  onInviteOuting,
  onBuyIceCream,
}) => {
  const [activeView, setActiveView] = useState<'profile' | 'menu'>(
    initialShowMenu ? 'menu' : 'profile'
  );
  const [socialTone, setSocialTone] = useState<CityResidentSocialTone>('friendly');
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    text: string;
    tone: 'ok' | 'warn';
  } | null>(null);

  const { guard } = useMenuOpenGuard(
    isOpen,
    750,
    `${mode}:${resident?.id ?? ''}:${initialShowMenu ? 'menu' : 'profile'}`
  );

  useEffect(() => {
    if (!isOpen) {
      setSpeechBubble(null);
      setFeedbackBanner(null);
      return;
    }
    setActiveView(
      initialShowMenu && status === 'at_cart' ? 'menu' : 'profile'
    );
    setSocialTone('friendly');
    setSpeechBubble(null);
    setFeedbackBanner(null);
  }, [isOpen, resident?.id, initialShowMenu, status]);

  if (!isOpen || !resident) return null;

  const effectiveStatus: ResidentLocationStatus = status ?? 'at_home';
  const isVendorAtCart = effectiveStatus === 'at_cart' && resident.role === 'sorveteiro';
  const isPresentInPark =
    effectiveStatus === 'at_cart' ||
    effectiveStatus === 'strolling_park' ||
    isOnOutingWithThisResident;
  const dayOffLabel = WEEKDAY_NAMES_PT[resident.dayOffWeekday];
  const currentWeekday = new Date().getDay();
  const isDayOffToday = currentWeekday === resident.dayOffWeekday;

  if (mode === 'cart_closed') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de Sorvetes Fechado"
        onClick={guard((e) => {
          if (e.target === e.currentTarget) onClose();
        })}
      >
        <div className="w-full max-w-md bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden">
          <div className="px-5 py-4 bg-[#F5EFE6] border-b border-[#E5DDD0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-pink-100 border border-pink-200 flex items-center justify-center text-xl">
                🍦
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-[#2B2520]">
                  {ICE_CREAM_CART_META.title}
                </h2>
                <p className="text-[11px] text-[#6C6054]">
                  Atendimento fechado no momento
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={guard(onClose)}
              aria-label="Fechar"
              className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-4 text-xs text-[#4C4239]">
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
              <div className="font-bold text-amber-950 text-sm">
                {isDayOffToday
                  ? `🏖️ Folga semanal de ${resident.name} hoje!`
                  : '⏰ Carrinho fora do horário de atendimento'}
              </div>
              <p className="leading-relaxed text-amber-900">
                {isDayOffToday
                  ? `${resident.name} (sorveteiro deste bairro) tira folga toda ${dayOffLabel}. Volte em outro dia entre 09:00 e 18:00!`
                  : `${resident.name} atende neste carrinho diariamente das 09:00 às 18:00, exceto às ${dayOffLabel}s.`}
              </p>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E5DDD0]">
              <div className="w-14 h-14 rounded-2xl bg-[#F5EFE6] border border-[#E5DDD0] flex items-center justify-center shrink-0">
                <ResidentPortrait resident={resident} isVendorOnDuty={false} size={52} />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[#2B2520] text-sm truncate">
                  {resident.name}
                </div>
                <div className="text-[11px] text-[#6C6054]">
                  Sorveteiro do Parque · Folga: {dayOffLabel}
                </div>
                <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                  {effectiveStatus === 'strolling_park'
                    ? '🌳 Está passeando pelo parque agora!'
                    : '🏠 Aproveitando o descanso fora do expediente.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={guard(onClose)}
              className="w-full py-2.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] font-bold text-xs hover:bg-[#3D352E] cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      </div>
    );
  }

  const friendshipStage = getFriendshipStage(resident);
  const romanceStage = getRomanceStage(resident);
  const hostilityStage = getHostilityStage(resident);
  const complementaryBonds = getComplementaryBonds(resident);
  const cohabStatus = getCohabitationStatus(resident, houseTier);
  const outingCheck = canInviteResidentForOuting(
    resident,
    effectiveStatus,
    'outing',
    isWorking
  );
  const dateCheck = canInviteResidentForOuting(
    resident,
    effectiveStatus,
    'date',
    isWorking
  );

  const handleGreetClick = () => {
    const res = onGreet(resident.id);
    setSpeechBubble(res.speechLine);
    setFeedbackBanner({
      text: res.firstContact
        ? `✨ Primeiro contato registrado com ${resident.name}! Ações sociais desbloqueadas.`
        : `👋 Você e ${petName} cumprimentaram ${resident.name}!`,
      tone: 'ok',
    });
  };

  const handleSocialClick = (actionId: CityResidentSocialActionId) => {
    const res = onSocialAction(resident.id, actionId);
    setSpeechBubble(res.speechLine);
    setFeedbackBanner({
      text: res.message,
      tone: res.ok && res.tone !== 'hostile' ? 'ok' : 'warn',
    });
  };

  const handleInviteClick = (inviteMode: ParkOutingMode) => {
    const res = onInviteOuting(resident.id, inviteMode);
    if (!res.ok) {
      setFeedbackBanner({
        text: res.message,
        tone: 'warn',
      });
    }
  };

  const handleBuyClick = (item: IceCreamMenuItem) => {
    const res = onBuyIceCream(resident.id, item);
    if (res.speechLine) setSpeechBubble(res.speechLine);
    setFeedbackBanner({
      text: res.message,
      tone: res.ok ? 'ok' : 'warn',
    });
  };

  const actionsForTone = RESIDENT_SOCIAL_ACTIONS.filter((a) => a.tone === socialTone);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha de ${resident.name}`}
      onClick={guard((e) => {
        if (e.target === e.currentTarget) onClose();
      })}
    >
      <div className="w-full max-w-xl max-h-[92dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#F5EFE6] border-b border-[#E5DDD0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-white border border-[#DFD5C5] flex items-center justify-center shrink-0 shadow-xs">
              <ResidentPortrait
                resident={resident}
                isVendorOnDuty={isVendorAtCart}
                size={60}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="font-display font-bold text-lg text-[#2B2520] truncate">
                  {resident.name}
                </h2>
                <span className="px-2 py-0.5 rounded-lg text-[10.5px] font-bold bg-[#E9E0D1] text-[#4C4239]">
                  🐾 {resident.appearance.speciesLabel} ·{' '}
                  {resident.gender === 'feminino' ? 'Vizinha' : 'Vizinho'}
                </span>
                {resident.role === 'sorveteiro' && (
                  <span className="px-2 py-0.5 rounded-lg text-[10.5px] font-bold bg-pink-100 text-pink-800 border border-pink-200">
                    🍦 Sorveteiro
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C5044] mt-0.5 truncate">
                {isOnOutingWithThisResident
                  ? '🌟 Em passeio / encontro no Parque com você!'
                  : getResidentStatusLabel(resident, effectiveStatus)}
              </p>
              <p className="text-[11px] text-[#7A6E61] mt-0.5">
                Folga: <strong>{dayOffLabel}</strong> ·{' '}
                <span className="text-emerald-800 font-semibold">
                  {getRelationshipTierLabel(resident)}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={guard(onClose)}
            aria-label="Fechar"
            className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/70 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs when vendor is on duty at cart */}
        {isVendorAtCart && (
          <div className="px-5 pt-2.5 pb-2 bg-[#FAF7F2] border-b border-[#EFE8DC] flex items-center gap-2">
            <button
              type="button"
              onClick={guard(() => setActiveView('profile'))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                activeView === 'profile'
                  ? 'bg-[#2B2520] text-[#FAF7F2]'
                  : 'bg-[#EFE8DC] text-[#5C5044] hover:bg-[#E5DDD0]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Ficha &amp; Social
            </button>
            <button
              type="button"
              onClick={guard(() => setActiveView('menu'))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                activeView === 'menu'
                  ? 'bg-pink-600 text-white shadow-xs'
                  : 'bg-pink-50 text-pink-900 border border-pink-200 hover:bg-pink-100'
              }`}
            >
              <IceCream className="w-3.5 h-3.5" />
              Cardápio do Carrinho
            </button>
            <div className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-amber-800 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              {coins}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {speechBubble && (
            <div className="p-3.5 rounded-2xl bg-white border-2 border-[#DFD5C5] shadow-xs text-xs text-[#2B2520] leading-relaxed">
              <span className="font-bold text-emerald-800">{resident.name}: </span>
              “{speechBubble}”
            </div>
          )}

          {feedbackBanner && (
            <div
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                feedbackBanner.tone === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {feedbackBanner.text}
            </div>
          )}

          {activeView === 'profile' ? (
            <>
              {/* 1. Eixos Principais de Relacionamento (Estilo The Sims) */}
              <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2B2520] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Relacionamento (Estilo The Sims)
                  </span>
                  <span className="text-[11px] font-semibold text-[#6C6054]">
                    {resident.hasMet
                      ? `${resident.greetCount} cumpr. · ${(resident.socialStats?.outingCount ?? 0) + (resident.socialStats?.dateCount ?? 0)} saídas`
                      : 'Ainda não apresentados'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {/* Amizade */}
                  <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8DC] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-900 inline-flex items-center gap-1.5">
                        <Smile className="w-3.5 h-3.5 text-emerald-700" />
                        Amizade · {friendshipStage.emoji} {friendshipStage.label}
                      </span>
                      <span className="font-bold text-[#2B2520] tabular-nums">
                        {resident.relationship.friendship}/100
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${resident.relationship.friendship}%` }}
                      />
                    </div>
                  </div>

                  {/* Romance */}
                  <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8DC] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-pink-900 inline-flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-pink-600" />
                        Romance · {romanceStage.emoji} {romanceStage.label}
                      </span>
                      <span className="font-bold text-[#2B2520] tabular-nums">
                        {resident.relationship.romance}/100
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-pink-100 overflow-hidden">
                      <div
                        className="h-full bg-pink-500 rounded-full transition-all duration-300"
                        style={{ width: `${resident.relationship.romance}%` }}
                      />
                    </div>
                    <div className="pt-0.5 flex items-center gap-1.5 text-[10.5px] text-[#5C5044]">
                      <Home className="w-3 h-3 text-amber-700 shrink-0" />
                      <span>{cohabStatus.statusLabel}</span>
                    </div>
                  </div>

                  {/* Negativo / Hostilidade */}
                  <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EFE8DC] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-rose-900 inline-flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-rose-600" />
                        Negativo / Hostilidade · {hostilityStage.emoji} {hostilityStage.label}
                      </span>
                      <span className="font-bold text-[#2B2520] tabular-nums">
                        {resident.relationship.hostility}/100
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-rose-100 overflow-hidden">
                      <div
                        className="h-full bg-rose-600 rounded-full transition-all duration-300"
                        style={{ width: `${resident.relationship.hostility}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Vínculos Complementares Dinâmicos */}
                <div className="pt-1 border-t border-[#EFE8DC] space-y-2">
                  <div className="text-[11.5px] font-bold text-[#2B2520] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-sky-700" />
                    Vínculos Complementares Dinâmicos
                  </div>
                  {complementaryBonds.length === 0 ? (
                    <p className="text-[11px] text-[#7A6E61] leading-snug">
                      Nenhum vínculo complementar ativo ainda. Conversas de trabalho/bico, desabafos, passeios, brincadeiras competitivas ou rixas desbloqueiam rótulos especiais aqui.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {complementaryBonds.map((bond) => (
                        <div
                          key={bond.id}
                          className={`px-2.5 py-2 rounded-xl border text-[11px] ${BOND_TONE_CLASSES[bond.tone]}`}
                        >
                          <div className="font-bold">
                            {bond.emoji} {bond.label}
                          </div>
                          <div className="text-[10px] opacity-85 mt-0.5 leading-snug">
                            {bond.description}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Convites para Sair / Rolê e Encontro */}
              {resident.hasMet && (
                <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2B2520] flex items-center gap-1.5">
                      <CalendarHeart className="w-4 h-4 text-pink-600" />
                      Convites para o Parque Municipal
                    </span>
                    {isOnOutingWithThisResident && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10.5px] font-bold">
                        Em passeio agora
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={guard(() => handleInviteClick('outing'))}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-colors cursor-pointer ${
                        outingCheck.ok && !isOnOutingWithThisResident
                          ? 'bg-emerald-700 border-emerald-800 text-white hover:bg-emerald-800 shadow-xs'
                          : 'bg-[#FAF7F2] border-[#DFD5C5] text-[#6C6054] hover:bg-[#EFE8DC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span>🎉 Convidar para Sair / Rolê</span>
                        {!outingCheck.ok && <Lock className="w-3.5 h-3.5 shrink-0" />}
                      </div>
                      <div className="text-[10px] font-normal opacity-90 mt-0.5">
                        {isOnOutingWithThisResident
                          ? 'Já está no parque com você'
                          : outingCheck.ok
                            ? 'Ir ao parque tomar sorvete, trilha ou bancos'
                            : 'Requer Colega (Amizade ≥ 25)'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={guard(() => handleInviteClick('date'))}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition-colors cursor-pointer ${
                        dateCheck.ok && !isOnOutingWithThisResident
                          ? 'bg-pink-600 border-pink-700 text-white hover:bg-pink-700 shadow-xs'
                          : 'bg-[#FAF7F2] border-[#DFD5C5] text-[#6C6054] hover:bg-[#EFE8DC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span>💘 Convidar para Encontro</span>
                        {!dateCheck.ok && <Lock className="w-3.5 h-3.5 shrink-0" />}
                      </div>
                      <div className="text-[10px] font-normal opacity-90 mt-0.5">
                        {isOnOutingWithThisResident
                          ? 'Já está no parque com você'
                          : dateCheck.ok
                            ? 'Encontro romântico no Parque Municipal'
                            : 'Requer Paquera (Romance ≥ 10)'}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* 4. Ações Sociais Contextualizadas */}
              <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#2B2520] flex items-center gap-1.5">
                    <MessageCircleHeart className="w-4 h-4 text-emerald-700" />
                    Interações Sociais
                  </span>
                  {adultMode && (
                    <span className="px-2 py-0.5 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 text-[10px] font-bold">
                      Modo +18 integrado
                    </span>
                  )}
                </div>

                {!isPresentInPark ? (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
                    <Briefcase className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                    <span>
                      {resident.name} não está perto de você agora (
                      {effectiveStatus === 'working'
                        ? 'em turno de trabalho'
                        : 'descansando em casa'}
                      ). Encontre-o(a) no Parque ou use os botões de convite acima quando estiver livre!
                    </span>
                  </div>
                ) : !resident.hasMet ? (
                  <button
                    type="button"
                    onClick={guard(handleGreetClick)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 shadow-xs cursor-pointer"
                  >
                    <Hand className="w-4 h-4" />
                    👋 Cumprimentar (1º Contato)
                  </button>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={guard(handleGreetClick)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 shadow-xs cursor-pointer"
                      >
                        <Hand className="w-3.5 h-3.5" />
                        👋 Cumprimentar
                      </button>

                      {isVendorAtCart && (
                        <button
                          type="button"
                          onClick={guard(() => setActiveView('menu'))}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-pink-600 text-white text-xs font-bold hover:bg-pink-700 shadow-xs cursor-pointer"
                        >
                          <IceCream className="w-3.5 h-3.5" />
                          Ver Sorvetes
                        </button>
                      )}
                    </div>

                    {/* Tone selector tabs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                      {TONE_TABS.map((tab) => {
                        const active = socialTone === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={guard(() => setSocialTone(tab.id))}
                            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                              active
                                ? tab.activeCls
                                : 'bg-[#EFE8DC] text-[#4C4239] hover:bg-[#E5DDD0]'
                            }`}
                          >
                            {tab.emoji} {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Actions list for selected tone */}
                    <div className="grid grid-cols-1 gap-1.5">
                      {actionsForTone.map((act) => {
                        const check = canUseSocialAction(resident, act);
                        return (
                          <button
                            key={act.id}
                            type="button"
                            onClick={guard(() => handleSocialClick(act.id))}
                            className={`w-full px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                              check.allowed
                                ? socialTone === 'hostile'
                                  ? 'bg-rose-50/70 border-rose-200 hover:bg-rose-100 text-rose-950'
                                  : socialTone === 'romantic'
                                    ? 'bg-pink-50/70 border-pink-200 hover:bg-pink-100 text-pink-950'
                                    : socialTone === 'funny'
                                      ? 'bg-amber-50/70 border-amber-200 hover:bg-amber-100 text-amber-950'
                                      : 'bg-[#FAF7F2] border-[#DFD5C5] hover:bg-[#EFE8DC] text-[#2B2520]'
                                : 'bg-[#FAF7F2] border-[#E5DDD0] text-[#8C7E70] opacity-80'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold">
                                {act.emoji} {act.label}
                              </div>
                              <div className="text-[10.5px] opacity-85 truncate">
                                {check.allowed ? act.description : check.reason}
                              </div>
                            </div>
                            {!check.allowed && <Lock className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* 5. Histórico de Interações */}
              <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-2">
                <div className="text-xs font-bold text-[#2B2520]">
                  Histórico de Interações
                </div>
                {resident.interactionHistory.length === 0 ? (
                  <p className="text-[11px] text-[#7A6E61]">
                    Vocês ainda não conversaram com {resident.name}. Toque em “Cumprimentar” quando encontrá-lo(a) no parque!
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {resident.interactionHistory.slice(0, 12).map((rec) => (
                      <li
                        key={rec.id}
                        className="text-[11px] text-[#4C4239] bg-[#FAF7F2] border border-[#EFE8DC] rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{rec.summary}</span>
                        <span className="text-[10px] text-[#8C7E70] shrink-0 tabular-nums">
                          {new Intl.DateTimeFormat('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          }).format(new Date(rec.timestamp))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            /* Ice Cream Cart Menu */
            <div className="space-y-3">
              {isWorking && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    {petName} está em turno no trabalho. Você pode consultar o cardápio, mas compras estão bloqueadas durante o expediente!
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                {ICE_CREAM_MENU.map((item) => {
                  const canAfford = coins >= item.price;
                  const disabled = isWorking || !canAfford;
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#E5DDD0] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-lg">{item.emoji}</span>
                          <span className="font-bold text-sm text-[#2B2520]">
                            {item.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6C6054] mt-0.5 leading-snug">
                          {item.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10.5px] font-semibold text-emerald-800">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                            +{item.hungerGain}🍖
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-800">
                            +{item.mentalGain}🎉
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800">
                            +{item.happinessGain}✨ Felicidade
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={disabled}
                        aria-disabled={disabled}
                        title={
                          isWorking
                            ? 'Não é possível concluir compras durante o expediente/turno'
                            : !canAfford
                              ? 'Moedas insuficientes'
                              : `Comprar ${item.name}`
                        }
                        onClick={guard(() => handleBuyClick(item))}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                          isWorking
                            ? 'bg-amber-100 text-amber-900 border border-amber-300 opacity-75 cursor-not-allowed'
                            : !canAfford
                              ? 'bg-[#EFE8DC] text-[#9A8E82] cursor-not-allowed'
                              : 'bg-pink-600 text-white hover:bg-pink-700 shadow-xs'
                        }`}
                      >
                        {isWorking ? '🔒 Turno' : `🪙 ${item.price}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
