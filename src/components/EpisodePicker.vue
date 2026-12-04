<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  CheckSquare,
  Square,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Tv,
  Loader2,
  AlertCircle,
  Copy,
  CheckCheck,
  ChevronUp,
  ChevronDown,
} from 'lucide-vue-next';
import type { EpisodeInfo, SeriesMetadata, StreamDetails } from '../types';
import { useEpisodePreview } from '../composables/useEpisodePreview';
import type { SeriesSession } from '../composables/useSeriesSession';

const props = withDefaults(
  defineProps<{
    episodes?: EpisodeInfo[];
    selectedEpisodes?: number[];
    dramaId?: string;
    metadata?: SeriesMetadata | null;
    selectedChannel?: string;
    channelProbeMap?: Record<string, StreamDetails>;
    session?: SeriesSession;
  }>(),
  {
    episodes: () => [],
    selectedEpisodes: () => [],
    dramaId: '',
    metadata: null,
    selectedChannel: '',
    channelProbeMap: () => ({}),
    session: undefined,
  }
);

const emit = defineEmits<{
  (e: 'update:selectedEpisodes', val: number[]): void;
  (e: 'change-preview', episodeNumber: number): void;
  (e: 'probe-complete', payload: { channel: string; details: StreamDetails }): void;
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const rangeStart = ref(1);
const rangeEnd = ref(10);
const copiedStreamUrl = ref(false);
const previewExpanded = ref(true);

const effectiveEpisodes = computed<EpisodeInfo[]>(() => {
  if (props.session?.metadata?.value?.episodes) {
    return props.session.metadata.value.episodes;
  }
  return props.episodes || [];
});

const effectiveSelectedEpisodes = computed<number[]>(() => {
  if (props.session) {
    return props.session.selectedEpisodes.value;
  }
  return props.selectedEpisodes || [];
});

const effectiveMetadata = computed<SeriesMetadata | null>(() => {
  if (props.session?.metadata?.value) {
    return props.session.metadata.value;
  }
  return props.metadata ?? null;
});

const effectiveSelectedChannel = computed<string>(() => {
  if (props.session) {
    return props.session.selectedChannel.value;
  }
  return props.selectedChannel || '';
});

const currentDramaId = computed(() => {
  return props.dramaId || effectiveMetadata.value?.drama_id || '';
});

const currentChannelName = computed(() => {
  const channelId = effectiveSelectedChannel.value;
  if (!channelId) return '預設頻道';
  const found = effectiveMetadata.value?.channels?.find((channel) => channel.id === channelId);
  return found ? found.name : channelId;
});

// Missing episodes detection for Semi-Auto Fallback & Channel Lock
const missingEpisodes = computed<number[]>(() => {
  if (props.session?.missingEpisodesForLockedChannel?.value) {
    return props.session.missingEpisodesForLockedChannel.value;
  }
  const channelId = effectiveSelectedChannel.value;
  if (!channelId || !effectiveMetadata.value) return [];
  return effectiveMetadata.value.episodes
    .filter((episode) => {
      if (!episode.available_channels || episode.available_channels.length === 0) return false;
      return !episode.available_channels.includes(channelId);
    })
    .map((episode) => episode.ep_number);
});

const isEpisodeMissing = (episodeNumber: number): boolean => {
  return missingEpisodes.value.includes(episodeNumber);
};

// Fallback preview composable when session is not provided directly
const fallbackPreview = useEpisodePreview({ autoPlay: false });

const activePreviewEpisode = computed<number>(() => {
  return props.session ? props.session.activePreviewEp.value : fallbackPreview.activePreviewEp.value;
});

const streamDetails = computed<StreamDetails | null>(() => {
  return props.session ? props.session.streamDetails.value : fallbackPreview.streamDetails.value;
});

const currentStreamSource = computed<string>(() => {
  return props.session ? props.session.currentStreamSource.value : fallbackPreview.currentStreamSource.value;
});

const loadingStream = computed<boolean>(() => {
  return props.session ? props.session.loadingStream.value : fallbackPreview.loading.value;
});

const streamError = computed<string>(() => {
  return props.session ? props.session.streamError.value : fallbackPreview.error.value;
});

const isPlaying = computed<boolean>(() => {
  return props.session ? props.session.isPlaying.value : fallbackPreview.isPlaying.value;
});

const isMuted = computed<boolean>(() => {
  return props.session ? props.session.isMuted.value : fallbackPreview.isMuted.value;
});

const currentTime = computed<number>(() => {
  return props.session ? props.session.currentTime.value : fallbackPreview.currentTime.value;
});

const duration = computed<number>(() => {
  return props.session ? props.session.duration.value : fallbackPreview.duration.value;
});

const volume = computed<number>(() => {
  return props.session ? props.session.volume.value : fallbackPreview.volume.value;
});

const bindVideoElement = (el: HTMLVideoElement | null) => {
  if (props.session) {
    props.session.bindVideoElement(el);
  } else {
    fallbackPreview.bindVideoElement(el);
  }
};

const togglePlay = () => {
  if (props.session) {
    props.session.togglePlay();
  } else {
    fallbackPreview.togglePlay();
  }
};

const toggleMute = () => {
  if (props.session) {
    props.session.toggleMute();
  } else {
    fallbackPreview.toggleMute();
  }
};

const seekTo = (seconds: number) => {
  if (props.session) {
    props.session.seekTo(seconds);
  } else {
    fallbackPreview.seekTo(seconds);
  }
};

const setVolume = (val: number) => {
  if (props.session) {
    props.session.setVolume(val);
  } else {
    fallbackPreview.setVolume(val);
  }
};

const cleanup = () => {
  if (props.session) {
    props.session.cleanup();
  } else {
    fallbackPreview.cleanup();
  }
};

// Emit probe-complete when streamDetails updates for the active channel (legacy/fallback only)
watch(streamDetails, (newDetails) => {
  if (!props.session && newDetails && effectiveSelectedChannel.value) {
    emit('probe-complete', { channel: effectiveSelectedChannel.value, details: newDetails });
  }
});

const createProgressGradient = (percent: number) => {
  const clamped = Math.min(100, Math.max(0, percent));
  return {
    background: `linear-gradient(to right, #cba6f7 0%, #cba6f7 ${clamped}%, #45475a ${clamped}%, #45475a 100%)`,
  };
};

const scrubberStyle = computed(() => {
  const percent = duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0;
  return createProgressGradient(percent);
});

const volumeStyle = computed(() => {
  return createProgressGradient(volume.value * 100);
});

const rawProbeData = computed<StreamDetails | null>(() => {
  if (props.session) {
    if (props.session.currentChannelProbe?.value) {
      return props.session.currentChannelProbe.value;
    }
    const channelId = props.session.selectedChannel?.value;
    if (channelId && props.session.channelProbeMap?.value?.[channelId]) {
      return props.session.channelProbeMap.value[channelId];
    }
    if (props.session.streamDetails?.value) {
      return props.session.streamDetails.value;
    }
    return null;
  }
  const channelId = effectiveSelectedChannel.value;
  if (channelId && props.channelProbeMap?.[channelId]) {
    return props.channelProbeMap[channelId];
  }
  if (streamDetails.value) {
    return streamDetails.value;
  }
  return null;
});

const isStreamProbed = computed(() => {
  const probe = rawProbeData.value;
  if (!probe) return false;
  const hasValidRes = Boolean(
    probe.resolution &&
    !probe.resolution.includes('需 ffprobe') &&
    probe.resolution !== '未知' &&
    probe.resolution.trim() !== ''
  );
  const hasValidBitrate = Boolean(
    probe.bitrate &&
    !probe.bitrate.includes('需 ffprobe') &&
    probe.bitrate !== '未知' &&
    probe.bitrate.trim() !== ''
  );
  return hasValidRes || hasValidBitrate;
});

const telemetryDisplay = computed(() => {
  const probe = rawProbeData.value;
  if (!isStreamProbed.value || !probe) {
    return {
      resolution: '--',
      bitrate: '--',
      codecs: '--',
      fpsDuration: '--',
    };
  }

  const clean = (val: string | null | undefined) => {
    if (!val || val.includes('需 ffprobe') || val === '未知') return '';
    return val.trim();
  };

  const resolution = clean(probe.resolution) || '--';
  const bitrate = clean(probe.bitrate) || '--';

  const videoCodec = clean(probe.video_codec);
  const audioCodec = clean(probe.audio_codec);
  let codecs = '--';
  if (videoCodec && audioCodec) {
    codecs = `${videoCodec} / ${audioCodec}`;
  } else if (videoCodec) {
    codecs = videoCodec;
  } else if (audioCodec) {
    codecs = audioCodec;
  }

  const fpsText = probe.fps ? `${probe.fps} fps` : '';
  const dur = probe.duration_secs ?? (duration.value > 0 ? duration.value : null);
  const durText = dur ? `${Math.floor(dur / 60)} 分` : '';
  let fpsDuration = '--';
  if (fpsText && durText) {
    fpsDuration = `${fpsText} (${durText})`;
  } else if (fpsText) {
    fpsDuration = fpsText;
  } else if (durText) {
    fpsDuration = `(${durText})`;
  }

  return {
    resolution,
    bitrate,
    codecs,
    fpsDuration,
  };
});

const formatTime = (secs: number) => {
  if (isNaN(secs) || secs <= 0) return '00:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  const mm = m < 10 ? '0' + m : m;
  const ss = s < 10 ? '0' + s : s;
  return `${mm}:${ss}`;
};

const formatEpisodeNumber = (episodeNumber: number) => {
  return episodeNumber < 10 ? `0${episodeNumber}` : `${episodeNumber}`;
};

const copyStreamUrl = async () => {
  if (currentStreamSource.value && navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(currentStreamSource.value);
      copiedStreamUrl.value = true;
      setTimeout(() => {
        copiedStreamUrl.value = false;
      }, 2000);
    } catch {
      // Ignore clipboard errors
    }
  }
};

const togglePreviewExpand = () => {
  previewExpanded.value = !previewExpanded.value;
};

// Bind video ref
onMounted(() => {
  if (videoRef.value) {
    bindVideoElement(videoRef.value);
  }
  // Initialize preview with the first episode
  if (effectiveEpisodes.value.length > 0) {
    const firstEpisode = effectiveEpisodes.value[0];
    switchPreview(firstEpisode.ep_number);
  }
});

onUnmounted(() => {
  cleanup();
});

// Watch video ref for template mounting
watch(videoRef, (newEl) => {
  if (newEl) {
    bindVideoElement(newEl);
  }
});

// Trigger preview for a specific episode directly without middleman
const switchPreview = (episodeNumber: number) => {
  const episode = effectiveEpisodes.value.find((item) => item.ep_number === episodeNumber);
  if (!episode) return;

  previewExpanded.value = true;

  if (props.session) {
    props.session.loadPreview(episodeNumber, effectiveSelectedChannel.value);
  } else {
    emit('change-preview', episodeNumber);
    fallbackPreview.loadPreview(
      currentDramaId.value,
      episode.ep_id,
      episodeNumber,
      effectiveSelectedChannel.value,
      effectiveMetadata.value?.source_id
    );
  }
};

// Reload preview if user switches Channel in ChannelSelector
watch(effectiveSelectedChannel, (newChannel, oldChannel) => {
  if (newChannel && newChannel !== oldChannel && activePreviewEpisode.value) {
    const episode = effectiveEpisodes.value.find((item) => item.ep_number === activePreviewEpisode.value);
    if (episode) {
      if (props.session) {
        props.session.loadPreview(activePreviewEpisode.value, newChannel);
      } else {
        fallbackPreview.loadPreview(
          currentDramaId.value,
          episode.ep_id,
          activePreviewEpisode.value,
          newChannel,
          effectiveMetadata.value?.source_id
        );
      }
    }
  }
});

// Watch episodes list changes
watch(effectiveEpisodes, (nextEpisodes) => {
  if (nextEpisodes.length > 0) {
    if (!nextEpisodes.some((item) => item.ep_number === activePreviewEpisode.value)) {
      switchPreview(nextEpisodes[0].ep_number);
    }
  }
});

// Toggle download selection (Decoupled from preview)
const toggleEpisode = (episodeNumber: number) => {
  if (props.session) {
    props.session.toggleEpisode(episodeNumber);
    return;
  }
  const current = [...effectiveSelectedEpisodes.value];
  const idx = current.indexOf(episodeNumber);
  if (idx >= 0) {
    current.splice(idx, 1);
  } else {
    current.push(episodeNumber);
  }
  emit('update:selectedEpisodes', current);
};

// Batch Selection Toolbar handlers
const selectAll = () => {
  if (props.session) {
    props.session.selectAllEpisodes();
    return;
  }
  emit('update:selectedEpisodes', effectiveEpisodes.value.map((item) => item.ep_number));
};

const clearAll = () => {
  if (props.session) {
    props.session.clearSelectedEpisodes();
    return;
  }
  emit('update:selectedEpisodes', []);
};

const selectFirstN = (count: number) => {
  if (props.session) {
    props.session.selectFirstNEpisodes(count);
    return;
  }
  emit('update:selectedEpisodes', effectiveEpisodes.value.slice(0, count).map((item) => item.ep_number));
};

const applyRange = () => {
  const start = Math.min(rangeStart.value, rangeEnd.value);
  const end = Math.max(rangeStart.value, rangeEnd.value);
  if (props.session) {
    props.session.selectEpisodeRange(start, end);
    return;
  }
  const inRange = effectiveEpisodes.value
    .filter((item) => item.ep_number >= start && item.ep_number <= end)
    .map((item) => item.ep_number);
  emit('update:selectedEpisodes', inRange);
};
</script>

<template>
  <section v-if="effectiveEpisodes.length > 0" class="space-y-4">
    <!-- Episode Selection Deck -->
    <div data-testid="episode-deck" class="space-y-3">
      <!-- Header & Batch Selection Toolbar -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <h2 class="text-sm font-semibold text-ctp-text">選擇集數</h2>
          <span class="rounded-full bg-ctp-surface0 px-2.5 py-0.5 text-xs font-medium text-ctp-subtext0 tabular-nums">
            已選 {{ effectiveSelectedEpisodes.length }} / {{ effectiveEpisodes.length }} 集
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            data-testid="btn-select-all"
            @click="selectAll"
            class="inline-flex items-center gap-1 rounded-full bg-ctp-surface0 px-3 py-1 text-ctp-subtext1 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
          >
            <CheckSquare class="h-3 w-3" />
            <span>全選</span>
          </button>
          <button
            type="button"
            data-testid="btn-clear-all"
            @click="clearAll"
            class="inline-flex items-center gap-1 rounded-full bg-ctp-surface0 px-3 py-1 text-ctp-subtext1 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
          >
            <Square class="h-3 w-3" />
            <span>清空</span>
          </button>
          <button
            type="button"
            data-testid="btn-select-first-10"
            @click="selectFirstN(10)"
            class="rounded-full bg-ctp-surface0 px-3 py-1 text-ctp-subtext1 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
          >
            前 10 集
          </button>
          <button
            type="button"
            data-testid="btn-select-first-20"
            @click="selectFirstN(20)"
            class="rounded-full bg-ctp-surface0 px-3 py-1 text-ctp-subtext1 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
          >
            前 20 集
          </button>

          <div class="flex items-center gap-1 rounded-full bg-ctp-surface0 px-2 py-0.5">
            <input
              v-model.number="rangeStart"
              data-testid="input-range-start"
              type="number"
              aria-label="起始集數"
              class="w-10 bg-transparent text-center font-mono text-xs text-ctp-text tabular-nums focus:outline-none"
            />
            <span class="text-ctp-overlay0">-</span>
            <input
              v-model.number="rangeEnd"
              data-testid="input-range-end"
              type="number"
              aria-label="結束集數"
              class="w-10 bg-transparent text-center font-mono text-xs text-ctp-text tabular-nums focus:outline-none"
            />
            <button
              type="button"
              data-testid="btn-apply-range"
              @click="applyRange"
              class="rounded-full bg-ctp-mauve/15 px-2.5 py-0.5 font-medium text-ctp-mauve transition-colors hover:bg-ctp-mauve/25"
            >
              套用範圍
            </button>
          </div>
        </div>
      </div>

      <!-- Missing Episodes Warning Banner (Semi-Auto Fallback / Channel Lock) -->
      <div
        v-if="missingEpisodes.length > 0"
        data-testid="missing-episodes-banner"
        class="flex items-center gap-2 rounded-2xl bg-ctp-peach/15 px-4 py-2.5 text-xs text-ctp-peach"
      >
        <AlertCircle class="h-4 w-4 shrink-0" />
        <span>
          鎖定頻道「{{ currentChannelName }}」缺少第 {{ missingEpisodes.join('、') }} 集，請進行單集頻道配置。
        </span>
      </div>

      <!-- Episode Matrix Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[280px] overflow-y-auto pr-1 episode-deck-scrollbar">
        <div
          v-for="episode in effectiveEpisodes"
          :key="episode.ep_number"
          data-testid="episode-item"
          :data-episode-number="episode.ep_number"
          :data-missing="isEpisodeMissing(episode.ep_number)"
          @click="toggleEpisode(episode.ep_number)"
          :class="[
            'group flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-xs select-none transition-colors cursor-pointer',
            isEpisodeMissing(episode.ep_number)
              ? 'border-ctp-peach/40 bg-ctp-peach/10 text-ctp-peach hover:border-ctp-peach/70'
              : activePreviewEpisode === episode.ep_number
                ? 'border-ctp-mauve bg-ctp-mauve/15 text-ctp-text'
                : effectiveSelectedEpisodes.includes(episode.ep_number)
                  ? 'border-ctp-mauve/50 bg-ctp-mauve/10 text-ctp-text hover:border-ctp-mauve/80'
                  : 'border-ctp-surface1/50 bg-ctp-surface0 text-ctp-subtext0 hover:bg-ctp-surface1/70 hover:text-ctp-text'
          ]"
        >
          <!-- Zone 1: Dedicated Checkbox Gutter -->
          <button
            type="button"
            data-testid="episode-checkbox"
            :data-episode-checkbox="episode.ep_number"
            :data-checked="effectiveSelectedEpisodes.includes(episode.ep_number)"
            :aria-label="'勾選第 ' + episode.ep_number + ' 集'"
            @click.stop="toggleEpisode(episode.ep_number)"
            :class="[
              'flex items-center justify-center rounded p-0.5 transition-colors shrink-0',
              effectiveSelectedEpisodes.includes(episode.ep_number)
                ? 'text-ctp-mauve'
                : 'text-ctp-overlay0 hover:text-ctp-subtext0'
            ]"
          >
            <CheckSquare v-if="effectiveSelectedEpisodes.includes(episode.ep_number)" class="h-4 w-4" />
            <Square v-else class="h-4 w-4" />
          </button>

          <!-- Zone 2: Dedicated, Unobscured Episode Title -->
          <div class="flex flex-1 min-w-0 items-center justify-center gap-1">
            <span
              data-testid="episode-title"
              :data-episode-title="episode.ep_number"
              class="font-mono font-medium text-xs text-ctp-text truncate select-none tabular-nums"
            >
              第 {{ formatEpisodeNumber(episode.ep_number) }} 集
            </span>
            <span
              v-if="isEpisodeMissing(episode.ep_number)"
              data-testid="missing-episode-badge"
              class="rounded-full bg-ctp-peach/20 px-1.5 py-0.5 text-[10px] font-sans font-medium text-ctp-peach"
            >
              缺集
            </span>
          </div>

          <!-- Zone 3: Dedicated Preview Trigger Button -->
          <button
            type="button"
            data-testid="btn-preview-episode"
            :data-episode-preview="episode.ep_number"
            :data-active="activePreviewEpisode === episode.ep_number"
            :disabled="isEpisodeMissing(episode.ep_number)"
            :title="isEpisodeMissing(episode.ep_number) ? '當前鎖定頻道未提供此集數' : '預覽播放'"
            @click.stop="!isEpisodeMissing(episode.ep_number) && switchPreview(episode.ep_number)"
            :class="[
              'flex h-7 w-7 items-center justify-center rounded-full transition-colors shrink-0',
              isEpisodeMissing(episode.ep_number)
                ? 'opacity-40 cursor-not-allowed bg-ctp-surface1 text-ctp-overlay0'
                : activePreviewEpisode === episode.ep_number
                  ? 'bg-ctp-mauve text-ctp-crust'
                  : 'bg-ctp-surface1/80 text-ctp-subtext0 hover:bg-ctp-surface2 hover:text-ctp-text'
            ]"
            :aria-label="'預覽第 ' + episode.ep_number + ' 集'"
          >
            <span class="sr-only" data-testid="btn-preview-ep"></span>
            <Play
              class="h-3 w-3 fill-current"
              :class="{ 'animate-pulse': isPlaying && activePreviewEpisode === episode.ep_number }"
            />
          </button>
        </div>
      </div>
    </div>

    <!-- Expandable / Collapsible Inline Preview Player Panel -->
    <div
      data-testid="preview-dock"
      class="rounded-2xl border border-ctp-surface1/70 bg-ctp-mantle overflow-hidden"
    >
      <!-- Compact Header Bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-ctp-surface1/50">
        <div class="flex items-center gap-2.5 min-w-0">
          <Tv class="h-4 w-4 text-ctp-mauve shrink-0" />
          <span class="text-sm font-semibold text-ctp-text truncate">
            內嵌預覽 · 第 {{ formatEpisodeNumber(activePreviewEpisode) }} 集
          </span>
          <span
            data-testid="channel-indicator"
            class="rounded-full bg-ctp-surface0 px-2.5 py-0.5 text-[11px] font-mono text-ctp-subtext0 truncate max-w-[140px]"
            :title="currentChannelName"
          >
            {{ currentChannelName }}
          </span>
          <span
            data-testid="telemetry-status-badge"
            :data-probed="isStreamProbed"
            :class="[
              'rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0',
              isStreamProbed
                ? 'bg-ctp-sapphire/15 text-ctp-sapphire'
                : 'bg-ctp-surface0 text-ctp-overlay1'
            ]"
          >
            {{ isStreamProbed ? '串流就緒' : '未探測' }}
          </span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="btn-copy-stream-url"
            :data-copied="copiedStreamUrl"
            :disabled="!currentStreamSource"
            @click="copyStreamUrl"
            class="inline-flex items-center gap-1.5 rounded-full bg-ctp-surface0 px-3 py-1.5 text-xs font-medium text-ctp-text transition-colors hover:bg-ctp-surface1 disabled:cursor-not-allowed disabled:opacity-40"
            :title="currentStreamSource || '複製串流網址'"
          >
            <CheckCheck v-if="copiedStreamUrl" class="h-3.5 w-3.5 text-ctp-green" />
            <Copy v-else class="h-3.5 w-3.5 text-ctp-subtext0" />
            <span>{{ copiedStreamUrl ? '已複製' : '複製串流' }}</span>
          </button>

          <button
            type="button"
            data-testid="btn-toggle-preview-expand"
            :aria-expanded="previewExpanded"
            @click="togglePreviewExpand"
            class="inline-flex items-center gap-1 rounded-full bg-ctp-surface0 px-3 py-1.5 text-xs font-medium text-ctp-subtext0 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
          >
            <span>{{ previewExpanded ? '收合預覽' : '展開預覽' }}</span>
            <ChevronUp v-if="previewExpanded" class="h-3.5 w-3.5" />
            <ChevronDown v-else class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <!-- Collapsible Video Viewport & Controls (v-show keeps <video> mounted per media-preview-lifecycle) -->
      <div v-show="previewExpanded" data-testid="preview-player-body" class="p-4 space-y-3">
        <!-- 16:9 Video Player Window (0-HUD: Zero HUD overlays superimposed over video) -->
        <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-ctp-crust flex items-center justify-center">
          <video
            ref="videoRef"
            data-testid="preview-video"
            class="h-full w-full object-contain"
            :poster="effectiveMetadata?.cover_url ?? undefined"
            playsinline
            muted
          ></video>

          <!-- Loading State Overlay -->
          <div
            v-if="loadingStream"
            data-testid="preview-loading-overlay"
            class="absolute inset-0 flex flex-col items-center justify-center bg-ctp-crust/80 text-xs text-ctp-subtext1 gap-2 z-10"
          >
            <Loader2 class="h-6 w-6 animate-spin text-ctp-mauve" />
            <span>串流與指標分析中...</span>
          </div>

          <!-- Error State Overlay -->
          <div
            v-else-if="streamError"
            data-testid="preview-error-overlay"
            class="absolute inset-0 flex flex-col items-center justify-center bg-ctp-crust/90 p-4 text-center text-xs text-ctp-red gap-2 z-10"
          >
            <AlertCircle class="h-6 w-6 text-ctp-red" />
            <span class="max-w-[90%]">{{ streamError }}</span>
            <span class="text-[11px] text-ctp-subtext0 max-w-[90%]">
              提示：若系統缺少解碼器，請檢查本機 GStreamer 套件或複製串流網址使用外部播放器 (如 VLC / mpv) 播放。
            </span>
            <div class="flex items-center gap-2 mt-1">
              <button
                type="button"
                data-testid="btn-retry-preview"
                @click="switchPreview(activePreviewEpisode)"
                class="rounded-full bg-ctp-red/15 px-3.5 py-1 text-xs font-medium text-ctp-red transition-colors hover:bg-ctp-red/25"
              >
                重新重試
              </button>
              <button
                v-if="currentStreamSource"
                type="button"
                @click="copyStreamUrl"
                class="rounded-full bg-ctp-surface0 px-3.5 py-1 text-xs font-medium text-ctp-text transition-colors hover:bg-ctp-surface1"
              >
                {{ copiedStreamUrl ? '已複製網址' : '複製串流網址' }}
              </button>
            </div>
          </div>

          <!-- Standby Play Overlay -->
          <div
            v-else-if="!isPlaying"
            data-testid="preview-standby-overlay"
            @click="togglePlay"
            class="absolute inset-0 flex flex-col items-center justify-center bg-ctp-crust/45 hover:bg-ctp-crust/55 transition-colors cursor-pointer z-10 group"
          >
            <div class="flex h-12 w-12 items-center justify-center rounded-full bg-ctp-mauve text-ctp-crust transition-transform group-hover:scale-105">
              <Play class="h-5 w-5 fill-current translate-x-0.5" />
            </div>
            <span class="mt-2.5 text-xs font-medium text-ctp-text">點擊開始預覽播放</span>
          </div>
        </div>

        <!-- Scrubber & Playback Controls -->
        <div class="space-y-2">
          <div data-testid="timeline-scrubber" class="flex items-center gap-3">
            <input
              data-testid="preview-scrubber"
              data-timeline-scrubber
              type="range"
              min="0"
              :max="duration > 0 ? duration : 100"
              step="1"
              :value="currentTime"
              :style="scrubberStyle"
              @input="seekTo(Number(($event.target as HTMLInputElement).value))"
              class="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-ctp-mauve"
            />
            <span
              data-testid="timeline-time-display"
              class="text-xs font-mono text-ctp-subtext0 shrink-0 select-none tabular-nums"
            >
              {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
            </span>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2">
              <button
                type="button"
                data-testid="btn-play-pause"
                @click="togglePlay"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-ctp-mauve text-ctp-crust transition-opacity hover:opacity-90"
                :aria-label="isPlaying ? '暫停' : '播放'"
              >
                <Pause v-if="isPlaying" class="h-3.5 w-3.5" />
                <Play v-else class="h-3.5 w-3.5 fill-current translate-x-0.5" />
              </button>
              <button
                type="button"
                data-testid="btn-mute"
                @click="toggleMute"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-ctp-surface0 text-ctp-subtext0 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
                :aria-label="isMuted ? '解除靜音' : '靜音'"
              >
                <VolumeX v-if="isMuted" class="h-4 w-4 text-ctp-overlay1" />
                <Volume2 v-else class="h-4 w-4 text-ctp-mauve" />
              </button>
              <div data-testid="volume-slider" class="flex items-center">
                <input
                  data-testid="preview-volume"
                  data-volume-slider
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  :value="volume"
                  :style="volumeStyle"
                  @input="setVolume(Number(($event.target as HTMLInputElement).value))"
                  class="h-1.5 w-20 cursor-pointer appearance-none rounded-full accent-ctp-mauve"
                  aria-label="音量控制"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Single-Row Telemetry Strip (always visible for quick inspection) -->
      <div
        data-testid="telemetry-dashboard"
        class="flex flex-wrap items-center gap-2 border-t border-ctp-surface1/50 bg-ctp-surface0 px-4 py-2.5 font-mono text-xs tabular-nums"
      >
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-ctp-mantle px-2.5 py-1 text-ctp-subtext0">
          <span class="text-ctp-overlay1">畫質</span>
          <span data-testid="telemetry-resolution" class="font-medium text-ctp-text">
            {{ telemetryDisplay.resolution }}
          </span>
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-ctp-mantle px-2.5 py-1 text-ctp-subtext0">
          <span class="text-ctp-overlay1">編碼</span>
          <span data-testid="telemetry-codecs" class="font-medium text-ctp-text">
            {{ telemetryDisplay.codecs }}
          </span>
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-ctp-mantle px-2.5 py-1 text-ctp-subtext0">
          <span class="text-ctp-overlay1">碼率</span>
          <span data-testid="telemetry-bitrate" class="font-medium text-ctp-sapphire">
            {{ telemetryDisplay.bitrate }}
          </span>
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-ctp-mantle px-2.5 py-1 text-ctp-subtext0">
          <span class="text-ctp-overlay1">影格</span>
          <span data-testid="telemetry-fps-duration" class="font-medium text-ctp-text">
            {{ telemetryDisplay.fpsDuration }}
          </span>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.episode-deck-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.episode-deck-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.episode-deck-scrollbar::-webkit-scrollbar-thumb {
  background: #45475a;
  border-radius: 9999px;
}
</style>
