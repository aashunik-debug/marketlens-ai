import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  BrandDNA,
  BusinessProfile,
  ImageFramingMode,
  Language,
  ReelDuration,
  ScriptStyleKey,
  UgcCreativePack,
  UgcHandoff,
  UgcHook,
  VisualTheme,
  VoiceTone,
} from '../types';
import {
  buildInitialUgcCreative,
  createRequestSequenceGuard,
  generateUgcCreative,
} from '../services/geminiService';
import {
  MAX_TEXT_INPUT_LENGTH,
  validateTextInputLength,
} from '../utils/validation';
import { useUgcPreviewEngine } from '../hooks/useUgcPreviewEngine';
import { TeleprompterModal } from './TeleprompterModal';
import { UgcStrategyStep } from './ugc/UgcStrategyStep';
import { UgcCustomizeStep } from './ugc/UgcCustomizeStep';
import { UgcPreviewPhone } from './ugc/UgcPreviewPhone';

interface UgcReelStudioProps {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  ugcHandoff: UgcHandoff | null;
  onClearHandoff: () => void;
  onCreativeUpdated?: (snapshot: {
    creative: UgcCreativePack;
    selectedHookId: string;
  }) => void;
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
  onCreativeUpdated,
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
  const [abPickerOpen, setAbPickerOpen] = useState(false);
  const [variantBHookId, setVariantBHookId] = useState<string>('');
  const [teleprompterOpen, setTeleprompterOpen] = useState(false);

  const requestGuardRef = useRef(createRequestSequenceGuard());
  const apiAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    onCreativeUpdated?.({ creative, selectedHookId });
  }, [creative, selectedHookId, onCreativeUpdated]);

  useEffect(() => {
    const guard = requestGuardRef.current;
    return () => {
      guard.invalidate();
      apiAbortRef.current?.abort();
    };
  }, []);

  const activeHook: UgcHook | undefined = useMemo(
    () => creative.hooks.find((h) => h.id === selectedHookId) ?? creative.hooks[0],
    [creative.hooks, selectedHookId]
  );

  const alternativeHooks = useMemo(
    () => creative.hooks.filter((h) => h.id !== activeHook?.id),
    [creative.hooks, activeHook?.id]
  );

  useEffect(() => {
    if (!alternativeHooks.some((h) => h.id === variantBHookId)) {
      setVariantBHookId(alternativeHooks[0]?.id || '');
    }
  }, [alternativeHooks, variantBHookId]);

  const activeScript = creative.scripts[scriptStyle] ?? creative.scripts['Founder Story'];
  const activeScenes = activeScript?.scenes ?? [];

  const preview = useUgcPreviewEngine({
    profile,
    brandDNA,
    language,
    creative,
    activeHook,
    activeScenes,
    topic,
    voiceTone,
    visualTheme,
    framingMode,
    variantBHookId,
  });

  // Unconditionally apply cross-tab handoff whenever triggerId fires
  useEffect(() => {
    if (!ugcHandoff) return;
    requestGuardRef.current.invalidate();
    apiAbortRef.current?.abort();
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
    preview.resetPreview();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ugcHandoff?.triggerId]);

  const prevBusinessIdRef = useRef<string>(profile.id);
  useEffect(() => {
    if (prevBusinessIdRef.current !== profile.id) {
      prevBusinessIdRef.current = profile.id;
      requestGuardRef.current.invalidate();
      apiAbortRef.current?.abort();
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
        preview.resetPreview();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.id]);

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
      preview.resetPreview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleGenerateOptions = useCallback(async () => {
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

    apiAbortRef.current?.abort();
    const controller = new AbortController();
    apiAbortRef.current = controller;
    const token = requestGuardRef.current.next();

    setIsGenerating(true);
    setGenerationNotice(null);
    preview.resetPreview();

    try {
      const result = await generateUgcCreative(
        profile,
        brandDNA,
        topicCheck.value || fallbackBrandTopic,
        duration,
        language,
        controller.signal
      );
      if (!requestGuardRef.current.isCurrent(token)) return;
      setCreative(result.creative);
      setSelectedHookId(result.creative.hooks[0]?.id || 'hook-1');
      if (result.usedFallback && result.notice) {
        setGenerationNotice(result.notice);
      }
    } finally {
      if (requestGuardRef.current.isCurrent(token)) {
        setIsGenerating(false);
      }
    }
  }, [topic, fallbackBrandTopic, profile, brandDNA, duration, language, preview]);

  const handleDurationChange = useCallback(
    (nextDuration: ReelDuration) => {
      setDuration(nextDuration);
      preview.resetPreview();
      const updated = buildInitialUgcCreative(
        profile,
        brandDNA,
        topic.trim() || fallbackBrandTopic,
        nextDuration,
        language
      );
      setCreative(updated);
      setSelectedHookId(updated.hooks[0]?.id || 'hook-1');
    },
    [profile, brandDNA, topic, fallbackBrandTopic, language, preview]
  );

  const handleEditScene = useCallback(
    (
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
    },
    [scriptStyle]
  );

  const handleEditHookText = useCallback((hookId: string, value: string) => {
    setCreative((prev) => ({
      ...prev,
      hooks: prev.hooks.map((h) => (h.id === hookId ? { ...h, text: value } : h)),
    }));
  }, []);

  const activeStep: 1 | 2 | 3 =
    preview.renderedA ||
    preview.renderedB ||
    preview.isRenderingA ||
    preview.isRenderingB
      ? 3
      : 2;

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <div className="grid grid-cols-12 gap-6 items-start">
      <section className="col-span-12 lg:col-span-7 flex flex-col gap-6">
        <UgcStrategyStep
          activeStep={activeStep}
          profile={profile}
          brandDNA={brandDNA}
          language={language}
          topic={topic}
          onChangeTopic={(val) => {
            setTopicError(null);
            setTopic(val);
          }}
          topicError={topicError}
          duration={duration}
          onChangeDuration={handleDurationChange}
          ugcHandoff={ugcHandoff}
          onClearHandoff={onClearHandoff}
          isGenerating={isGenerating}
          generationNotice={generationNotice}
          onGenerateOptions={handleGenerateOptions}
          creative={creative}
          activeHook={activeHook}
          onSelectHook={(id) => {
            setSelectedHookId(id);
            preview.setPreviewTime(0);
          }}
        />

        <UgcCustomizeStep
          scriptStyle={scriptStyle}
          onChangeScriptStyle={(style) => {
            setScriptStyle(style);
            preview.setPreviewTime(0);
          }}
          activeScriptTagline={activeScript?.tagline}
          voiceTone={voiceTone}
          onChangeVoiceTone={setVoiceTone}
          visualTheme={visualTheme}
          onChangeVisualTheme={setVisualTheme}
          duration={creative.duration}
          activeHook={activeHook}
          activeScenes={activeScenes}
          onSeekToSec={preview.setPreviewTime}
          onEditHookText={handleEditHookText}
          onEditScene={handleEditScene}
        />
      </section>

      <UgcPreviewPhone
        previewCanvasRef={preview.previewCanvasRef}
        duration={creative.duration}
        framingMode={framingMode}
        onChangeFramingMode={setFramingMode}
        isPreviewPlaying={preview.isPreviewPlaying}
        onTogglePlay={() => preview.setIsPreviewPlaying((p) => !p)}
        onRestartPreview={preview.resetPreview}
        previewTime={preview.previewTime}
        onScrubTime={(sec) => {
          preview.setIsPreviewPlaying(false);
          preview.setPreviewTime(sec);
        }}
        speechSupported={speechSupported}
        voiceoverEnabled={preview.voiceoverEnabled}
        onToggleVoiceover={() => {
          const next = !preview.voiceoverEnabled;
          preview.setVoiceoverEnabled(next);
          if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
          }
        }}
        isRenderingA={preview.isRenderingA}
        renderProgressA={preview.renderProgressA}
        renderedA={preview.renderedA}
        onRenderPrimaryVideo={preview.handleRenderPrimaryVideo}
        onOpenTeleprompter={() => setTeleprompterOpen(true)}
        abPickerOpen={abPickerOpen}
        onToggleAbPicker={() => setAbPickerOpen((prev) => !prev)}
        alternativeHooks={alternativeHooks}
        variantBHookId={variantBHookId}
        onSelectVariantBHook={setVariantBHookId}
        isRenderingB={preview.isRenderingB}
        renderProgressB={preview.renderProgressB}
        renderedB={preview.renderedB}
        onRenderVariantB={preview.handleRenderVariantB}
        renderError={preview.renderError}
        onDownloadArtifact={triggerDownload}
      />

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
