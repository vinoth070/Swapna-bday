import { LocalizedText } from '@/src/content/translations';

export type GiftRevealType =
  | 'heart'
  | 'photo'
  | 'crest'
  | 'petals'
  | 'star'
  | 'crown';

export type GiftStyleVariant =
  | 'classic'
  | 'hexagonal'
  | 'floral'
  | 'crystal'
  | 'chest'
  | 'lantern';

export interface GiftAnimationConfig {
  id: string;
  position: [number, number, number];
  scale: number;
  start: number;
  reveal: number;
  end: number;
  rotationSpeed: number;
  boxColor: string;
  ribbonColor: string;
  accentColor: string;
  message: LocalizedText;
  subtitle: LocalizedText;
  revealType: GiftRevealType;
  styleVariant: GiftStyleVariant;
  pedestal?: boolean;
  photoSrc?: string;
}

export const GARDEN_GIFTS: GiftAnimationConfig[] = [
  {
    id: 'gift-heart',
    position: [-5.2, 0, -52],
    scale: 1.15,
    start: 0.185,
    reveal: 0.21,
    end: 0.24,
    rotationSpeed: 0.22,
    boxColor: '#c9768b',
    ribbonColor: '#e9c884',
    accentColor: '#ffb8cc',
    message: {
      ta: 'நன்றி நிறைந்த இதயம்',
      en: 'A Heart Full of Gratitude',
      te: 'కృతజ్ఞత నిండిన హృదయం',
    },
    subtitle: {
      ta: 'புன்னகையுடன் நீ செய்த ஒவ்வொரு தியாகத்திற்கும் நன்றி அம்மா.',
      en: 'For every quiet sacrifice you made with a loving smile.',
      te: 'చిరునవ్వుతో నువ్వు చేసిన ప్రతి త్యాగానికి ధన్యవాదాలు అమ్మా.',
    },
    revealType: 'heart',
    styleVariant: 'classic',
    pedestal: true,
  },
  {
    id: 'gift-photo',
    position: [5.0, 0, -64],
    scale: 1.22,
    start: 0.212,
    reveal: 0.236,
    end: 0.265,
    rotationSpeed: -0.2,
    boxColor: '#7b68a6',
    ribbonColor: '#f0d8a8',
    accentColor: '#d9c9f7',
    message: {
      ta: 'பொன்னான நினைவு',
      en: 'Cherished Radiance',
      te: 'మధురమైన వెలుగు',
    },
    subtitle: {
      ta: 'உன் அன்பின் ஒளியால் நிறைந்த அழகான தருணம்.',
      en: 'A treasured keepsake glowing with your warmth.',
      te: 'నీ ప్రేమ వెలుగుతో నిండిన అందమైన జ్ఞాపకం.',
    },
    revealType: 'photo',
    styleVariant: 'hexagonal',
    pedestal: true,
    photoSrc: '/assets/aistudio/Screenshot_2026-12-10_215540_25186aaa.png',
  },
  {
    id: 'gift-crest',
    position: [-5.4, 0, -77],
    scale: 1.18,
    start: 0.24,
    reveal: 0.264,
    end: 0.292,
    rotationSpeed: 0.18,
    boxColor: '#ebe0cf',
    ribbonColor: '#cca054',
    accentColor: '#ffe2a8',
    message: {
      ta: 'தங்கமான வழிகாட்டுதல்',
      en: 'Golden Wisdom',
      te: 'బంగారు మార్గదర్శనం',
    },
    subtitle: {
      ta: 'எந்தப் புயலிலும் உன் அன்பான வார்த்தைகளே எனக்குப் பாதை காட்டுகின்றன.',
      en: 'Your gentle words guide me through every storm.',
      te: 'ప్రతి కష్టంలోనూ నీ ప్రేమపూర్వక మాటలే నాకు దారి చూపుతాయి.',
    },
    revealType: 'crest',
    styleVariant: 'chest',
    pedestal: true,
  },
  {
    id: 'gift-petals',
    position: [5.3, 0, -90],
    scale: 1.15,
    start: 0.266,
    reveal: 0.29,
    end: 0.318,
    rotationSpeed: -0.24,
    boxColor: '#b8627a',
    ribbonColor: '#f2d9a7',
    accentColor: '#ffb5c8',
    message: {
      ta: 'மலரும் மகிழ்ச்சி',
      en: 'Blossoms of Joy',
      te: 'ఆనందపు పుష్పాలు',
    },
    subtitle: {
      ta: 'உன் வாழ்க்கையின் ஒவ்வொரு நாளும் பூக்களைப் போல மென்மையாக மலரட்டும்.',
      en: 'May every single day bloom softly and brightly for you.',
      te: 'నీ జీవితంలోని ప్రతి రోజు పూలలా అందంగా వికసించాలి.',
    },
    revealType: 'petals',
    styleVariant: 'floral',
    pedestal: false,
  },
  {
    id: 'gift-star',
    position: [-4.9, 0, -103],
    scale: 1.24,
    start: 0.292,
    reveal: 0.315,
    end: 0.34,
    rotationSpeed: 0.25,
    boxColor: '#48346e',
    ribbonColor: '#e8c47a',
    accentColor: '#ffe79c',
    message: {
      ta: 'எங்கள் வழிகாட்டும் நட்சத்திரம்',
      en: 'Our Guiding Star',
      te: 'మా దారిచూపే నక్షత్రం',
    },
    subtitle: {
      ta: 'எங்கள் குடும்பத்தின் அமைதியான ஒளிவிளக்கு நீயே அம்மா.',
      en: 'You are the quiet radiance of our entire family.',
      te: 'మా కుటుంబానికి వెలుగునిచ్చే ప్రశాంతమైన తారవు నువ్వే అమ్మా.',
    },
    revealType: 'star',
    styleVariant: 'lantern',
    pedestal: true,
  },
  {
    id: 'gift-crown',
    position: [4.8, 0, -116],
    scale: 1.26,
    start: 0.315,
    reveal: 0.335,
    end: 0.36,
    rotationSpeed: -0.18,
    boxColor: '#d9b574',
    ribbonColor: '#fff3de',
    accentColor: '#fff0c4',
    message: {
      ta: 'உனக்கான பிறந்தநாள் கொண்டாட்டம்',
      en: 'A Celebration Made for You',
      te: 'నీకోసమే చేసిన వేడుక',
    },
    subtitle: {
      ta: 'வா அம்மா, உன் பிறந்தநாள் பூந்தோட்டத்திற்குள் அடியெடுத்து வை.',
      en: 'Step forward into your birthday garden, Amma.',
      te: 'నీ పుట్టినరోజు వేడుక ఉద్యానవనంలోకి అడుగుపెట్టు అమ్మా.',
    },
    revealType: 'crown',
    styleVariant: 'crystal',
    pedestal: true,
  },
];

export const MEMORY_COSMOS_GIFTS: GiftAnimationConfig[] = [
  {
    id: 'mem-gift-1',
    position: [-4.6, 5.2, -310],
    scale: 1.18,
    start: 0.728,
    reveal: 0.744,
    end: 0.764,
    rotationSpeed: 0.25,
    boxColor: '#d8b46f',
    ribbonColor: '#fff5e4',
    accentColor: '#ffe7ad',
    message: {
      ta: 'நிபந்தனையற்ற அன்பின் பரிசு',
      en: 'The Gift of Unconditional Love',
      te: 'నిస్వార్థ ప్రేమ బహుమతి',
    },
    subtitle: {
      ta: 'எதையும் எதிர்பார்க்காமல், எல்லாவற்றையும் தரும் உன் அன்பு.',
      en: 'Never asking for anything, always giving everything.',
      te: 'ఏదీ ఆశించకుండా, సర్వస్వం ఇచ్చే నీ ప్రేమ.',
    },
    revealType: 'photo',
    styleVariant: 'hexagonal',
    photoSrc: '/assets/aistudio/Screenshot_2026-12-10_215615_4078cd87.png',
  },
  {
    id: 'mem-gift-2',
    position: [4.6, 5.4, -328],
    scale: 1.2,
    start: 0.748,
    reveal: 0.765,
    end: 0.784,
    rotationSpeed: -0.22,
    boxColor: '#8d76b8',
    ribbonColor: '#f0d498',
    accentColor: '#dcc8ff',
    message: {
      ta: 'அமைதியான வலிமையின் பரிசு',
      en: 'The Gift of Quiet Strength',
      te: 'నిశ్శబ్ద ధైర్యం బహుమతి',
    },
    subtitle: {
      ta: 'வாழ்க்கையின் ஒவ்வொரு கட்டத்திலும் எங்களைக் கருணையுடன் தாங்கினாய்.',
      en: 'You carried us through every chapter with grace.',
      te: 'జీవితంలోని ప్రతి దశలోనూ మమ్మల్ని ఎంతో ఓర్పుతో నడిపించావు.',
    },
    revealType: 'heart',
    styleVariant: 'floral',
  },
  {
    id: 'mem-gift-3',
    position: [-4.4, 5.5, -346],
    scale: 1.18,
    start: 0.766,
    reveal: 0.782,
    end: 0.8,
    rotationSpeed: 0.2,
    boxColor: '#c97c8e',
    ribbonColor: '#f3dbab',
    accentColor: '#ffd0db',
    message: {
      ta: 'என்றும் நீங்காத நினைவுகளின் பரிசு',
      en: 'The Gift of Endless Memories',
      te: 'అంతులేని జ్ఞాపకాల బహుమతి',
    },
    subtitle: {
      ta: 'என்றென்றும் நெஞ்சில் நிலைத்திருக்கும் சிரிப்பும் பாசமும்.',
      en: 'Laughter, stories, and warmth that stay forever.',
      te: 'ఎప్పటికీ గుండెల్లో నిలిచిపోయే నవ్వులు, కబుర్లు, మమత.',
    },
    revealType: 'photo',
    styleVariant: 'crystal',
    photoSrc: '/assets/aistudio/Screenshot_2026-12-10_215307_438ce3fa.png',
  },
];
