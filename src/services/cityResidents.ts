import type {
  CityResident,
  CityResidentAppearance,
  CityResidentInteractionRecord,
  CityResidentParkRoll,
  CityResidentsSaveState,
  IceCreamMenuItem,
  IceCreamMenuItemId,
  PetResidentAccessory,
  PetResidentCatalogEntry,
  PetResidentEarTrait,
  PetResidentSpecies,
  ResidentGender,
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

// ============================================================================
// CATÁLOGO DE 50 VARIAÇÕES DE ANIMAIS & SERES PETS (ZERO HUMANOS)
// ============================================================================

export const PET_SPECIES_LABELS: Record<PetResidentSpecies, string> = {
  dog_floppy: 'Cãozinho Orelha Caída',
  dog_perky: 'Cãozinho Orelha em Pé',
  cat: 'Gatinho',
  rabbit: 'Coelhinho',
  fox: 'Raposinha',
  bear: 'Ursinho',
  panda: 'Pandinha',
  hamster: 'Hamster',
  raccoon: 'Guaxinim',
  capybara: 'Capivara',
  owl: 'Corujinha',
  duck_bird: 'Passarinho',
  turtle: 'Tartaruguita',
  axolotl: 'Axolote',
  mini_dragon: 'Mini Dragão',
  magic_creature: 'Ser Mágico',
};

const VALID_PET_SPECIES = new Set<PetResidentSpecies>(
  Object.keys(PET_SPECIES_LABELS) as PetResidentSpecies[]
);
const VALID_EAR_TRAITS = new Set<PetResidentEarTrait>([
  'default',
  'spotted',
  'striped',
  'tufted',
  'starry',
  'fluffy',
]);
const VALID_ACCESSORIES = new Set<PetResidentAccessory>([
  'none',
  'apron',
  'glasses',
  'bow',
  'cap',
  'scarf',
  'ribbon',
]);

export const PET_RESIDENT_CATALOG: PetResidentCatalogEntry[] = [
  // 1..5 Cães Orelha Caída
  { id: 'pet_01', name: 'Biscoito', gender: 'masculino', species: 'dog_floppy', speciesLabel: 'Cãozinho Caramelo', primaryColor: '#D99B52', secondaryColor: '#FDE6C4', accentColor: '#92400E', eyeColor: '#1E140E', earTrait: 'default', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_02', name: 'Paçoca', gender: 'masculino', species: 'dog_floppy', speciesLabel: 'Beagle Pintado', primaryColor: '#F5EFE6', secondaryColor: '#B45309', accentColor: '#78350F', eyeColor: '#291D16', earTrait: 'spotted', accessory: 'cap', apronColor: '#E0F2FE' },
  { id: 'pet_03', name: 'Cacau', gender: 'feminino', species: 'dog_floppy', speciesLabel: 'Poodle Chocolate', primaryColor: '#8D5524', secondaryColor: '#EAD2B5', accentColor: '#F472B6', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_04', name: 'Toby', gender: 'masculino', species: 'dog_floppy', speciesLabel: 'Spaniel Dourado', primaryColor: '#EAB308', secondaryColor: '#FEF9C3', accentColor: '#CA8A04', eyeColor: '#241911', earTrait: 'fluffy', accessory: 'glasses', apronColor: '#FEF3C7' },

  // 5..8 Cães Orelha em Pé
  { id: 'pet_05', name: 'Zeca', gender: 'masculino', species: 'dog_perky', speciesLabel: 'Shiba Alegre', primaryColor: '#EA8C3A', secondaryColor: '#FFF7ED', accentColor: '#DC2626', eyeColor: '#1E140E', earTrait: 'default', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_06', name: 'Apollo', gender: 'masculino', species: 'dog_perky', speciesLabel: 'Husky Polar', primaryColor: '#94A3B8', secondaryColor: '#F8FAFC', accentColor: '#38BDF8', eyeColor: '#0284C7', earTrait: 'striped', accessory: 'none', apronColor: '#FEF3C7' },
  { id: 'pet_07', name: 'Amora', gender: 'feminino', species: 'dog_perky', speciesLabel: 'Corgi Fofa', primaryColor: '#F59E0B', secondaryColor: '#FFFBEB', accentColor: '#EC4899', eyeColor: '#1E140E', earTrait: 'default', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_08', name: 'Rexy', gender: 'masculino', species: 'dog_perky', speciesLabel: 'Pastor Dourado', primaryColor: '#C28246', secondaryColor: '#F5DEC0', accentColor: '#475569', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'cap', apronColor: '#E0F2FE' },

  // 9..13 Gatos
  { id: 'pet_09', name: 'Mingau', gender: 'masculino', species: 'cat', speciesLabel: 'Gatinho Listrado', primaryColor: '#CBD5E1', secondaryColor: '#F8FAFC', accentColor: '#64748B', eyeColor: '#047857', earTrait: 'striped', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_10', name: 'Laranja', gender: 'masculino', species: 'cat', speciesLabel: 'Gatinho Tigrado', primaryColor: '#FB923C', secondaryColor: '#FFEDD5', accentColor: '#C2410C', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_11', name: 'Mia', gender: 'feminino', species: 'cat', speciesLabel: 'Gatinha Siamês', primaryColor: '#F5E6D3', secondaryColor: '#785A46', accentColor: '#F472B6', eyeColor: '#0369A1', earTrait: 'default', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_12', name: 'Fumaça', gender: 'masculino', species: 'cat', speciesLabel: 'Gatinho Cinza', primaryColor: '#64748B', secondaryColor: '#E2E8F0', accentColor: '#FBBF24', eyeColor: '#D97706', earTrait: 'tufted', accessory: 'apron', apronColor: '#FEF3C7' },
  { id: 'pet_13', name: 'Mel', gender: 'feminino', species: 'cat', speciesLabel: 'Gatinha Tricolor', primaryColor: '#FEF3C7', secondaryColor: '#F59E0B', accentColor: '#334155', eyeColor: '#15803D', earTrait: 'spotted', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 14..17 Coelhos
  { id: 'pet_14', name: 'Algodão', gender: 'masculino', species: 'rabbit', speciesLabel: 'Coelhinho Branco', primaryColor: '#F8FAFC', secondaryColor: '#FDE8EF', accentColor: '#F472B6', eyeColor: '#BE185D', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_15', name: 'Cenourinha', gender: 'feminino', species: 'rabbit', speciesLabel: 'Coelhinha Canela', primaryColor: '#D49A6A', secondaryColor: '#FFF5EB', accentColor: '#FB923C', eyeColor: '#1E140E', earTrait: 'default', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_16', name: 'Pompão', gender: 'masculino', species: 'rabbit', speciesLabel: 'Coelhinho Cinza', primaryColor: '#9CA3AF', secondaryColor: '#F3F4F6', accentColor: '#60A5FA', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_17', name: 'Jujuba', gender: 'feminino', species: 'rabbit', speciesLabel: 'Coelhinha Lavanda', primaryColor: '#DDD6FE', secondaryColor: '#F5F3FF', accentColor: '#A855F7', eyeColor: '#4C1D95', earTrait: 'fluffy', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 18..20 Raposas
  { id: 'pet_18', name: 'Foxy', gender: 'masculino', species: 'fox', speciesLabel: 'Raposinha Ruiva', primaryColor: '#EA580C', secondaryColor: '#FFF7ED', accentColor: '#292524', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_19', name: 'Rubi', gender: 'feminino', species: 'fox', speciesLabel: 'Raposinha Ártica', primaryColor: '#E2E8F0', secondaryColor: '#FFFFFF', accentColor: '#FB7185', eyeColor: '#0F172A', earTrait: 'fluffy', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_20', name: 'Canela', gender: 'masculino', species: 'fox', speciesLabel: 'Raposinha Dourada', primaryColor: '#D97706', secondaryColor: '#FEF3C7', accentColor: '#451A03', eyeColor: '#1E140E', earTrait: 'default', accessory: 'cap', apronColor: '#E0F2FE' },

  // 21..23 Ursos
  { id: 'pet_21', name: 'Barnabé', gender: 'masculino', species: 'bear', speciesLabel: 'Ursinho Pardo', primaryColor: '#9A6338', secondaryColor: '#E6C29F', accentColor: '#B45309', eyeColor: '#1E140E', earTrait: 'default', accessory: 'apron', apronColor: '#FEF3C7' },
  { id: 'pet_22', name: 'Pudim', gender: 'masculino', species: 'bear', speciesLabel: 'Ursinho Mel', primaryColor: '#E5A95C', secondaryColor: '#FEF3C7', accentColor: '#059669', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#E0F2FE' },
  { id: 'pet_23', name: 'Nina', gender: 'feminino', species: 'bear', speciesLabel: 'Ursinha Polar', primaryColor: '#F1F5F9', secondaryColor: '#FFFFFF', accentColor: '#F43F5E', eyeColor: '#1E293B', earTrait: 'default', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 24..26 Pandas
  { id: 'pet_24', name: 'Bambu', gender: 'masculino', species: 'panda', speciesLabel: 'Pandinha Clássico', primaryColor: '#F8FAFC', secondaryColor: '#1E293B', accentColor: '#22C55E', eyeColor: '#0F172A', earTrait: 'spotted', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_25', name: 'Mochi', gender: 'feminino', species: 'panda', speciesLabel: 'Pandinha Doce', primaryColor: '#FFFDF9', secondaryColor: '#334155', accentColor: '#EC4899', eyeColor: '#1E140E', earTrait: 'spotted', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_26', name: 'Kiko', gender: 'masculino', species: 'panda', speciesLabel: 'Panda Vermelho', primaryColor: '#C2410C', secondaryColor: '#7C2D12', accentColor: '#FED7AA', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'glasses', apronColor: '#E0F2FE' },

  // 27..29 Hamsters
  { id: 'pet_27', name: 'Amendoim', gender: 'masculino', species: 'hamster', speciesLabel: 'Hamster Dourado', primaryColor: '#FBBF24', secondaryColor: '#FFFBEB', accentColor: '#EA580C', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'cap', apronColor: '#FEF3C7' },
  { id: 'pet_28', name: 'Pipoca', gender: 'feminino', species: 'hamster', speciesLabel: 'Hamster Creme', primaryColor: '#FDE68A', secondaryColor: '#FFFFFF', accentColor: '#F472B6', eyeColor: '#1E140E', earTrait: 'spotted', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_29', name: 'Bolinha', gender: 'masculino', species: 'hamster', speciesLabel: 'Hamster Cinza', primaryColor: '#94A3B8', secondaryColor: '#F1F5F9', accentColor: '#2563EB', eyeColor: '#0F172A', earTrait: 'default', accessory: 'glasses', apronColor: '#E0F2FE' },

  // 30..32 Guaxinins
  { id: 'pet_30', name: 'Bandido', gender: 'masculino', species: 'raccoon', speciesLabel: 'Guaxinim Travesso', primaryColor: '#94A3B8', secondaryColor: '#E2E8F0', accentColor: '#1E293B', eyeColor: '#0F172A', earTrait: 'striped', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_31', name: 'Risca', gender: 'feminino', species: 'raccoon', speciesLabel: 'Guaxinim Prata', primaryColor: '#CBD5E1', secondaryColor: '#F8FAFC', accentColor: '#334155', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_32', name: 'Teco', gender: 'masculino', species: 'raccoon', speciesLabel: 'Guaxinim Marrom', primaryColor: '#A88B73', secondaryColor: '#F5EBE0', accentColor: '#3E2723', eyeColor: '#1E140E', earTrait: 'striped', accessory: 'cap', apronColor: '#E0F2FE' },

  // 33..35 Capivaras
  { id: 'pet_33', name: 'Capi', gender: 'masculino', species: 'capybara', speciesLabel: 'Capivara Zen', primaryColor: '#A67B5B', secondaryColor: '#D9B99B', accentColor: '#654321', eyeColor: '#1E140E', earTrait: 'default', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_34', name: 'Tangerina', gender: 'feminino', species: 'capybara', speciesLabel: 'Capivara Laranja', primaryColor: '#B8835B', secondaryColor: '#F0D5B8', accentColor: '#F97316', eyeColor: '#1E140E', earTrait: 'default', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_35', name: 'Bento', gender: 'masculino', species: 'capybara', speciesLabel: 'Capivara Cacau', primaryColor: '#8B5E3C', secondaryColor: '#D2B48C', accentColor: '#10B981', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#E0F2FE' },

  // 36..38 Corujinhas
  { id: 'pet_36', name: 'Sabino', gender: 'masculino', species: 'owl', speciesLabel: 'Corujinha Sábia', primaryColor: '#8D6E63', secondaryColor: '#EFEBE9', accentColor: '#F59E0B', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_37', name: 'Aurora', gender: 'feminino', species: 'owl', speciesLabel: 'Corujinha das Neves', primaryColor: '#E2E8F0', secondaryColor: '#FFFFFF', accentColor: '#F472B6', eyeColor: '#0369A1', earTrait: 'tufted', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_38', name: 'Noctis', gender: 'masculino', species: 'owl', speciesLabel: 'Corujinha Noturna', primaryColor: '#6366F1', secondaryColor: '#E0E7FF', accentColor: '#FBBF24', eyeColor: '#1E1B4B', earTrait: 'starry', accessory: 'none', apronColor: '#E0F2FE' },

  // 39..41 Passarinhos / Patinhos
  { id: 'pet_39', name: 'Piu', gender: 'masculino', species: 'duck_bird', speciesLabel: 'Patinho Sol', primaryColor: '#FACC15', secondaryColor: '#FEF9C3', accentColor: '#F97316', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'cap', apronColor: '#FEF3C7' },
  { id: 'pet_40', name: 'Celeste', gender: 'feminino', species: 'duck_bird', speciesLabel: 'Passarinha Azul', primaryColor: '#60A5FA', secondaryColor: '#EFF6FF', accentColor: '#F59E0B', eyeColor: '#0F172A', earTrait: 'tufted', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_41', name: 'Kiwi', gender: 'masculino', species: 'duck_bird', speciesLabel: 'Periquito Verde', primaryColor: '#4ADE80', secondaryColor: '#DCFCE7', accentColor: '#FBBF24', eyeColor: '#1E140E', earTrait: 'default', accessory: 'scarf', apronColor: '#E0F2FE' },

  // 42..44 Tartaruguitas
  { id: 'pet_42', name: 'Casquinho', gender: 'masculino', species: 'turtle', speciesLabel: 'Tartaruguita Verde', primaryColor: '#4ADE80', secondaryColor: '#86EFAC', accentColor: '#15803D', eyeColor: '#1E140E', earTrait: 'spotted', accessory: 'glasses', apronColor: '#FEF3C7' },
  { id: 'pet_43', name: 'Coral', gender: 'feminino', species: 'turtle', speciesLabel: 'Tartaruguita Marinha', primaryColor: '#2DD4BF', secondaryColor: '#CCFBF1', accentColor: '#0F766E', eyeColor: '#0F172A', earTrait: 'starry', accessory: 'ribbon', apronColor: '#FCE7F3' },
  { id: 'pet_44', name: 'musgo', gender: 'masculino', species: 'turtle', speciesLabel: 'Tartaruguita Oliva', primaryColor: '#84CC16', secondaryColor: '#ECFCCB', accentColor: '#4D7C0F', eyeColor: '#1E140E', earTrait: 'default', accessory: 'apron', apronColor: '#E0F2FE' },

  // 45..46 Axolotes
  { id: 'pet_45', name: 'Lótus', gender: 'feminino', species: 'axolotl', speciesLabel: 'Axolote Rosa', primaryColor: '#F9A8D4', secondaryColor: '#FCE7F3', accentColor: '#DB2777', eyeColor: '#1E140E', earTrait: 'fluffy', accessory: 'bow', apronColor: '#FCE7F3' },
  { id: 'pet_46', name: 'Gota', gender: 'masculino', species: 'axolotl', speciesLabel: 'Axolote Celeste', primaryColor: '#7DD3FC', secondaryColor: '#E0F2FE', accentColor: '#0284C7', eyeColor: '#0F172A', earTrait: 'fluffy', accessory: 'scarf', apronColor: '#FEF3C7' },

  // 47..48 Mini Dragões
  { id: 'pet_47', name: 'Faísca', gender: 'masculino', species: 'mini_dragon', speciesLabel: 'Mini Dragão Rubro', primaryColor: '#F87171', secondaryColor: '#FEE2E2', accentColor: '#F59E0B', eyeColor: '#1E140E', earTrait: 'tufted', accessory: 'scarf', apronColor: '#FEF3C7' },
  { id: 'pet_48', name: 'Esmeralda', gender: 'feminino', species: 'mini_dragon', speciesLabel: 'Mini Dragão Jade', primaryColor: '#34D399', secondaryColor: '#D1FAE5', accentColor: '#FBBF24', eyeColor: '#064E3B', earTrait: 'starry', accessory: 'ribbon', apronColor: '#FCE7F3' },

  // 49..50 Seres Pets Mágicos
  { id: 'pet_49', name: 'Cometa', gender: 'masculino', species: 'magic_creature', speciesLabel: 'Criaturinha Estelar', primaryColor: '#A78BFA', secondaryColor: '#EDE9FE', accentColor: '#FDE047', eyeColor: '#1E1B4B', earTrait: 'starry', accessory: 'none', apronColor: '#E0F2FE' },
  { id: 'pet_50', name: 'Estrela', gender: 'feminino', species: 'magic_creature', speciesLabel: 'Fadinha Floral', primaryColor: '#F472B6', secondaryColor: '#FDF2F8', accentColor: '#FDE047', eyeColor: '#4C1D95', earTrait: 'starry', accessory: 'bow', apronColor: '#FCE7F3' },
];

// Normalize pet_44 name capitalization cleanly
PET_RESIDENT_CATALOG[43].name = 'Musgo';

const CATALOG_BY_ID = new Map<string, PetResidentCatalogEntry>(
  PET_RESIDENT_CATALOG.map((entry) => [entry.id, entry])
);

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

export function catalogEntryToAppearance(
  entry: PetResidentCatalogEntry,
  forceVendorApron = false
): CityResidentAppearance {
  return {
    catalogId: entry.id,
    species: entry.species,
    speciesLabel: entry.speciesLabel,
    primaryColor: entry.primaryColor,
    secondaryColor: entry.secondaryColor,
    accentColor: entry.accentColor,
    eyeColor: entry.eyeColor,
    earTrait: entry.earTrait,
    accessory: forceVendorApron && entry.accessory === 'none' ? 'apron' : entry.accessory,
    apronColor: entry.apronColor ?? '#FEF3C7',
  };
}

/**
 * Picks distinct random pet/animal variations from the 50-entry catalog
 * (reusable for both the 3 initial Phase 1A residents and future 10-neighbor generation).
 */
export function pickCatalogEntriesForGenders(
  genders: ResidentGender[],
  excludeCatalogIds: Set<string> = new Set()
): PetResidentCatalogEntry[] {
  const usedIds = new Set<string>(excludeCatalogIds);
  const chosen: PetResidentCatalogEntry[] = [];

  for (const gender of genders) {
    const candidates = PET_RESIDENT_CATALOG.filter(
      (e) => e.gender === gender && !usedIds.has(e.id)
    );
    const fallbackPool =
      candidates.length > 0
        ? candidates
        : PET_RESIDENT_CATALOG.filter((e) => !usedIds.has(e.id));
    const entry = pickRandom(
      fallbackPool.length > 0 ? fallbackPool : PET_RESIDENT_CATALOG
    );
    usedIds.add(entry.id);
    chosen.push(entry);
  }

  return chosen;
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
  const pickedEntries = pickCatalogEntriesForGenders([
    'masculino',
    'masculino',
    'feminino',
  ]);
  const daysOff = pickDistinct<WeekdayIndex>([0, 1, 2, 3, 4, 5, 6], 3);
  const vendorIndex = Math.floor(Math.random() * 3); // 0, 1 ou 2 aleatório
  const houses = pickDistinct(FUTURE_HOUSE_IDS, 3);
  const occupations = pickDistinct(OTHER_OCCUPATION_POOL, 3);

  const list = pickedEntries.map((entry, idx): CityResident => {
    const isVendor = idx === vendorIndex;
    const role: ResidentRole = isVendor ? 'sorveteiro' : 'morador';
    const dayOffWeekday = daysOff[idx];

    return {
      id: `resident-${idx + 1}-${nowMs.toString(36)}`,
      name: entry.name,
      gender: entry.gender,
      role,
      dayOffWeekday,
      appearance: catalogEntryToAppearance(entry, isVendor),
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

function isValidPetAppearance(rawApp: unknown): rawApp is CityResidentAppearance {
  if (!rawApp || typeof rawApp !== 'object') return false;
  const app = rawApp as Partial<CityResidentAppearance>;
  // Legacy human appearances had skinTone / hairStyle and no valid species
  if (
    typeof (rawApp as { skinTone?: unknown }).skinTone === 'string' ||
    typeof (rawApp as { hairStyle?: unknown }).hairStyle === 'string'
  ) {
    return false;
  }
  return (
    typeof app.species === 'string' &&
    VALID_PET_SPECIES.has(app.species) &&
    typeof app.primaryColor === 'string' &&
    typeof app.secondaryColor === 'string' &&
    typeof app.accentColor === 'string' &&
    typeof app.eyeColor === 'string'
  );
}

function sanitizeResident(
  raw: unknown,
  fallbackIndex: number,
  nowMs: number,
  usedCatalogIds: Set<string>
): { resident: CityResident; migratedFromLegacy: boolean } | null {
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

  let migratedFromLegacy = false;
  let resolvedName = obj.name.trim();
  let appearance: CityResidentAppearance;

  if (isValidPetAppearance(obj.appearance)) {
    const rawApp = obj.appearance;
    const catEntry =
      typeof rawApp.catalogId === 'string'
        ? CATALOG_BY_ID.get(rawApp.catalogId)
        : undefined;
    const catalogId = catEntry ? catEntry.id : `pet_custom_${fallbackIndex + 1}`;
    if (catEntry) usedCatalogIds.add(catEntry.id);
    appearance = {
      catalogId,
      species: rawApp.species,
      speciesLabel:
        typeof rawApp.speciesLabel === 'string' && rawApp.speciesLabel
          ? rawApp.speciesLabel
          : PET_SPECIES_LABELS[rawApp.species],
      primaryColor: rawApp.primaryColor,
      secondaryColor: rawApp.secondaryColor,
      accentColor: rawApp.accentColor,
      eyeColor: rawApp.eyeColor,
      earTrait: VALID_EAR_TRAITS.has(rawApp.earTrait) ? rawApp.earTrait : 'default',
      accessory: VALID_ACCESSORIES.has(rawApp.accessory) ? rawApp.accessory : 'none',
      apronColor:
        typeof rawApp.apronColor === 'string'
          ? rawApp.apronColor
          : '#FEF3C7',
    };
  } else {
    // Automatic migration of legacy human resident into a 50-catalog animal/pet variation
    migratedFromLegacy = true;
    const [picked] = pickCatalogEntriesForGenders([gender], usedCatalogIds);
    usedCatalogIds.add(picked.id);
    appearance = catalogEntryToAppearance(picked, role === 'sorveteiro');
    resolvedName = picked.name;
  }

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
    migratedFromLegacy,
    resident: {
      id:
        typeof obj.id === 'string' && obj.id
          ? obj.id
          : `resident-${fallbackIndex + 1}-${nowMs.toString(36)}`,
      name: resolvedName,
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

  const usedCatalogIds = new Set<string>();
  let anyMigrated = false;

  const parsedResults = obj.residents
    .map((item, idx) => sanitizeResident(item, idx, nowMs, usedCatalogIds))
    .filter(
      (
        res
      ): res is { resident: CityResident; migratedFromLegacy: boolean } =>
        Boolean(res)
    );

  if (parsedResults.length !== 3) {
    return { state: generateCityResidentsState(nowMs), needsPersist: true };
  }

  const parsed = parsedResults.map((r) => {
    if (r.migratedFromLegacy) anyMigrated = true;
    return r.resident;
  });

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
    needsPersist: anyMigrated || synced.changed,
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
    return '🐾 Passeando pelo Parque Municipal';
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
    target.role === 'sorveteiro'
      ? 'sou quem cuida do carrinho de sorvetes daqui'
      : 'moro aqui pelo bairro';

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
