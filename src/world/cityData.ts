import type { QuickGigId } from '../types/game';

export type CityWorkContext = 'all' | 'mercado' | 'prefeitura' | 'laboratorio';

export interface CityHouse {
  id: string;
  number: string;
  label: string;
  isPlayerHouse: boolean;
  ownerType: 'player' | 'npc' | 'friend_slot';
  friendSlotIndex?: number;
  sizeVariant: 'terrea' | 'sobrado' | 'mansao';
  sizeLabel: string;
  roofColor: string;
  facadeColor: string;
  trimColor: string;
  x: number;
  y: number;
  doorX: number;
  doorY: number;
  hint: string;
}

export interface CityLandmark {
  id: 'mercado' | 'loja_moveis' | 'prefeitura' | 'laboratorio' | 'parque';
  emoji: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  x: number;
  y: number;
  doorX: number;
  doorY: number;
  accentColor: string;
  roofColor: string;
  facadeColor: string;
  quickGigId?: QuickGigId;
  workContext?: Exclude<CityWorkContext, 'all'>;
}

export const WORK_CONTEXT_META: Record<
  Exclude<CityWorkContext, 'all'>,
  {
    emoji: string;
    title: string;
    subtitle: string;
    recommendedShiftId: 'delivery' | 'cafe' | 'freelancer';
    recommendedQuickGigId: QuickGigId;
    traitsLabel: string;
  }
> = {
  mercado: {
    emoji: '🛒',
    title: 'Mercadinho do Bairro',
    subtitle: 'Vagas de caixa, reposição e entregas · Foco em Carisma & Culinária',
    recommendedShiftId: 'cafe',
    recommendedQuickGigId: 'express_sort',
    traitsLabel: 'Carisma & Culinária',
  },
  prefeitura: {
    emoji: '🏛️',
    title: 'Prefeitura Municipal',
    subtitle: 'Serviços urbanos, atendimento e zeladoria · Foco em Carisma & Organização',
    recommendedShiftId: 'delivery',
    recommendedQuickGigId: 'neighborhood_clean',
    traitsLabel: 'Carisma & Organização',
  },
  laboratorio: {
    emoji: '🔬',
    title: 'Laboratório de Pesquisa',
    subtitle: 'Análises técnicas, sistemas e pesquisa · Foco em Lógica & Mecânica',
    recommendedShiftId: 'freelancer',
    recommendedQuickGigId: 'digital_freelance',
    traitsLabel: 'Lógica & Mecânica',
  },
};

export const CITY_HOUSES: CityHouse[] = [
  {
    id: 'house-1',
    number: 'Nº 101',
    label: 'Sua Casa',
    isPlayerHouse: true,
    ownerType: 'player',
    sizeVariant: 'sobrado',
    sizeLabel: 'Sua Residência',
    roofColor: '#C2410C',
    facadeColor: '#FEF3C7',
    trimColor: '#92400E',
    x: 130,
    y: 120,
    doorX: 130,
    doorY: 184,
    hint: 'Voltar para o quintal e cômodos da sua casa.',
  },
  {
    id: 'house-2',
    number: 'Nº 103',
    label: 'Casa da Vizinha Ana',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea',
    roofColor: '#0284C7',
    facadeColor: '#F8FAFC',
    trimColor: '#0369A1',
    x: 270,
    y: 120,
    doorX: 270,
    doorY: 184,
    hint: 'Residência tranquila com jardim florido na frente.',
  },
  {
    id: 'house-3',
    number: 'Nº 105',
    label: 'Sobrado do Sr. Bento',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'sobrado',
    sizeLabel: 'Sobrado Médio',
    roofColor: '#059669',
    facadeColor: '#ECFDF5',
    trimColor: '#065F46',
    x: 410,
    y: 120,
    doorX: 410,
    doorY: 184,
    hint: 'Cheirinho de bolo saindo pela janela da cozinha.',
  },
  {
    id: 'house-4',
    number: 'Nº 107',
    label: 'Chalé das Flores',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea',
    roofColor: '#DB2777',
    facadeColor: '#FDF2F8',
    trimColor: '#9D174D',
    x: 550,
    y: 120,
    doorX: 550,
    doorY: 184,
    hint: 'Varanda acolhedora cheia de vasinhos coloridos.',
  },
  {
    id: 'house-5',
    number: 'Nº 109',
    label: 'Mansão Bela Vista',
    isPlayerHouse: false,
    ownerType: 'npc',
    sizeVariant: 'mansao',
    sizeLabel: 'Casa Grande',
    roofColor: '#6D28D9',
    facadeColor: '#F5F3FF',
    trimColor: '#4C1D95',
    x: 690,
    y: 120,
    doorX: 690,
    doorY: 184,
    hint: 'Casarão espaçoso na esquina da alameda norte.',
  },
  {
    id: 'house-6',
    number: 'Nº 102',
    label: 'Casa Amigo #1',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 1,
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea',
    roofColor: '#D97706',
    facadeColor: '#FFFBEB',
    trimColor: '#92400E',
    x: 130,
    y: 440,
    doorX: 130,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
  {
    id: 'house-7',
    number: 'Nº 104',
    label: 'Casa Amigo #2',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 2,
    sizeVariant: 'sobrado',
    sizeLabel: 'Sobrado Médio',
    roofColor: '#0D9488',
    facadeColor: '#F0FDFA',
    trimColor: '#115E59',
    x: 270,
    y: 440,
    doorX: 270,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
  {
    id: 'house-8',
    number: 'Nº 106',
    label: 'Casa Amigo #3',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 3,
    sizeVariant: 'mansao',
    sizeLabel: 'Casa Grande',
    roofColor: '#E11D48',
    facadeColor: '#FFF1F2',
    trimColor: '#9F1239',
    x: 410,
    y: 440,
    doorX: 410,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
  {
    id: 'house-9',
    number: 'Nº 108',
    label: 'Casa Amigo #4',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 4,
    sizeVariant: 'sobrado',
    sizeLabel: 'Sobrado Médio',
    roofColor: '#4F46E5',
    facadeColor: '#EEF2FF',
    trimColor: '#312E81',
    x: 550,
    y: 440,
    doorX: 550,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
  {
    id: 'house-10',
    number: 'Nº 110',
    label: 'Casa Amigo #5',
    isPlayerHouse: false,
    ownerType: 'friend_slot',
    friendSlotIndex: 5,
    sizeVariant: 'terrea',
    sizeLabel: 'Casa Térrea',
    roofColor: '#EA580C',
    facadeColor: '#FFF7ED',
    trimColor: '#9A3412',
    x: 690,
    y: 440,
    doorX: 690,
    doorY: 378,
    hint: 'Lote reservado para visitar amigos e bots vizinhos.',
  },
];

export const CITY_LANDMARKS: CityLandmark[] = [
  {
    id: 'mercado',
    emoji: '🛒',
    title: 'Mercadinho do Bairro',
    shortTitle: 'Mercadinho',
    subtitle: 'Comidas, Ingredientes, Sementes & Emprego 1',
    x: 150,
    y: 278,
    doorX: 150,
    doorY: 326,
    accentColor: '#16A34A',
    roofColor: '#15803D',
    facadeColor: '#F0FDF4',
    quickGigId: 'express_sort',
    workContext: 'mercado',
  },
  {
    id: 'loja_moveis',
    emoji: '🛋️',
    title: 'Loja de Móveis & Ferramentas',
    shortTitle: 'Móveis & Kits',
    subtitle: 'Móveis, Eletros, Reformas e Kits de Horta/Pesca',
    x: 325,
    y: 278,
    doorX: 325,
    doorY: 326,
    accentColor: '#D97706',
    roofColor: '#B45309',
    facadeColor: '#FFFBEB',
  },
  {
    id: 'parque',
    emoji: '🌳',
    title: 'Parque Municipal',
    shortTitle: 'Parque',
    subtitle: 'Passear, descansar nos bancos, lago e ponte',
    x: 505,
    y: 278,
    doorX: 505,
    doorY: 326,
    accentColor: '#10B981',
    roofColor: '#047857',
    facadeColor: '#D1FAE5',
  },
  {
    id: 'prefeitura',
    emoji: '🏛️',
    title: 'Prefeitura Municipal',
    shortTitle: 'Prefeitura',
    subtitle: 'Emprego 2 · Zeladoria, Bicos & Turnos',
    x: 685,
    y: 278,
    doorX: 685,
    doorY: 326,
    accentColor: '#0284C7',
    roofColor: '#0369A1',
    facadeColor: '#F0F9FF',
    quickGigId: 'neighborhood_clean',
    workContext: 'prefeitura',
  },
  {
    id: 'laboratorio',
    emoji: '🔬',
    title: 'Laboratório de Pesquisa',
    shortTitle: 'Laboratório',
    subtitle: 'Emprego 3 · Tecnologia, Lógica & Turnos',
    x: 825,
    y: 278,
    doorX: 825,
    doorY: 326,
    accentColor: '#7C3AED',
    roofColor: '#5B21B6',
    facadeColor: '#F5F3FF',
    quickGigId: 'digital_freelance',
    workContext: 'laboratorio',
  },
];
