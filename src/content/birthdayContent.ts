import { LocalizedText } from '@/src/content/translations';

export interface BirthdayPhotoEntry {
  id: string;
  src: string;
  aspectRatio: number;
  caption: LocalizedText;
  quote: LocalizedText;
  side: 'left' | 'right';
}

/**
 * Centralized user-provided photographs & trilingual memories.
 * Uses the 4 actual uploaded photographs of Amma directly from /public/assets/aistudio/.
 * Users can add or replace photographs at any time in the live Photo Curator or right here.
 */
export const birthdayContent = {
  motherName: 'Amma',
  photos: [
    {
      id: 'memory-01',
      src: '/assets/aistudio/Screenshot_2026-12-10_215540_25186aaa.png',
      aspectRatio: 0.75,
      side: 'left',
      caption: {
        ta: 'அன்பின் ஒளிவீசும் புன்னகை',
        en: 'A Smile Filled with Grace',
        te: 'ప్రేమతో వెలిగే చిరునవ్వు',
      },
      quote: {
        ta: 'என் வாழ்க்கையின் ஒவ்வொரு அழகான தருணமும் உன் அன்பின் கதகதப்பில் தொடங்குகிறது அம்மா.',
        en: 'Every beautiful moment in my life begins with the warmth of your love, Amma.',
        te: 'నా జీవితంలోని ప్రతి అందమైన క్షణం నీ ప్రేమతోనే మొదలవుతుంది అమ్మా.',
      },
    },
    {
      id: 'memory-02',
      src: '/assets/aistudio/Screenshot_2026-12-10_215615_4078cd87.png',
      aspectRatio: 0.75,
      side: 'right',
      caption: {
        ta: 'நிறைவான மனம்',
        en: 'Warmth Beyond Words',
        te: 'మాటలకందని మమత',
      },
      quote: {
        ta: 'என் கடினமான நாட்களிலும் உன் அமைதியான புன்னகையே எனக்கு நம்பிக்கை தந்தது.',
        en: 'Even through my hardest days, your gentle smile gave me the courage to carry on.',
        te: 'నా కష్టమైన రోజుల్లోనూ నీ ప్రశాంతమైన చిరునవ్వే నాకు ధైర్యాన్ని ఇచ్చింది.',
      },
    },
    {
      id: 'memory-03',
      src: '/assets/aistudio/Screenshot_2026-12-10_215307_438ce3fa.png',
      aspectRatio: 0.72,
      side: 'left',
      caption: {
        ta: 'என்றென்றும் என் பக்கபலமாக',
        en: 'Standing Beside Me Always',
        te: 'ఎల్లప్పుడూ నా తోడుగా',
      },
      quote: {
        ta: 'எந்தச் சந்தேகம் வந்தாலும், என் கை பிடித்து வழிநடத்திய உன் நம்பிக்கையை நான் மறவேன்.',
        en: 'Through every doubt and turning point, your belief in me stood firm beside me.',
        te: 'ప్రతి సందేహంలోనూ నాపై నమ్మకం ఉంచి నడిపించిన నీ చేయి నాకు కొండంత అండ.',
      },
    },
    {
      id: 'memory-04',
      src: '/assets/aistudio/Screenshot_2026-12-10_215659_d5ca06d0.png',
      aspectRatio: 0.74,
      side: 'right',
      caption: {
        ta: 'கொண்டாட்டமும் மகிழ்ச்சியும்',
        en: 'Radiant Joy Together',
        te: 'ఆనందం నిండిన వేడుక',
      },
      quote: {
        ta: 'உன் மகிழ்ச்சியும் ஆசீர்வாதமும் மட்டுமே என் வாழ்க்கையின் மிகப்பெரிய செல்வம் அம்மா.',
        en: 'Your happiness and blessings remain the greatest treasures of my entire life, Amma.',
        te: 'నీ ఆనందం, నీ ఆశీర్వాదాలే నా జీవితంలోని అత్యంత విలువైన సంపద అమ్మా.',
      },
    },
  ] satisfies BirthdayPhotoEntry[],
};
