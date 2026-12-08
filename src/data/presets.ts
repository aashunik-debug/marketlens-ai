import type { DemoPreset, Language } from '../types';
import { createBrandedSvgCardDataUrl, estimateDataUrlKB } from '../utils/analytics';

export const BUSINESS_CATEGORIES = [
  'Specialty Café',
  'Local Ethnic Boutique',
  'Neighborhood Gym',
  'Cloud Kitchen & Bakery',
  'Salon & Wellness Studio',
  'Home Decor & Lifestyle',
  'Coaching & EdTech Center',
  'Organic Grocery & D2C',
];

export const PRIMARY_GOALS = [
  'Weekend Footfall',
  'WhatsApp Orders',
  'Free Trial Signups',
  'Repeat Customer Retention',
  'Hyperlocal Brand Awareness',
  'Festive Catalog Enquiries',
];

export const LANGUAGE_OPTIONS: Array<{ id: Language; label: string }> = [
  { id: 'en', label: 'EN' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'mr', label: 'मराठी' },
];

export interface LocalizedStrings {
  brandSubtitle: string;
  nav: {
    brandDna: string;
    ugcStudio: string;
    campaignPlanner: string;
    campaignAnalytics: string;
  };
  pageTitles: {
    'brand-dna': string;
    'ugc-studio': string;
    'campaign-planner': string;
    'campaign-analytics': string;
  };
  loadDemoButton: string;
  demoMenuTitle: string;
  formHeading: string;
  formSubheading: string;
  generateBtn: string;
  generatingBtn: string;
  fields: {
    businessName: string;
    category: string;
    cityArea: string;
    targetAudience: string;
    monthlyBudget: string;
    primaryGoal: string;
    keyOffer: string;
    productImages: string;
  };
  outputHeading: string;
  outputSubheading: string;
  cards: {
    positioning: string;
    toneOfVoice: string;
    coreUsp: string;
    painPoints: string;
    colorPalette: string;
    postingTimes: string;
  };
}

export const UI_COPY: Record<Language, LocalizedStrings> = {
  en: {
    brandSubtitle: 'AI Marketing & Growth Command Center',
    nav: {
      brandDna: 'Brand DNA Hub',
      ugcStudio: 'UGC Reel Studio',
      campaignPlanner: 'Campaign Planner',
      campaignAnalytics: 'Campaign Analytics',
    },
    pageTitles: {
      'brand-dna': 'Brand DNA Hub',
      'ugc-studio': 'UGC Reel Studio',
      'campaign-planner': 'Campaign Planner',
      'campaign-analytics': 'Campaign Analytics & ROI Coach',
    },
    loadDemoButton: 'Load Demo Business',
    demoMenuTitle: 'Select Indian SMB Preset',
    formHeading: 'Business Profile & Offer Inputs',
    formSubheading:
      'Define your business context once—MarketLens AI syncs your Brand DNA across Reels, Campaigns, and Analytics.',
    generateBtn: 'Generate Brand DNA',
    generatingBtn: 'Synthesizing Brand DNA...',
    fields: {
      businessName: 'Business Name',
      category: 'Category',
      cityArea: 'City / Area',
      targetAudience: 'Target Audience',
      monthlyBudget: 'Monthly Budget (₹)',
      primaryGoal: 'Primary Goal',
      keyOffer: 'Key Offer',
      productImages: 'Product Visuals (Max 5 images, 2 MB each)',
    },
    outputHeading: 'Generated Brand DNA Blueprint',
    outputSubheading: 'Synced live to UGC Reel Studio, Campaign Planner & Analytics',
    cards: {
      positioning: 'Brand Positioning',
      toneOfVoice: 'Tone of Voice',
      coreUsp: 'Core USP',
      painPoints: '3 Buyer Pain Points',
      colorPalette: '3-Hex Color Palette',
      postingTimes: 'Best Local Posting Times',
    },
  },
  hinglish: {
    brandSubtitle: 'AI Marketing & Growth Command Center',
    nav: {
      brandDna: 'Brand DNA Hub',
      ugcStudio: 'UGC Reel Studio',
      campaignPlanner: 'Campaign Planner',
      campaignAnalytics: 'Campaign Analytics',
    },
    pageTitles: {
      'brand-dna': 'Brand DNA Hub',
      'ugc-studio': 'UGC Reel Studio',
      'campaign-planner': 'Campaign Planner',
      'campaign-analytics': 'Campaign Analytics & ROI Coach',
    },
    loadDemoButton: 'Load Demo Business',
    demoMenuTitle: 'Instant Indian SMB Preset Chunein',
    formHeading: 'Apne Business Ki Details Bharein',
    formSubheading:
      'Ek baar Brand DNA banao—MarketLens AI isse Reels, Campaign Planner aur Analytics mein auto-sync karega.',
    generateBtn: 'Generate Brand DNA',
    generatingBtn: 'Brand DNA Ban Raha Hai...',
    fields: {
      businessName: 'Business Ka Naam',
      category: 'Category',
      cityArea: 'City / Local Area',
      targetAudience: 'Target Customers',
      monthlyBudget: 'Monthly Ad Budget (₹)',
      primaryGoal: 'Main Growth Goal',
      keyOffer: 'Hero Offer / Hook',
      productImages: 'Product Photos (Max 5 images, 2 MB each)',
    },
    outputHeading: 'Aapka AI Brand DNA Blueprint',
    outputSubheading: 'Reels Studio, Campaign Planner aur Analytics ke saath live synced',
    cards: {
      positioning: 'Brand Positioning',
      toneOfVoice: 'Tone of Voice',
      coreUsp: 'Core USP',
      painPoints: '3 Customer Pain Points',
      colorPalette: '3-Hex Brand Palette',
      postingTimes: 'Best Local Posting Times',
    },
  },
  hi: {
    brandSubtitle: 'एआई मार्केटिंग और ग्रोथ कमांड सेंटर',
    nav: {
      brandDna: 'ब्रांड DNA हब',
      ugcStudio: 'UGC रील स्टूडियो',
      campaignPlanner: 'कैंपेन प्लानर',
      campaignAnalytics: 'कैंपेन एनालिटिक्स',
    },
    pageTitles: {
      'brand-dna': 'ब्रांड DNA हब',
      'ugc-studio': 'UGC रील स्टूडियो',
      'campaign-planner': 'कैंपेन प्लानर',
      'campaign-analytics': 'कैंपेन एनालिटिक्स और ROI कोच',
    },
    loadDemoButton: 'डेमो बिज़नेस लोड करें',
    demoMenuTitle: 'भारतीय SMB प्रीसेट चुनें',
    formHeading: 'बिज़नेस प्रोफ़ाइल और मुख्य ऑफ़र',
    formSubheading:
      'अपने व्यवसाय की जानकारी भरें—MarketLens AI आपका ब्रांड DNA सभी टैब में स्वचालित रूप से सिंक करता है।',
    generateBtn: 'ब्रांड DNA जनरेट करें',
    generatingBtn: 'ब्रांड DNA तैयार हो रहा है...',
    fields: {
      businessName: 'व्यवसाय का नाम',
      category: 'श्रेणी',
      cityArea: 'शहर / क्षेत्र',
      targetAudience: 'लक्षित ग्राहक',
      monthlyBudget: 'मासिक बजट (₹)',
      primaryGoal: 'मुख्य लक्ष्य',
      keyOffer: 'मुख्य ऑफ़र',
      productImages: 'उत्पाद चित्र (अधिकतम 5, प्रत्येक 2 MB)',
    },
    outputHeading: 'तैयार ब्रांड DNA ब्लूप्रिंट',
    outputSubheading: 'रील स्टूडियो, कैंपेन प्लानर और एनालिटिक्स के साथ लाइव सिंक',
    cards: {
      positioning: 'ब्रांड पोज़िशनिंग',
      toneOfVoice: 'बोलने की शैली (Tone of Voice)',
      coreUsp: 'मुख्य विशेषता (Core USP)',
      painPoints: 'ग्राहकों की 3 प्रमुख समस्याएं',
      colorPalette: '3-हेक्स कलर पैलेट',
      postingTimes: 'स्थानीय पोस्टिंग का श्रेष्ठ समय',
    },
  },
  mr: {
    brandSubtitle: 'एआय मार्केटिंग आणि ग्रोथ कमांड सेंटर',
    nav: {
      brandDna: 'ब्रँड DNA हब',
      ugcStudio: 'UGC रील स्टुडिओ',
      campaignPlanner: 'कॅम्पेन प्लॅनर',
      campaignAnalytics: 'कॅम्पेन ॲनालिटिक्स',
    },
    pageTitles: {
      'brand-dna': 'ब्रँड DNA हब',
      'ugc-studio': 'UGC रील स्टुडिओ',
      'campaign-planner': 'कॅम्पेन प्लॅनर',
      'campaign-analytics': 'कॅम्पेन ॲनालिटिक्स व ROI कोच',
    },
    loadDemoButton: 'डेमो व्यवसाय लोड करा',
    demoMenuTitle: 'भारतीय SMB प्रीसेट निवडा',
    formHeading: 'व्यवसाय प्रोफाइल आणि मुख्य ऑफर',
    formSubheading:
      'तुमच्या व्यवसायाची माहिती भरा—MarketLens AI तुमचा ब्रँड DNA सर्व टॅबमध्ये आपोआप सिंक करते.',
    generateBtn: 'ब्रँड DNA तयार करा',
    generatingBtn: 'ब्रँड DNA तयार होत आहे...',
    fields: {
      businessName: 'व्यवसायाचे नाव',
      category: 'प्रकार',
      cityArea: 'शहर / परिसर',
      targetAudience: 'लक्ष्य ग्राहक',
      monthlyBudget: 'मासिक बजेट (₹)',
      primaryGoal: 'मुख्य उद्दिष्ट',
      keyOffer: 'मुख्य ऑफर',
      productImages: 'उत्पादन फोटो (कमाल 5, प्रत्येकी 2 MB)',
    },
    outputHeading: 'तयार ब्रँड DNA ब्लूप्रिंट',
    outputSubheading: 'रील स्टुडिओ, कॅम्पेन प्लॅनर आणि ॲनालिटिक्समध्ये लाइव्ह सिंक',
    cards: {
      positioning: 'ब्रँड पोझिशनिंग',
      toneOfVoice: 'संवाद शैली (Tone of Voice)',
      coreUsp: 'मुख्य वेगळेपण (Core USP)',
      painPoints: 'ग्राहकांच्या 3 मुख्य अडचणी',
      colorPalette: '3-हेक्स कलर पॅलेट',
      postingTimes: 'स्थानिक पोस्टिंगची सर्वोत्तम वेळ',
    },
  },
};

function makePresetImage(
  id: string,
  name: string,
  dataUrl: string
) {
  return {
    id,
    name,
    dataUrl,
    sizeKB: estimateDataUrlKB(dataUrl),
    isPreset: true,
  };
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'katha-coffee',
    shortLabel: 'Katha Coffee Roasters',
    badgeLocation: 'Pune',
    campaignTag: 'Weekend Footfall Sprint',
    campaignMeta: '₹8,000 budget • Pune Geo',
    profile: {
      id: 'katha-coffee',
      businessName: 'Katha Coffee Roasters',
      category: 'Specialty Café',
      cityArea: 'Koregaon Park, Pune',
      targetAudience: '18–34 Pune specialty coffee lovers, remote creators & weekend brunch groups',
      monthlyBudget: 8000,
      primaryGoal: 'Weekend Footfall',
      keyOffer: '₹149 Monsoon Pour-Over Tasting Flight + Free Artisanal Cookie till 6 PM',
      productImages: [
        makePresetImage(
          'katha-img-1',
          'monsoon-pour-over.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Katha Coffee',
            title: 'Monsoon Pour-Over',
            subtitle: 'Chikmagalur Single-Origin • Fresh Tuesday Roast',
            priceTag: '₹149 Tasting Flight',
            bgFrom: '#FDF8F3',
            bgTo: '#F3E8DC',
            accent: '#7C2D12',
            ink: '#1C1917',
            motif: 'coffee',
          })
        ),
        makePresetImage(
          'katha-img-2',
          'iced-espresso-tonic.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Katha Coffee',
            title: 'Iced Espresso Tonic',
            subtitle: 'Zero Bitterness • Natural Caramel Crema',
            priceTag: 'Free Cookie till 6 PM',
            bgFrom: '#F8FAFC',
            bgTo: '#EEF2FF',
            accent: '#4F46E5',
            ink: '#0F172A',
            motif: 'coffee',
          })
        ),
        makePresetImage(
          'katha-img-3',
          'weekend-roastery-bar.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Koregaon Park',
            title: 'Weekend Brew Bar',
            subtitle: 'Cozy Wi-Fi Corner • Small-Batch Beans',
            priceTag: 'Walk-in Weekend Pass',
            bgFrom: '#ECFDF5',
            bgTo: '#D1FAE5',
            accent: '#047857',
            ink: '#064E3B',
            motif: 'coffee',
          })
        ),
      ],
    },
    initialBrandDNA: {
      positioning:
        'Koregaon Park’s craft micro-roastery bringing fresh Tuesday-roasted Chikmagalur single-origin brews to Pune’s creative community without pretentious café pricing.',
      toneOfVoice:
        'Warm, conversational, and craft-obsessed like a friendly neighborhood barista. Blend sensory coffee cues with local Pune monsoon and weekend hangout references.',
      buyerPainPoints: [
        'Over-roasted, bitter ₹250+ café coffees that hide burnt beans behind sugary syrups.',
        'Crowded chain cafés in Pune with noisy seating and unreliable power sockets for weekend meetups.',
        'Lack of affordable tasting experiences for young coffee drinkers wanting to explore specialty pour-overs.',
      ],
      coreUSP:
        'Small-batch Chikmagalur beans roasted every Tuesday in Koregaon Park—experience 3 craft brews plus a warm cookie for ₹149 before 6 PM.',
      colorPalette: [
        { hex: '#6F3B24', name: 'Roasted Arabica', role: 'Primary' },
        { hex: '#D97706', name: 'Caramel Crema', role: 'Secondary' },
        { hex: '#047857', name: 'Monsoon Leaf', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'Fri – Sun',
          timeSlot: '8:00 AM – 10:15 AM',
          platform: 'Instagram Reels',
          reason: 'Captures Pune morning coffee cravings and weekend brunch planners before they step out.',
        },
        {
          dayRange: 'Thu – Sat',
          timeSlot: '4:30 PM – 6:00 PM',
          platform: 'Instagram Stories',
          reason: 'Hits post-work Koregaon Park & Kalyani Nagar evening chai/coffee break traffic.',
        },
        {
          dayRange: 'Fri',
          timeSlot: '1:00 PM – 2:30 PM',
          platform: 'WhatsApp Broadcast',
          reason: 'Ideal lunch-hour trigger to book weekend tasting tables with friends.',
        },
      ],
      generatedAt: '2026-12-07T09:00:00.000Z',
      language: 'en',
      source: 'preset',
    },
    previewMetrics: {
      spend: 8000,
      revenue: 31200,
      roas: 3.9,
      cpl: 58,
      leads: 138,
      orders: 94,
      impressions: 42500,
      clicks: 2460,
    },
  },
  {
    id: 'zari-loom',
    shortLabel: 'Zari & Loom Studio',
    badgeLocation: 'Jaipur',
    campaignTag: 'WhatsApp Festive Catalog',
    campaignMeta: '₹12,000 budget • Pan-India WhatsApp',
    profile: {
      id: 'zari-loom',
      businessName: 'Zari & Loom Studio',
      category: 'Local Ethnic Boutique',
      cityArea: 'C-Scheme & Johari Bazaar, Jaipur',
      targetAudience: '24–45 working women, wedding shoppers & festive ethnicwear buyers across Tier-1 & Tier-2 India',
      monthlyBudget: 12000,
      primaryGoal: 'WhatsApp Orders',
      keyOffer: 'Flat 15% Off Festive Handloom Chanderi Sets + Free Same-Day Video Try-On on WhatsApp',
      productImages: [
        makePresetImage(
          'zari-img-1',
          'chanderi-festive-set.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Zari & Loom',
            title: 'Chanderi Zari Edit',
            subtitle: 'Handwoven Silk-Cotton • Authentic Artisan Weave',
            priceTag: 'Flat 15% Festive Off',
            bgFrom: '#FFF7ED',
            bgTo: '#FFEDD5',
            accent: '#B45309',
            ink: '#431407',
            motif: 'fabric',
          })
        ),
        makePresetImage(
          'zari-img-2',
          'gota-patti-dupatta.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Jaipur Studio',
            title: 'Gota Patti Drapes',
            subtitle: 'Lightweight Organza • Ready-to-Ship Sets',
            priceTag: 'WhatsApp Video Try-On',
            bgFrom: '#FDF2F8',
            bgTo: '#FCE7F3',
            accent: '#9D174D',
            ink: '#500724',
            motif: 'fabric',
          })
        ),
        makePresetImage(
          'zari-img-3',
          'custom-blouse-tailoring.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Zari & Loom',
            title: 'Bespoke Tailoring',
            subtitle: 'Custom Fit Assurance • Free Pan-India Shipping',
            priceTag: 'Order on WhatsApp →',
            bgFrom: '#EEF2FF',
            bgTo: '#E0E7FF',
            accent: '#4F46E5',
            ink: '#1E1B4B',
            motif: 'fabric',
          })
        ),
      ],
    },
    initialBrandDNA: {
      positioning:
        'A heritage Jaipur ethnic boutique pairing authentic handloom craftsmanship with instant WhatsApp video styling so modern women shop festive silhouettes with boutique-level trust.',
      toneOfVoice:
        'Graceful, personal, and reassuring—like a trusted family stylist. Highlight fabric drape, artisan origin, and effortless WhatsApp checkout.',
      buyerPainPoints: [
        'Fear of receiving synthetic fabric or dull colors that look nothing like edited marketplace photos.',
        'Long tailoring delays and sizing guesswork when ordering ethnic sets online before a wedding.',
        'Slow DM replies from boutiques that fail to share real daylight fabric close-ups and pricing upfront.',
      ],
      coreUSP:
        'Certified Jaipur handloom Chanderi & Gota Patti edits with live 2-minute WhatsApp video fabric checks and 15% off direct catalog orders.',
      colorPalette: [
        { hex: '#9D174D', name: 'Royal Gulabi', role: 'Primary' },
        { hex: '#B45309', name: 'Antique Zari', role: 'Secondary' },
        { hex: '#4F46E5', name: 'Indigo Blockprint', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'Tue – Thu',
          timeSlot: '7:30 PM – 9:45 PM',
          platform: 'Instagram Reels',
          reason: 'Peak post-dinner ethnicwear browsing and save-to-wishlist hours for working women.',
        },
        {
          dayRange: 'Sat – Sun',
          timeSlot: '11:00 AM – 1:30 PM',
          platform: 'WhatsApp Catalog Broadcast',
          reason: 'High intent window when families plan wedding & festive shopping together.',
        },
        {
          dayRange: 'Fri',
          timeSlot: '5:00 PM – 6:30 PM',
          platform: 'Instagram Stories',
          reason: 'Drives weekend video-call styling bookings with quick "Tap for Price" polls.',
        },
      ],
      generatedAt: '2026-12-07T09:00:00.000Z',
      language: 'en',
      source: 'preset',
    },
    previewMetrics: {
      spend: 12000,
      revenue: 56400,
      roas: 4.7,
      cpl: 62,
      leads: 194,
      orders: 47,
      impressions: 68000,
      clicks: 3910,
    },
  },
  {
    id: 'ironpulse-fitness',
    shortLabel: 'IronPulse Fitness',
    badgeLocation: 'Bengaluru',
    campaignTag: 'Free Trial Lead Drive',
    campaignMeta: '₹6,000 budget • Indiranagar 3km',
    profile: {
      id: 'ironpulse-fitness',
      businessName: 'IronPulse Fitness',
      category: 'Neighborhood Gym',
      cityArea: '100 Feet Road, Indiranagar, Bengaluru',
      targetAudience: '22–38 Bengaluru tech professionals & fitness beginners seeking structured strength coaching',
      monthlyBudget: 6000,
      primaryGoal: 'Free Trial Signups',
      keyOffer: '3-Day Free Strength & Mobility Trial Pass + Complimentary InBody Composition Scan',
      productImages: [
        makePresetImage(
          'iron-img-1',
          'strength-zone.svg',
          createBrandedSvgCardDataUrl({
            brand: 'IronPulse',
            title: '3-Day Free Trial',
            subtitle: 'Guided Strength Floor • Zero Lock-In Pressure',
            priceTag: 'Claim Free Pass →',
            bgFrom: '#0F172A',
            bgTo: '#1E293B',
            accent: '#10B981',
            ink: '#F8FAFC',
            motif: 'fitness',
          })
        ),
        makePresetImage(
          'iron-img-2',
          'inbody-assessment.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Indiranagar Gym',
            title: 'Free InBody Scan',
            subtitle: 'Muscle, Fat & Mobility Baseline in 15 Mins',
            priceTag: 'Worth ₹999 • Free',
            bgFrom: '#EEF2FF',
            bgTo: '#E0E7FF',
            accent: '#4F46E5',
            ink: '#0F172A',
            motif: 'fitness',
          })
        ),
        makePresetImage(
          'iron-img-3',
          'morning-batch.svg',
          createBrandedSvgCardDataUrl({
            brand: 'IronPulse',
            title: '6 AM Coach Batches',
            subtitle: 'Capped at 8 Members • Zero Equipment Wait',
            priceTag: 'Book Trial Slot',
            bgFrom: '#FFFBEB',
            bgTo: '#FEF3C7',
            accent: '#D97706',
            ink: '#451A03',
            motif: 'fitness',
          })
        ),
      ],
    },
    initialBrandDNA: {
      positioning:
        'Indiranagar’s coach-led neighborhood strength gym designed for busy Bengaluru professionals who want real form guidance without intimidating crowds or pushy annual contracts.',
      toneOfVoice:
        'Energetic, practical, and encouraging—zero toxic gym clichés. Focus on measurable progress, posture fixes for desk workers, and quick 45-minute workouts.',
      buyerPainPoints: [
        'Overcrowded peak-hour gyms where professionals waste 20 minutes waiting for squat racks or benches.',
        'Beginners feeling lost or risking back/shoulder injury with zero floor trainer attention after signup.',
        'Aggressive annual lock-in memberships before getting a real feel for equipment and coaching quality.',
      ],
      coreUSP:
        'Capped small-group floor slots with certified form coaches—try 3 full days plus an InBody composition scan completely free before paying a rupee.',
      colorPalette: [
        { hex: '#0F172A', name: 'Iron Slate', role: 'Primary' },
        { hex: '#10B981', name: 'Pulse Emerald', role: 'Secondary' },
        { hex: '#4F46E5', name: 'Kinetic Indigo', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'Mon – Wed',
          timeSlot: '6:30 AM – 8:30 AM',
          platform: 'Instagram Reels',
          reason: 'Reaches Bengaluru professionals during peak Monday-to-Wednesday fitness motivation.',
        },
        {
          dayRange: 'Sun',
          timeSlot: '7:00 PM – 9:30 PM',
          platform: 'Instagram Reels + Stories',
          reason: 'Sunday evening routine-planning window converts highest for Monday 3-day trial bookings.',
        },
        {
          dayRange: 'Thu – Fri',
          timeSlot: '12:30 PM – 2:00 PM',
          platform: 'WhatsApp Follow-Up',
          reason: 'Midday desk-stretch reminder prompts office workers within 3km to lock a weekend assessment.',
        },
      ],
      generatedAt: '2026-12-07T09:00:00.000Z',
      language: 'en',
      source: 'preset',
    },
    previewMetrics: {
      spend: 6000,
      revenue: 21600,
      roas: 3.6,
      cpl: 49,
      leads: 122,
      orders: 28,
      impressions: 36400,
      clicks: 2180,
    },
  },
];
