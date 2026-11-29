import type {
  CityResident,
  CityResidentAppearance,
  CityResidentInteractionRecord,
  CityResidentParkRoll,
  CityResidentsSaveState,
  IceCreamMenuItem,
  IceCreamMenuItemId,
  ResidentAccessory,
  ResidentGender,
  ResidentHairStyle,
  ResidentLocationStatus,
  ResidentRole,
  WeekdayIndex,
} from '../types/game';

export const RESIDENT_PARK_WINDOW_MS = 30 * 60 * 1000; // 30 minutos reais fixos (anti-exploit)
export const RESIDENT_PARK_SPAWN_CHANCE = 0.1; // 10% de chance por janela de 30 minutos
export const ICE_CREAM_CART_OPEN_HOUR = 9; // 09:00
export const ICE_CREAM_CART_CLOSE_HOUR = 18; // 18:00 (atende 09:00..17:59)

export const WEEKDAY_NAMES_PT: Record<WeekdayIndex, string> = {
  0: 'Domingo',
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
};

export const WEEKDAY_SHORT_PT: Record<WeekdayIndex, string> = {
  0: 'Dom',
  1: 'Seg',
  2: 'Ter',
  3: 'Qua',
  4: 'Qui',
  5: 'Sex',
  6: 'Sáb',
};

export const ICE_CREAM_CART_META = {
  id: 'ice_cream_cart',
  title: 'Carrinho de Sorvetes do Parque',
  openHoursLabel: '09:00 às 18:00 (exceto folga do sorveteiro)',
  /** Estruturado para futuras fases de bico/meio período no carrinho */
  futureGigReady: {
    gigId: 'park_ice_cream_helper',
    title: 'Ajudante de Sorveteria do Parque',
    availableInFuturePhase: true,
  },
} as const;

export const ICE_CREAM_MENU: IceCreamMenuItem[] = [
  {
    id: 'popsicle_fruit',
    name: 'Picolé de Frutas',
    emoji: '🍧',
    price: 9,
    hungerGain: 12,
    mentalGain: 14,
    happinessGain: 10,
    inspirationGain: 4,
    affinityGain: 1.5,
    description: 'Refrescante e levinho para passeios ensolarados no parque.',
  },
  {
    id: 'cone_vanilla',
    name: 'Casquinha Cremosa',
    emoji: '🍦',
    price: 14,
    hungerGain: 18,
    mentalGain: 18,
    happinessGain: 14,
    inspirationGain: 6,
    affinityGain: 2,
    description: 'Casquinha crocante com sorvete artesanal de baunilha e morango.',
  },
  {
    id: 'double_scoop',
    name: 'Sorvete Duplo',
    emoji: '🍨',
    price: 20,
    hungerGain: 24,
    mentalGain: 24,
    happinessGain: 18,
    inspirationGain: 8,
    affinityGain: 2.5,
    description: 'Duas bolas generosas com cobertura de chocolate e castanhas.',
  },
  {
    id: 'park_sundae',
    name: 'Sundae Especial do Parque',
    emoji: '🧁',
    price: 28,
    hungerGain: 30,
    mentalGain: 30,
    happinessGain: 25,
    inspirationGain: 12,
    affinityGain: 3.5,
    description: 'Taça caprichada do sorveteiro com frutas frescas e calda especial.',
  },
];

export const ICE_CREAM_CATALOG: Record<IceCreamMenuItemId, IceCreamMenuItem> =
  ICE_CREAM_MENU.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<IceCreamMenuItemId, IceCreamMenuItem>
  );

const MALE_NAMES = [
  'Lucas',
  'Rafael',
  'Bruno',
  'Tiago',
  'Mateus',
  'Gustavo',
  'Daniel',
  'Henrique',
  'Caio',
  'Eduardo',
  'Felipe',
  'Vinícius',
];

const FEMALE_NAMES = [
  'Camila',
  'Mariana',
  'Beatriz',
  'Larissa',
  'Juliana',
  'Helena',
  'Sofia',
  'Bianca',
  'Clara',
  'Fernanda',
];

const SKIN_TONES = ['#F9D5B8', '#F2BE99', '#D99B6C', '#A96D45', '#734429'];
const HAIR_COLORS = ['#1F1B18', '#4A3121', '#7A4928', '#B87A3D', '#374151', '#7C2D12'];
const SHIRT_COLORS = [
  '#2563EB',
  '#059669',
  '#DC2626',
  '#D97706',
  '#7C3AED',
  '#0891B2',
  '#DB2777',
  '#4F46E5',
];
const PANTS_COLORS = ['#1E293B', '#334155', '#3F3F46', '#78350F', '#1E3A8A'];
const SHOE_COLORS = ['#111827', '#451A03', '#374151'];
const APRON_COLORS = ['#FEF3C7', '#E0F2FE', '#FCE7F3'];

const MALE_HAIRS: ResidentHairStyle[] = ['short_classic', 'curly_crop', 'spiky'];
const FEMALE_HAIRS: ResidentHairStyle[] = ['long_wave', 'bob_cut', 'ponytail'];
const MALE_ACCESSORIES: ResidentAccessory[] = ['none', 'glasses', 'cap', 'mustache', 'none'];
const FEMALE_ACCESSORIES: ResidentAccessory[] = ['none', 'glasses', 'bow', 'none'];

const OTHER_OCCUPATION_POOL = [
  'Atendente da Vila',
  'Jardineiro do Bairro',
  'Artista Independente',
  'Entregador Local',
  'Bibliotecário Comunitário',
  'Técnico de Manutenção',
];

const FUTURE_HOUSE_IDS = ['house-2', 'house-3', 'house-4', 'house-5'];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickDistinct<T>(arr: readonly T[], count: number): T[] {
  const pool = [...arr];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, count);
}

function randomAppearance(
  gender: ResidentGender,
  isVendor: boolean,
  usedShirtColors: Set<string>,
  usedSkinTones: Set<string>
): CityResidentAppearance {
  const availableSkins = SKIN_TONES.filter((s) => !usedSkinTones.has(s));
  const skinTone = pickRandom(availableSkins.length > 0 ? availableSkins : SKIN_TONES);
  usedSkinTones.add(skinTone);

  const availableShirts = SHIRT_COLORS.filter((s) => !usedShirtColors.has(s));
  const shirtColor = pickRandom(availableShirts.length > 0 ? availableShirts : SHIRT_COLORS);
  usedShirtColors.add(shirtColor);

  const hairStyle = pickRandom(gender === 'masculino' ? MALE_HAIRS : FEMALE_HAIRS);
  const accessory = pickRandom(gender === 'masculino' ? MALE_ACCESSORIES : FEMALE_ACCESSORIES);

  return {
    skinTone,
    hairColor: pickRandom(HAIR_COLORS),
    hairStyle,
    shirtColor,
    pantsColor: pickRandom(PANTS_COLORS),
    shoeColor: pickRandom(SHOE_COLORS),
    accessory,
    apronColor: isVendor ? pickRandom(APRON_COLORS) : undefined,
  };
}

export function getWindowIdForTime(nowMs: number = Date.now()): number {
  return Math.floor(nowMs / RESIDENT_PARK_WINDOW_MS);
}

export function getWindowEndForId(windowId: number): number {
  return (windowId + 1) * RESIDENT_PARK_WINDOW_MS;
}

function computeCoherentOffParkState(
  resident: Pick<CityResident, 'dayOffWeekday'>,
  nowDate: Date
): 'working' | 'at_home' {
  const weekday = nowDate.getDay() as WeekdayIndex;
  const hour = nowDate.getHours();
  if (weekday === resident.dayOffWeekday) {
    return 'at_home';
  }
  if (hour >= 8 && hour < 19) {
    return Math.random() < 0.72 ? 'working' : 'at_home';
  }
  return 'at_home';
}

function createInitialParkRoll(
  dayOffWeekday: WeekdayIndex,
  nowMs: number
): CityResidentParkRoll {
  const windowId = getWindowIdForTime(nowMs);
  const inPark = Math.random() < RESIDENT_PARK_SPAWN_CHANCE;
  return {
    windowId,
    windowEndsAt: getWindowEndForId(windowId),
    inPark,
    offParkState: computeCoherentOffParkState({ dayOffWeekday }, new Date(nowMs)),
  };
}

export function generateCityResidentsState(
  nowMs: number = Date.now()
): CityResidentsSaveState {
  const maleNames = pickDistinct(MALE_NAMES, 2);
  const femaleName = pickRandom(FEMALE_NAMES);
  const daysOff = pickDistinct<WeekdayIndex>([0, 1, 2, 3, 4, 5, 6], 3);
  const vendorIndex = Math.floor(Math.random() * 3); // 0, 1 ou 2 aleatório
  const houses = pickDistinct(FUTURE_HOUSE_IDS, 3);
  const occupations = pickDistinct(OTHER_OCCUPATION_POOL, 3);

  const specs: Array<{ name: string; gender: ResidentGender }> = [
    { name: maleNames[0], gender: 'masculino' },
    { name: maleNames[1], gender: 'masculino' },
    { name: femaleName, gender: 'feminino' },
  ];

  const usedShirts = new Set<string>();
  const usedSkins = new Set<string>();

  const list = specs.map((spec, idx): CityResident => {
    const isVendor = idx === vendorIndex;
    const role: ResidentRole = isVendor ? 'sorveteiro' : 'morador';
    const dayOffWeekday = daysOff[idx];

    return {
      id: `resident-${idx + 1}-${nowMs.toString(36)}`,
      name: spec.name,
      gender: spec.gender,
      role,
      dayOffWeekday,
      appearance: randomAppearance(spec.gender, isVendor, usedShirts, usedSkins),
      hasMet: false,
      greetCount: 0,
      iceCreamsBought: 0,
      relationship: {
        friendship: 0,
        trust: 0,
        sympathy: 0,
      },
      interactionHistory: [],
      parkRoll: createInitialParkRoll(dayOffWeekday, nowMs),
      futureHomeHouseId: houses[idx],
      futureJobMeta: isVendor
        ? {
            occupationLabel: 'Sorveteiro do Parque',
            canOfferPartTimeGig: true,
            gigId: ICE_CREAM_CART_META.futureGigReady.gigId,
          }
        : {
            occupationLabel: occupations[idx],
            canOfferPartTimeGig: false,
          },
    };
  });

  return {
    version: 1,
    generatedAt: nowMs,
    residents: [list[0], list[1], list[2]],
  };
}

function clampAxis(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function sanitizeResident(
  raw: unknown,
  fallbackIndex: number,
  nowMs: number
): CityResident | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CityResident>;
  if (typeof obj.name !== 'string' || !obj.name.trim()) return null;
  const gender: ResidentGender =
    obj.gender === 'feminino' ? 'feminino' : 'masculino';
  const role: ResidentRole =
    obj.role === 'sorveteiro' ? 'sorveteiro' : 'morador';
  const dayOffWeekday: WeekdayIndex =
    typeof obj.dayOffWeekday === 'number' &&
    Number.isInteger(obj.dayOffWeekday) &&
    obj.dayOffWeekday >= 0 &&
    obj.dayOffWeekday <= 6
      ? (obj.dayOffWeekday as WeekdayIndex)
      : ((fallbackIndex * 2 + 1) % 7 as WeekdayIndex);

  const app = obj.appearance;
  const appearance: CityResidentAppearance =
    app && typeof app === 'object'
      ? {
          skinTone: typeof app.skinTone === 'string' ? app.skinTone : SKIN_TONES[0],
          hairColor: typeof app.hairColor === 'string' ? app.hairColor : HAIR_COLORS[0],
          hairStyle:
            typeof app.hairStyle === 'string'
              ? (app.hairStyle as ResidentHairStyle)
              : gender === 'feminino'
                ? 'long_wave'
                : 'short_classic',
          shirtColor: typeof app.shirtColor === 'string' ? app.shirtColor : SHIRT_COLORS[0],
          pantsColor: typeof app.pantsColor === 'string' ? app.pantsColor : PANTS_COLORS[0],
          shoeColor: typeof app.shoeColor === 'string' ? app.shoeColor : SHOE_COLORS[0],
          accessory:
            typeof app.accessory === 'string'
              ? (app.accessory as ResidentAccessory)
              : 'none',
          apronColor:
            role === 'sorveteiro'
              ? typeof app.apronColor === 'string'
                ? app.apronColor
                : APRON_COLORS[0]
              : undefined,
        }
      : randomAppearance(gender, role === 'sorveteiro', new Set(), new Set());

  const currentWindowId = getWindowIdForTime(nowMs);
  const rawRoll = obj.parkRoll;
  const parkRoll: CityResidentParkRoll =
    rawRoll &&
    typeof rawRoll === 'object' &&
    typeof rawRoll.windowId === 'number' &&
    typeof rawRoll.windowEndsAt === 'number' &&
    typeof rawRoll.inPark === 'boolean'
      ? {
          windowId: rawRoll.windowId,
          windowEndsAt: rawRoll.windowEndsAt,
          inPark: rawRoll.inPark,
          offParkState: rawRoll.offParkState === 'working' ? 'working' : 'at_home',
        }
      : {
          windowId: currentWindowId,
          windowEndsAt: getWindowEndForId(currentWindowId),
          inPark: Math.random() < RESIDENT_PARK_SPAWN_CHANCE,
          offParkState: computeCoherentOffParkState({ dayOffWeekday }, new Date(nowMs)),
        };

  const history: CityResidentInteractionRecord[] = Array.isArray(obj.interactionHistory)
    ? obj.interactionHistory
        .filter(
          (rec): rec is CityResidentInteractionRecord =>
            Boolean(
              rec &&
                typeof rec === 'object' &&
                typeof rec.id === 'string' &&
                typeof rec.summary === 'string' &&
                typeof rec.timestamp === 'number'
            )
        )
        .slice(0, 20)
    : [];

  return {
    id:
      typeof obj.id === 'string' && obj.id
        ? obj.id
        : `resident-${fallbackIndex + 1}-${nowMs.toString(36)}`,
    name: obj.name.trim(),
    gender,
    role,
    dayOffWeekday,
    appearance,
    hasMet: Boolean(obj.hasMet),
    firstMetAt:
      typeof obj.firstMetAt === 'number' && Number.isFinite(obj.firstMetAt)
        ? obj.firstMetAt
        : undefined,
    lastGreetedAt:
      typeof obj.lastGreetedAt === 'number' && Number.isFinite(obj.lastGreetedAt)
        ? obj.lastGreetedAt
        : undefined,
    greetCount:
      typeof obj.greetCount === 'number' && Number.isFinite(obj.greetCount)
        ? Math.max(0, Math.floor(obj.greetCount))
        : 0,
    iceCreamsBought:
      typeof obj.iceCreamsBought === 'number' && Number.isFinite(obj.iceCreamsBought)
        ? Math.max(0, Math.floor(obj.iceCreamsBought))
        : 0,
    relationship: {
      friendship: clampAxis(obj.relationship?.friendship),
      trust: clampAxis(obj.relationship?.trust),
      sympathy: clampAxis(obj.relationship?.sympathy),
    },
    interactionHistory: history,
    parkRoll,
    futureHomeHouseId:
      typeof obj.futureHomeHouseId === 'string' && obj.futureHomeHouseId
        ? obj.futureHomeHouseId
        : FUTURE_HOUSE_IDS[fallbackIndex % FUTURE_HOUSE_IDS.length],
    futureJobMeta:
      obj.futureJobMeta && typeof obj.futureJobMeta === 'object'
        ? {
            occupationLabel:
              typeof obj.futureJobMeta.occupationLabel === 'string' &&
              obj.futureJobMeta.occupationLabel
                ? obj.futureJobMeta.occupationLabel
                : role === 'sorveteiro'
                  ? 'Sorveteiro do Parque'
                  : 'Morador do Bairro',
            canOfferPartTimeGig: Boolean(obj.futureJobMeta.canOfferPartTimeGig),
            gigId:
              typeof obj.futureJobMeta.gigId === 'string'
                ? obj.futureJobMeta.gigId
                : undefined,
          }
        : {
            occupationLabel:
              role === 'sorveteiro' ? 'Sorveteiro do Parque' : 'Morador do Bairro',
            canOfferPartTimeGig: role === 'sorveteiro',
            gigId: role === 'sorveteiro' ? ICE_CREAM_CART_META.futureGigReady.gigId : undefined,
          },
  };
}

export function sanitizeCityResidentsState(
  raw: unknown,
  nowMs: number = Date.now()
): { state: CityResidentsSaveState; needsPersist: boolean } {
  if (!raw || typeof raw !== 'object') {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }
  const obj = raw as Partial<CityResidentsSaveState>;
  if (!Array.isArray(obj.residents) || obj.residents.length !== 3) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const parsed = obj.residents
    .map((item, idx) => sanitizeResident(item, idx, nowMs))
    .filter((item): item is CityResident => Boolean(item));

  if (parsed.length !== 3) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const maleCount = parsed.filter((r) => r.gender === 'masculino').length;
  const femaleCount = parsed.filter((r) => r.gender === 'feminino').length;
  const vendorCount = parsed.filter((r) => r.role === 'sorveteiro').length;
  if (maleCount !== 2 || femaleCount !== 1 || vendorCount !== 1) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const base: CityResidentsSaveState = {
    version: 1,
    generatedAt:
      typeof obj.generatedAt === 'number' && Number.isFinite(obj.generatedAt)
        ? obj.generatedAt
        : nowMs,
    residents: [parsed[0], parsed[1], parsed[2]],
  };

  const synced = syncCityResidentsWindows(base, nowMs);
  return {
    state: synced.nextState,
    needsPersist: synced.changed,
  };
}

/**
 * Anti-exploit 30-minute real-time window evaluator.
 * Never re-rolls a resident's park presence inside the same 30-minute window.
 */
export function syncCityResidentsWindows(
  state: CityResidentsSaveState,
  nowMs: number = Date.now()
): { nextState: CityResidentsSaveState; changed: boolean } {
  const currentWindowId = getWindowIdForTime(nowMs);
  const currentWindowEndsAt = getWindowEndForId(currentWindowId);
  const nowDate = new Date(nowMs);
  let changed = false;

  const updated = state.residents.map((resident) => {
    const roll = resident.parkRoll;
    if (
      roll &&
      roll.windowId === currentWindowId &&
      nowMs < roll.windowEndsAt
    ) {
      return resident;
    }

    changed = true;
    const nextInPark = Math.random() < RESIDENT_PARK_SPAWN_CHANCE;
    const nextOffParkState = computeCoherentOffParkState(resident, nowDate);
    return {
      ...resident,
      parkRoll: {
        windowId: currentWindowId,
        windowEndsAt: currentWindowEndsAt,
        inPark: nextInPark,
        offParkState: nextOffParkState,
      },
    };
  });

  if (!changed) {
    return { nextState: state, changed: false };
  }

  return {
    nextState: {
      ...state,
      residents: [updated[0], updated[1], updated[2]],
    },
    changed: true,
  };
}

export function isVendorOnCartSchedule(
  resident: Pick<CityResident, 'role' | 'dayOffWeekday'>,
  nowDate: Date = new Date()
): boolean {
  if (resident.role !== 'sorveteiro') return false;
  const weekday = nowDate.getDay() as WeekdayIndex;
  const hour = nowDate.getHours();
  if (weekday === resident.dayOffWeekday) return false;
  return hour >= ICE_CREAM_CART_OPEN_HOUR && hour < ICE_CREAM_CART_CLOSE_HOUR;
}

export function getResidentParkStatus(
  resident: CityResident,
  nowDate: Date = new Date()
): ResidentLocationStatus {
  if (isVendorOnCartSchedule(resident, nowDate)) {
    return 'at_cart';
  }
  if (resident.parkRoll?.inPark) {
    return 'strolling_park';
  }
  return resident.parkRoll?.offParkState ?? 'at_home';
}

export function getResidentStatusLabel(
  resident: CityResident,
  status: ResidentLocationStatus
): string {
  if (status === 'at_cart') {
    return '🍦 Atendendo no Carrinho de Sorvetes (09h–18h)';
  }
  if (status === 'strolling_park') {
    if (resident.role === 'sorveteiro') {
      return '🌳 Passeando no parque (fora do expediente do carrinho)';
    }
    return '🚶 Passeando pelo Parque Municipal';
  }
  if (status === 'working') {
    return `💼 Em turno (${resident.futureJobMeta.occupationLabel})`;
  }
  return '🏠 Descansando em casa';
}

export function getRelationshipTierLabel(resident: CityResident): string {
  if (!resident.hasMet) return 'Ainda não apresentados';
  const avg = Math.round(
    (resident.relationship.friendship +
      resident.relationship.trust +
      resident.relationship.sympathy) /
      3
  );
  if (avg >= 65) return 'Amigo Próximo';
  if (avg >= 35) return 'Bom Conhecido';
  if (avg >= 12) return 'Conhecido Simpático';
  return 'Primeiro Contato';
}

export function applyResidentGreeting(
  state: CityResidentsSaveState,
  residentId: string,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  speechLine: string;
  firstContact: boolean;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return {
      nextState: state,
      resident: null,
      speechLine: 'Olá! Que ótimo passear pelo parque hoje.',
      firstContact: false,
    };
  }

  const target = state.residents[idx];
  const isFirstContact = !target.hasMet;
  const recentGreet =
    typeof target.lastGreetedAt === 'number' &&
    nowMs - target.lastGreetedAt < 2 * 60 * 1000;

  const deltaFriend = isFirstContact ? 6 : recentGreet ? 0 : 3;
  const deltaTrust = isFirstContact ? 4 : recentGreet ? 0 : 2;
  const deltaSympathy = isFirstContact ? 5 : recentGreet ? 0 : 2;

  const safePet = petName.trim() || 'seu pet';
  const roleLabel =
    target.role === 'sorveteiro' ? 'sou quem cuida do carrinho de sorvetes daqui' : `moro aqui pelo bairro`;

  const speechLine = isFirstContact
    ? `Prazer em conhecer vocês! Eu me chamo ${target.name} e ${roleLabel}. Que simpatia o ${safePet}!`
    : recentGreet
      ? `Haha, oi de novo! Que bom ver você e o ${safePet} aproveitando o parque.`
      : target.role === 'sorveteiro'
        ? `Oi! Que bom te ver de novo por aqui, ${safePet}! Se bater vontade de um sorvete refrescante, é só chamar.`
        : `Olá! O parque está super agradável hoje, não acha? Adorei rever você e o ${safePet}!`;

  const record: CityResidentInteractionRecord = {
    id: `greet-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'greet',
    summary: isFirstContact
      ? `Primeiro contato com ${safePet} no Parque Municipal.`
      : `Cumprimento simpático com ${safePet} no Parque.`,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    hasMet: true,
    firstMetAt: target.firstMetAt ?? nowMs,
    lastGreetedAt: nowMs,
    greetCount: target.greetCount + 1,
    relationship: {
      friendship: Math.min(100, target.relationship.friendship + deltaFriend),
      trust: Math.min(100, target.relationship.trust + deltaTrust),
      sympathy: Math.min(100, target.relationship.sympathy + deltaSympathy),
    },
    interactionHistory: [record, ...target.interactionHistory].slice(0, 20),
  };

  const nextResidents = [...state.residents] as [CityResident, CityResident, CityResident];
  nextResidents[idx] = updatedResident;

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    speechLine,
    firstContact: isFirstContact,
  };
}

export function applyResidentIceCreamPurchase(
  state: CityResidentsSaveState,
  residentId: string,
  item: IceCreamMenuItem,
  petName: string,
  nowMs: number = Date.now()
): {
  nextState: CityResidentsSaveState;
  resident: CityResident | null;
  speechLine: string;
} {
  const idx = state.residents.findIndex((r) => r.id === residentId);
  if (idx < 0) {
    return {
      nextState: state,
      resident: null,
      speechLine: `Aqui está seu ${item.name}! Bom proveito!`,
    };
  }

  const target = state.residents[idx];
  const safePet = petName.trim() || 'seu pet';
  const record: CityResidentInteractionRecord = {
    id: `ice-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'ice_cream',
    summary: `Serviu ${item.emoji} ${item.name} para ${safePet} (${item.price} moedas).`,
    timestamp: nowMs,
  };

  const updatedResident: CityResident = {
    ...target,
    hasMet: true,
    firstMetAt: target.firstMetAt ?? nowMs,
    iceCreamsBought: target.iceCreamsBought + 1,
    relationship: {
      friendship: Math.min(100, target.relationship.friendship + 4),
      trust: Math.min(100, target.relationship.trust + 3),
      sympathy: Math.min(100, target.relationship.sympathy + 4),
    },
    interactionHistory: [record, ...target.interactionHistory].slice(0, 20),
  };

  const nextResidents = [...state.residents] as [CityResident, CityResident, CityResident];
  nextResidents[idx] = updatedResident;

  return {
    nextState: {
      ...state,
      residents: nextResidents,
    },
    resident: updatedResident,
    speechLine: `Caprichei nesse ${item.name} para o ${safePet}! Aproveitem o passeio no parque!`,
  };
}
