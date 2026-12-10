export type Language = 'ta' | 'en' | 'te';

export interface LocalizedText {
  ta: string;
  en: string;
  te: string;
}

export const LANGUAGE_LABELS: Record<Language, { short: string; native: string }> = {
  en: { short: 'EN', native: 'English' },
  te: { short: 'తె', native: 'తెలుగు' },
  ta: { short: 'த', native: 'தமிழ்' },
};

export const translations = {
  brandName: {
    ta: 'அம்மா',
    en: 'AMMA',
    te: 'అమ్మ',
  },
  loadingTitle: {
    ta: 'அம்மாவின் அன்பான உலகம்',
    en: "Amma's World of Love",
    te: 'అమ్మ ప్రేమ ప్రపంచం',
  },
  loadingSubtitle: {
    ta: 'அழகான நினைவுகளின் உலகம் தயாராகிறது...',
    en: 'Preparing an enchanted journey of memories...',
    te: 'మధుర జ్ఞాపకాల అందమైన ప్రపంచాన్ని సిద్ధం చేస్తున్నాము...',
  },
  scrollHint: {
    ta: 'பயணத்தைத் தொடங்க மெதுவாக கீழே நகர்த்தவும்',
    en: 'Scroll gently to begin the journey',
    te: 'ప్రయాణాన్ని ప్రారంభించడానికి మెల్లగా స్క్రోల్ చేయండి',
  },
  continueText: {
    ta: 'தொடர்ந்து செல்லுங்கள்',
    en: 'Continue the Journey',
    te: 'ప్రయాణాన్ని కొనసాగించండి',
  },
  enterExperience: {
    ta: 'உலகிற்குள் நுழையுங்கள்',
    en: 'Enter the Experience',
    te: 'అనుభవంలోకి ప్రవేశించండి',
  },
  continueMuted: {
    ta: 'இசையின்றித் தொடரவும்',
    en: 'Continue without music',
    te: 'సంగీతం లేకుండా కొనసాగండి',
  },
  audioReadyLabel: {
    ta: 'பின்னணி இசை: பெதவே பலிகினா',
    en: 'Soundtrack · Pedave Palikina',
    te: 'నేపథ్య సంగీతం · పెదవే పలికిన',
  },
  audioTapPrompt: {
    ta: 'இசையை இயக்கத் தட்டவும்',
    en: 'Tap to play music',
    te: 'సంగీతం కోసం నొక్కండి',
  },
  audioUnavailable: {
    ta: 'இசை கிடைக்கவில்லை',
    en: 'Audio unavailable',
    te: 'సంగీతం అందుబాటులో లేదు',
  },
  volumeLabel: {
    ta: 'ஒலி அளவு',
    en: 'Music volume',
    te: 'సంగీతం వాల్యూమ్',
  },
  quotesButton: {
    ta: 'வாழ்த்து வரிகள்',
    en: 'Quotes',
    te: 'మాటలు',
  },
  musicOn: {
    ta: 'இசை ஒலிக்கிறது',
    en: 'Music On',
    te: 'సంగీతం ఆన్',
  },
  musicOff: {
    ta: 'இசை',
    en: 'Music',
    te: 'సంగీతం',
  },
  languageAria: {
    ta: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    en: 'Select language',
    te: 'భాషను ఎంచుకోండి',
  },
  curatorTitle: {
    ta: 'நினைவுப் புகைப்படங்கள் & வரிகள்',
    en: 'Memory Photo Gallery',
    te: 'జ్ఞాపకాల ఫోటో గ్యాలరీ',
  },
  curatorSubtitle: {
    ta: 'அம்மாவின் புகைப்படங்களையும் வாழ்த்து வரிகளையும் இங்கே மாற்றலாம்.',
    en: "Upload Amma's photographs and customize quotes in the 3D journey.",
    te: 'అమ్మ ఫోటోలను జోడించండి మరియు సందేశాలను మార్చుకోండి.',
  },
  curatorAddPhoto: {
    ta: 'புதிய புகைப்படம் சேர்',
    en: 'Add Photograph',
    te: 'కొత్త ఫోటో జోడించండి',
  },
  curatorReset: {
    ta: 'இயல்புநிலைக்கு மீட்டமை',
    en: 'Reset Defaults',
    te: 'డిఫాల్ట్‌కు రీసెట్ చేయండి',
  },
  curatorReplacePhoto: {
    ta: 'புகைப்படம் மாற்று',
    en: 'Replace Photo',
    te: 'ఫోటో మార్చండి',
  },
  curatorSignatureLabel: {
    ta: 'இறுதி கையொப்பம்',
    en: 'Final Celebration Signature',
    te: 'చివరి సంతకం',
  },
  curatorSave: {
    ta: 'சேமி',
    en: 'Save',
    te: 'సేవ్',
  },
  curatorClose: {
    ta: 'மூடு',
    en: 'Close',
    te: 'మూసివేయి',
  },
  curatorPhotoError: {
    ta: 'JPG, PNG அல்லது WebP புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.',
    en: 'Please select a JPG, PNG, or WebP photograph.',
    te: 'దయచేసి JPG, PNG లేదా WebP ఫోటోను ఎంచుకోండి.',
  },
  curatorTabPhotos: {
    ta: 'புகைப்படங்கள்',
    en: 'Photos & Quotes',
    te: 'ఫోటోలు & కోట్స్',
  },
  curatorTabStory: {
    ta: 'கதை & கையொப்பம்',
    en: 'Telugu Story & Signature',
    te: 'కథ & సంతకం',
  },
  curatorStoryHeading: {
    ta: 'அம்மாவின் இதயக் கதை (தெலுங்கு வரிகள்)',
    en: 'Emotional Story Chapters (Telugu)',
    te: 'అమ్మ కోసం హృదయపూర్వక కథ',
  },
  curatorStoryReset: {
    ta: 'கதையை மீட்டமை',
    en: 'Reset Story Text',
    te: 'కథను రీసెట్ చేయండి',
  },
  memoryLabel: {
    ta: 'நினைவு',
    en: 'Memory',
    te: 'జ్ఞాపకం',
  },
  sideLeft: {
    ta: 'இடது',
    en: 'Left',
    te: 'ఎడమ',
  },
  sideRight: {
    ta: 'வலது',
    en: 'Right',
    te: 'కుడి',
  },
  webglRestoreTitle: {
    ta: 'அம்மாவின் உலகம்',
    en: "Amma's World",
    te: 'అమ్మ ప్రపంచం',
  },
  webglRestoreMessage: {
    ta: '3D காட்சி மீண்டும் ஏற்றப்படுகிறது. சற்று காத்திருக்கவும்.',
    en: 'Restoring the 3D garden view. Please wait a moment.',
    te: '3D దృశ్యం మళ్లీ లోడ్ అవుతోంది. దయచేసి కొంచెం వేచి ఉండండి.',
  },

  // Scene labels
  sceneGarden: {
    ta: 'மாயாஜாலப் பூந்தோட்டம்',
    en: 'The Enchanted Garden',
    te: 'మాయా పూల తోట',
  },
  scenePathway: {
    ta: 'ஒளிரும் நடைபாதை',
    en: 'The Illuminated Path',
    te: 'వెలుగుల బాట',
  },
  sceneGifts: {
    ta: 'பரிசுகளின் பூந்தோட்டம்',
    en: 'The Grand Gift Garden',
    te: 'బహుమతుల తోట',
  },
  sceneCake: {
    ta: 'பிறந்தநாள் கொண்டாட்ட மண்டபம்',
    en: 'The Celebration Rotunda',
    te: 'పుట్టినరోజు వేడుక మండపం',
  },
  sceneCandles: {
    ta: 'பிறந்தநாள் வாழ்த்துகள்',
    en: 'The Birthday Wishes',
    te: 'పుట్టినరోజు శుభాకాంక్షలు',
  },
  scenePortal: {
    ta: 'தங்க மண்டல நுழைவாயில்',
    en: 'Through the Golden Mandala',
    te: 'బంగారు మండల ద్వారం',
  },
  sceneMemories: {
    ta: 'நினைவுகளின் சுழல் உலகம்',
    en: 'The Spiral of Memories',
    te: 'జ్ఞాపకాల సుడిగుండం',
  },
  sceneMemoryGarden: {
    ta: 'வான்வெளி நினைவுப் பூங்கா',
    en: 'The Celestial Memory Garden',
    te: 'దివ్య జ్ఞాపకాల ఉద్యానవనం',
  },
  sceneEmotionalStory: {
    ta: 'இதயத்திலிருந்து ஒரு கதை',
    en: 'Words from the Heart',
    te: 'హృదయపూర్వక కథ',
  },
  sceneCelebration: {
    ta: 'இனிய பிறந்தநாள், அம்மா',
    en: 'Happy Birthday, Amma',
    te: 'పుట్టినరోజు శుభాకాంక్షలు, అమ్మ',
  },

  // Opening lines
  openLine1: {
    ta: 'சாதாரண கனவுகளுக்கும் அப்பால்...',
    en: 'Somewhere beyond ordinary dreams...',
    te: 'సాధారణ కలలకు ఆవల ఎక్కడో...',
  },
  openLine2: {
    ta: 'அன்பும், மாயமும், அழகான நினைவுகளும் நிறைந்த ஒரு உலகம் உள்ளது.',
    en: "There's a world filled with love, magic and beautiful memories.",
    te: 'ప్రేమ, మాయాజాలం మరియు అందమైన జ్ఞాపకాలతో నిండిన ఒక ప్రపంచం ఉంది.',
  },
  openLine3: {
    ta: 'உங்களுக்காகவே சிறப்பாக உருவாக்கப்பட்ட உலகம்.',
    en: 'A world created especially for you.',
    te: 'కేవలం మీ కోసమే ప్రత్యేకంగా సృష్టించబడిన ప్రపంచం.',
  },
  openLine4: {
    ta: 'அம்மாவின் அழகான உலகத்திற்கு வரவேற்கிறோம்.',
    en: "Welcome to Amma's World.",
    te: 'అమ్మ ప్రపంచానికి స్వాగతం.',
  },

  // Candles
  candlePrompt: {
    ta: 'ஒவ்வொரு மெழுகுவர்த்தியையும் அணைத்து வாழ்த்துக் கேட்க மெதுவாக நகர்த்தவும்',
    en: 'Scroll gently to make each birthday wish',
    te: 'ప్రతి కొవ్వొత్తిని ఆర్పి శుభాకాంక్షలు కోరడానికి మెల్లగా స్క్రోల్ చేయండి',
  },
  candleWishReveal: {
    ta: 'உங்கள் இதயத்தில் உள்ள ஒவ்வொரு விருப்பமும் நிறைவேறட்டும், அம்மா.',
    en: 'May every wish in your heart come true, Amma.',
    te: 'నీ హృదయంలోని ప్రతి కోరిక నెరవేరాలని కోరుకుంటున్నాను, అమ్మ.',
  },

  // Celestial Memory Garden intro banner
  celestialIntroTitle: {
    ta: 'நினைவு ஒளிகளின் பூந்தோட்டம்',
    en: 'The Celestial Memory Garden',
    te: 'జ్ఞాపకాల దీపాల ఉద్యానవనం',
  },
  celestialIntroSubtitle: {
    ta: 'ஒவ்வொரு ஒளியும் உங்களுடன் வாழ்ந்த ஒரு பொன்னான தருணத்தைக் கொண்டாடுகிறது.',
    en: 'Every drifting light carries a cherished moment beside you.',
    te: 'ప్రతి దీపం నీతో గడిపిన ఒక మధురమైన క్షణాన్ని గుర్తుచేస్తుంది.',
  },

  // Final Celebration
  birthdayTitle: {
    ta: 'இனிய பிறந்தநாள் வாழ்த்துகள், அம்மா.',
    en: 'HAPPY BIRTHDAY, AMMA.',
    te: 'పుట్టినరోజు శుభాకాంక్షలు, అమ్మా.',
  },
  birthdaySubtitle: {
    ta: 'உங்கள் உலகம் எப்போதும் அன்பாலும், மகிழ்ச்சியாலும், அமைதியாலும், முடிவற்ற அழகான தருணங்களாலும் நிறைந்திருக்கட்டும்.',
    en: 'May your world always be filled with love, happiness, peace and endless beautiful moments.',
    te: 'నీ ప్రపంచం ఎల్లప్పుడూ ప్రేమతో, ఆనందంతో, శాంతితో మరియు అనంతమైన అందమైన క్షణాలతో నిండి ఉండాలని కోరుకుంటున్నాను.',
  },
  defaultSignature: {
    ta: 'என்றென்றும் அன்புடன்.',
    en: 'With all my love.',
    te: 'అంతులేని ప్రేమతో.',
  },
} as const satisfies Record<string, LocalizedText>;

export type TranslationKey = keyof typeof translations;

export function t(key: TranslationKey, language: Language): string {
  return translations[key]?.[language] ?? translations[key]?.en ?? key;
}

export function pickLocalized(text: LocalizedText, language: Language): string {
  return text[language] ?? text.en;
}
