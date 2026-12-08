import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Sparkles,
  Split,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  BrandDNA,
  BusinessProfile,
  ImageFramingMode,
  Language,
  ReelDuration,
  RenderedVideoArtifact,
  ScriptStyleKey,
  UgcCreativePack,
  UgcHandoff,
  UgcHook,
  UgcScene,
  VisualTheme,
  VoiceTone,
} from '../types';
import {
  buildInitialUgcCreative,
  generateUgcCreative,
} from '../services/geminiService';
import {
  REEL_FPS,
  REEL_HEIGHT,
  REEL_WIDTH,
  drawReelFrame,
  preloadReelImages,
  renderReelToWebM,
} from '../utils/videoRenderer';
import {
  MAX_TEXT_INPUT_LENGTH,
  validateTextInputLength,
} from '../utils/validation';
import { TeleprompterModal } from './TeleprompterModal';

interface UgcReelStudioProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  ugcHandoff: UgcHandoff | null;
  onClearHandoff: () => void;
}

const SCRIPT_STYLES: ScriptStyleKey[] = ['Founder Story', 'Fast Product Demo'];
const VOICE_TONES: VoiceTone[] = ['Energetic', 'Warm Conversational', 'Urgent Offer'];
const VISUAL_THEMES: VisualTheme[] = [
  'Bold Subtitles',
  'Minimal Clean',
  'High-Contrast Offer',
];
const FRAMING_MODES: Array<{ id: ImageFramingMode; label: string }> = [
  { id: 'auto', label: 'Auto Smart Fit' },
  { id: 'fill', label: 'Fill Frame' },
  { id: 'fit-blur', label: 'Fit + Blur' },
];

const SPEECH_LOCALE_BY_LANG: Record<Language, string> = {
  en: 'en-IN',
  hinglish: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

function getSpeechSettings(tone: VoiceTone): { rate: number; pitch: number } {
  if (tone === 'Energetic') return { rate: 1.12, pitch: 1.08 };
  if (tone === 'Urgent Offer') return { rate: 1.18, pitch: 1.04 };
  return { rate: 0.96, pitch: 1.0 };
}

function triggerDownload(url: string, fileName: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const UgcReelStudio = memo(function UgcReelStudio({
  profile,
  brandDNA,
  language,
  ugcHandoff,
  onClearHandoff,
}: UgcReelStudioProps) {
  const fallbackBrandTopic = useMemo(
    () =>
      profile.keyOffer ||
      brandDNA?.coreUSP ||
      `${profile.businessName} ${profile.primaryGoal}`,
    [profile.keyOffer, profile.businessName, profile.primaryGoal, brandDNA?.coreUSP]
  );

  const [topic, setTopic] = useState<string>(
    () => ugcHandoff?.topic || fallbackBrandTopic
  );
  const [duration, setDuration] = useState<ReelDuration>(15);
  const [creative, setCreative] = useState<UgcCreativePack>(() =>
    buildInitialUgcCreative(
      profile,
      brandDNA,
      ugcHandoff?.topic || fallbackBrandTopic,
      15,
      language
    )
  );
  const [selectedHookId, setSelectedHookId] = useState<string>(
    () => creative.hooks[0]?.id || 'hook-1'
  );
  const [scriptStyle, setScriptStyle] = useState<ScriptStyleKey>('Founder Story');
  const [voiceTone, setVoiceTone] = useState<VoiceTone>('Warm Conversational');
  const [visualTheme, setVisualTheme] = useState<VisualTheme>('Bold Subtitles');
  const [framingMode, setFramingMode] = useState<ImageFramingMode>('auto');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);
  const [topicError, setTopicError] = useState<string | null>(null);

  // Live 9:16 preview playback state
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedImages, setLoadedImages] = useState<Array<HTMLImageElement | null>>([]);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);
  const [voiceoverEnabled, setVoiceoverEnabled] = useState(false);
  const lastSpokenSceneRef = useRef<string | null>(null);

  // Video Rendering (Mode A & A/B Variant) state
  const [isRenderingA, setIsRenderingA] = useState(false);
  const [renderProgressA, setRenderProgressA] = useState(0);
  const [renderedA, setRenderedA] = useState<RenderedVideoArtifact | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  const [abPickerOpen, setAbPickerOpen] = useState(false);
  const [variantBHookId, setVariantBHookId] = useState<string>('');
  const [isRenderingB, setIsRenderingB] = useState(false);
  const [renderProgressB, setRenderProgressB] = useState(0);
  const [renderedB, setRenderedB] = useState<RenderedVideoArtifact | null>(null);

  // Teleprompter Modal (Mode B)
  const [teleprompterOpen, setTeleprompterOpen] = useState(false);

  // Unconditionally apply cross-tab handoff whenever triggerId fires
  useEffect(() => {
    if (!ugcHandoff) return;
    setTopic(ugcHandoff.topic);
    const nextPack = buildInitialUgcCreative(
      profile,
      brandDNA,
      ugcHandoff.topic,
      duration,
      language
    );
    setCreative(nextPack);
    setSelectedHookId(nextPack.hooks[0]?.id || 'hook-1');
    setGenerationNotice(null);
    setPreviewTime(0);
    setIsPreviewPlaying(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ugcHandoff?.triggerId]);

  // Only reset topic to brandDNA/profile offer when user switches to a different business preset AND no handoff is active
  const prevBusinessIdRef = useRef<string>(profile.id);
  useEffect(() => {
    if (prevBusinessIdRef.current !== profile.id) {
      prevBusinessIdRef.current = profile.id;
      if (!ugcHandoff) {
        const freshTopic =
          profile.keyOffer || `${profile.businessName} ${profile.primaryGoal}`;
        setTopic(freshTopic);
        const nextPack = buildInitialUgcCreative(
          profile,
          brandDNA,
          freshTopic,
          duration,
          language
        );
        setCreative(nextPack);
        setSelectedHookId(nextPack.hooks[0]?.id || 'hook-1');
        setGenerationNotice(null);
        setPreviewTime(0);
        setIsPreviewPlaying(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.id]);

  // Rebuild localized scripts when language changes without overwriting topic
  const prevLanguageRef = useRef<Language>(language);
  useEffect(() => {
    if (prevLanguageRef.current !== language) {
      prevLanguageRef.current = language;
      const activeTopic = ugcHandoff?.topic || topic || fallbackBrandTopic;
      const nextPack = buildInitialUgcCreative(
        profile,
        brandDNA,
        activeTopic,
        duration,
        language
      );
      setCreative(nextPack);
      setSelectedHookId(nextPack.hooks[0]?.id || 'hook-1');
      setPreviewTime(0);
      setIsPreviewPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  // Preload Brand DNA product images for Canvas renderer
  useEffect(() => {
    let active = true;
    const urls = profile.productImages.map((img) => img.dataUrl);
    preloadReelImages(urls).then((imgs) => {
      if (active) setLoadedImages(imgs);
    });
    return () => {
      active = false;
    };
  }, [profile.productImages]);

  // Cleanup Blob URLs & speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (renderedA?.url) URL.revokeObjectURL(renderedA.url);
    };
  }, [renderedA?.url]);

  useEffect(() => {
    return () => {
      if (renderedB?.url) URL.revokeObjectURL(renderedB.url);
    };
  }, [renderedB?.url]);

  const activeHook: UgcHook = useMemo(
    () => creative.hooks.find((h) => h.id === selectedHookId) ?? creative.hooks[0],
    [creative.hooks, selectedHookId]
  );

  const alternativeHooks = useMemo(
    () => creative.hooks.filter((h) => h.id !== activeHook?.id),
    [creative.hooks, activeHook?.id]
  );

  // Keep Variant B hook selection valid whenever primary hook changes
  useEffect(() => {
    if (!alternativeHooks.some((h) => h.id === variantBHookId)) {
      setVariantBHookId(alternativeHooks[0]?.id || '');
    }
  }, [alternativeHooks, variantBHookId]);

  const activeScript = creative.scripts[scriptStyle] ?? creative.scripts['Founder Story'];
  const activeScenes = activeScript?.scenes ?? [];

  const activeRenderConfig = useMemo(
    () => ({
      profile,
      brandDNA,
      hookText: activeHook?.text || topic,
      hookType: activeHook?.type || 'Curiosity',
      scenes: activeScenes,
      visualTheme,
      framingMode,
      durationSec: creative.duration,
    }),
    [
      profile,
      brandDNA,
      activeHook,
      topic,
      activeScenes,
      visualTheme,
      framingMode,
      creative.duration,
    ]
  );

  // Redraw live 9:16 preview canvas whenever time or config updates
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawReelFrame(ctx, previewTime, activeRenderConfig, loadedImages);
  }, [previewTime, activeRenderConfig, loadedImages]);

  // Web Speech API voiceover helper
  const speakLine = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const { rate, pitch } = getSpeechSettings(voiceTone);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.lang = SPEECH_LOCALE_BY_LANG[language] || 'en-IN';
    window.speechSynthesis.speak(utterance);
  };

  // Live preview playback loop
  useEffect(() => {
    if (!isPreviewPlaying) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      lastSpokenSceneRef.current = null;
      return;
    }

    let rafId = 0;
    let lastWall = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastWall) / 1000;
      lastWall = now;

      setPreviewTime((prev) => {
        const next = prev + dt;
        if (next >= creative.duration) {
          setIsPreviewPlaying(false);
          return 0;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPreviewPlaying, creative.duration]);

  // Sync Web Speech API lines with active playback timestamp
  useEffect(() => {
    if (!isPreviewPlaying || !voiceoverEnabled) return;

    const currentSceneIndex = activeScenes.findIndex(
      (s) => previewTime >= s.startSec && previewTime < s.endSec
    );
    if (currentSceneIndex === -1) return;
    const currentScene = activeScenes[currentSceneIndex];
    const sceneKey = `${currentScene.id}-${currentSceneIndex}`;

    if (lastSpokenSceneRef.current !== sceneKey) {
      lastSpokenSceneRef.current = sceneKey;
      const lineToSpeak =
        currentSceneIndex === 0
          ? activeHook?.text || currentScene.spokenLine
          : currentScene.spokenLine;
      speakLine(lineToSpeak);
    }
  }, [isPreviewPlaying, voiceoverEnabled, previewTime, activeScenes, activeHook?.text]);

  const handleGenerateOptions = async () => {
    setTopicError(null);
    const candidateTopic = topic.trim() || fallbackBrandTopic;
    const topicCheck = validateTextInputLength(
      candidateTopic,
      MAX_TEXT_INPUT_LENGTH,
      'Campaign topic',
      true
    );
    if (!topicCheck.ok) {
      setTopicError(topicCheck.error || 'Campaign topic is too long.');
      return;
    }

    setIsGenerating(true);
    setGenerationNotice(null);
    setIsPreviewPlaying(false);
    setPreviewTime(0);

    try {
      const result = await generateUgcCreative(
        profile,
        brandDNA,
        topicCheck.value || fallbackBrandTopic,
        duration,
        language
      );
      setCreative(result.creative);
      setSelectedHookId(result.creative.hooks[0]?.id || 'hook-1');
      if (result.usedFallback && result.notice) {
        setGenerationNotice(result.notice);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDurationChange = (nextDuration: ReelDuration) => {
    setDuration(nextDuration);
    setIsPreviewPlaying(false);
    setPreviewTime(0);
    // Immediately rebuild scene timing structure so duration matches live preview before regenerating
    const updated = buildInitialUgcCreative(
      profile,
      brandDNA,
      topic.trim() || fallbackBrandTopic,
      nextDuration,
      language
    );
    setCreative(updated);
    setSelectedHookId(updated.hooks[0]?.id || 'hook-1');
  };

  const handleEditScene = (
    sceneId: string,
    field: 'spokenLine' | 'onScreenCaption' | 'cameraAngle',
    value: string
  ) => {
    setCreative((prev) => {
      const targetStyle = prev.scripts[scriptStyle];
      if (!targetStyle) return prev;
      return {
        ...prev,
        scripts: {
          ...prev.scripts,
          [scriptStyle]: {
            ...targetStyle,
            scenes: targetStyle.scenes.map((scene) =>
              scene.id === sceneId ? { ...scene, [field]: value } : scene
            ),
          },
        },
      };
    });
  };

  const handleEditHookText = (hookId: string, value: string) => {
    setCreative((prev) => ({
      ...prev,
      hooks: prev.hooks.map((h) => (h.id === hookId ? { ...h, text: value } : h)),
    }));
  };

  const handleRenderPrimaryVideo = async () => {
    setRenderError(null);
    setIsPreviewPlaying(false);
    setIsRenderingA(true);
    setRenderProgressA(0);
    try {
      const artifact = await renderReelToWebM(
        {
          ...activeRenderConfig,
          variantLabel: 'Variant A',
        },
        setRenderProgressA
      );
      setRenderedA(artifact);
    } catch (err: unknown) {
      setRenderError(
        err instanceof Error ? err.message : 'Unable to render WebM video in this browser.'
      );
    } finally {
      setIsRenderingA(false);
    }
  };

  const handleRenderVariantB = async () => {
    const hookB = creative.hooks.find((h) => h.id === variantBHookId);
    if (!hookB) return;

    setRenderError(null);
    setIsPreviewPlaying(false);
    setIsRenderingB(true);
    setRenderProgressB(0);

    try {
      // Swap ONLY opening 0-3s hook; keep middle scenes, theme, and closing CTA identical
      const variantBScenes: UgcScene[] = activeScenes.map((scene, idx) =>
        idx === 0
          ? { ...scene, onScreenCaption: hookB.text, spokenLine: hookB.text }
          : scene
      );
      const artifact = await renderReelToWebM(
        {
          ...activeRenderConfig,
          hookText: hookB.text,
          hookType: hookB.type,
          scenes: variantBScenes,
          variantLabel: 'Variant B',
        },
        setRenderProgressB
      );
      setRenderedB(artifact);
    } catch (err: unknown) {
      setRenderError(
        err instanceof Error ? err.message : 'Unable to render A/B Variant B video.'
      );
    } finally {
      setIsRenderingB(false);
    }
  };

  const activeStep: 1 | 2 | 3 = renderedA || renderedB || isRenderingA || isRenderingB
    ? 3
    : creative.source === 'gemini' || previewTime > 0
      ? 2
      : 2;

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <div className="grid grid-cols-12 gap-6 items-start">
      {/* Left Column (60% -> 7 of 12 cols) */}
      <section className="col-span-12 lg:col-span-7 flex flex-col gap-6">
        {/* Stitch 3-Step Indicator */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#ECFDF5] text-[#065F46] text-[12px] font-semibold tabular-nums">
              1
            </span>
            <span className="text-[14px] font-semibold text-[#0F172A]">Strategy</span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#64748B]" />
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-semibold tabular-nums ${
                activeStep === 2
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#ECFDF5] text-[#065F46]'
              }`}
            >
              2
            </span>
            <span
              className={`text-[14px] font-semibold ${
                activeStep === 2 ? 'text-[#4F46E5]' : 'text-[#0F172A]'
              }`}
            >
              Customize
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#64748B]" />
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-semibold tabular-nums ${
                activeStep === 3
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F1F5F9] text-[#475569]'
              }`}
            >
              3
            </span>
            <span
              className={`text-[14px] font-semibold ${
                activeStep === 3 ? 'text-[#4F46E5]' : 'text-[#475569]'
              }`}
            >
              Export
            </span>
          </div>
        </div>

        {/* Step 1: Creative Strategy Generation Card */}
        <div
          aria-busy={isGenerating}
          className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
                Step 1 · Creative Strategy Generator
              </h2>
              <p className="text-[13px] text-[#475569] mt-0.5">
                Synced with{' '}
                <strong className="font-semibold text-[#0F172A]">
                  {profile.businessName}
                </strong>{' '}
                Brand DNA ({profile.productImages.length} visual
                {profile.productImages.length === 1 ? '' : 's'} loaded)
              </p>
            </div>

            {/* Active Brand Palette Swatch Dots */}
            {brandDNA?.colorPalette && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0]">
                {brandDNA.colorPalette.map((swatch, idx) => (
                  <span
                    key={idx}
                    title={`${swatch.name} (${swatch.hex})`}
                    className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
                <span className="text-[11px] font-mono font-medium text-[#475569] ml-1 uppercase">
                  {language}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
            <div className="sm:col-span-8 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="reel-topic"
                  className="text-[12px] font-semibold text-[#0F172A]"
                >
                  Campaign Topic / Offer Focus
                </label>
                {ugcHandoff && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF2FF] border border-[#4F46E5]/25 text-[11px] font-semibold text-[#4F46E5]">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>Loaded from {ugcHandoff.sourceLabel}</span>
                    <button
                      type="button"
                      onClick={onClearHandoff}
                      aria-label="Clear handoff indicator"
                      className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-[#4F46E5]/15 text-[#4F46E5] transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
              <input
                id="reel-topic"
                type="text"
                maxLength={MAX_TEXT_INPUT_LENGTH}
                value={topic}
                onChange={(e) => {
                  setTopicError(null);
                  setTopic(e.target.value);
                }}
                placeholder="e.g. Weekend Pour-Over Tasting Flight + Free Cookie till 6 PM"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
              {topicError && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="text-[11px] font-medium text-[#DC2626]"
                >
                  {topicError}
                </p>
              )}
            </div>

            <div className="sm:col-span-4 flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-[#0F172A]">Reel Duration</span>
              <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] gap-1">
                {([15, 30] as ReelDuration[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleDurationChange(sec)}
                    className={`py-1.5 rounded-md text-[13px] font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                      duration === sec
                        ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[12px] text-[#64748B]">
              Generates 3 scored hooks + 2 timed scripts via <code className="font-mono">gemini-4-hydrogen</code>
            </span>
            <button
              type="button"
              onClick={handleGenerateOptions}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Creative Options...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Creative Options</span>
                </>
              )}
            </button>
          </div>

          {generationNotice && (
            <div
              role="status"
              aria-live="polite"
              className="bg-[#FFFBEB] border border-[#F59E0B]/35 rounded-xl px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-[12px] text-[#92400E]">
                <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>{generationNotice}</span>
              </div>
              <button
                type="button"
                onClick={handleGenerateOptions}
                disabled={isGenerating}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#92400E] hover:underline shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>

        {/* Step 2A: 3 Selectable Viral Hook Cards */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.1px]">
              Select Viral Hook
            </h2>
            <span className="text-[13px] text-[#475569] truncate max-w-md">
              Scored for {profile.targetAudience || profile.cityArea}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {creative.hooks.map((hook) => {
              const isSelected = hook.id === activeHook?.id;
              const typeBadgeClasses =
                hook.type === 'Curiosity'
                  ? isSelected
                    ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0]'
                    : 'bg-[#EEF2FF] text-[#4F46E5]'
                  : hook.type === 'Pain Point'
                    ? 'bg-[#FFFBEB] text-[#92400E]'
                    : 'bg-[#ECFDF5] text-[#065F46]';

              return (
                <div
                  key={hook.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setSelectedHookId(hook.id);
                    setPreviewTime(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedHookId(hook.id);
                      setPreviewTime(0);
                    }
                  }}
                  className={`rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#EEF2FF] border-2 border-[#4F46E5]'
                      : 'bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#4F46E5]'
                  }`}
                >
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-3 py-0.5 rounded-full text-[12px] font-semibold ${typeBadgeClasses}`}
                      >
                        {hook.type}
                      </span>
                      {isSelected && (
                        <span className="text-[12px] font-semibold text-[#4F46E5]">
                          Selected
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-[#64748B] tabular-nums ml-auto hidden sm:inline">
                        Scroll-Stop {hook.scrollStopScore} · Clarity {hook.clarityScore} · Local{' '}
                        {hook.localRelevanceScore}
                      </span>
                    </div>

                    <h3
                      className={`text-[15px] sm:text-[16px] font-semibold leading-snug ${
                        isSelected ? 'text-[#1E1B4B]' : 'text-[#0F172A]'
                      }`}
                    >
                      {hook.text}
                    </h3>

                    <p className="text-[12px] text-[#475569] leading-[18px]">
                      {hook.whyItWorks}
                    </p>

                    <span className="text-[11px] font-mono text-[#64748B] tabular-nums sm:hidden">
                      Scroll-Stop {hook.scrollStopScore} · Clarity {hook.clarityScore} · Local{' '}
                      {hook.localRelevanceScore}
                    </span>
                  </div>

                  {/* Signature Stitch Circular Emerald Score Badge */}
                  <div
                    title={`Composite Viral Score: ${hook.compositeScore}/100`}
                    className={`inline-flex items-center justify-center w-12 h-12 rounded-full font-mono text-[12px] font-semibold tabular-nums shrink-0 ${
                      isSelected
                        ? 'bg-[#10B981] text-[#002113]'
                        : 'bg-[#ECFDF5] text-[#065F46]'
                    }`}
                  >
                    {hook.compositeScore}/100
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2B: Pill Selectors — Script Style, Voice Tone, Visual Theme */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5">
          {/* Script Style */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#475569]">Script Style</span>
              <span className="text-[12px] text-[#64748B]">{activeScript?.tagline}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {SCRIPT_STYLES.map((style) => {
                const active = scriptStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => {
                      setScriptStyle(style);
                      setPreviewTime(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Tone */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-[#475569]">Voice Tone</span>
            <div className="flex flex-wrap items-center gap-2">
              {VOICE_TONES.map((tone) => {
                const active = voiceTone === tone;
                return (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => setVoiceTone(tone)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {tone}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Theme */}
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-[#475569]">Visual Theme</span>
            <div className="flex flex-wrap items-center gap-2">
              {VISUAL_THEMES.map((theme) => {
                const active = visualTheme === theme;
                return (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => setVisualTheme(theme)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {theme}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step 2C: Inline Editable Timed Scene Script */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Timed Scene Script
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Edit any on-screen caption or spoken line inline — updates the 9:16 video live
              </p>
            </div>
            <span className="font-mono text-[12px] font-medium text-[#475569] tabular-nums shrink-0">
              Total: 0:{creative.duration}s
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {activeScenes.map((scene, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === activeScenes.length - 1;
              const badgeColor = isFirst
                ? 'bg-[#EEF2FF] text-[#4F46E5]'
                : isLast
                  ? 'bg-[#ECFDF5] text-[#065F46]'
                  : 'bg-[#F1F5F9] text-[#475569]';

              return (
                <div
                  key={scene.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewTime(scene.startSec + 0.05)}
                        title="Jump preview to this scene"
                        className={`px-2.5 py-1 rounded-md font-mono text-[12px] font-semibold tabular-nums cursor-pointer hover:opacity-85 ${badgeColor}`}
                      >
                        {scene.timeRange}
                      </button>
                      <span className="text-[13px] font-semibold text-[#0F172A]">
                        Scene {idx + 1} · {scene.title}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] bg-[#FFFFFF] border border-[#E2E8F0] px-2.5 py-0.5 rounded-full">
                      <Camera className="w-3 h-3 text-[#64748B]" />
                      <span className="truncate max-w-[230px]">{scene.cameraAngle}</span>
                    </span>
                  </div>

                  {/* On-Screen Caption Inline Input */}
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`scene-caption-${scene.id}`}
                      className="text-[11px] font-semibold text-[#64748B]"
                    >
                      {isFirst
                        ? 'Opening Hook On-Screen Caption (0–3s)'
                        : 'On-Screen Video Caption'}
                    </label>
                    <input
                      id={`scene-caption-${scene.id}`}
                      type="text"
                      value={isFirst ? activeHook?.text || '' : scene.onScreenCaption}
                      onChange={(e) => {
                        if (isFirst && activeHook) {
                          handleEditHookText(activeHook.id, e.target.value);
                          handleEditScene(scene.id, 'onScreenCaption', e.target.value);
                        } else {
                          handleEditScene(scene.id, 'onScreenCaption', e.target.value);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] font-medium text-[#0F172A] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
                    />
                  </div>

                  {/* Spoken Dialogue Inline Textarea */}
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`scene-spoken-${scene.id}`}
                      className="text-[11px] font-semibold text-[#64748B]"
                    >
                      Spoken Voiceover / Teleprompter Line
                    </label>
                    <textarea
                      id={`scene-spoken-${scene.id}`}
                      rows={2}
                      value={scene.spokenLine}
                      onChange={(e) =>
                        handleEditScene(scene.id, 'spokenLine', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[13px] text-[#334155] focus:outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 resize-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Column (40% -> 5 of 12 cols): Sticky 9:16 Mobile Preview & Export Suite */}
      <aside className="col-span-12 lg:col-span-5 lg:sticky lg:top-20 flex flex-col items-center gap-4">
        <div className="w-full max-w-[360px] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)] flex flex-col gap-3.5">
          {/* Live 9:16 Canvas Frame */}
          <div className="relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-[#0F172A] border border-[#E2E8F0]">
            <canvas
              ref={previewCanvasRef}
              width={REEL_WIDTH}
              height={REEL_HEIGHT}
              className="aspect-[9/16] w-full object-contain block"
            />

            {/* Floating Center Play Overlay when Paused */}
            {!isPreviewPlaying && !isRenderingA && !isRenderingB && (
              <button
                type="button"
                onClick={() => setIsPreviewPlaying(true)}
                aria-label="Play live reel preview"
                className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/15 hover:bg-[#0F172A]/25 transition-colors cursor-pointer group"
              >
                <span className="w-14 h-14 rounded-full bg-[#FFFFFF]/95 text-[#4F46E5] shadow-md flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Play className="w-6 h-6 ml-0.5 fill-current" />
                </span>
              </button>
            )}
          </div>

          {/* Compact 3-Option Image Framing Toggle */}
          <div
            role="radiogroup"
            aria-label="Image framing mode"
            className="grid grid-cols-3 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] gap-1"
          >
            {FRAMING_MODES.map((opt) => {
              const active = framingMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFramingMode(opt.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] text-[#4F46E5] border border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                      : 'text-[#475569] border border-transparent hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Preview Transport + Web Speech Voiceover Toggle */}
          <div className="flex flex-col gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPreviewPlaying((p) => !p)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white cursor-pointer"
                  aria-label={isPreviewPlaying ? 'Pause preview' : 'Play preview'}
                >
                  {isPreviewPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPreviewPlaying(false);
                    setPreviewTime(0);
                  }}
                  aria-label="Restart preview"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="text-[12px] font-mono font-medium text-[#0F172A] tabular-nums ml-1">
                  0:{Math.floor(previewTime).toString().padStart(2, '0')} / 0:{creative.duration}
                </span>
              </div>

              {/* Web Speech API Voiceover Toggle */}
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceoverEnabled;
                    setVoiceoverEnabled(next);
                    if (!next) {
                      window.speechSynthesis.cancel();
                    }
                  }}
                  title="Toggle browser Web Speech API voiceover preview during playback"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    voiceoverEnabled
                      ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                      : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {voiceoverEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>Voiceover {voiceoverEnabled ? 'On' : 'Off'}</span>
                </button>
              )}
            </div>

            <input
              type="range"
              aria-label="Scrub reel preview timeline"
              min={0}
              max={creative.duration}
              step={0.1}
              value={previewTime}
              onChange={(e) => {
                setIsPreviewPlaying(false);
                setPreviewTime(Number(e.target.value));
              }}
              className="w-full accent-[#4F46E5] h-1.5 cursor-pointer"
            />
          </div>

          {/* Step 3: Stacked Action Buttons */}
          <div className="flex flex-col gap-2">
            {/* Mode A: Render & Download 9:16 Video */}
            <button
              type="button"
              onClick={handleRenderPrimaryVideo}
              disabled={isRenderingA || isRenderingB}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-65 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {isRenderingA ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="tabular-nums">Rendering 9:16 Video ({renderProgressA}%)</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Render &amp; Download 9:16 Video</span>
                </>
              )}
            </button>

            {/* Live Rendering Progress Bar (0% -> 100%) */}
            {isRenderingA && (
              <div className="flex flex-col gap-1 px-1">
                <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full bg-[#4F46E5] transition-all duration-150"
                    style={{ width: `${renderProgressA}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono text-[#475569] tabular-nums">
                  Encoding {REEL_WIDTH}x{REEL_HEIGHT} @ {REEL_FPS}fps WebM · {renderProgressA}%
                </span>
              </div>
            )}

            {/* Mode B: Open Teleprompter Shoot Guide */}
            <button
              type="button"
              onClick={() => setTeleprompterOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <ScrollText className="w-4 h-4 text-[#475569]" />
              <span>Open Teleprompter Shoot Guide</span>
            </button>

            {/* Export A/B Hook Variant */}
            <button
              type="button"
              onClick={() => setAbPickerOpen((prev) => !prev)}
              disabled={isRenderingA || isRenderingB}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
                abPickerOpen
                  ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                  : 'bg-[#FFFFFF] border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]'
              }`}
            >
              <Split className="w-4 h-4" />
              <span>Export A/B Hook Variant</span>
            </button>
          </div>

          {/* Inline A/B Hook Variant Picker */}
          {abPickerOpen && (
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-3">
              <div>
                <p className="text-[12px] font-semibold text-[#0F172A]">
                  Pick Second Hook for Variant B
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Swaps only the opening 0–3s hook; keeps middle scenes &amp; CTA identical.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {alternativeHooks.map((hook) => {
                  const chosen = hook.id === variantBHookId;
                  return (
                    <button
                      key={hook.id}
                      type="button"
                      onClick={() => setVariantBHookId(hook.id)}
                      className={`text-left p-2.5 rounded-lg border text-[12px] transition-colors cursor-pointer ${
                        chosen
                          ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#1E1B4B]'
                          : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#0F172A] hover:border-[#4F46E5]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-[11px] text-[#4F46E5]">
                          {hook.type} Hook
                        </span>
                        <span className="font-mono text-[11px] text-[#065F46] tabular-nums">
                          {hook.compositeScore}/100
                        </span>
                      </div>
                      <p className="font-medium leading-snug line-clamp-2">{hook.text}</p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleRenderVariantB}
                disabled={isRenderingB || !variantBHookId}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 text-white text-[12px] font-semibold transition-colors cursor-pointer"
              >
                {isRenderingB ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span className="tabular-nums">Rendering Variant B ({renderProgressB}%)</span>
                  </>
                ) : (
                  <>
                    <Film className="w-3.5 h-3.5" />
                    <span>Render Variant B .webm</span>
                  </>
                )}
              </button>

              {isRenderingB && (
                <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className="h-full bg-[#10B981] transition-all duration-150"
                    style={{ width: `${renderProgressB}%` }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Render Error Banner */}
          {renderError && (
            <div
              role="alert"
              aria-live="polite"
              className="p-3 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/30 text-[#991B1B] text-[12px] flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
              <span>{renderError}</span>
            </div>
          )}

          {/* Embedded Playable Output Card — Variant A */}
          {renderedA && (
            <div className="p-3.5 rounded-xl bg-[#ECFDF5]/70 border border-[#10B981]/35 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[#065F46]">
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span className="text-[12px] font-semibold">
                    {renderedA.variantLabel} Ready ({renderedA.durationSec}s)
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#047857] tabular-nums">
                  {renderedA.sizeKB} KB
                </span>
              </div>

              <video
                key={renderedA.url}
                src={renderedA.url}
                controls
                playsInline
                className="aspect-[9/16] w-full object-contain rounded-lg bg-[#0F172A] border border-[#E2E8F0]"
              />

              <button
                type="button"
                onClick={() => triggerDownload(renderedA.url, renderedA.fileName)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-[12px] font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .webm</span>
              </button>
            </div>
          )}

          {/* Embedded Playable Output Card — Variant B */}
          {renderedB && (
            <div className="p-3.5 rounded-xl bg-[#EEF2FF]/80 border border-[#4F46E5]/30 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[#1E1B4B]">
                  <Split className="w-4 h-4 text-[#4F46E5]" />
                  <span className="text-[12px] font-semibold">
                    Variant B (A/B Hook) Ready
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#4F46E5] tabular-nums">
                  {renderedB.sizeKB} KB
                </span>
              </div>
              <p className="text-[11px] text-[#475569] line-clamp-2">
                <strong>0–3s Hook B:</strong> {renderedB.hookText}
              </p>

              <video
                key={renderedB.url}
                src={renderedB.url}
                controls
                playsInline
                className="aspect-[9/16] w-full object-contain rounded-lg bg-[#0F172A] border border-[#E2E8F0]"
              />

              <button
                type="button"
                onClick={() => triggerDownload(renderedB.url, renderedB.fileName)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12px] font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Variant B .webm</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mode B: Teleprompter & Camera Shoot Guide Modal */}
      <TeleprompterModal
        open={teleprompterOpen}
        onClose={() => setTeleprompterOpen(false)}
        businessName={profile.businessName}
        hookText={activeHook?.text || topic}
        scenes={activeScenes}
        durationSec={creative.duration}
      />
    </div>
  );
});
