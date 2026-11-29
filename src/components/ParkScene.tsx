import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarHeart, Home, MapPin, Trees, Users, X } from 'lucide-react';
import type {
  ActiveParkOuting,
  CityResident,
  CityResidentSocialActionId,
  CityResidentSocialTone,
  HouseTier,
  IceCreamMenuItem,
  ParkOutingActivityId,
  ParkOutingMode,
  PetAppearance,
  ResidentLocationStatus,
} from '../types/game';
import {
  getComplementaryBonds,
  getRelationshipTierLabel,
  getResidentParkStatus,
  getResidentStatusLabel,
  isVendorOnCartSchedule,
  WEEKDAY_SHORT_PT,
} from '../services/cityResidents';
import {
  drawPetCharacter,
  drawPetResident,
  type PetMoodEmotion,
} from '../world/canvasRenderer';
import { useMenuOpenGuard } from '../hooks/useMenuOpenGuard';
import { ParkResidentModal, ResidentPortrait } from './ParkResidentModal';

export type ParkHotspotId =
  | 'bench_west'
  | 'bench_east'
  | 'bridge_lake'
  | 'green_trail'
  | 'ice_cream_cart';

interface ParkHotspot {
  id: ParkHotspotId;
  emoji: string;
  label: string;
  x: number;
  y: number;
  walkX: number;
  walkY: number;
  radius: number;
}

const PARK_W = 1120;
const PARK_H = 720;

const LAKE_CENTER = { x: 560, y: 360, rx: 185, ry: 112 };

const PARK_HOTSPOTS: ParkHotspot[] = [
  {
    id: 'bench_west',
    emoji: '🪑',
    label: 'Banco Oeste da Praça',
    x: 270,
    y: 350,
    walkX: 270,
    walkY: 386,
    radius: 56,
  },
  {
    id: 'bench_east',
    emoji: '🪑',
    label: 'Banco Leste da Praça',
    x: 845,
    y: 348,
    walkX: 845,
    walkY: 384,
    radius: 56,
  },
  {
    id: 'bridge_lake',
    emoji: '🌉',
    label: 'Ponte & Lago Central',
    x: 560,
    y: 352,
    walkX: 560,
    walkY: 355,
    radius: 82,
  },
  {
    id: 'green_trail',
    emoji: '🌳',
    label: 'Área Verde & Trilha',
    x: 560,
    y: 145,
    walkX: 560,
    walkY: 162,
    radius: 74,
  },
  {
    id: 'ice_cream_cart',
    emoji: '🍦',
    label: 'Carrinho de Sorvetes',
    x: 392,
    y: 492,
    walkX: 392,
    walkY: 536,
    radius: 62,
  },
];

const STROLL_WAYPOINTS: Array<{ x: number; y: number }> = [
  { x: 318, y: 425 },
  { x: 472, y: 522 },
  { x: 645, y: 532 },
  { x: 792, y: 432 },
  { x: 770, y: 270 },
  { x: 638, y: 192 },
  { x: 478, y: 192 },
  { x: 332, y: 265 },
];

const PARK_TREES: Array<{ x: number; y: number; scale: number; variant: number }> = [
  { x: 110, y: 120, scale: 1.15, variant: 0 },
  { x: 245, y: 105, scale: 1.0, variant: 1 },
  { x: 395, y: 125, scale: 0.95, variant: 2 },
  { x: 725, y: 120, scale: 1.05, variant: 0 },
  { x: 880, y: 112, scale: 1.15, variant: 1 },
  { x: 1010, y: 145, scale: 1.0, variant: 2 },
  { x: 105, y: 310, scale: 1.1, variant: 2 },
  { x: 125, y: 555, scale: 1.2, variant: 0 },
  { x: 280, y: 600, scale: 1.0, variant: 1 },
  { x: 825, y: 595, scale: 1.05, variant: 2 },
  { x: 995, y: 545, scale: 1.15, variant: 0 },
  { x: 1015, y: 335, scale: 1.0, variant: 1 },
];

const PARK_FLOWERS: Array<{ x: number; y: number; color: string }> = [
  { x: 185, y: 205, color: '#F472B6' },
  { x: 202, y: 218, color: '#FBBF24' },
  { x: 345, y: 195, color: '#FB7185' },
  { x: 465, y: 185, color: '#FDE047' },
  { x: 660, y: 182, color: '#C084FC' },
  { x: 785, y: 215, color: '#F472B6' },
  { x: 920, y: 225, color: '#FBBF24' },
  { x: 210, y: 515, color: '#FB7185' },
  { x: 365, y: 545, color: '#C084FC' },
  { x: 745, y: 540, color: '#FDE047' },
  { x: 910, y: 505, color: '#F472B6' },
];

function isOnBridge(x: number, y: number): boolean {
  return x >= 522 && x <= 598 && y >= 225 && y <= 495;
}

function isBlockedWater(x: number, y: number): boolean {
  if (isOnBridge(x, y)) return false;
  const dx = (x - LAKE_CENTER.x) / (LAKE_CENTER.rx - 14);
  const dy = (y - LAKE_CENTER.y) / (LAKE_CENTER.ry - 10);
  return dx * dx + dy * dy <= 1;
}

function clampWalkTarget(x: number, y: number): { x: number; y: number } {
  const cx = Math.max(70, Math.min(PARK_W - 70, x));
  const cy = Math.max(85, Math.min(PARK_H - 70, y));
  if (!isBlockedWater(cx, cy)) {
    return { x: cx, y: cy };
  }
  // Push target onto the wooden bridge or nearest shoreline
  if (Math.abs(cx - LAKE_CENTER.x) < 55) {
    return { x: LAKE_CENTER.x, y: cy };
  }
  const angle = Math.atan2(
    (cy - LAKE_CENTER.y) / LAKE_CENTER.ry,
    (cx - LAKE_CENTER.x) / LAKE_CENTER.rx
  );
  return {
    x: LAKE_CENTER.x + Math.cos(angle) * (LAKE_CENTER.rx + 18),
    y: LAKE_CENTER.y + Math.sin(angle) * (LAKE_CENTER.ry + 18),
  };
}

interface ParkSceneProps {
  petName: string;
  appearance: PetAppearance;
  moodEmotion: PetMoodEmotion;
  bubbleText: string | null;
  energy: number;
  coins: number;
  hasFishingKit: boolean;
  isWorking: boolean;
  houseTier: HouseTier;
  adultMode: boolean;
  residents: CityResident[];
  activeOuting: ActiveParkOuting | null;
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
  onOutingActivity: (activity: ParkOutingActivityId) => {
    ok: boolean;
    message: string;
  };
  onFinishOuting: () => {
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
  onBackHome: () => void;
  onOpenCityMap: () => void;
  onBenchRest: () => { ok: boolean; notice: string; color: string };
  onContemplateLake: () => { ok: boolean; notice: string; color: string };
  onPlayGreenTrail: () => { ok: boolean; notice: string; color: string };
  onOpenFishingFromPark: () => void;
}

export const ParkScene: React.FC<ParkSceneProps> = ({
  petName,
  appearance,
  moodEmotion,
  bubbleText,
  energy,
  coins,
  hasFishingKit,
  isWorking,
  houseTier,
  adultMode,
  residents,
  activeOuting,
  onSyncResidentWindows,
  onGreetResident,
  onSocialAction,
  onInviteOuting,
  onOutingActivity,
  onFinishOuting,
  onBuyIceCream,
  onBackHome,
  onOpenCityMap,
  onBenchRest,
  onContemplateLake,
  onPlayGreenTrail,
  onOpenFishingFromPark,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<ParkHotspotId>('bridge_lake');
  const [parkNotice, setParkNotice] = useState<{ text: string; color: string } | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: 'resident' | 'cart_closed';
    residentId: string | null;
    initialShowMenu: boolean;
  }>({ open: false, mode: 'resident', residentId: null, initialShowMenu: false });
  const [clockTick, setClockTick] = useState(() => Date.now());
  const noticeTimerRef = useRef<number | null>(null);
  const { guard: guardNav } = useMenuOpenGuard(true, 750);
  const { guard: guardHotspot } = useMenuOpenGuard(true, 750, selectedHotspot);
  const { guard: guardDirectory } = useMenuOpenGuard(directoryOpen, 750);

  useEffect(() => {
    onSyncResidentWindows?.();
    const timer = window.setInterval(() => {
      setClockTick(Date.now());
      onSyncResidentWindows?.();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [onSyncResidentWindows]);

  const residentStatuses = useMemo(() => {
    const nowDate = new Date(clockTick);
    const map = new Map<string, ResidentLocationStatus>();
    for (const r of residents) {
      map.set(r.id, getResidentParkStatus(r, nowDate));
    }
    return map;
  }, [residents, clockTick]);

  const vendorResident = useMemo(
    () => residents.find((r) => r.role === 'sorveteiro') ?? null,
    [residents]
  );
  const vendorOnCart = Boolean(
    vendorResident &&
      activeOuting?.residentId !== vendorResident.id &&
      isVendorOnCartSchedule(vendorResident, new Date(clockTick))
  );
  const activeOutingResident = useMemo(
    () =>
      activeOuting
        ? residents.find((r) => r.id === activeOuting.residentId) ?? null
        : null,
    [residents, activeOuting]
  );
  const strollingResidents = useMemo(
    () =>
      residents.filter(
        (r) =>
          residentStatuses.get(r.id) === 'strolling_park' &&
          r.id !== activeOuting?.residentId
      ),
    [residents, residentStatuses, activeOuting?.residentId]
  );

  const strollStateRef = useRef<
    Record<
      string,
      {
        x: number;
        y: number;
        targetIdx: number;
        pauseSec: number;
        walkCycle: number;
        isMoving: boolean;
        lookX: number;
        lookY: number;
      }
    >
  >({});

  const petPosRef = useRef({
    x: 560,
    y: 525,
    targetX: 560,
    targetY: 525,
    lookX: 0,
    lookY: 1,
    walkCycle: 0,
    sittingBench: false,
  });

  const camRef = useRef({
    x: 560,
    y: 380,
    zoom: 1,
    followPet: true,
    dragging: false,
    dragMoved: false,
    startClientX: 0,
    startClientY: 0,
    startCamX: 560,
    startCamY: 380,
  });

  const companionPosRef = useRef({
    x: 518,
    y: 528,
    walkCycle: 0,
    isMoving: false,
    lookX: 0.3,
    lookY: 0.35,
  });

  const propsRef = useRef({
    petName,
    appearance,
    moodEmotion,
    bubbleText,
    selectedHotspot,
    vendorResident,
    vendorOnCart,
    strollingResidents,
    activeOuting,
    activeOutingResident,
    selectedResidentId: modalState.open ? modalState.residentId : null,
  });
  propsRef.current = {
    petName,
    appearance,
    moodEmotion,
    bubbleText,
    selectedHotspot,
    vendorResident,
    vendorOnCart,
    strollingResidents,
    activeOuting,
    activeOutingResident,
    selectedResidentId: modalState.open ? modalState.residentId : null,
  };

  const showNotice = useCallback((text: string, color = '#047857') => {
    setParkNotice({ text, color });
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setParkNotice(null), 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const walkPetTo = useCallback((x: number, y: number, sitting = false) => {
    const safe = clampWalkTarget(x, y);
    petPosRef.current.targetX = safe.x;
    petPosRef.current.targetY = safe.y;
    petPosRef.current.sittingBench = sitting;
    camRef.current.followPet = true;
  }, []);

  // Main 60fps Park render & movement loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      const pet = petPosRef.current;
      const dx = pet.targetX - pet.x;
      const dy = pet.targetY - pet.y;
      const dist = Math.hypot(dx, dy);
      const isMoving = dist > 3;

      if (isMoving) {
        const speed = 135;
        const step = Math.min(dist, speed * dt);
        const nx = pet.x + (dx / dist) * step;
        const ny = pet.y + (dy / dist) * step;
        if (!isBlockedWater(nx, ny)) {
          pet.x = nx;
          pet.y = ny;
        } else {
          // Guide along bridge or stop safely
          const bridgeSafe = clampWalkTarget(nx, ny);
          pet.x = bridgeSafe.x;
          pet.y = bridgeSafe.y;
          pet.targetX = pet.x;
          pet.targetY = pet.y;
        }
        pet.lookX = dx / dist;
        pet.lookY = dy / dist;
        pet.walkCycle += dt * 7.5;
      }

      // Smooth strolling animation for residents wandering in the park
      const activeStrollers = propsRef.current.strollingResidents;
      activeStrollers.forEach((res, idx) => {
        let st = strollStateRef.current[res.id];
        if (!st) {
          const startWp = STROLL_WAYPOINTS[(idx * 3) % STROLL_WAYPOINTS.length];
          const nextIdx = (idx * 3 + 1) % STROLL_WAYPOINTS.length;
          st = {
            x: startWp.x,
            y: startWp.y,
            targetIdx: nextIdx,
            pauseSec: 1.5,
            walkCycle: 0,
            isMoving: false,
            lookX: 0,
            lookY: 0.35,
          };
          strollStateRef.current[res.id] = st;
        }
        if (st.pauseSec > 0) {
          st.pauseSec = Math.max(0, st.pauseSec - dt);
          st.isMoving = false;
          st.lookX *= 0.9;
          st.lookY = 0.35;
        } else {
          const wp = STROLL_WAYPOINTS[st.targetIdx % STROLL_WAYPOINTS.length];
          const sdx = wp.x - st.x;
          const sdy = wp.y - st.y;
          const sdist = Math.hypot(sdx, sdy);
          if (sdist <= 4) {
            st.pauseSec = 3.5 + ((idx + st.targetIdx) % 3) * 1.3;
            st.targetIdx = (st.targetIdx + 1) % STROLL_WAYPOINTS.length;
            st.isMoving = false;
          } else {
            const step = Math.min(sdist, 42 * dt);
            st.x += (sdx / sdist) * step;
            st.y += (sdy / sdist) * step;
            st.walkCycle += dt * 5.2;
            st.isMoving = true;
            st.lookX = (sdx / sdist) * 0.7;
            st.lookY = Math.max(0.15, (sdy / sdist) * 0.45);
          }
        }
      });

      // Companion resident walking alongside Pitoco during an active outing/date
      if (propsRef.current.activeOutingResident) {
        const comp = companionPosRef.current;
        const targetPt = clampWalkTarget(pet.x - 42, pet.y + 4);
        const cdx = targetPt.x - comp.x;
        const cdy = targetPt.y - comp.y;
        const cdist = Math.hypot(cdx, cdy);
        if (cdist > 6) {
          const step = Math.min(cdist, 128 * dt);
          comp.x += (cdx / cdist) * step;
          comp.y += (cdy / cdist) * step;
          comp.walkCycle += dt * 7.0;
          comp.isMoving = true;
          comp.lookX = (cdx / cdist) * 0.7;
          comp.lookY = Math.max(0.15, (cdy / cdist) * 0.45);
        } else {
          comp.isMoving = false;
          comp.lookX = 0.25;
          comp.lookY = 0.35;
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const targetW = Math.max(1, Math.round(rect.width * dpr));
        const targetH = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          const vw = rect.width;
          const vh = rect.height;
          const cam = camRef.current;
          const baseZoom = Math.max(0.72, Math.min(1.15, Math.min(vw / 720, vh / 520)));
          cam.zoom = baseZoom;

          if (cam.followPet && !cam.dragging) {
            cam.x += (pet.x - cam.x) * Math.min(1, dt * 4.5);
            cam.y += (pet.y - cam.y) * Math.min(1, dt * 4.5);
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = '#5B9A4D';
          ctx.fillRect(0, 0, vw, vh);

          ctx.translate(vw / 2, vh / 2);
          ctx.scale(cam.zoom, cam.zoom);
          ctx.translate(-cam.x, -cam.y);

          // Park Ground Lawn
          ctx.fillStyle = '#8CD16D';
          ctx.fillRect(0, 0, PARK_W, PARK_H);

          // Soft sunlit clearing patches
          ctx.fillStyle = '#9CE07B';
          ctx.beginPath();
          ctx.ellipse(560, 155, 220, 72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(560, 560, 250, 78, 0, 0, Math.PI * 2);
          ctx.fill();

          // Winding Stone & Sand Park Trails
          ctx.strokeStyle = '#E6D6B8';
          ctx.lineWidth = 46;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(560, 665);
          ctx.lineTo(560, 468);
          ctx.moveTo(560, 245);
          ctx.lineTo(560, 145);
          ctx.moveTo(230, 385);
          ctx.quadraticCurveTo(380, 445, 560, 495);
          ctx.quadraticCurveTo(740, 445, 890, 385);
          ctx.stroke();

          ctx.strokeStyle = '#EFE3CB';
          ctx.lineWidth = 34;
          ctx.stroke();

          // Central Shimmering Park Lake
          ctx.save();
          ctx.fillStyle = '#D9C8A9';
          ctx.beginPath();
          ctx.ellipse(LAKE_CENTER.x, LAKE_CENTER.y, LAKE_CENTER.rx + 10, LAKE_CENTER.ry + 10, 0, 0, Math.PI * 2);
          ctx.fill();

          const waterGrad = ctx.createRadialGradient(
            LAKE_CENTER.x - 30,
            LAKE_CENTER.y - 24,
            18,
            LAKE_CENTER.x,
            LAKE_CENTER.y,
            LAKE_CENTER.rx
          );
          waterGrad.addColorStop(0, '#38BDF8');
          waterGrad.addColorStop(0.65, '#0284C7');
          waterGrad.addColorStop(1, '#0369A1');
          ctx.fillStyle = waterGrad;
          ctx.beginPath();
          ctx.ellipse(LAKE_CENTER.x, LAKE_CENTER.y, LAKE_CENTER.rx, LAKE_CENTER.ry, 0, 0, Math.PI * 2);
          ctx.fill();

          // Animated water ripples
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
          ctx.lineWidth = 2;
          for (let r = 0; r < 5; r++) {
            const rxOff = Math.sin(timeSec * 1.4 + r * 1.7) * 8;
            const ry = LAKE_CENTER.y - 52 + r * 26;
            const rxPos = LAKE_CENTER.x + (r % 2 === 0 ? -92 : 92) + rxOff;
            ctx.beginPath();
            ctx.moveTo(rxPos - 18, ry);
            ctx.quadraticCurveTo(rxPos, ry - 4, rxPos + 18, ry);
            ctx.stroke();
          }

          // Lily pads
          for (const pad of [
            { x: 432, y: 332 },
            { x: 455, y: 392 },
            { x: 678, y: 338 },
            { x: 695, y: 382 },
          ]) {
            ctx.fillStyle = '#22C55E';
            ctx.beginPath();
            ctx.arc(pad.x, pad.y, 9, 0.25, Math.PI * 1.88);
            ctx.lineTo(pad.x, pad.y);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Walkable Wooden Bridge across the Lake
          ctx.save();
          // Bridge water shadow
          ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.fillRect(524, 242, 78, 236);
          // Bridge planks
          ctx.fillStyle = '#A16207';
          ctx.strokeStyle = '#713F12';
          ctx.lineWidth = 2.5;
          ctx.fillRect(524, 236, 72, 244);
          ctx.strokeRect(524, 236, 72, 244);
          ctx.strokeStyle = '#78350F';
          ctx.lineWidth = 1.6;
          for (let py = 246; py < 476; py += 14) {
            ctx.beginPath();
            ctx.moveTo(526, py);
            ctx.lineTo(594, py);
            ctx.stroke();
          }
          // Left & right bridge railings
          ctx.fillStyle = '#78350F';
          ctx.fillRect(520, 236, 7, 244);
          ctx.fillRect(593, 236, 7, 244);
          for (let py = 240; py <= 474; py += 46) {
            ctx.fillStyle = '#FDE68A';
            ctx.fillRect(519, py, 9, 7);
            ctx.fillRect(592, py, 9, 7);
          }
          ctx.restore();

          // Park Benches (West & East)
          for (const bench of [
            { x: 270, y: 348, id: 'bench_west' as ParkHotspotId },
            { x: 845, y: 346, id: 'bench_east' as ParkHotspotId },
          ]) {
            const isSel = propsRef.current.selectedHotspot === bench.id;
            ctx.save();
            ctx.translate(bench.x, bench.y);
            if (isSel) {
              ctx.strokeStyle = '#F59E0B';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.ellipse(0, 8, 42, 22, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = 'rgba(20, 32, 16, 0.2)';
            ctx.beginPath();
            ctx.ellipse(0, 14, 34, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            // Legs
            ctx.fillStyle = '#334155';
            ctx.fillRect(-26, 2, 5, 13);
            ctx.fillRect(21, 2, 5, 13);
            // Seat & Backrest
            ctx.fillStyle = '#B45309';
            ctx.strokeStyle = '#78350F';
            ctx.lineWidth = 2;
            ctx.fillRect(-30, -14, 60, 11);
            ctx.strokeRect(-30, -14, 60, 11);
            ctx.fillStyle = '#D97706';
            ctx.fillRect(-32, -2, 64, 10);
            ctx.strokeRect(-32, -2, 64, 10);
            ctx.restore();
          }

          // Green Trail Signpost
          ctx.save();
          ctx.translate(560, 136);
          if (propsRef.current.selectedHotspot === 'green_trail') {
            ctx.strokeStyle = '#10B981';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 14, 44, 20, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = '#78350F';
          ctx.fillRect(-3, -12, 6, 28);
          ctx.fillStyle = '#FEF3C7';
          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 2;
          ctx.fillRect(-34, -28, 68, 20);
          ctx.strokeRect(-34, -28, 68, 20);
          ctx.fillStyle = '#2B2520';
          ctx.font = '700 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🌳 TRILHA', 0, -15);
          ctx.restore();

          // Flowers
          for (const fl of PARK_FLOWERS) {
            ctx.fillStyle = '#15803D';
            ctx.beginPath();
            ctx.arc(fl.x, fl.y + 3, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = fl.color;
            ctx.beginPath();
            ctx.arc(fl.x, fl.y, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FEF08A';
            ctx.beginPath();
            ctx.arc(fl.x, fl.y, 1.7, 0, Math.PI * 2);
            ctx.fill();
          }

          // Park Trees
          for (const tree of PARK_TREES) {
            ctx.save();
            ctx.translate(tree.x, tree.y);
            ctx.scale(tree.scale, tree.scale);
            ctx.fillStyle = 'rgba(20, 35, 16, 0.22)';
            ctx.beginPath();
            ctx.ellipse(0, 22, 24, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#78350F';
            ctx.fillRect(-6, 0, 12, 22);
            const sway = Math.sin(timeSec * 1.8 + tree.x * 0.02) * 1.4;
            ctx.fillStyle = tree.variant === 0 ? '#15803D' : tree.variant === 1 ? '#16A34A' : '#166534';
            ctx.beginPath();
            ctx.arc(-14 + sway, -6, 20, 0, Math.PI * 2);
            ctx.arc(14 + sway, -6, 20, 0, Math.PI * 2);
            ctx.arc(sway, -20, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#4ADE80';
            ctx.globalAlpha = 0.28;
            ctx.beginPath();
            ctx.arc(-5 + sway, -24, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Ice Cream Cart (Carrinho de Sorvetes) + Vendor when on schedule (09:00-18:00, non-day-off)
          {
            const cartX = 392;
            const cartY = 492;
            const isCartSelected = propsRef.current.selectedHotspot === 'ice_cream_cart';
            const vendor = propsRef.current.vendorResident;
            const onDuty = propsRef.current.vendorOnCart;

            // Vendor stands behind/beside cart when on duty
            if (vendor && onDuty) {
              drawPetResident({
                ctx,
                x: cartX + 2,
                y: cartY - 18,
                appearance: vendor.appearance,
                isVendorOnDuty: true,
                timeSec,
                scale: 0.98,
                isHighlighted: propsRef.current.selectedResidentId === vendor.id,
                highlightColor: '#EC4899',
                lookX: 0,
                lookY: 0.35,
              });
            }

            ctx.save();
            ctx.translate(cartX, cartY);

            if (isCartSelected) {
              ctx.strokeStyle = '#EC4899';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.ellipse(0, 12, 48, 22, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Ground shadow
            ctx.fillStyle = 'rgba(20, 35, 16, 0.22)';
            ctx.beginPath();
            ctx.ellipse(0, 18, 36, 12, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cart wheels
            ctx.fillStyle = '#1E293B';
            ctx.beginPath();
            ctx.arc(-20, 14, 7, 0, Math.PI * 2);
            ctx.arc(20, 14, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#E2E8F0';
            ctx.beginPath();
            ctx.arc(-20, 14, 2.5, 0, Math.PI * 2);
            ctx.arc(20, 14, 2.5, 0, Math.PI * 2);
            ctx.fill();

            // Cart freezer body
            ctx.fillStyle = '#FFFDF9';
            ctx.strokeStyle = '#BE185D';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-30, -10, 60, 24, 5);
            ctx.fill();
            ctx.stroke();

            // Pastel pink stripe band
            ctx.fillStyle = '#FBCFE8';
            ctx.fillRect(-29, 0, 58, 7);

            // Push handle
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(30, -4);
            ctx.lineTo(38, -8);
            ctx.stroke();

            // Umbrella / Striped Awning Poles
            ctx.strokeStyle = '#9D174D';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-25, -10);
            ctx.lineTo(-25, -38);
            ctx.moveTo(25, -10);
            ctx.lineTo(25, -38);
            ctx.stroke();

            // Striped Awning Roof
            const stripeCount = 6;
            const awningW = 68;
            const stripeW = awningW / stripeCount;
            for (let s = 0; s < stripeCount; s++) {
              ctx.fillStyle = s % 2 === 0 ? '#EC4899' : '#FFFDF9';
              ctx.fillRect(-awningW / 2 + s * stripeW, -46, stripeW, 12);
            }
            ctx.strokeStyle = '#9D174D';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(-awningW / 2, -46, awningW, 12);

            // Open/Closed status plaque
            ctx.fillStyle = onDuty ? '#059669' : '#475569';
            ctx.beginPath();
            ctx.roundRect(-24, -27, 48, 13, 4);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '800 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(onDuty ? '🍦 ABERTO' : 'FECHADO', 0, -20.5);

            ctx.restore();

            // Floating name tag above vendor when open
            if (vendor && onDuty) {
              ctx.save();
              ctx.font = '700 10.5px sans-serif';
              const tag = `🍦 ${vendor.name}`;
              const tw = ctx.measureText(tag).width + 14;
              ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
              ctx.strokeStyle = '#F472B6';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.roundRect(cartX - tw / 2, cartY - 76, tw, 18, 8);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#831843';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(tag, cartX, cartY - 67);
              ctx.restore();
            }
          }

          // Strolling Park Residents (from 30-min anti-exploit window roll)
          for (const stroller of propsRef.current.strollingResidents) {
            const st = strollStateRef.current[stroller.id];
            if (!st) continue;
            drawPetResident({
              ctx,
              x: st.x,
              y: st.y,
              appearance: stroller.appearance,
              isVendorOnDuty: false,
              timeSec,
              walkCycle: st.walkCycle,
              isMoving: st.isMoving,
              scale: 1,
              isHighlighted: propsRef.current.selectedResidentId === stroller.id,
              highlightColor: '#059669',
              lookX: st.lookX,
              lookY: st.lookY,
            });

            // Name tag above resident
            ctx.save();
            ctx.font = '700 10.5px sans-serif';
            const label = stroller.hasMet ? stroller.name : `${stroller.name} · Novo`;
            const lw = ctx.measureText(label).width + 14;
            ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
            ctx.strokeStyle = '#10B981';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.roundRect(st.x - lw / 2, st.y - 52, lw, 17, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#065F46';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, st.x, st.y - 43.5);
            ctx.restore();
          }

          // Active Outing / Date Companion beside Pitoco
          const outingComp = propsRef.current.activeOutingResident;
          const outingState = propsRef.current.activeOuting;
          if (outingComp && outingState) {
            const comp = companionPosRef.current;
            const isDate = outingState.mode === 'date';
            drawPetResident({
              ctx,
              x: comp.x,
              y: comp.y,
              appearance: outingComp.appearance,
              isVendorOnDuty: false,
              timeSec,
              walkCycle: comp.walkCycle,
              isMoving: comp.isMoving,
              scale: 1,
              isHighlighted: true,
              highlightColor: isDate ? '#EC4899' : '#059669',
              lookX: comp.lookX,
              lookY: comp.lookY,
            });

            ctx.save();
            ctx.font = '700 10.5px sans-serif';
            const compTag = `${isDate ? '💘' : '🎉'} ${outingComp.name}`;
            const cw = ctx.measureText(compTag).width + 14;
            ctx.fillStyle = 'rgba(255, 253, 249, 0.94)';
            ctx.strokeStyle = isDate ? '#EC4899' : '#10B981';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(comp.x - cw / 2, comp.y - 54, cw, 18, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = isDate ? '#9D174D' : '#065F46';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(compTag, comp.x, comp.y - 45);
            ctx.restore();
          }

          // Pet Character (if not working away)
          if (!isWorking) {
            const blink = timeSec % 4.2 > 4.05;
            drawPetCharacter({
              ctx,
              x: pet.x,
              y: pet.y,
              appearance: propsRef.current.appearance,
              timeSec,
              scale: 1.04,
              walkCycle: pet.walkCycle,
              isMoving,
              isHappyEyes: propsRef.current.moodEmotion === 'feliz',
              moodEmotion: propsRef.current.moodEmotion,
              isBlinking: blink,
              lookX: pet.lookX,
              lookY: pet.lookY,
            });

            // Optional floating speech bubble
            const bubble = propsRef.current.bubbleText;
            if (bubble) {
              ctx.save();
              ctx.font = '700 13px sans-serif';
              const maxW = 210;
              const words = bubble.split(/\s+/);
              const lines: string[] = [];
              let cur = '';
              for (const w of words) {
                const candidate = cur ? `${cur} ${w}` : w;
                if (ctx.measureText(candidate).width <= maxW - 22) {
                  cur = candidate;
                } else {
                  if (cur) lines.push(cur);
                  cur = w;
                }
              }
              if (cur) lines.push(cur);
              const boxW = Math.min(
                maxW,
                Math.max(100, ...lines.map((l) => ctx.measureText(l).width + 26))
              );
              const boxH = lines.length * 17 + 16;
              const bx = pet.x - boxW / 2;
              const by = pet.y - 54 - boxH;
              ctx.fillStyle = '#FFFDF9';
              ctx.strokeStyle = '#D6C3A5';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(bx, by, boxW, boxH, 12);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#2B2520';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              lines.forEach((line, idx) => {
                ctx.fillText(line, pet.x, by + 8 + idx * 17);
              });
              ctx.restore();
            }
          }

          // Ambient Butterflies near flowers
          for (let b = 0; b < 3; b++) {
            const bx = 340 + b * 220 + Math.cos(timeSec * (1.2 + b * 0.3)) * 55;
            const by = 220 + (b % 2) * 260 + Math.sin(timeSec * (2.1 + b * 0.4)) * 22;
            const wing = 2.5 + Math.abs(Math.sin(timeSec * 12 + b)) * 3;
            ctx.fillStyle = b === 0 ? '#FBBF24' : b === 1 ? '#F472B6' : '#A78BFA';
            ctx.beginPath();
            ctx.ellipse(bx - 2, by, wing, 2.5, -0.3, 0, Math.PI * 2);
            ctx.ellipse(bx + 2, by, wing, 2.5, 0.3, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isWorking]);

  const clientToWorld = (clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 560, y: 360 };
    const rect = canvas.getBoundingClientRect();
    const cam = camRef.current;
    return {
      x: (clientX - rect.left - rect.width / 2) / cam.zoom + cam.x,
      y: (clientY - rect.top - rect.height / 2) / cam.zoom + cam.y,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    camRef.current.dragging = true;
    camRef.current.dragMoved = false;
    camRef.current.startClientX = e.clientX;
    camRef.current.startClientY = e.clientY;
    camRef.current.startCamX = camRef.current.x;
    camRef.current.startCamY = camRef.current.y;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!camRef.current.dragging) return;
    const dx = e.clientX - camRef.current.startClientX;
    const dy = e.clientY - camRef.current.startClientY;
    if (Math.hypot(dx, dy) > 6) {
      camRef.current.dragMoved = true;
      camRef.current.followPet = false;
      camRef.current.x = Math.max(180, Math.min(PARK_W - 180, camRef.current.startCamX - dx / camRef.current.zoom));
      camRef.current.y = Math.max(150, Math.min(PARK_H - 150, camRef.current.startCamY - dy / camRef.current.zoom));
    }
  };

  const openResidentModal = useCallback(
    (residentId: string, initialShowMenu = false) => {
      setModalState({
        open: true,
        mode: 'resident',
        residentId,
        initialShowMenu,
      });
    },
    []
  );

  const openCartOrVendor = useCallback(
    (preferMenu = false) => {
      if (!vendorResident) return;
      if (vendorOnCart) {
        setModalState({
          open: true,
          mode: 'resident',
          residentId: vendorResident.id,
          initialShowMenu: preferMenu,
        });
      } else {
        setModalState({
          open: true,
          mode: 'cart_closed',
          residentId: vendorResident.id,
          initialShowMenu: false,
        });
      }
    },
    [vendorResident, vendorOnCart]
  );

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasDrag = camRef.current.dragMoved;
    camRef.current.dragging = false;
    if (wasDrag) return;

    const world = clientToWorld(e.clientX, e.clientY);

    // 0. Check click on active outing companion first
    if (activeOutingResident) {
      const comp = companionPosRef.current;
      if (Math.hypot(world.x - comp.x, world.y - comp.y) <= 34) {
        openResidentModal(activeOutingResident.id, false);
        return;
      }
    }

    // 1. Check click on strolling residents first
    for (const stroller of strollingResidents) {
      const st = strollStateRef.current[stroller.id];
      if (st && Math.hypot(world.x - st.x, world.y - st.y) <= 32) {
        walkPetTo(st.x, st.y + 26, false);
        openResidentModal(stroller.id, false);
        return;
      }
    }

    // 2. Check click on vendor or Ice Cream Cart
    if (Math.hypot(world.x - 392, world.y - 486) <= 62) {
      setSelectedHotspot('ice_cream_cart');
      walkPetTo(392, 536, false);
      openCartOrVendor(vendorOnCart);
      return;
    }

    // 3. Check other park hotspots
    const hitHotspot = PARK_HOTSPOTS.find(
      (h) => Math.hypot(world.x - h.x, world.y - h.y) <= h.radius
    );
    if (hitHotspot) {
      setSelectedHotspot(hitHotspot.id);
      walkPetTo(hitHotspot.walkX, hitHotspot.walkY, hitHotspot.id.startsWith('bench'));
      return;
    }

    walkPetTo(world.x, world.y, false);
  };

  const handleTriggerBenchRest = () => {
    const spot = PARK_HOTSPOTS.find((h) => h.id === selectedHotspot) ?? PARK_HOTSPOTS[0];
    walkPetTo(spot.walkX, spot.walkY, true);
    const res = onBenchRest();
    showNotice(res.notice, res.color);
  };

  const handleTriggerContemplate = () => {
    walkPetTo(560, 355, false);
    const res = onContemplateLake();
    showNotice(res.notice, res.color);
  };

  const handleTriggerTrail = () => {
    walkPetTo(560, 162, false);
    const res = onPlayGreenTrail();
    showNotice(res.notice, res.color);
  };

  const activeSpot =
    PARK_HOTSPOTS.find((h) => h.id === selectedHotspot) ?? PARK_HOTSPOTS[2];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#7BC462] select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          camRef.current.dragging = false;
        }}
        className="w-full h-full block touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Top Park Navigation Bar */}
      <div className="pointer-events-none fixed top-0 inset-x-0 z-20 px-3 pt-[calc(0.65rem+env(safe-area-inset-top))] flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 bg-[#FAF7F2]/95 backdrop-blur-md border border-[#DFD5C5] rounded-2xl px-3.5 py-2 shadow-md">
          <Trees className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="font-display font-bold text-xs sm:text-sm text-[#2B2520]">
            🌳 Parque Municipal
          </span>
          <span className="hidden sm:inline text-[11px] text-[#6C6054]">
            · Toque para caminhar ou interagir
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 flex-wrap justify-end">
          <button
            type="button"
            onClick={guardNav(() => setDirectoryOpen((prev) => !prev))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FAF7F2]/95 border border-[#DFD5C5] text-[#2B2520] text-xs font-bold shadow-md hover:bg-[#F5EFE6] cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-pink-600" />
            👥 Moradores ({residents.length})
          </button>
          <button
            type="button"
            onClick={guardNav(onOpenCityMap)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FAF7F2]/95 border border-[#DFD5C5] text-[#2B2520] text-xs font-bold shadow-md hover:bg-[#F5EFE6] cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            🏙️ Voltar para a Cidade
          </button>
          <button
            type="button"
            onClick={guardNav(onBackHome)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold shadow-md hover:bg-[#3E352D] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            🏠 Voltar para Casa
          </button>
        </div>
      </div>

      {/* Active Outing / Date Bar */}
      {activeOuting && activeOutingResident && (
        <div className="pointer-events-none fixed top-14 sm:top-16 inset-x-0 z-20 flex justify-center px-3">
          <div className="pointer-events-auto max-w-2xl w-full bg-[#FAF7F2]/96 backdrop-blur-md border-2 border-pink-300 rounded-2xl px-3.5 py-2.5 shadow-xl flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarHeart
                className={`w-4 h-4 shrink-0 ${
                  activeOuting.mode === 'date' ? 'text-pink-600' : 'text-emerald-700'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#2B2520] truncate">
                  {activeOuting.mode === 'date'
                    ? `💘 Encontro Romântico com ${activeOutingResident.name}`
                    : `🎉 Rolê no Parque com ${activeOutingResident.name}`}
                </div>
                <div className="text-[10.5px] text-[#6C6054]">
                  Atividades feitas: {activeOuting.activitiesDone.length}/3 · Toque para curtir juntos!
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={isWorking}
                onClick={guardNav(() => {
                  walkPetTo(392, 536, false);
                  const res = onOutingActivity('ice_cream');
                  showNotice(res.message, res.ok ? '#DB2777' : '#B45309');
                })}
                className="px-2.5 py-1.5 rounded-xl bg-pink-600 text-white text-[11px] font-bold hover:bg-pink-700 disabled:opacity-50 cursor-pointer"
              >
                🍦 Tomar Sorvete Juntos
              </button>
              <button
                type="button"
                disabled={isWorking}
                onClick={guardNav(() => {
                  setSelectedHotspot('green_trail');
                  walkPetTo(560, 162, false);
                  const res = onOutingActivity('trail_bridge');
                  showNotice(res.message, res.ok ? '#047857' : '#B45309');
                })}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                🌳 Trilha / Ponte
              </button>
              <button
                type="button"
                disabled={isWorking}
                onClick={guardNav(() => {
                  setSelectedHotspot('bench_west');
                  walkPetTo(270, 386, true);
                  const res = onOutingActivity('benches');
                  showNotice(res.message, res.ok ? '#B45309' : '#B45309');
                })}
                className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
              >
                🪑 Bancos
              </button>
              <button
                type="button"
                onClick={guardNav(() => {
                  const res = onFinishOuting();
                  showNotice(res.message, '#047857');
                })}
                className="px-2.5 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-[11px] font-bold hover:bg-[#3E352D] cursor-pointer"
              >
                👋 Encerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Park Floating Notice Toast */}
      {parkNotice && (
        <div
          className={`pointer-events-none fixed inset-x-0 z-25 flex justify-center px-4 ${
            activeOuting ? 'top-36 sm:top-32' : 'top-16'
          }`}
        >
          <div
            className="px-4 py-2 rounded-2xl bg-[#FAF7F2]/96 border border-[#DFD5C5] shadow-lg text-xs font-bold"
            style={{ color: parkNotice.color }}
          >
            {parkNotice.text}
          </div>
        </div>
      )}

      {/* Hotspot Contextual Action Strip above Bottom HUD */}
      <div className="pointer-events-none fixed bottom-[158px] sm:bottom-[104px] lg:bottom-[92px] inset-x-0 z-10 flex justify-center px-3">
        <div className="pointer-events-auto max-w-[calc(100vw-20px)] bg-[#FAF7F2]/95 backdrop-blur-md border border-[#DFD5C5] rounded-2xl px-3 py-2 shadow-xl flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <span className="text-xs font-bold text-[#2B2520] mr-1">
            {activeSpot.emoji} {activeSpot.label}:
          </span>

          {(selectedHotspot === 'bench_west' || selectedHotspot === 'bench_east') && (
            <button
              type="button"
              disabled={isWorking}
              onClick={guardHotspot(handleTriggerBenchRest)}
              className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
            >
              🪑 Sentar e Descansar (+10⚡ · +15🎉)
            </button>
          )}

          {selectedHotspot === 'bridge_lake' && (
            <>
              <button
                type="button"
                disabled={isWorking}
                onClick={guardHotspot(handleTriggerContemplate)}
                className="px-3 py-1.5 rounded-xl bg-sky-700 text-white text-xs font-bold hover:bg-sky-800 disabled:opacity-50 cursor-pointer"
              >
                👀 Contemplar Paisagem (+15🎨 · +10🎉)
              </button>
              <button
                type="button"
                disabled={isWorking || energy < 20}
                onClick={guardHotspot(() => {
                  walkPetTo(560, 355, false);
                  onOpenFishingFromPark();
                })}
                className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                {hasFishingKit ? '🎣 Pescar no Lago' : '🔒 Pescar (Requer Kit)'}
              </button>
            </>
          )}

          {selectedHotspot === 'green_trail' && (
            <button
              type="button"
              disabled={isWorking}
              onClick={guardHotspot(handleTriggerTrail)}
              className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
            >
              🌳 Passear e Brincar (+16🎉 · +10❤️)
            </button>
          )}

          {selectedHotspot === 'ice_cream_cart' && (
            <button
              type="button"
              onClick={guardHotspot(() => {
                walkPetTo(392, 536, false);
                openCartOrVendor(vendorOnCart);
              })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                vendorOnCart
                  ? 'bg-pink-600 text-white hover:bg-pink-700'
                  : 'bg-slate-700 text-white hover:bg-slate-800'
              }`}
            >
              {vendorOnCart && vendorResident
                ? `🍦 Falar / Comprar com ${vendorResident.name}`
                : vendorResident
                  ? `⏰ Fechado (09h–18h · Folga: ${WEEKDAY_SHORT_PT[vendorResident.dayOffWeekday]})`
                  : '🍦 Carrinho de Sorvetes'}
            </button>
          )}

          {/* Present strolling residents quick-interact pills */}
          {strollingResidents.length > 0 && (
            <div className="flex items-center gap-1 border-l border-[#E5DDD0] pl-2 ml-0.5">
              {strollingResidents.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={guardNav(() => {
                    const st = strollStateRef.current[res.id];
                    if (st) walkPetTo(st.x, st.y + 26, false);
                    openResidentModal(res.id, false);
                  })}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-bold hover:bg-emerald-200 cursor-pointer"
                >
                  👋 {res.name}
                </button>
              ))}
            </div>
          )}

          {/* Quick-switch pills to jump to other park areas */}
          <div className="flex items-center gap-1 border-l border-[#E5DDD0] pl-2 ml-1">
            <button
              type="button"
              onClick={() => {
                setSelectedHotspot('bench_west');
                walkPetTo(270, 386, true);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                selectedHotspot.startsWith('bench')
                  ? 'bg-[#2B2520] text-[#FAF7F2]'
                  : 'bg-[#EFE8DC] text-[#5C5044]'
              }`}
            >
              🪑 Bancos
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedHotspot('bridge_lake');
                walkPetTo(560, 355, false);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                selectedHotspot === 'bridge_lake'
                  ? 'bg-[#2B2520] text-[#FAF7F2]'
                  : 'bg-[#EFE8DC] text-[#5C5044]'
              }`}
            >
              🌉 Ponte &amp; Lago
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedHotspot('green_trail');
                walkPetTo(560, 162, false);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                selectedHotspot === 'green_trail'
                  ? 'bg-[#2B2520] text-[#FAF7F2]'
                  : 'bg-[#EFE8DC] text-[#5C5044]'
              }`}
            >
              🌳 Trilha
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedHotspot('ice_cream_cart');
                walkPetTo(392, 536, false);
              }}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                selectedHotspot === 'ice_cream_cart'
                  ? 'bg-pink-600 text-white'
                  : 'bg-[#EFE8DC] text-[#5C5044]'
              }`}
            >
              🍦 Sorvetes
            </button>
          </div>
        </div>
      </div>

      {/* Directory Modal for all 3 City Residents */}
      {directoryOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#1B1612]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Moradores da Cidade"
          onClick={guardDirectory((e) => {
            if (e.target === e.currentTarget) setDirectoryOpen(false);
          })}
        >
          <div className="w-full max-w-lg max-h-[85dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F5EFE6] border-b border-[#E5DDD0] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-pink-600" />
                <h2 className="font-display font-bold text-base text-[#2B2520]">
                  Moradores do Bairro ({residents.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={guardDirectory(() => setDirectoryOpen(false))}
                aria-label="Fechar moradores"
                className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5">
              {residents.map((res) => {
                const st = residentStatuses.get(res.id) ?? 'at_home';
                const bonds = getComplementaryBonds(res);
                const onCart = st === 'at_cart' && res.role === 'sorveteiro';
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
                          <span className="font-bold text-sm text-[#2B2520]">
                            {res.name}
                          </span>
                          <span className="text-[10.5px] font-semibold text-emerald-800">
                            {getRelationshipTierLabel(res)}
                          </span>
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
                      onClick={guardDirectory(() => {
                        setDirectoryOpen(false);
                        openResidentModal(res.id, false);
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

      <ParkResidentModal
        isOpen={modalState.open}
        mode={modalState.mode}
        resident={residents.find((r) => r.id === modalState.residentId) ?? null}
        status={
          modalState.residentId
            ? residentStatuses.get(modalState.residentId) ?? null
            : null
        }
        initialShowMenu={modalState.initialShowMenu}
        petName={petName}
        coins={coins}
        isWorking={isWorking}
        houseTier={houseTier}
        adultMode={adultMode}
        isOnOutingWithThisResident={
          Boolean(activeOuting && modalState.residentId === activeOuting.residentId)
        }
        onClose={() =>
          setModalState((prev) => ({ ...prev, open: false }))
        }
        onGreet={onGreetResident}
        onSocialAction={onSocialAction}
        onInviteOuting={(residentId, inviteMode) => {
          const res = onInviteOuting(residentId, inviteMode);
          if (res.ok) {
            setModalState((prev) => ({ ...prev, open: false }));
            showNotice(
              res.message,
              inviteMode === 'date' ? '#DB2777' : '#047857'
            );
          }
          return res;
        }}
        onBuyIceCream={onBuyIceCream}
      />
    </div>
  );
};
