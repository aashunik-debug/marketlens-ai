import type { CampaignResultRow, DemoPreset, ProductImage } from '../types';
import { createBrandedSvgCardDataUrl, estimateDataUrlKB } from '../utils/analytics';

function makePresetImage(id: string, name: string, dataUrl: string): ProductImage {
  return {
    id,
    name,
    dataUrl,
    sizeKB: estimateDataUrlKB(dataUrl),
    isPreset: true,
  };
}

/**
 * Builds deterministic 7-day Hook A vs Hook B sample campaign rows tailored to a specific SMB vertical.
 */
function buildPresetSevenDayRows(params: {
  presetId: string;
  weeklyBudget: number;
  aovINR: number;
  hookARetentions: number[];
  hookBRetentions: number[];
  hookACtrs: number[];
  hookBCtrs: number[];
}): CampaignResultRow[] {
  const {
    presetId,
    weeklyBudget,
    aovINR,
    hookARetentions,
    hookBRetentions,
    hookACtrs,
    hookBCtrs,
  } = params;

  const dates = [
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
    '2026-12-07',
  ];
  const dayWeights = [0.11, 0.12, 0.13, 0.14, 0.16, 0.18, 0.16];
  const rows: CampaignResultRow[] = [];

  dates.forEach((date, idx) => {
    const daySpend = weeklyBudget * dayWeights[idx];
    const spendA = Math.round(daySpend * 0.56);
    const spendB = Math.round(daySpend * 0.44);

    const impA = Math.round(spendA * 7.8);
    const clicksA = Math.max(12, Math.round(impA * hookACtrs[idx]));
    const leadsA = Math.max(3, Math.round(clicksA * 0.115));
    const ordersA = Math.max(1, Math.round(leadsA * 0.36));
    const revA = Math.max(Math.round(spendA * 4.2), Math.round(ordersA * aovINR));

    const impB = Math.round(spendB * 7.1);
    const clicksB = Math.max(6, Math.round(impB * hookBCtrs[idx]));
    const leadsB = Math.max(1, Math.round(clicksB * 0.072));
    const ordersB = Math.max(1, Math.round(leadsB * 0.24));
    const revB = Math.max(
      Math.round(spendB * 1.45),
      Math.round(ordersB * aovINR * 0.72)
    );

    rows.push({
      id: `${presetId}-${date}-A`,
      date,
      hookVariant: 'Hook A',
      spend: spendA,
      impressions: impA,
      retention3sPct: hookARetentions[idx],
      clicks: clicksA,
      leads: leadsA,
      orders: ordersA,
      revenue: revA,
    });

    rows.push({
      id: `${presetId}-${date}-B`,
      date,
      hookVariant: 'Hook B',
      spend: spendB,
      impressions: impB,
      retention3sPct: hookBRetentions[idx],
      clicks: clicksB,
      leads: leadsB,
      orders: ordersB,
      revenue: revB,
    });
  });

  return rows;
}

/**
 * Three realistic Indian SMB presets spanning Specialty Café, Ethnic Boutique, and Fitness Studio.
 * Switching presets updates Brand DNA, sample visuals, Campaign Planner defaults, and 7-day Analytics.
 */
export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'katha-coffee',
    shortLabel: 'Katha Coffee Roasters',
    badgeLocation: 'Koregaon Park, Pune',
    campaignTag: 'Weekend Footfall Sprint',
    campaignMeta: '₹8,000/mo • Koregaon Park Geo',
    defaultCampaignObjective: 'Weekend Footfall',
    defaultAovINR: 640,
    defaultProfitMarginPct: 48,
    profile: {
      id: 'katha-coffee',
      businessName: 'Katha Coffee Roasters',
      category: 'Specialty Café',
      cityArea: 'Koregaon Park, Pune',
      targetAudience:
        '18–34 Pune specialty coffee lovers, remote creators & weekend brunch groups',
      monthlyBudget: 8000,
      primaryGoal: 'Weekend Footfall',
      keyOffer:
        '₹149 Monsoon Pour-Over Tasting Flight + Free Artisanal Cookie till 6 PM',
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
          reason:
            'Captures Pune morning coffee cravings and weekend brunch planners before they step out.',
        },
        {
          dayRange: 'Thu – Sat',
          timeSlot: '4:30 PM – 6:00 PM',
          platform: 'Instagram Stories',
          reason:
            'Hits post-work Koregaon Park & Kalyani Nagar evening chai/coffee break traffic.',
        },
        {
          dayRange: 'Fri',
          timeSlot: '1:00 PM – 2:30 PM',
          platform: 'WhatsApp Broadcast',
          reason:
            'Ideal lunch-hour trigger to book weekend tasting tables with friends.',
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
    sampleCampaignRows: buildPresetSevenDayRows({
      presetId: 'katha-coffee',
      weeklyBudget: 8000,
      aovINR: 640,
      hookARetentions: [61, 63, 64, 65, 66, 68, 65],
      hookBRetentions: [35, 37, 36, 39, 40, 41, 38],
      hookACtrs: [0.068, 0.071, 0.074, 0.072, 0.078, 0.082, 0.075],
      hookBCtrs: [0.032, 0.034, 0.031, 0.036, 0.038, 0.039, 0.035],
    }),
  },
  {
    id: 'kalavastra-handloom',
    shortLabel: 'KalaVastra Handloom Studio',
    badgeLocation: 'FC Road, Pune',
    campaignTag: 'Festive WhatsApp Orders',
    campaignMeta: '₹15,000/mo • FC Road & Pune Geo',
    defaultCampaignObjective: 'WhatsApp Orders',
    defaultAovINR: 2450,
    defaultProfitMarginPct: 44,
    profile: {
      id: 'kalavastra-handloom',
      businessName: 'KalaVastra Handloom Studio',
      category: 'Ethnic Boutique',
      cityArea: 'FC Road, Pune',
      targetAudience:
        '24–45 Pune working women, wedding shoppers & festive Paithani/Chanderi handloom buyers',
      monthlyBudget: 15000,
      primaryGoal: 'Festive WhatsApp Orders',
      keyOffer:
        'Flat 15% Off Festive Handloom Paithani & Chanderi Sets + Free 2-Min Live WhatsApp Fabric Video Check',
      productImages: [
        makePresetImage(
          'kala-img-1',
          'paithani-festive-edit.svg',
          createBrandedSvgCardDataUrl({
            brand: 'KalaVastra',
            title: 'Paithani Zari Edit',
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
          'kala-img-2',
          'chanderi-silk-drapes.svg',
          createBrandedSvgCardDataUrl({
            brand: 'FC Road Studio',
            title: 'Chanderi Drapes',
            subtitle: 'Lightweight Festive Sets • Daylight Color Proof',
            priceTag: 'Live WhatsApp Video Try-On',
            bgFrom: '#FDF2F8',
            bgTo: '#FCE7F3',
            accent: '#9D174D',
            ink: '#500724',
            motif: 'fabric',
          })
        ),
        makePresetImage(
          'kala-img-3',
          'bespoke-blouse-fit.svg',
          createBrandedSvgCardDataUrl({
            brand: 'KalaVastra',
            title: 'Express Tailoring',
            subtitle: 'Custom Fit Guarantee • Free Pune Same-Day Drop',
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
        'FC Road’s boutique handloom studio pairing certified Maharashtra & Chanderi artisan weaves with instant 2-minute WhatsApp video fabric checks so festive shoppers buy with complete confidence.',
      toneOfVoice:
        'Graceful, reassuring, and culturally rooted—like a trusted personal stylist. Showcase real daylight fabric drape, weaver heritage, and 1-tap WhatsApp ordering.',
      buyerPainPoints: [
        'Fear of receiving synthetic fabric or dull colors that look nothing like heavily filtered marketplace listings.',
        'Last-minute tailoring delays and sizing guesswork before weddings, pujas, and family celebrations.',
        'Slow boutique DM replies that hide prices behind "DM for price" instead of sharing clear combos upfront.',
      ],
      coreUSP:
        'Authentic handloom Paithani & Chanderi festive sets from FC Road with live 2-minute WhatsApp video fabric inspection and 15% off direct catalog orders.',
      colorPalette: [
        { hex: '#9D174D', name: 'Festive Paithani', role: 'Primary' },
        { hex: '#B45309', name: 'Antique Zari', role: 'Secondary' },
        { hex: '#4F46E5', name: 'Indigo Loom', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'Tue – Thu',
          timeSlot: '7:30 PM – 9:45 PM',
          platform: 'Instagram Reels',
          reason:
            'Peak post-dinner ethnicwear discovery and wishlist-saving hours for Pune working women.',
        },
        {
          dayRange: 'Sat – Sun',
          timeSlot: '11:00 AM – 1:30 PM',
          platform: 'WhatsApp Catalog Broadcast',
          reason:
            'Highest family shopping intent window for booking live WhatsApp styling calls.',
        },
        {
          dayRange: 'Fri',
          timeSlot: '5:00 PM – 6:30 PM',
          platform: 'Instagram Stories',
          reason:
            'Drives weekend FC Road walk-ins and direct WhatsApp catalog bookings.',
        },
      ],
      generatedAt: '2026-12-07T09:00:00.000Z',
      language: 'en',
      source: 'preset',
    },
    previewMetrics: {
      spend: 15000,
      revenue: 69750,
      roas: 4.65,
      cpl: 64,
      leads: 234,
      orders: 56,
      impressions: 81000,
      clicks: 4680,
    },
    sampleCampaignRows: buildPresetSevenDayRows({
      presetId: 'kalavastra-handloom',
      weeklyBudget: 15000,
      aovINR: 2450,
      hookARetentions: [64, 66, 67, 69, 70, 72, 68],
      hookBRetentions: [34, 36, 35, 38, 39, 40, 37],
      hookACtrs: [0.072, 0.075, 0.077, 0.079, 0.082, 0.086, 0.080],
      hookBCtrs: [0.031, 0.033, 0.030, 0.035, 0.036, 0.038, 0.034],
    }),
  },
  {
    id: 'apexfit-functional',
    shortLabel: 'ApexFit Functional Studio',
    badgeLocation: 'Baner, Pune',
    campaignTag: 'Trial Class Signups',
    campaignMeta: '₹12,000/mo • Baner & Balewadi 4km',
    defaultCampaignObjective: 'Free Trial Signups',
    defaultAovINR: 1850,
    defaultProfitMarginPct: 62,
    profile: {
      id: 'apexfit-functional',
      businessName: 'ApexFit Functional Studio',
      category: 'Fitness Studio',
      cityArea: 'Baner, Pune',
      targetAudience:
        '22–38 Baner & Hinjewadi IT professionals and fitness beginners seeking coach-led strength & mobility',
      monthlyBudget: 12000,
      primaryGoal: 'Trial Class Signups',
      keyOffer:
        '3-Day Free Strength & Mobility Trial Pass + Complimentary InBody Composition & Posture Scan',
      productImages: [
        makePresetImage(
          'apex-img-1',
          'functional-strength-floor.svg',
          createBrandedSvgCardDataUrl({
            brand: 'ApexFit Baner',
            title: '3-Day Free Trial',
            subtitle: 'Coach-Led Functional Floor • Zero Lock-In Pressure',
            priceTag: 'Book Free Trial →',
            bgFrom: '#0F172A',
            bgTo: '#1E293B',
            accent: '#10B981',
            ink: '#F8FAFC',
            motif: 'fitness',
          })
        ),
        makePresetImage(
          'apex-img-2',
          'inbody-posture-scan.svg',
          createBrandedSvgCardDataUrl({
            brand: 'Baner Studio',
            title: 'Free InBody Scan',
            subtitle: 'Muscle, Fat & Desk-Posture Baseline in 15 Mins',
            priceTag: 'Worth ₹999 • Free',
            bgFrom: '#EEF2FF',
            bgTo: '#E0E7FF',
            accent: '#4F46E5',
            ink: '#0F172A',
            motif: 'fitness',
          })
        ),
        makePresetImage(
          'apex-img-3',
          'small-group-morning-batch.svg',
          createBrandedSvgCardDataUrl({
            brand: 'ApexFit',
            title: '6 AM Coach Batches',
            subtitle: 'Capped at 8 Members • Zero Equipment Wait',
            priceTag: 'Claim Morning Slot',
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
        'Baner’s coach-led functional training studio built for busy Pune & Hinjewadi IT professionals who want injury-free strength and posture transformation in 45-minute capped batches.',
      toneOfVoice:
        'Energetic, science-backed, and encouraging—zero toxic gym clichés. Focus on desk-posture fixes, measurable InBody progress, and zero-pressure trial sessions.',
      buyerPainPoints: [
        'Overcrowded Baner peak-hour gyms where working professionals waste 20 minutes waiting for squat racks.',
        'Beginners feeling lost or risking lower-back and shoulder injury with zero trainer attention after signup.',
        'Pushy annual lock-in memberships before experiencing coaching quality and batch discipline.',
      ],
      coreUSP:
        'Small-group functional training capped at 8 members per certified coach in Baner—experience 3 full trial sessions plus an InBody scan completely free.',
      colorPalette: [
        { hex: '#0F172A', name: 'Apex Slate', role: 'Primary' },
        { hex: '#10B981', name: 'Kinetic Emerald', role: 'Secondary' },
        { hex: '#4F46E5', name: 'Pulse Indigo', role: 'Accent' },
      ],
      bestPostingTimes: [
        {
          dayRange: 'Mon – Wed',
          timeSlot: '6:30 AM – 8:30 AM',
          platform: 'Instagram Reels',
          reason:
            'Reaches Baner & Hinjewadi professionals during peak early-week fitness motivation.',
        },
        {
          dayRange: 'Sun',
          timeSlot: '7:00 PM – 9:30 PM',
          platform: 'Instagram Reels + Stories',
          reason:
            'Sunday evening routine-planning window converts highest for Monday 3-day trial slots.',
        },
        {
          dayRange: 'Thu – Fri',
          timeSlot: '12:30 PM – 2:00 PM',
          platform: 'WhatsApp Follow-Up',
          reason:
            'Midday desk-stretch reminder nudges local professionals within 4km to lock a weekend scan.',
        },
      ],
      generatedAt: '2026-12-07T09:00:00.000Z',
      language: 'en',
      source: 'preset',
    },
    previewMetrics: {
      spend: 12000,
      revenue: 46800,
      roas: 3.9,
      cpl: 54,
      leads: 222,
      orders: 49,
      impressions: 66000,
      clicks: 3820,
    },
    sampleCampaignRows: buildPresetSevenDayRows({
      presetId: 'apexfit-functional',
      weeklyBudget: 12000,
      aovINR: 1850,
      hookARetentions: [59, 62, 63, 65, 67, 69, 64],
      hookBRetentions: [33, 35, 34, 37, 38, 39, 36],
      hookACtrs: [0.066, 0.069, 0.071, 0.074, 0.077, 0.081, 0.073],
      hookBCtrs: [0.030, 0.032, 0.029, 0.034, 0.035, 0.037, 0.033],
    }),
  },
];

/**
 * Looks up a demo preset by its stable ID or exact business name.
 */
export function findDemoPreset(
  presetIdOrName: string | null | undefined
): DemoPreset | undefined {
  if (!presetIdOrName) return undefined;
  const normalized = presetIdOrName.trim().toLowerCase();
  return DEMO_PRESETS.find(
    (p) =>
      p.id.toLowerCase() === normalized ||
      p.profile.businessName.toLowerCase() === normalized
  );
}
