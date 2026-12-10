import { LocalizedText } from '@/src/content/translations';

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  title: LocalizedText;
  paragraphs: LocalizedText[];
  mood: 'warm' | 'reflective' | 'hopeful' | 'celebration';
  start: number;
  end: number;
}

/**
 * Editable emotional storytelling chapters integrating the complete personal Telugu message,
 * translated gracefully into Tamil and English while preserving the original Telugu wording
 * and intentional English phrases.
 */
export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-1-surprise',
    chapterNumber: 1,
    title: {
      ta: 'ஒரு சிறிய ஆச்சரியம்',
      en: 'A Small Surprise',
      te: 'ఒక చిన్న సర్‌ప్రైజ్',
    },
    paragraphs: [
      {
        ta: 'ஹலோ அம்மா...',
        en: 'Hello Amma...',
        te: 'హలో అమ్మా...',
      },
      {
        ta: 'நான் உன்னிடம் ஒரு விஷயம் சொல்ல நினைக்கிறேன். இதை நீ எப்படி எடுத்துக்கொள்வாய் என்று தெரியவில்லை. ஆனால் இது உனக்காக மட்டுமே நான் தயார் செய்த ஒரு சிறிய ஆச்சரியம்.',
        en: "I want to tell you something. I don't know how you will take this, but this is a small surprise I prepared just for you.",
        te: 'నేను నీకు ఒక విషయం చెప్పాలనుకుంటున్నాను. ఇది నువ్వు ఎలా తీసుకుంటావో నాకు తెలియదు. కానీ ఇది మాత్రం నీకోసం నేను సిద్ధం చేసిన ఒక చిన్న సర్‌ప్రైజ్.',
      },
    ],
    mood: 'warm',
    start: 0.802,
    end: 0.824,
  },
  {
    id: 'chapter-2-special',
    chapterNumber: 2,
    title: {
      ta: 'சிறப்பான ஒரு முயற்சி',
      en: 'Something Special',
      te: 'ప్రత్యేకమైన అనుభవం',
    },
    paragraphs: [
      {
        ta: 'நான் புதிதாக ஏதோ கற்றுக்கொண்டிருக்கிறேன். அந்தக் கற்ற விஷயங்களாலும், எனக்குத் தெரிந்த அறிவாலும், என் சொந்த வார்த்தைகளாலும் உனக்காக இந்தச் சிறப்பு அனுபவத்தை உருவாக்க விரும்பினேன்.',
        en: 'I have been learning something new. With what I have learned, with the knowledge I have, and in my own words, I wanted to create this special experience for you.',
        te: 'నేను ఏదో కొత్తగా నేర్చుకుంటున్నాను. ఆ నేర్చుకున్న విషయాలతో, నాకు తెలిసిన జ్ఞానంతో, నా సొంత మాటల్లో నీకోసం ఈ ప్రత్యేకమైన అనుభవాన్ని సృష్టించాలనుకున్నాను.',
      },
    ],
    mood: 'warm',
    start: 0.824,
    end: 0.846,
  },
  {
    id: 'chapter-3-dreams',
    chapterNumber: 3,
    title: {
      ta: 'சிறுவயது கனவுகளும் உன் உந்துதலும்',
      en: 'Childhood Dreams & Memories',
      te: 'చిన్నప్పటి కలలు మరియు ప్రేరణ',
    },
    paragraphs: [
      {
        ta: 'சிறுவயதிலிருந்தே என் வாழ்க்கையில் எத்தனையோ கனவுகள் உள்ளன. வாழ்க்கையில் வளர வேண்டும், ஏதோ ஒரு நிலையை அடைய வேண்டும் என்று எப்போதும் நினைப்பேன்.',
        en: 'Since childhood, I have carried so many dreams in my life. I have always wanted to grow in life and reach a meaningful place.',
        te: 'చిన్నప్పటి నుంచి నా జీవితంలో ఎన్నో కలలు ఉన్నాయి. నేను జీవితంలో ఎదగాలని, ఏదో ఒక స్థాయికి చేరాలని ఎప్పుడూ అనుకుంటూ ఉంటాను.',
      },
      {
        ta: 'ஆனால் இன்று நான் இப்படிச் சிந்திக்கவும், என் கனவுகளை அடைய வேண்டும் என்று நினைக்கவும் முக்கியமான காரணம் நீதான் அம்மா.',
        en: 'But the main reason I think this way today, and believe in chasing my dreams, is you, Amma.',
        te: 'కానీ నేను ఈరోజు ఇలా ఆలోచించడానికీ, నా కలలను చేరుకోవాలని అనుకోవడానికీ ముఖ్యమైన కారణం నువ్వే అమ్మా.',
      },
    ],
    mood: 'warm',
    start: 0.846,
    end: 0.868,
  },
  {
    id: 'chapter-4-difficult-moment',
    chapterNumber: 4,
    title: {
      ta: 'கடினமான தருணத்தில் நீ தந்த தைரியம்',
      en: 'Strength in a Difficult Moment',
      te: 'కష్ట సమయంలో నీ ధైర్యం',
    },
    paragraphs: [
      {
        ta: 'முதலில், பத்தாம் வகுப்பில் நான் தோல்வியடைந்தபோது என் வாழ்க்கையே முடிந்துவிட்டது என்று நினைத்தேன்.',
        en: 'First, when I failed in tenth standard, I felt as though my whole life had ended.',
        te: 'మొదటిగా, నేను పదో తరగతిలో ఫెయిల్ అయినప్పుడు నా జీవితం అయిపోయిందని అనుకున్నాను.',
      },
      {
        ta: 'ஆனால் அந்த நேரத்தில் நீதான் என்னைத் தைரியமாகத் தாங்கிப் பிடித்தாய். "பரவாயில்லைடா, It\'s fine" என்று சொல்லி எனக்கு மீண்டும் தைரியம் கொடுத்தாய் அம்மா.',
        en: 'But in that moment, you stood beside me with courage. You told me, "It\'s fine, don\'t worry" and gave me the strength to rise again, Amma.',
        te: 'కానీ ఆ సమయంలో నువ్వే నన్ను ధైర్యంగా నిలబెట్టావు. "ఏం కాదురా, It\'s fine" అని చెప్పి నాకు మళ్లీ ధైర్యం ఇచ్చావు అమ్మా.',
      },
    ],
    mood: 'reflective',
    start: 0.868,
    end: 0.894,
  },
  {
    id: 'chapter-5-support',
    chapterNumber: 5,
    title: {
      ta: 'அம்மாவின் நம்பிக்கையும் ஆதரவும்',
      en: "A Mother's Support",
      te: 'అమ్మ నమ్మకం మరియు ప్రోత్సాహం',
    },
    paragraphs: [
      {
        ta: 'இன்னொரு விஷயம் சொல்ல வேண்டும் அம்மா. இடைநிலைக் கல்வி (Inter) படிப்புகளின்போதும் பல சந்தேகங்கள் இருந்த நேரத்தில், எனக்கு நல்ல எதிர்காலம் இருக்க வேண்டும் என்று நீ என் மீது நம்பிக்கை வைத்தாய்.',
        en: 'I must tell you one more thing, Amma. Even during Intermediate studies when there were many doubts, you placed your trust in me so that I would have a bright future.',
        te: 'ఇంకో విషయం చెప్పాలి అమ్మా. ఇంటర్ చదువుల విషయంలో కూడా చాలా సందేహాలు ఉన్న సమయంలో, నాకు మంచి భవిష్యత్తు ఉండాలని నువ్వు నాపై నమ్మకం ఉంచావు.',
      },
      {
        ta: 'அந்த முடிவை எடுத்ததற்கும், என்னை ஊக்குவித்ததற்கும் உனக்கு எவ்வளவு நன்றி சொன்னாலும் போதாது அம்மா.',
        en: 'For taking that decision and encouraging me, no amount of gratitude could ever be enough, Amma.',
        te: 'ఆ నిర్ణయం తీసుకున్నందుకు, నన్ను ప్రోత్సహించినందుకు నీకు ఎంత కృతజ్ఞత చెప్పినా తక్కువే అమ్మా.',
      },
    ],
    mood: 'warm',
    start: 0.894,
    end: 0.918,
  },
  {
    id: 'chapter-6-gratitude',
    chapterNumber: 6,
    title: {
      ta: 'நன்றி உணர்வு',
      en: 'Endless Gratitude',
      te: 'హృదయపూర్వక కృతజ్ఞత',
    },
    paragraphs: [
      {
        ta: 'உன்னைப் பற்றிச் சொல்ல எனக்கு வார்த்தைகள் போதவில்லை. நீ என் வாழ்க்கையில் மிகவும் சிறப்பான நபர். உன் அன்பு, உன் ஊக்கம், உன் ஆசீர்வாதங்கள் எனக்கு என்றும் மிக மதிப்புமிக்கவை.',
        en: 'Words are never enough to describe you. You are so special in my life. Your love, your encouragement, and your blessings will forever be priceless to me.',
        te: 'నీ గురించి చెప్పడానికి నాకు మాటలు సరిపోవు. నువ్వు నా జీవితంలో ఎంతో ప్రత్యేకమైన వ్యక్తివి. నీ ప్రేమ, నీ ప్రోత్సాహం, నీ ఆశీర్వాదాలు నాకు ఎప్పటికీ ఎంతో విలువైనవి.',
      },
      {
        ta: 'நீயே என் எல்லாம் அம்மா. இந்த உலகத்தில் எனக்கு மிக முக்கியமானவர்களில் நீ எப்போதும் முதல் இடத்தில் இருப்பாய்.',
        en: 'You are my everything, Amma. Among everyone in this world, you will always hold the very first place in my heart.',
        te: 'నువ్వు నా సర్వస్వం అమ్మా. ఈ ప్రపంచంలో నాకు అత్యంత ముఖ్యమైన వ్యక్తుల్లో నువ్వు ఎప్పటికీ మొదటి స్థానంలో ఉంటావు.',
      },
    ],
    mood: 'warm',
    start: 0.918,
    end: 0.942,
  },
  {
    id: 'chapter-7-promise',
    chapterNumber: 7,
    title: {
      ta: 'எதிர்காலத்திற்கான ஒரு சத்தியம்',
      en: 'A Promise for the Future',
      te: 'భవిష్యత్తు కోసం ఒక మాట',
    },
    paragraphs: [
      {
        ta: 'ஒரு நாள் நான் நினைத்ததைச் சாதித்துக் காட்டுவேன் அம்மா. உன்னையும் அப்பாவையும் பெருமைப்பட வைக்கும் நிலையை அடைய வேண்டும் என்ற வலுவான ஆசை என் மனதில் உள்ளது. நான் எந்த நிலைக்குச் சென்றாலும், இன்று எனக்குத் தைரியம் தந்த உன்னை ஒருபோதும் மறக்க மாட்டேன்.',
        en: 'One day I will achieve what I set out to do, Amma. I hold a deep desire in my heart to make both you and Nanna proud. No matter how far I go, I will never forget you—who gave me courage today.',
        te: 'ఒకరోజు నేను అనుకున్నది సాధించి చూపిస్తాను అమ్మా. నిన్ను, నాన్నను గర్వపడే స్థాయికి తీసుకెళ్లాలని నా మనసులో ఒక బలమైన కోరిక ఉంది. నేను ఏ స్థాయికి చేరినా, ఈరోజు నాకు ధైర్యం ఇచ్చిన నిన్ను ఎప్పటికీ మర్చిపోను.',
      },
      {
        ta: 'என் இலக்குகளை எப்படி அடைவது என்பது இப்போதே முழுமையாகத் தெரியாமல் இருக்கலாம். ஆனால் கற்றுக்கொள்வேன். கடினமாக உழைப்பேன். என் கனவுகளை நனவாக்குவேன். உங்கள் இருவரையும் நல்ல நிலையில் நிறுத்துவது என் வாழ்க்கையின் முக்கியமான இலக்குகளில் ஒன்று அம்மா.',
        en: 'I may not yet know every single step to reach my goals. But I will learn. I will work hard. I will make my dreams come true. Placing both of you in a proud, comfortable place is one of the most important goals of my life, Amma.',
        te: 'నాకు నా లక్ష్యాలను ఎలా సాధించాలో ప్రతి విషయం ఇప్పుడే తెలియకపోవచ్చు. కానీ నేర్చుకుంటాను. కష్టపడతాను. నా కలలను నిజం చేసుకుంటాను. మీ ఇద్దరినీ ఒక మంచి స్థాయిలో నిలబెట్టడం నా జీవితంలోని ముఖ్యమైన లక్ష్యాల్లో ఒకటి అమ్మా.',
      },
      {
        ta: 'இதற்கு எனக்குத் தேவையானது உங்கள் இருவரின் அன்பு, நம்பிக்கை, ஆசீர்வாதங்கள் மட்டுமே. உன் ஆசீர்வாதங்கள் எப்போதும் என்னுடன் இருக்கும் என்று எனக்குத் தெரியும் அம்மா.',
        en: 'All I need for this is the love, belief, and blessings of both of you. I know your blessings will always stay with me, Amma.',
        te: 'దీనికి నాకు కావాల్సింది మీ ఇద్దరి ప్రేమ, నమ్మకం, ఆశీర్వాదాలు మాత్రమే. నీ ఆశీర్వాదాలు ఎప్పుడూ నాతో ఉంటాయని నాకు తెలుసు అమ్మా.',
      },
    ],
    mood: 'hopeful',
    start: 0.942,
    end: 0.966,
  },
  {
    id: 'chapter-8-love-birthday',
    chapterNumber: 8,
    title: {
      ta: 'என்றென்றும் உன் அன்பில்',
      en: 'Forever Yours',
      te: 'ప్రేమతో అమ్మా',
    },
    paragraphs: [
      {
        ta: 'So, I love you, Amma. Love you so much. மீண்டும் ஒருமுறை, இனிய பிறந்தநாள் வாழ்த்துகள், அம்மா!',
        en: 'So, I love you, Amma. Love you so much. Once again, Happy Birthday, Amma!',
        te: 'So, I love you, Amma. Love you so much. Once again, Happy Birthday, Amma!',
      },
    ],
    mood: 'celebration',
    start: 0.966,
    end: 0.982,
  },
];
