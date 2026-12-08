import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  BrandDNA,
  BusinessProfile,
  ImageFramingMode,
  Language,
  RenderedVideoArtifact,
  UgcCreativePack,
  UgcHook,
  UgcScene,
  VisualTheme,
  VoiceTone,
} from '../types';
import {
  drawReelFrame,
  preloadReelImages,
  renderReelToWebM,
} from '../utils/videoRenderer';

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

interface UseUgcPreviewEngineParams {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  language: Language;
  creative: UgcCreativePack;
  activeHook: UgcHook | undefined;
  activeScenes: UgcScene[];
  topic: string;
  voiceTone: VoiceTone;
  visualTheme: VisualTheme;
  framingMode: ImageFramingMode;
  variantBHookId: string;
}

/**
 * Manages the 9:16 HTML5 Canvas live preview playback loop, Web Speech API voiceover sync,
 * and MediaRecorder WebM rendering (Variant A + A/B Hook Variant B) with strict unmount
 * cleanup (`URL.revokeObjectURL`, `AbortController`, `requestAnimationFrame`, and SpeechSynthesis).
 */
export function useUgcPreviewEngine({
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
}: UseUgcPreviewEngineParams) {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedImages, setLoadedImages] = useState<Array<HTMLImageElement | null>>([]);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);
  const [voiceoverEnabled, setVoiceoverEnabled] = useState(false);
  const lastSpokenSceneRef = useRef<string | null>(null);

  const [isRenderingA, setIsRenderingA] = useState(false);
  const [renderProgressA, setRenderProgressA] = useState(0);
  const [renderedA, setRenderedA] = useState<RenderedVideoArtifact | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  const [isRenderingB, setIsRenderingB] = useState(false);
  const [renderProgressB, setRenderProgressB] = useState(0);
  const [renderedB, setRenderedB] = useState<RenderedVideoArtifact | null>(null);

  const renderAbortRef = useRef<AbortController | null>(null);
  const renderedAUrlRef = useRef<string | null>(null);
  const renderedBUrlRef = useRef<string | null>(null);

  // Dispose active MediaRecorder renders, Blob URLs, and SpeechSynthesis on unmount
  useEffect(() => {
    return () => {
      renderAbortRef.current?.abort();
      if (renderedAUrlRef.current) {
        URL.revokeObjectURL(renderedAUrlRef.current);
        renderedAUrlRef.current = null;
      }
      if (renderedBUrlRef.current) {
        URL.revokeObjectURL(renderedBUrlRef.current);
        renderedBUrlRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Preload Brand DNA product visuals whenever profile images change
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

  // Redraw 9:16 preview frame whenever timestamp, imagery, or config changes
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawReelFrame(ctx, previewTime, activeRenderConfig, loadedImages);
  }, [previewTime, activeRenderConfig, loadedImages]);

  const speakLine = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (!text.trim()) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const { rate, pitch } = getSpeechSettings(voiceTone);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.lang = SPEECH_LOCALE_BY_LANG[language] || 'en-IN';
      window.speechSynthesis.speak(utterance);
    },
    [voiceTone, language]
  );

  // Live preview requestAnimationFrame playback loop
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

  // Sync Web Speech voiceover utterances with active scene boundaries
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
  }, [
    isPreviewPlaying,
    voiceoverEnabled,
    previewTime,
    activeScenes,
    activeHook?.text,
    speakLine,
  ]);

  const resetPreview = useCallback(() => {
    setIsPreviewPlaying(false);
    setPreviewTime(0);
  }, []);

  const handleRenderPrimaryVideo = useCallback(async () => {
    renderAbortRef.current?.abort();
    const controller = new AbortController();
    renderAbortRef.current = controller;

    setRenderError(null);
    setIsPreviewPlaying(false);
    setIsRenderingA(true);
    setRenderProgressA(0);
    try {
      const artifact = await renderReelToWebM(
        { ...activeRenderConfig, variantLabel: 'Variant A' },
        setRenderProgressA,
        controller.signal
      );
      if (controller.signal.aborted) {
        URL.revokeObjectURL(artifact.url);
        return;
      }
      if (renderedAUrlRef.current) {
        URL.revokeObjectURL(renderedAUrlRef.current);
      }
      renderedAUrlRef.current = artifact.url;
      setRenderedA(artifact);
    } catch (err: unknown) {
      if (!controller.signal.aborted) {
        setRenderError(
          err instanceof Error
            ? err.message
            : 'Unable to render WebM video in this browser.'
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsRenderingA(false);
      }
    }
  }, [activeRenderConfig]);

  const handleRenderVariantB = useCallback(async () => {
    const hookB = creative.hooks.find((h) => h.id === variantBHookId);
    if (!hookB) return;

    renderAbortRef.current?.abort();
    const controller = new AbortController();
    renderAbortRef.current = controller;

    setRenderError(null);
    setIsPreviewPlaying(false);
    setIsRenderingB(true);
    setRenderProgressB(0);

    try {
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
        setRenderProgressB,
        controller.signal
      );
      if (controller.signal.aborted) {
        URL.revokeObjectURL(artifact.url);
        return;
      }
      if (renderedBUrlRef.current) {
        URL.revokeObjectURL(renderedBUrlRef.current);
      }
      renderedBUrlRef.current = artifact.url;
      setRenderedB(artifact);
    } catch (err: unknown) {
      if (!controller.signal.aborted) {
        setRenderError(
          err instanceof Error
            ? err.message
            : 'Unable to render A/B Variant B video.'
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsRenderingB(false);
      }
    }
  }, [creative.hooks, variantBHookId, activeScenes, activeRenderConfig]);

  return {
    previewCanvasRef,
    isPreviewPlaying,
    setIsPreviewPlaying,
    previewTime,
    setPreviewTime,
    resetPreview,
    voiceoverEnabled,
    setVoiceoverEnabled,
    isRenderingA,
    renderProgressA,
    renderedA,
    isRenderingB,
    renderProgressB,
    renderedB,
    renderError,
    handleRenderPrimaryVideo,
    handleRenderVariantB,
  };
}
