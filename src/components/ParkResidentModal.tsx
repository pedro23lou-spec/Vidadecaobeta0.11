import React, { useEffect, useRef, useState } from 'react';
import { Coins, Hand, IceCream, Lock, Sparkles, UserCheck, X } from 'lucide-react';
import type {
  CityResident,
  IceCreamMenuItem,
  ResidentLocationStatus,
} from '../types/game';
import {
  getRelationshipTierLabel,
  getResidentStatusLabel,
  ICE_CREAM_CART_META,
  ICE_CREAM_MENU,
  WEEKDAY_NAMES_PT,
} from '../services/cityResidents';
import { drawPetResident } from '../world/canvasRenderer';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

interface ResidentPortraitProps {
  resident: CityResident;
  isVendorOnDuty: boolean;
  size?: number;
}

const ResidentPortrait: React.FC<ResidentPortraitProps> = ({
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
  onClose: () => void;
  onGreet: (residentId: string) => {
    ok: boolean;
    speechLine: string;
    firstContact: boolean;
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

export const ParkResidentModal: React.FC<ParkResidentModalProps> = ({
  isOpen,
  mode,
  resident,
  status,
  initialShowMenu = false,
  petName,
  coins,
  isWorking,
  onClose,
  onGreet,
  onBuyIceCream,
}) => {
  const [activeView, setActiveView] = useState<'profile' | 'menu'>(
    initialShowMenu ? 'menu' : 'profile'
  );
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
    setSpeechBubble(null);
    setFeedbackBanner(null);
  }, [isOpen, resident?.id, initialShowMenu, status]);

  if (!isOpen || !resident) return null;

  const isVendorAtCart = status === 'at_cart' && resident.role === 'sorveteiro';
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
                  {status === 'strolling_park'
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

  const handleGreetClick = () => {
    const res = onGreet(resident.id);
    setSpeechBubble(res.speechLine);
    setFeedbackBanner({
      text: res.firstContact
        ? `✨ Primeiro contato registrado com ${resident.name}!`
        : `👋 Você e ${petName} cumprimentaram ${resident.name}!`,
      tone: 'ok',
    });
  };

  const handleBuyClick = (item: IceCreamMenuItem) => {
    const res = onBuyIceCream(resident.id, item);
    if (res.speechLine) setSpeechBubble(res.speechLine);
    setFeedbackBanner({
      text: res.message,
      tone: res.ok ? 'ok' : 'warn',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Conversar com ${resident.name}`}
      onClick={guard((e) => {
        if (e.target === e.currentTarget) onClose();
      })}
    >
      <div className="w-full max-w-lg max-h-[90dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F5EFE6] border-b border-[#E5DDD0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-white border border-[#DFD5C5] flex items-center justify-center shrink-0 shadow-xs">
              <ResidentPortrait
                resident={resident}
                isVendorOnDuty={isVendorAtCart}
                size={60}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-bold text-lg text-[#2B2520] truncate">
                  {resident.name}
                </h2>
                <span className="px-2 py-0.5 rounded-lg text-[10.5px] font-bold bg-[#E9E0D1] text-[#4C4239]">
                  🐾 {resident.appearance.speciesLabel} · {resident.gender === 'feminino' ? 'Vizinha' : 'Vizinho'}
                </span>
                {resident.role === 'sorveteiro' && (
                  <span className="px-2 py-0.5 rounded-lg text-[10.5px] font-bold bg-pink-100 text-pink-800 border border-pink-200">
                    🍦 Sorveteiro
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C5044] mt-0.5 truncate">
                {status ? getResidentStatusLabel(resident, status) : ''}
              </p>
              <p className="text-[11px] text-[#7A6E61] mt-0.5">
                Folga semanal: <strong>{dayOffLabel}</strong> ·{' '}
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
          <div className="px-5 pt-3 pb-2 bg-[#FAF7F2] border-b border-[#EFE8DC] flex items-center gap-2">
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
              Morador &amp; Cumprimentar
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
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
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
              {/* Relationship & Contact Card */}
              <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2B2520] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Vínculo &amp; Ficha Social
                  </span>
                  <span className="text-[11px] font-semibold text-[#6C6054]">
                    {resident.hasMet
                      ? `${resident.greetCount} cumpr. · ${resident.iceCreamsBought} sorv.`
                      : 'Primeiro encontro disponível'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-[#FAF7F2] border border-[#EFE8DC]">
                    <div className="text-[10.5px] text-[#6C6054]">Amizade</div>
                    <div className="text-sm font-bold text-[#2B2520] tabular-nums">
                      {resident.relationship.friendship}/100
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-[#FAF7F2] border border-[#EFE8DC]">
                    <div className="text-[10.5px] text-[#6C6054]">Simpatia</div>
                    <div className="text-sm font-bold text-[#2B2520] tabular-nums">
                      {resident.relationship.sympathy}/100
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-[#FAF7F2] border border-[#EFE8DC]">
                    <div className="text-[10.5px] text-[#6C6054]">Confiança</div>
                    <div className="text-sm font-bold text-[#2B2520] tabular-nums">
                      {resident.relationship.trust}/100
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={guard(handleGreetClick)}
                    className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 shadow-xs cursor-pointer"
                  >
                    <Hand className="w-4 h-4" />
                    {resident.hasMet ? '👋 Cumprimentar' : '👋 Cumprimentar (1º Contato)'}
                  </button>

                  {isVendorAtCart && (
                    <button
                      type="button"
                      onClick={guard(() => setActiveView('menu'))}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-pink-600 text-white text-xs font-bold hover:bg-pink-700 shadow-xs cursor-pointer"
                    >
                      <IceCream className="w-4 h-4" />
                      Ver Sorvetes
                    </button>
                  )}
                </div>
              </div>

              {/* Recent Interaction History */}
              <div className="p-4 rounded-2xl bg-white border border-[#E5DDD0] space-y-2">
                <div className="text-xs font-bold text-[#2B2520]">
                  Histórico de Interações
                </div>
                {resident.interactionHistory.length === 0 ? (
                  <p className="text-[11px] text-[#7A6E61]">
                    Vocês ainda não conversaram com {resident.name}. Toque em “Cumprimentar” para registrar o primeiro contato!
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {resident.interactionHistory.slice(0, 6).map((rec) => (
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
