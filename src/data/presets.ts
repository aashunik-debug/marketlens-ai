import type { Language } from '../types';
export { DEMO_PRESETS, findDemoPreset } from './demoPresets';

export const BUSINESS_CATEGORIES = [
  'Specialty Café',
  'Ethnic Boutique',
  'Fitness Studio',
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
  'Festive WhatsApp Orders',
  'Trial Class Signups',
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
