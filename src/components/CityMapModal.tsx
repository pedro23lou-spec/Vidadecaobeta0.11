import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Home,
  Lock,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import {
  CITY_HOUSES,
  CITY_LANDMARKS,
  WORK_CONTEXT_META,
  type CityHouse,
  type CityLandmark,
  type CityWorkContext,
} from '../world/cityData';
import type {
  AccessoryStyle,
  CityResident,
  CityResidentSocialActionId,
  CityResidentSocialTone,
  HouseTier,
  IceCreamMenuItem,
  ParkOutingMode,
  PetAppearance,
  Vec2,
} from '../types/game';
import {
  getComplementaryBonds,
  getRelationshipTierLabel,
  getResidentParkStatus,
  getResidentStatusLabel,
  isVendorOnCartSchedule,
} from '../services/cityResidents';
import type { ShopTab, StoreVenue } from './ShopModal';
import { ParkResidentModal, ResidentPortrait } from './ParkResidentModal';
import { PetPortrait } from './PetPortrait';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';

export type CityPlaceId =
  | 'home'
  | 'mercado'
  | 'loja_moveis'
  | 'parque'
  | 'prefeitura'
  | 'laboratorio'
  | 'bairro';

interface CityMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  petName: string;
  petAppearance: PetAppearance;
  equippedAccessory?: AccessoryStyle;
  isWorking: boolean;
  hasGardeningKit: boolean;
  hasFishingKit: boolean;
  houseTier: HouseTier;
  adultMode: boolean;
  coins: number;
  residents: CityResident[];
  activeOutingResidentId?: string | null;
  onSyncResidentWindows?: () => void;
  onGreetResident: (residentId: string) => {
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
  initialPetPos?: Vec2;
  onPetMapPosChange?: (pos: Vec2, placeId: CityPlaceId) => void;
  onGoHome: () => void;
  onEnterPark: () => void;
  onOpenShop: (venue: StoreVenue, tab: ShopTab) => void;
  onOpenWorkContext: (context: CityWorkContext) => void;
}

type WalkAction =
  | { kind: 'home'; label: string; doorX: number; doorY: number }
  | { kind: 'park'; label: string; doorX: number; doorY: number }
  | { kind: 'mercado'; label: string; doorX: number; doorY: number }
  | { kind: 'loja_moveis'; label: string; doorX: number; doorY: number }
  | {
      kind: 'work';
      label: string;
      doorX: number;
      doorY: number;
      workContext: Exclude<CityWorkContext, 'all'>;
    }
  | { kind: 'house'; label: string; doorX: number; doorY: number; house: CityHouse };

const PLAYER_HOME = CITY_HOUSES[0];
const SIDEWALK_CORRIDORS = [184, 326, 378] as const;
const CROSSWALK_CENTERS = [64, 244, 417, 610, 777, 904] as const;
const MAP_WALK_SPEED_PX_PER_SEC = 270;

function nearestCorridorY(y: number): number {
  let best: number = SIDEWALK_CORRIDORS[0];
  let bestDist = Infinity;
  for (const cy of SIDEWALK_CORRIDORS) {
    const d = Math.abs(y - cy);
    if (d < bestDist) {
      bestDist = d;
      best = cy;
    }
  }
  return best;
}

function buildCityWalkPath(from: Vec2, targetX: number, targetY: number): Vec2[] {
  const startY = nearestCorridorY(from.y);
  const endY = nearestCorridorY(targetY);
  const points: Vec2[] = [];

  const pushPoint = (x: number, y: number) => {
    const prev = points[points.length - 1] ?? from;
    if (Math.hypot(prev.x - x, prev.y - y) > 2) {
      points.push({ x, y });
    }
  };

  if (Math.abs(from.y - startY) > 2) {
    pushPoint(from.x, startY);
  }

  if (startY !== endY) {
    // Pick crosswalk minimizing total horizontal travel across the avenue
    let bestCx: number = CROSSWALK_CENTERS[0];
    let bestCost = Infinity;
    for (const cx of CROSSWALK_CENTERS) {
      const cost = Math.abs(from.x - cx) + Math.abs(targetX - cx);
      if (cost < bestCost) {
        bestCost = cost;
        bestCx = cx;
      }
    }
    pushPoint(bestCx, startY);
    pushPoint(bestCx, endY);
  }

  pushPoint(targetX, endY);
  pushPoint(targetX, targetY);
  return points;
}

const TREE_SPOTS: Array<{ x: number; y: number; scale?: number }> = [
  { x: 58, y: 118, scale: 1 },
  { x: 200, y: 122, scale: 0.9 },
  { x: 340, y: 118, scale: 0.95 },
  { x: 480, y: 122, scale: 0.9 },
  { x: 620, y: 116, scale: 1 },
  { x: 780, y: 112, scale: 1.05 },
  { x: 878, y: 125, scale: 0.95 },
  { x: 58, y: 445, scale: 0.95 },
  { x: 200, y: 446, scale: 0.9 },
  { x: 340, y: 448, scale: 0.9 },
  { x: 480, y: 446, scale: 0.95 },
  { x: 620, y: 448, scale: 0.9 },
  { x: 785, y: 448, scale: 1.05 },
  { x: 878, y: 442, scale: 0.95 },
];

const LAMP_SPOTS: Array<{ x: number; y: number }> = [
  { x: 96, y: 208 },
  { x: 245, y: 208 },
  { x: 430, y: 208 },
  { x: 615, y: 208 },
  { x: 790, y: 208 },
  { x: 96, y: 356 },
  { x: 245, y: 356 },
  { x: 430, y: 356 },
  { x: 615, y: 356 },
  { x: 790, y: 356 },
];

function renderLandmarkBuilding(lm: CityLandmark, isWalkingHere: boolean) {
  switch (lm.id) {
    case 'mercado':
      return (
        <g filter="url(#cardShadow)">
          {/* Target glow if walking here */}
          {isWalkingHere && (
            <rect
              x="-66"
              y="-48"
              width="132"
              height="94"
              rx="10"
              fill="none"
              stroke="#16A34A"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
          )}
          {/* Sidewalk entrance mat */}
          <rect x="-18" y="34" width="36" height="10" rx="2" fill="#D1FAE5" stroke="#86EFAC" strokeWidth="1" />
          {/* Main Grocery Store Body */}
          <rect x="-58" y="-26" width="116" height="60" rx="4" fill="#FFFBEB" stroke="#166534" strokeWidth="2" />
          {/* Brick lower dado */}
          <rect x="-58" y="18" width="116" height="16" rx="2" fill="#BBF7D0" stroke="#166534" strokeWidth="1.5" />
          {/* Rooftop parapet & billboard sign */}
          <rect x="-61" y="-36" width="122" height="12" rx="3" fill="#15803D" stroke="#14532D" strokeWidth="1.8" />
          <rect x="-38" y="-45" width="76" height="13" rx="3" fill="#FFFFFF" stroke="#15803D" strokeWidth="1.8" />
          <text x="0" y="-35.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#15803D" letterSpacing="0.6">
            MERCADINHO
          </text>
          {/* Green & white striped awning (Toldo) */}
          {[-56, -42, -28, -14, 0, 14, 28, 42].map((ax, i) => (
            <rect
              key={ax}
              x={ax}
              y="-22"
              width="14"
              height="10"
              fill={i % 2 === 0 ? '#16A34A' : '#FFFFFF'}
              stroke="#14532D"
              strokeWidth="0.9"
            />
          ))}
          {/* Shopfront Display Windows */}
          <rect x="-50" y="-7" width="32" height="22" rx="2" fill="#BAE6FD" stroke="#166534" strokeWidth="1.5" />
          <rect x="18" y="-7" width="32" height="22" rx="2" fill="#BAE6FD" stroke="#166534" strokeWidth="1.5" />
          {/* Produce crates inside/outside */}
          <rect x="-47" y="10" width="12" height="7" rx="1.5" fill="#F97316" />
          <rect x="-33" y="10" width="12" height="7" rx="1.5" fill="#EF4444" />
          <rect x="21" y="10" width="12" height="7" rx="1.5" fill="#84CC16" />
          <rect x="35" y="10" width="12" height="7" rx="1.5" fill="#FACC15" />
          {/* Center Glass Double Doors */}
          <rect x="-12" y="-5" width="24" height="39" rx="2" fill="#14532D" />
          <rect x="-9" y="-2" width="8" height="24" rx="1" fill="#E0F2FE" />
          <rect x="1" y="-2" width="8" height="24" rx="1" fill="#E0F2FE" />
        </g>
      );

    case 'loja_moveis':
      return (
        <g filter="url(#cardShadow)">
          {isWalkingHere && (
            <rect
              x="-68"
              y="-48"
              width="136"
              height="94"
              rx="10"
              fill="none"
              stroke="#D97706"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
          )}
          <rect x="-18" y="34" width="36" height="10" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
          {/* Timber & cream showroom */}
          <rect x="-60" y="-28" width="120" height="62" rx="4" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          {/* Warm wooden fascia roof */}
          <polygon points="-66,-26 0,-44 66,-26" fill="#B45309" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          <rect x="-34" y="-36" width="68" height="12" rx="3" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.5" />
          <text x="0" y="-27" textAnchor="middle" fontSize="8" fontWeight="900" fill="#92400E" letterSpacing="0.5">
            MÓVEIS &amp; KITS
          </text>
          {/* Large Showroom Picture Windows with sofa & lamp silhouettes */}
          <rect x="-52" y="-14" width="35" height="32" rx="2" fill="#E0F2FE" stroke="#92400E" strokeWidth="1.6" />
          <rect x="-46" y="7" width="22" height="8" rx="2" fill="#D97706" />
          <rect x="-44" y="3" width="18" height="5" rx="1.5" fill="#F59E0B" />
          <rect x="17" y="-14" width="35" height="32" rx="2" fill="#E0F2FE" stroke="#92400E" strokeWidth="1.6" />
          {/* Lamp silhouette in right window */}
          <line x1="34" y1="15" x2="34" y2="1" stroke="#78350F" strokeWidth="2" />
          <polygon points="27,2 41,2 38,-6 30,-6" fill="#FBBF24" />
          {/* Center Wooden Entrance Door */}
          <rect x="-11" y="-8" width="22" height="42" rx="2" fill="#78350F" />
          <rect x="-8" y="-4" width="16" height="18" rx="1" fill="#BAE6FD" />
          <circle cx="6" cy="18" r="1.6" fill="#FDE047" />
        </g>
      );

    case 'parque':
      return (
        <g filter="url(#cardShadow)">
          {isWalkingHere && (
            <rect
              x="-86"
              y="-48"
              width="172"
              height="96"
              rx="14"
              fill="none"
              stroke="#059669"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
          )}
          {/* Park Grounds inside central plaza */}
          <rect x="-80" y="-40" width="160" height="76" rx="12" fill="#86EFAC" stroke="#16A34A" strokeWidth="2" />
          {/* Winding gravel walking path */}
          <path
            d="M -66 20 Q -20 -6 14 14 T 66 -8"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Pond & Arched Wooden Bridge */}
          <ellipse cx="-24" cy="-6" rx="26" ry="15" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="-32" y="-20" width="15" height="27" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.2" />
          {/* Wooden Park Bench */}
          <rect x="20" y="6" width="20" height="6" rx="1.5" fill="#92400E" />
          <line x1="23" y1="12" x2="23" y2="16" stroke="#451A03" strokeWidth="2" />
          <line x1="37" y1="12" x2="37" y2="16" stroke="#451A03" strokeWidth="2" />
          {/* Layered Park Trees & Bushes */}
          <circle cx="48" cy="-16" r="13" fill="#15803D" />
          <circle cx="59" cy="-10" r="10" fill="#22C55E" />
          <circle cx="-62" cy="-18" r="11" fill="#16A34A" />
          <circle cx="-52" cy="-12" r="8" fill="#4ADE80" />
          {/* Park Stone Archway Entrance at bottom */}
          <rect x="-26" y="20" width="8" height="18" rx="1.5" fill="#78716C" />
          <rect x="18" y="20" width="8" height="18" rx="1.5" fill="#78716C" />
          <path d="M -28 22 Q 0 5 28 22" fill="none" stroke="#57534E" strokeWidth="5" strokeLinecap="round" />
          <rect x="-24" y="10" width="48" height="11" rx="3" fill="#047857" />
          <text x="0" y="18" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF" letterSpacing="0.5">
            PARQUE
          </text>
        </g>
      );

    case 'prefeitura':
      return (
        <g filter="url(#cardShadow)">
          {isWalkingHere && (
            <rect
              x="-66"
              y="-54"
              width="132"
              height="100"
              rx="10"
              fill="none"
              stroke="#0284C7"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
          )}
          {/* Stone steps */}
          <rect x="-26" y="30" width="52" height="6" rx="1" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
          <rect x="-22" y="26" width="44" height="5" rx="1" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
          {/* Neoclassical Civic Facade */}
          <rect x="-56" y="-22" width="112" height="48" rx="3" fill="#F1F5F9" stroke="#0369A1" strokeWidth="2" />
          {/* Clock Tower Cupola */}
          <rect x="-18" y="-44" width="36" height="22" rx="2" fill="#E2E8F0" stroke="#0369A1" strokeWidth="1.8" />
          <polygon points="-22,-44 0,-56 22,-44" fill="#0284C7" stroke="#075985" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="0" cy="-34" r="6.5" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.5" />
          <line x1="0" y1="-34" x2="0" y2="-38" stroke="#0F172A" strokeWidth="1.2" />
          <line x1="0" y1="-34" x2="3.5" y2="-34" stroke="#0F172A" strokeWidth="1.2" />
          {/* Triangular Pediment */}
          <polygon points="-44,-20 0,-32 44,-20" fill="#0369A1" stroke="#075985" strokeWidth="1.5" strokeLinejoin="round" />
          {/* 4 White Columns */}
          {[-34, -18, 14, 30].map((cx) => (
            <rect key={cx} x={cx} y="-19" width="6" height="45" rx="1" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
          ))}
          {/* Arched side windows */}
          <rect x="-50" y="-12" width="11" height="18" rx="5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="1.3" />
          <rect x="39" y="-12" width="11" height="18" rx="5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="1.3" />
          {/* Civic Double Door */}
          <rect x="-10" y="0" width="20" height="26" rx="2" fill="#075985" />
          <line x1="0" y1="0" x2="0" y2="26" stroke="#BAE6FD" strokeWidth="1.2" />
        </g>
      );

    case 'laboratorio':
      return (
        <g filter="url(#cardShadow)">
          {isWalkingHere && (
            <rect
              x="-62"
              y="-52"
              width="124"
              height="98"
              rx="10"
              fill="none"
              stroke="#7C3AED"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
          )}
          <rect x="-18" y="34" width="36" height="8" rx="2" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="1" />
          {/* Rooftop Observatory Dome & Antenna */}
          <line x1="28" y1="-32" x2="28" y2="-48" stroke="#4C1D95" strokeWidth="2.2" />
          <circle cx="28" cy="-49" r="3" fill="#38BDF8" />
          <path d="M -22 -28 A 22 18 0 0 1 22 -28 Z" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1.8" />
          {/* Sleek Tech Lab Building */}
          <rect x="-52" y="-28" width="104" height="62" rx="5" fill="#F5F3FF" stroke="#5B21B6" strokeWidth="2" />
          {/* Top Accent Band */}
          <rect x="-52" y="-28" width="104" height="11" rx="3" fill="#6D28D9" />
          <text x="0" y="-19.5" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF" letterSpacing="0.7">
            LAB PESQUISA
          </text>
          {/* Glowing Glass Lab Strip Windows */}
          <rect x="-44" y="-11" width="88" height="16" rx="3" fill="#22D3EE" opacity="0.85" stroke="#4C1D95" strokeWidth="1.5" />
          <line x1="-15" y1="-11" x2="-15" y2="5" stroke="#4C1D95" strokeWidth="1.2" />
          <line x1="15" y1="-11" x2="15" y2="5" stroke="#4C1D95" strokeWidth="1.2" />
          {/* Lower Sliding Glass Entrance */}
          <rect x="-14" y="10" width="28" height="24" rx="2" fill="#1E1B4B" />
          <rect x="-11" y="12" width="10" height="21" rx="1" fill="#A5F3FC" />
          <rect x="1" y="12" width="10" height="21" rx="1" fill="#A5F3FC" />
        </g>
      );
  }
}

export const CityMapModal: React.FC<CityMapModalProps> = ({
  isOpen,
  onClose,
  petName,
  petAppearance,
  equippedAccessory,
  isWorking,
  hasGardeningKit,
  hasFishingKit,
  houseTier,
  adultMode,
  coins,
  residents,
  activeOutingResidentId = null,
  onSyncResidentWindows,
  onGreetResident,
  onSocialAction,
  onInviteOuting,
  onBuyIceCream,
  initialPetPos,
  onPetMapPosChange,
  onGoHome,
  onEnterPark,
  onOpenShop,
  onOpenWorkContext,
}) => {
  const [selectedHouse, setSelectedHouse] = useState<CityHouse | null>(null);
  const [arrivalMenu, setArrivalMenu] = useState<WalkAction | null>(null);
  const [contactsOpen, setContactsOpen] = useState(false);
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);

  const [petPos, setPetPos] = useState<Vec2>(() => initialPetPos ?? { x: PLAYER_HOME.doorX, y: PLAYER_HOME.doorY });
  const [walkingTarget, setWalkingTarget] = useState<WalkAction | null>(null);
  const [isWalking, setIsWalking] = useState(false);

  const { guard } = useMenuOpenGuard(isOpen);
  const { guard: guardHouseCard } = useMenuOpenGuard(
    isOpen && Boolean(selectedHouse),
    750,
    selectedHouse?.id ?? null
  );
  const { guard: guardArrivalMenu } = useMenuOpenGuard(
    isOpen && Boolean(arrivalMenu),
    750,
    arrivalMenu?.label ?? null
  );
  const { guard: guardContacts } = useMenuOpenGuard(
    isOpen && contactsOpen,
    750
  );

  const petPosRef = useRef<Vec2>(initialPetPos ?? { x: PLAYER_HOME.doorX, y: PLAYER_HOME.doorY });
  const waypointsRef = useRef<Vec2[]>([]);
  const pendingActionRef = useRef<WalkAction | null>(null);

  const onGoHomeRef = useRef(onGoHome);
  onGoHomeRef.current = onGoHome;
  const onEnterParkRef = useRef(onEnterPark);
  onEnterParkRef.current = onEnterPark;
  const onOpenShopRef = useRef(onOpenShop);
  onOpenShopRef.current = onOpenShop;
  const onOpenWorkContextRef = useRef(onOpenWorkContext);
  onOpenWorkContextRef.current = onOpenWorkContext;
  const onPetMapPosChangeRef = useRef(onPetMapPosChange);
  onPetMapPosChangeRef.current = onPetMapPosChange;
  const initialPetPosRef = useRef(initialPetPos);
  initialPetPosRef.current = initialPetPos;

  const resolvePlaceIdForAction = (action: WalkAction): CityPlaceId => {
    if (action.kind === 'home') return 'home';
    if (action.kind === 'mercado') return 'mercado';
    if (action.kind === 'loja_moveis') return 'loja_moveis';
    if (action.kind === 'park') return 'parque';
    if (action.kind === 'work') return action.workContext === 'laboratorio' ? 'laboratorio' : 'prefeitura';
    return 'bairro';
  };

  // Preserve current city position when opening map (defaulting to player's house door if home)
  useEffect(() => {
    if (!isOpen) {
      waypointsRef.current = [];
      pendingActionRef.current = null;
      setWalkingTarget(null);
      setIsWalking(false);
      setContactsOpen(false);
      setSelectedResidentId(null);
      return;
    }
    const startPos = initialPetPosRef.current ?? { x: PLAYER_HOME.doorX, y: PLAYER_HOME.doorY };
    petPosRef.current = startPos;
    setPetPos(startPos);
    waypointsRef.current = [];
    pendingActionRef.current = null;
    setWalkingTarget(null);
    setIsWalking(false);
    setSelectedHouse(null);
    setArrivalMenu(null);
    setContactsOpen(false);
    setSelectedResidentId(null);
    onSyncResidentWindows?.();
  }, [isOpen, onSyncResidentWindows]);

  // Cancel any city map walk animation if a shift becomes active
  useEffect(() => {
    if (!isWorking) return;
    waypointsRef.current = [];
    pendingActionRef.current = null;
    setWalkingTarget(null);
    setIsWalking(false);
  }, [isWorking]);

  // Smooth street/sidewalk walking animation loop inside the city map
  useEffect(() => {
    if (!isOpen || !isWalking) return;
    let rafId = 0;
    let lastTs = performance.now();

    const triggerArrival = (action: WalkAction) => {
      pendingActionRef.current = null;
      setWalkingTarget(null);
      setIsWalking(false);
      const arrivedPos = { x: action.doorX, y: action.doorY };
      petPosRef.current = arrivedPos;
      setPetPos(arrivedPos);
      onPetMapPosChangeRef.current?.(arrivedPos, resolvePlaceIdForAction(action));

      if (action.kind === 'home') {
        onGoHomeRef.current();
      } else if (action.kind === 'house') {
        setSelectedHouse(action.house);
      } else {
        setArrivalMenu(action);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const queue = waypointsRef.current;
      if (queue.length === 0) {
        const done = pendingActionRef.current;
        if (done) triggerArrival(done);
        return;
      }

      const cur = petPosRef.current;
      const next = queue[0];
      const dx = next.x - cur.x;
      const dy = next.y - cur.y;
      const dist = Math.hypot(dx, dy);
      const step = MAP_WALK_SPEED_PX_PER_SEC * dt;

      if (dist <= step) {
        const arrivedPos = { x: next.x, y: next.y };
        petPosRef.current = arrivedPos;
        setPetPos(arrivedPos);
        queue.shift();
        if (queue.length === 0 && pendingActionRef.current) {
          triggerArrival(pendingActionRef.current);
          return;
        }
      } else {
        const movedPos = {
          x: cur.x + (dx / dist) * step,
          y: cur.y + (dy / dist) * step,
        };
        petPosRef.current = movedPos;
        setPetPos(movedPos);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isOpen, isWalking]);

  if (!isOpen) return null;

  const startWalkToAction = (action: WalkAction) => {
    setSelectedHouse(null);
    setArrivalMenu(null);

    // While the pet is on an active shift, keep the pet hidden from the map and open locations directly for browsing
    if (isWorking) {
      if (action.kind === 'home') {
        onGoHome();
      } else if (action.kind === 'house') {
        setSelectedHouse(action.house);
      } else {
        setArrivalMenu(action);
      }
      return;
    }

    const cur = petPosRef.current;
    const dist = Math.hypot(action.doorX - cur.x, action.doorY - cur.y);

    if (dist <= 6) {
      const arrivedPos = { x: action.doorX, y: action.doorY };
      petPosRef.current = arrivedPos;
      setPetPos(arrivedPos);
      onPetMapPosChange?.(arrivedPos, resolvePlaceIdForAction(action));
      if (action.kind === 'home') {
        onGoHome();
      } else if (action.kind === 'house') {
        setSelectedHouse(action.house);
      } else {
        setArrivalMenu(action);
      }
      return;
    }

    waypointsRef.current = buildCityWalkPath(cur, action.doorX, action.doorY);
    pendingActionRef.current = action;
    setWalkingTarget(action);
    setIsWalking(true);
  };

  const handleHouseClick = (house: CityHouse) => {
    if (house.isPlayerHouse) {
      startWalkToAction({
        kind: 'home',
        label: 'Sua Casa',
        doorX: house.doorX,
        doorY: house.doorY,
      });
      return;
    }
    startWalkToAction({
      kind: 'house',
      label: house.label,
      doorX: house.doorX,
      doorY: house.doorY,
      house,
    });
  };

  const handleLandmarkClick = (landmark: CityLandmark) => {
    if (landmark.id === 'mercado') {
      startWalkToAction({
        kind: 'mercado',
        label: landmark.shortTitle,
        doorX: landmark.doorX,
        doorY: landmark.doorY,
      });
      return;
    }
    if (landmark.id === 'loja_moveis') {
      startWalkToAction({
        kind: 'loja_moveis',
        label: landmark.shortTitle,
        doorX: landmark.doorX,
        doorY: landmark.doorY,
      });
      return;
    }
    if (landmark.id === 'parque') {
      startWalkToAction({
        kind: 'park',
        label: landmark.shortTitle,
        doorX: landmark.doorX,
        doorY: landmark.doorY,
      });
      return;
    }
    if (landmark.workContext) {
      startWalkToAction({
        kind: 'work',
        label: landmark.shortTitle,
        doorX: landmark.doorX,
        doorY: landmark.doorY,
        workContext: landmark.workContext,
      });
    }
  };

  const findLandmark = (id: CityLandmark['id']) =>
    CITY_LANDMARKS.find((l) => l.id === id)!;

  const avatarAppearance: PetAppearance = equippedAccessory
    ? { ...petAppearance, accessory: equippedAccessory }
    : petAppearance;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#1B1612]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Mapa da Cidade e Vizinhança"
      onClick={guard((e) => {
        if (e.target === e.currentTarget) onClose();
      })}
    >
      <div className="relative w-full max-w-5xl max-h-[92dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#E5DDD0] bg-[#F5EFE6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520] truncate">
                Mapa da Cidade &amp; Vizinhança
              </h2>
              <p className="text-[11px] sm:text-xs text-[#6C6054] truncate">
                {isWorking ? (
                  <span className="text-amber-800 font-bold">
                    💼 {petName} está em turno no trabalho. Você pode navegar pelo bairro e consultar lojas!
                  </span>
                ) : walkingTarget ? (
                  <span className="text-emerald-800 font-bold">
                    🚶 {petName} caminhando até {walkingTarget.label}...
                  </span>
                ) : (
                  <>
                    Toque em um prédio ou casa do bairro para <strong>{petName}</strong> caminhar até lá.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={guard(() => handleHouseClick(PLAYER_HOME))}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3D352E] cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Voltar p/ Casa</span>
            </button>
            <button
              type="button"
              onClick={guard(onClose)}
              aria-label="Fechar mapa da cidade"
              className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick-Access Location Chips (also walk on the map!) */}
        <div className="px-4 py-2 border-b border-[#EFE8DC] bg-[#FAF7F2] flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={guard(() => handleHouseClick(PLAYER_HOME))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold whitespace-nowrap hover:bg-amber-200 cursor-pointer"
          >
            🏠 Sua Casa (Nº 101)
          </button>
          <button
            type="button"
            onClick={guard(() => handleLandmarkClick(findLandmark('parque')))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold whitespace-nowrap hover:bg-emerald-700 cursor-pointer shadow-xs"
          >
            🌳 Parque Municipal
          </button>
          <button
            type="button"
            onClick={guard(() => handleLandmarkClick(findLandmark('mercado')))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🛒 Mercadinho
          </button>
          <button
            type="button"
            onClick={guard(() => handleLandmarkClick(findLandmark('loja_moveis')))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🛋️ Loja de Móveis
          </button>
          <button
            type="button"
            onClick={guard(() => handleLandmarkClick(findLandmark('prefeitura')))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🏛️ Prefeitura
          </button>
          <button
            type="button"
            onClick={guard(() => handleLandmarkClick(findLandmark('laboratorio')))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🔬 Laboratório
          </button>
          <button
            type="button"
            onClick={guard(() => {
              onSyncResidentWindows?.();
              setSelectedHouse(null);
              setArrivalMenu(null);
              setContactsOpen(true);
            })}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-pink-100 text-pink-950 border border-pink-300 text-xs font-bold whitespace-nowrap hover:bg-pink-200 cursor-pointer"
          >
            👥 Vizinhos &amp; Contatos ({residents.length})
          </button>
        </div>

        {/* Interactive Architectural Town Map + Animated Walking Pet */}
        <div className="flex-1 overflow-auto bg-[#CFE8B4] p-2 sm:p-4">
          <div className="relative min-w-[740px] max-w-[940px] mx-auto rounded-2xl border-2 border-[#A8C686] shadow-inner overflow-hidden bg-[#9CCF6F]">
            <svg
              viewBox="0 0 940 560"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Mapa ilustrado do bairro com 10 casas, prédios comerciais, empregos e Parque Municipal"
            >
              <defs>
                <pattern id="grassDots" width="28" height="28" patternUnits="userSpaceOnUse">
                  <rect width="28" height="28" fill="#9CCF6F" />
                  <circle cx="7" cy="9" r="1.5" fill="#8BC05E" />
                  <circle cx="21" cy="20" r="1.5" fill="#ACDC81" />
                </pattern>
                <filter id="cardShadow" x="-15%" y="-15%" width="130%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1E2916" floodOpacity="0.24" />
                </filter>
              </defs>

              {/* Base Grass */}
              <rect x="0" y="0" width="940" height="560" fill="url(#grassDots)" />

              {/* Residential Block Plots (North & South) */}
              <rect x="30" y="26" width="880" height="148" rx="18" fill="#B6DC8D" stroke="#90BA66" strokeWidth="2" />
              <rect x="30" y="388" width="880" height="148" rx="18" fill="#B6DC8D" stroke="#90BA66" strokeWidth="2" />

              {/* North Sidewalk */}
              <rect x="24" y="172" width="892" height="24" rx="6" fill="#E8DFCF" stroke="#CBBCA5" strokeWidth="2" />
              {/* South Sidewalk */}
              <rect x="24" y="366" width="892" height="24" rx="6" fill="#E8DFCF" stroke="#CBBCA5" strokeWidth="2" />

              {/* Main Horizontal Avenue */}
              <rect x="0" y="196" width="940" height="170" fill="#525866" />
              <rect x="0" y="196" width="940" height="4" fill="#6B7280" />
              <rect x="0" y="362" width="940" height="4" fill="#3F4451" />

              {/* Central Commercial / Civic Promenade */}
              <rect x="64" y="228" width="836" height="106" rx="16" fill="#E8DFCF" stroke="#CBBCA5" strokeWidth="2.5" />

              {/* Crosswalks */}
              {[52, 232, 405, 598, 765, 892].map((cx) => (
                <g key={cx}>
                  {[0, 1, 2, 3].map((stripe) => (
                    <rect
                      key={`n-${stripe}`}
                      x={cx + stripe * 7}
                      y={202}
                      width="4"
                      height="22"
                      rx="1"
                      fill="#F8FAFC"
                      opacity="0.88"
                    />
                  ))}
                  {[0, 1, 2, 3].map((stripe) => (
                    <rect
                      key={`s-${stripe}`}
                      x={cx + stripe * 7}
                      y={338}
                      width="4"
                      height="22"
                      rx="1"
                      fill="#F8FAFC"
                      opacity="0.88"
                    />
                  ))}
                </g>
              ))}

              {/* Dashed Lane Lines */}
              <line
                x1="12"
                y1="213"
                x2="928"
                y2="213"
                stroke="#FDE047"
                strokeWidth="2.5"
                strokeDasharray="16 14"
                opacity="0.75"
              />
              <line
                x1="12"
                y1="349"
                x2="928"
                y2="349"
                stroke="#FDE047"
                strokeWidth="2.5"
                strokeDasharray="16 14"
                opacity="0.75"
              />

              {/* District Labels */}
              <text
                x="44"
                y="46"
                fontSize="11"
                fontWeight="800"
                fill="#3E5C25"
                letterSpacing="0.8"
              >
                ALAMEDA NORTE · RESIDÊNCIAS
              </text>
              <text
                x="44"
                y="528"
                fontSize="11"
                fontWeight="800"
                fill="#3E5C25"
                letterSpacing="0.8"
              >
                ALAMEDA SUL · VIZINHOS &amp; AMIGOS (EM BREVE)
              </text>

              {/* Streetlamps */}
              {LAMP_SPOTS.map((lamp, idx) => (
                <g key={idx} transform={`translate(${lamp.x}, ${lamp.y})`}>
                  <line x1="0" y1="0" x2="0" y2="-16" stroke="#334155" strokeWidth="2.5" />
                  <circle cx="0" cy="-18" r="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" />
                </g>
              ))}

              {/* Decorative Neighborhood Trees */}
              {TREE_SPOTS.map((t, idx) => (
                <g
                  key={idx}
                  transform={`translate(${t.x}, ${t.y}) scale(${t.scale ?? 1})`}
                  pointerEvents="none"
                >
                  <ellipse cx="0" cy="14" rx="14" ry="5" fill="#1F3B12" opacity="0.22" />
                  <rect x="-3" y="2" width="6" height="12" rx="2" fill="#78350F" />
                  <circle cx="-7" cy="-3" r="10" fill="#2E7D32" />
                  <circle cx="7" cy="-3" r="10" fill="#2E7D32" />
                  <circle cx="0" cy="-10" r="12" fill="#43A047" />
                  <circle cx="-2" cy="-12" r="5" fill="#66BB6A" opacity="0.7" />
                </g>
              ))}

              {/* 10 Varied Residential Houses */}
              {CITY_HOUSES.map((house) => {
                const isLarge = house.sizeVariant === 'mansao';
                const isMedium = house.sizeVariant === 'sobrado';
                const w = isLarge ? 92 : isMedium ? 76 : 64;
                const h = isLarge ? 56 : isMedium ? 50 : 42;
                const roofPeak = isLarge ? 30 : isMedium ? 26 : 21;
                const isSelected = selectedHouse?.id === house.id;

                return (
                  <g
                    key={house.id}
                    transform={`translate(${house.x}, ${house.y})`}
                    onClick={guard(() => handleHouseClick(house))}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${house.number} ${house.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleHouseClick(house);
                      }
                    }}
                  >
                    {/* Driveway */}
                    <rect
                      x="-12"
                      y={house.y < 250 ? 22 : -52}
                      width="24"
                      height="32"
                      rx="3"
                      fill="#DDD4C3"
                    />

                    {/* Player House Golden Highlight Halo */}
                    {house.isPlayerHouse && (
                      <rect
                        x={-w / 2 - 8}
                        y={-h / 2 - 14}
                        width={w + 16}
                        height={h + 38}
                        rx="14"
                        fill="#FEF08A"
                        opacity="0.55"
                        stroke="#F59E0B"
                        strokeWidth="2.5"
                      />
                    )}

                    {/* Selected Neighbor Ring */}
                    {isSelected && (
                      <rect
                        x={-w / 2 - 7}
                        y={-h / 2 - 13}
                        width={w + 14}
                        height={h + 36}
                        rx="13"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.8"
                      />
                    )}

                    {/* House Shadow & Base Facade */}
                    <g filter="url(#cardShadow)">
                      <rect
                        x={-w / 2}
                        y={-h / 2 + 8}
                        width={w}
                        height={h - 6}
                        rx="4"
                        fill={house.facadeColor}
                        stroke={house.trimColor}
                        strokeWidth="2"
                      />
                      <polygon
                        points={`${-w / 2 - 6},${-h / 2 + 10} 0,${-h / 2 + 10 - roofPeak} ${w / 2 + 6},${-h / 2 + 10}`}
                        fill={house.roofColor}
                        stroke={house.trimColor}
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <rect
                        x={w / 4}
                        y={-h / 2 + 10 - roofPeak + 4}
                        width="8"
                        height="11"
                        rx="1.5"
                        fill={house.trimColor}
                      />
                    </g>

                    {/* Door */}
                    <rect
                      x="-7"
                      y={h / 2 - 18}
                      width="14"
                      height="20"
                      rx="2"
                      fill={house.trimColor}
                    />
                    <circle cx="3" cy={h / 2 - 8} r="1.4" fill="#FDE047" />

                    {/* Windows */}
                    <rect
                      x={-w / 2 + 9}
                      y={-h / 2 + 17}
                      width="12"
                      height="11"
                      rx="2"
                      fill="#BAE6FD"
                      stroke={house.trimColor}
                      strokeWidth="1.4"
                    />
                    <rect
                      x={w / 2 - 21}
                      y={-h / 2 + 17}
                      width="12"
                      height="11"
                      rx="2"
                      fill="#BAE6FD"
                      stroke={house.trimColor}
                      strokeWidth="1.4"
                    />
                    {(isMedium || isLarge) && (
                      <rect
                        x="-6"
                        y={-h / 2 + 15}
                        width="12"
                        height="9"
                        rx="2"
                        fill="#BAE6FD"
                        stroke={house.trimColor}
                        strokeWidth="1.4"
                      />
                    )}
                    {isLarge && (
                      <>
                        <rect
                          x={-w / 2 + 9}
                          y={h / 2 - 14}
                          width="12"
                          height="10"
                          rx="1.5"
                          fill="#BAE6FD"
                          stroke={house.trimColor}
                          strokeWidth="1.4"
                        />
                        <rect
                          x={w / 2 - 21}
                          y={h / 2 - 14}
                          width="12"
                          height="10"
                          rx="1.5"
                          fill="#BAE6FD"
                          stroke={house.trimColor}
                          strokeWidth="1.4"
                        />
                      </>
                    )}

                    {/* Number / Name Plate */}
                    <rect
                      x={-44}
                      y={h / 2 + 6}
                      width={88}
                      height={18}
                      rx="6"
                      fill={house.isPlayerHouse ? '#D97706' : '#2B2520'}
                    />
                    <text
                      x="0"
                      y={h / 2 + 18}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#FAF7F2"
                    >
                      {house.isPlayerHouse ? `🏠 ${house.number}` : `${house.number}`}
                    </text>

                    {/* Owner badge */}
                    {house.isPlayerHouse ? (
                      <g transform={`translate(0, ${-h / 2 - 22})`}>
                        <rect
                          x="-36"
                          y="-10"
                          width="72"
                          height="17"
                          rx="8"
                          fill="#B45309"
                          stroke="#FEF3C7"
                          strokeWidth="1.5"
                        />
                        <text
                          x="0"
                          y="2"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          SUA CASA
                        </text>
                      </g>
                    ) : house.ownerType === 'friend_slot' ? (
                      <g transform={`translate(${w / 2 - 4}, ${-h / 2 + 4})`}>
                        <circle cx="0" cy="0" r="8" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.2" />
                        <text x="0" y="3" textAnchor="middle" fontSize="8.5" fill="#FDE047">
                          🔒
                        </text>
                      </g>
                    ) : null}
                  </g>
                );
              })}

              {/* 5 Architectural Buildings & Municipal Park */}
              {CITY_LANDMARKS.map((lm) => {
                const isWalkingHere = Boolean(
                  walkingTarget &&
                    walkingTarget.doorX === lm.doorX &&
                    walkingTarget.doorY === lm.doorY
                );

                return (
                  <g
                    key={lm.id}
                    transform={`translate(${lm.x}, ${lm.y})`}
                    onClick={guard(() => handleLandmarkClick(lm))}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${lm.title} - ${lm.subtitle}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleLandmarkClick(lm);
                      }
                    }}
                  >
                    {renderLandmarkBuilding(lm, isWalkingHere)}

                    {/* Building Plaque at Promenade Curb */}
                    <rect
                      x="-52"
                      y="38"
                      width="104"
                      height="17"
                      rx="6"
                      fill={lm.accentColor}
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="49.5"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {lm.shortTitle}
                    </text>
                  </g>
                );
              })}

              {/* Destination Beacon Ring while pet walks (hidden during active shift) */}
              {!isWorking && walkingTarget && (
                <g transform={`translate(${walkingTarget.doorX}, ${walkingTarget.doorY})`} pointerEvents="none">
                  <circle cx="0" cy="0" r="10" fill="#10B981" opacity="0.28" />
                  <circle cx="0" cy="0" r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
                </g>
              )}
            </svg>

            {/* Walking Pet Avatar Overlay synchronized to SVG ViewBox coordinates (hidden during active shift) */}
            {!isWorking && (
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{
                  left: `${(petPos.x / 940) * 100}%`,
                  top: `${(petPos.y / 560) * 100}%`,
                }}
              >
                <div
                  className={`transition-transform duration-150 ${
                    isWalking ? 'animate-bounce' : ''
                  }`}
                >
                  <PetPortrait
                    appearance={avatarAppearance}
                    size={44}
                    scale={0.72}
                    isHappyEyes={isWalking}
                  />
                </div>
                <span className="-mt-1.5 px-1.5 py-0.5 rounded-md bg-[#2B2520]/90 text-[#FAF7F2] text-[9px] font-bold shadow-xs whitespace-nowrap">
                  {petName}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legend Bar */}
        <div className="px-4 py-2.5 border-t border-[#E5DDD0] bg-[#F5EFE6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5044]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>🏠 <strong>10 Casas</strong> (Sua Casa + 9 vizinhos/amigos)</span>
            <span>🛒 <strong>3 Locais de Emprego</strong> (Mercado, Prefeitura, Laboratório)</span>
            <span>🌳 <strong>Parque Municipal</strong> (Lago, Ponte, Bancos e Trilha)</span>
          </div>
          {isWorking && (
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-200/80 text-amber-950 font-bold">
              💼 {petName} está em turno · Mapa e consulta às lojas liberados (compras bloqueadas)
            </span>
          )}
        </div>

        {/* Neighbor House Locked Card Overlay */}
        {selectedHouse && (() => {
          const assignedResident =
            residents.find((r) => r.futureHomeHouseId === selectedHouse.id) ?? null;
          const nowDate = new Date();
          const assignedStatus = assignedResident
            ? getResidentParkStatus(assignedResident, nowDate)
            : null;
          const assignedOnCart =
            assignedResident !== null &&
            isVendorOnCartSchedule(assignedResident, nowDate);
          return (
            <div
              className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#1B1612]/45 backdrop-blur-[1px]"
              onClick={guardHouseCard((e) => {
                if (e.target === e.currentTarget) setSelectedHouse(null);
              })}
            >
              <div className="w-full max-w-sm bg-[#FAF7F2] border-2 border-[#DFD5C5] rounded-3xl shadow-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-2xl border-2 flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: selectedHouse.facadeColor,
                        borderColor: selectedHouse.roofColor,
                      }}
                    >
                      {selectedHouse.ownerType === 'friend_slot' ? (
                        <Users className="w-5 h-5 text-[#2B2520]" />
                      ) : (
                        <Home className="w-5 h-5 text-[#2B2520]" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#2B2520] text-[#FAF7F2] text-[10px] font-bold">
                          {selectedHouse.number}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#EFE8DC] text-[#5C5044] text-[10px] font-bold">
                          {selectedHouse.sizeLabel}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#2B2520] mt-1">
                        {selectedHouse.label}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={guardHouseCard(() => setSelectedHouse(null))}
                    aria-label="Fechar cartão da casa"
                    className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-[#5C5044] leading-relaxed">{selectedHouse.hint}</p>

                {assignedResident && assignedStatus && (
                  <div className="rounded-2xl bg-white border border-[#E5DDD0] p-3 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#DFD5C5] flex items-center justify-center shrink-0">
                        <ResidentPortrait
                          resident={assignedResident}
                          isVendorOnDuty={assignedOnCart}
                          size={42}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#2B2520] truncate">
                          {assignedResident.name}
                        </div>
                        <div className="text-[10.5px] font-semibold text-emerald-800 truncate">
                          {getRelationshipTierLabel(assignedResident)}
                        </div>
                        <div className="text-[10px] text-[#6C6054] truncate">
                          {getResidentStatusLabel(assignedResident, assignedStatus)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={guardHouseCard(() => {
                        setSelectedHouse(null);
                        setSelectedResidentId(assignedResident.id);
                      })}
                      className="px-2.5 py-1.5 rounded-xl bg-pink-600 text-white text-[11px] font-bold hover:bg-pink-700 cursor-pointer shrink-0"
                    >
                      Ficha / Convidar
                    </button>
                  </div>
                )}

                <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-3 flex items-center gap-2.5 text-xs font-bold text-amber-950">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>🔒 Em breve: visitar vizinhos e amigos</span>
                </div>

                <button
                  type="button"
                  onClick={guardHouseCard(() => setSelectedHouse(null))}
                  className="w-full py-2.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3B332C] cursor-pointer"
                >
                  Voltar ao Mapa
                </button>
              </div>
            </div>
          );
        })()}

        {/* Contextual Entrance Menu Overlay upon arrival at any City Location */}
        {arrivalMenu && arrivalMenu.kind !== 'home' && arrivalMenu.kind !== 'house' && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#1B1612]/45 backdrop-blur-[1px]"
            onClick={guardArrivalMenu((e) => {
              if (e.target === e.currentTarget) setArrivalMenu(null);
            })}
          >
            <div className="w-full max-w-md bg-[#FAF7F2] border-2 border-[#DFD5C5] rounded-3xl shadow-2xl p-5 space-y-4">
              {arrivalMenu.kind === 'mercado' && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                        <ShoppingCart className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-[#2B2520]">
                          🛒 Mercadinho do Bairro
                        </h3>
                        <p className="text-xs text-[#6C6054]">
                          {petName} chegou em frente ao mercado. Escolha o que fazer agora:
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                      aria-label="Voltar ao mapa"
                      className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {isWorking && (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-[11px] font-semibold text-amber-950">
                      💼 Turno em andamento: você pode consultar itens, estoques e preços, mas compras ficam bloqueadas até o fim do expediente.
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => {
                        setArrivalMenu(null);
                        onOpenShop('mercado', 'food');
                      })}
                      className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-700 text-white hover:bg-emerald-800 transition-colors cursor-pointer text-left shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShoppingBag className="w-5 h-5 shrink-0" />
                        <div>
                          <p className="font-display font-bold text-sm">
                            🛍️ Entrar no Mercadinho
                          </p>
                          <p className="text-[11px] text-emerald-100">
                            Comidas prontas, ingredientes, livros de receitas e sementes
                          </p>
                        </div>
                      </div>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => {
                          setArrivalMenu(null);
                          onOpenShop('mercado', 'recipes');
                        })}
                        className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C5] text-[#2B2520] text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                      >
                        📖 Ingredientes &amp; Receitas
                      </button>
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => {
                          setArrivalMenu(null);
                          onOpenShop('mercado', 'seeds');
                        })}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#DFD5C5] text-[#2B2520] text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                      >
                        <Sprout className="w-3.5 h-3.5 text-lime-700" />
                        Sementes {hasGardeningKit ? '' : '(Kit)'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => {
                        setArrivalMenu(null);
                        onOpenWorkContext('mercado');
                      })}
                      className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer text-left shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Briefcase className="w-5 h-5 shrink-0" />
                        <div>
                          <p className="font-display font-bold text-sm">
                            💼 Trabalhar no Mercado
                          </p>
                          <p className="text-[11px] text-amber-100">
                            Turnos de 2h/4h/8h e bico Separador Express (Carisma &amp; Culinária)
                          </p>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                      className="w-full py-2.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-bold hover:bg-[#E5DDD0] cursor-pointer"
                    >
                      ↩️ Voltar ao Mapa da Cidade
                    </button>
                  </div>
                </>
              )}

              {arrivalMenu.kind === 'loja_moveis' && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-[#2B2520]">
                          🛋️ Loja de Móveis &amp; Ferramentas
                        </h3>
                        <p className="text-xs text-[#6C6054]">
                          {petName} chegou em frente à loja. O que deseja ver primeiro?
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                      aria-label="Voltar ao mapa"
                      className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {isWorking && (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-[11px] font-semibold text-amber-950">
                      💼 Turno em andamento: você pode consultar itens, estoques e preços, mas compras ficam bloqueadas até o fim do expediente.
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => {
                        setArrivalMenu(null);
                        onOpenShop('loja_moveis', 'furniture');
                      })}
                      className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer text-left shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShoppingBag className="w-5 h-5 shrink-0" />
                        <div>
                          <p className="font-display font-bold text-sm">
                            🛋️ Entrar na Loja de Móveis
                          </p>
                          <p className="text-[11px] text-amber-100">
                            Móveis, eletros, reformas, kits de quintal e acessórios
                          </p>
                        </div>
                      </div>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => {
                          setArrivalMenu(null);
                          onOpenShop('loja_moveis', 'expansion');
                        })}
                        className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C5] text-[#2B2520] text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                      >
                        📐 Ampliação &amp; Pisos
                      </button>
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => {
                          setArrivalMenu(null);
                          onOpenShop('loja_moveis', 'tools_yard');
                        })}
                        className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C5] text-[#2B2520] text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                      >
                        🌱 Kits &amp; Quintal
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                      className="w-full py-2.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-bold hover:bg-[#E5DDD0] cursor-pointer"
                    >
                      ↩️ Voltar ao Mapa da Cidade
                    </button>
                  </div>
                </>
              )}

              {arrivalMenu.kind === 'park' && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 text-xl">
                        🌳
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-[#2B2520]">
                          🌳 Parque Municipal
                        </h3>
                        <p className="text-xs text-[#6C6054]">
                          {petName} chegou à entrada do parque! Lago, ponte, bancos e trilha verde estão abertos.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                      aria-label="Voltar ao mapa"
                      className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => {
                        setArrivalMenu(null);
                        onEnterPark();
                      })}
                      className="w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-emerald-700 text-white hover:bg-emerald-800 transition-colors cursor-pointer font-display font-bold text-sm shadow-xs"
                    >
                      🌳 Entrar no Parque
                    </button>
                    <button
                      type="button"
                      onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                      className="w-full py-2.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-bold hover:bg-[#E5DDD0] cursor-pointer"
                    >
                      ↩️ Voltar ao Mapa da Cidade
                    </button>
                  </div>
                </>
              )}

              {arrivalMenu.kind === 'work' && (() => {
                const meta = WORK_CONTEXT_META[arrivalMenu.workContext];
                return (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0 text-xl">
                          {meta.emoji}
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-base text-[#2B2520]">
                            {meta.emoji} {meta.title}
                          </h3>
                          <p className="text-xs text-[#6C6054]">{meta.subtitle}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                        aria-label="Voltar ao mapa"
                        className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => {
                          setArrivalMenu(null);
                          onOpenWorkContext(arrivalMenu.workContext);
                        })}
                        className="w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-indigo-700 text-white hover:bg-indigo-800 transition-colors cursor-pointer font-display font-bold text-sm shadow-xs"
                      >
                        <Briefcase className="w-4 h-4" />
                        Entrar · Ver Vagas e Trabalhar
                      </button>
                      <button
                        type="button"
                        onClick={guardArrivalMenu(() => setArrivalMenu(null))}
                        className="w-full py-2.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-bold hover:bg-[#E5DDD0] cursor-pointer"
                      >
                        ↩️ Voltar ao Mapa da Cidade
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
        {/* City Residents & Contacts Directory Overlay */}
        {contactsOpen && (
          <div
            className="absolute inset-0 z-25 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/50 backdrop-blur-[1px]"
            onClick={guardContacts((e) => {
              if (e.target === e.currentTarget) setContactsOpen(false);
            })}
          >
            <div className="w-full max-w-lg max-h-[84dvh] bg-[#FAF7F2] border-2 border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F5EFE6] border-b border-[#E5DDD0] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-pink-600" />
                  <div>
                    <h3 className="font-display font-bold text-base text-[#2B2520]">
                      Vizinhos &amp; Contatos ({residents.length})
                    </h3>
                    <p className="text-[11px] text-[#6C6054]">
                      Veja vínculos, interaja ou convide alguém para Sair / Encontro no Parque!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={guardContacts(() => setContactsOpen(false))}
                  aria-label="Fechar contatos"
                  className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto space-y-2.5">
                {residents.map((res) => {
                  const nowDate = new Date();
                  const st = getResidentParkStatus(res, nowDate);
                  const onCart = st === 'at_cart' && isVendorOnCartSchedule(res, nowDate);
                  const bonds = getComplementaryBonds(res);
                  const houseMeta = CITY_HOUSES.find((h) => h.id === res.futureHomeHouseId);
                  return (
                    <div
                      key={res.id}
                      className="p-3 rounded-2xl bg-white border border-[#E5DDD0] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#FAF7F2] border border-[#DFD5C5] flex items-center justify-center shrink-0">
                          <ResidentPortrait
                            resident={res}
                            isVendorOnDuty={onCart}
                            size={46}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-sm text-[#2B2520]">{res.name}</span>
                            <span className="text-[10.5px] font-semibold text-emerald-800">
                              {getRelationshipTierLabel(res)}
                            </span>
                            {houseMeta && (
                              <span className="px-1.5 py-0.5 rounded bg-[#EFE8DC] text-[#5C5044] text-[9.5px] font-semibold">
                                🏠 {houseMeta.number}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#6C6054] truncate">
                            {getResidentStatusLabel(res, st)}
                          </p>
                          <div className="text-[10px] text-[#7A6E61] mt-0.5 flex flex-wrap gap-2">
                            <span>💛 Amiz: {res.relationship.friendship}</span>
                            <span>💘 Rom: {res.relationship.romance}</span>
                            <span>💢 Atrito: {res.relationship.hostility}</span>
                            {bonds.map((b) => (
                              <span key={b.id} className="font-bold text-[#2B2520]">
                                {b.emoji} {b.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={guardContacts(() => {
                          setSelectedResidentId(res.id);
                        })}
                        className="px-3 py-2 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3D352E] cursor-pointer shrink-0"
                      >
                        Abrir Ficha
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resident Relationship Sheet opened from Contacts or Neighbor House */}
      {(() => {
        const activeRes = selectedResidentId
          ? residents.find((r) => r.id === selectedResidentId) ?? null
          : null;
        const activeStatus = activeRes
          ? getResidentParkStatus(activeRes, new Date())
          : null;
        return (
          <ParkResidentModal
            isOpen={Boolean(activeRes)}
            mode="resident"
            resident={activeRes}
            status={activeStatus}
            initialShowMenu={false}
            petName={petName}
            coins={coins}
            isWorking={isWorking}
            houseTier={houseTier}
            adultMode={adultMode}
            isOnOutingWithThisResident={
              Boolean(activeOutingResidentId && activeRes?.id === activeOutingResidentId)
            }
            onClose={() => setSelectedResidentId(null)}
            onGreet={onGreetResident}
            onSocialAction={onSocialAction}
            onInviteOuting={(residentId, mode) => {
              const res = onInviteOuting(residentId, mode);
              if (res.ok) {
                setSelectedResidentId(null);
                setContactsOpen(false);
              }
              return res;
            }}
            onBuyIceCream={onBuyIceCream}
          />
        );
      })()}

      <span className="sr-only">{hasFishingKit ? 'pesca' : ''}</span>
    </div>
  );
};
