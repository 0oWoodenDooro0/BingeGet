<script setup lang="ts">
import { ref, computed } from 'vue';
import { Download, AlertTriangle, CheckCircle2, ShieldAlert, Film } from 'lucide-vue-next';
import HeaderBar from './components/HeaderBar.vue';
import UrlBar from './components/UrlBar.vue';
import SeriesConfig from './components/SeriesConfig.vue';
import ChannelSelector from './components/ChannelSelector.vue';
import EpisodePicker from './components/EpisodePicker.vue';
import DownloadQueue from './components/DownloadQueue.vue';
import {
  useSystemEnvironment,
  useSeriesSession,
  useDownloadQueue,
  getErrorMessage,
} from './composables';
import type { SeriesConfigModel, SearchResult } from './types';

const loading = ref(false);
const errorMsg = ref('');
const successMsg = ref('');

// System environment detection composable
const { envInfo } = useSystemEnvironment();

// Unified Series Session workspace composable
const session = useSeriesSession();

// User inputs model
const config = ref<SeriesConfigModel>({
  customTitle: '',
  season: 1,
  saveDir: '/home/user/Downloads',
  threads: 16,
  maxConcurrent: 2,
});

// Download queue state and event coordination composable
const {
  queue,
  startDownload: triggerStartDownload,
  retryDownload,
  cancelDownload,
} = useDownloadQueue();

const currentChannelName = computed(() => {
  const channelId = session.selectedChannel.value;
  if (!channelId) return '預設頻道';
  const found = session.metadata.value?.channels?.find((channel) => channel.id === channelId);
  return found ? found.name : channelId;
});

// Handle URL parse
const handleParse = async (url: string) => {
  loading.value = true;
  errorMsg.value = '';
  successMsg.value = '';

  try {
    const data = await session.parseUrl(url);
    successMsg.value = `解析成功，共 ${data.episodes.length} 集。請確認劇名與集數後即可開始下載。`;
  } catch (err: unknown) {
    errorMsg.value = `解析失敗: ${getErrorMessage(err)}`;
  } finally {
    loading.value = false;
  }
};

// Handle series search result selection
const handleSelectResult = async (result: SearchResult) => {
  if (result.title) {
    config.value.customTitle = result.title;
  }
  await handleParse(result.url);
};

// Start download
const startDownload = async () => {
  if (!config.value.customTitle.trim()) {
    errorMsg.value = '請輸入劇名！';
    return;
  }

  if (session.selectedEpisodes.value.length === 0) {
    errorMsg.value = '請至少選擇一集！';
    return;
  }

  errorMsg.value = '';

  try {
    if (!session.metadata.value) return;
    await triggerStartDownload({
      metadata: session.metadata.value,
      selectedEpisodes: session.selectedEpisodes.value,
      selectedChannel: session.selectedChannel.value,
      config: config.value,
    });
  } catch (err: unknown) {
    errorMsg.value = getErrorMessage(err);
  }
};

const handleRetry = (episodeNumber: number) => {
  retryDownload(episodeNumber);
};

const handleCancel = (episodeNumber: number) => {
  cancelDownload(episodeNumber);
};
</script>

<template>
  <div class="min-h-screen lg:h-screen lg:overflow-hidden bg-ctp-base text-ctp-text flex flex-col font-sans">
    <!-- Top App Bar with Embedded Unified Search / URL Pill -->
    <HeaderBar :env-ready="envInfo ? envInfo.is_ready : null">
      <template #center>
        <UrlBar
          :loading="loading"
          :on-search="session.searchSeries"
          @parse="handleParse"
          @select-result="handleSelectResult"
        />
      </template>
    </HeaderBar>

    <!-- Desktop Two-Column Workspace -->
    <div class="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
      <!-- Left Main Workspace (~68% fluid) -->
      <main class="flex-1 flex flex-col min-w-0 lg:overflow-hidden bg-ctp-base">
        <div class="flex-1 lg:overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          <!-- Dependency Alert Banner -->
          <div
            v-if="envInfo && !envInfo.is_ready"
            class="flex items-center justify-between gap-3 rounded-2xl bg-ctp-peach/15 px-4 py-3 text-xs text-ctp-peach"
          >
            <div class="flex items-center gap-2.5">
              <ShieldAlert class="h-4 w-4 shrink-0" />
              <span>
                缺少必要依賴：請安裝
                <template v-if="!envInfo.nm3u8dl_path && !envInfo.ffmpeg_path">
                  <code class="font-mono">n-m3u8dl-re</code> 與 <code class="font-mono">ffmpeg</code>
                </template>
                <template v-else-if="!envInfo.nm3u8dl_path">
                  <code class="font-mono">n-m3u8dl-re</code>
                </template>
                <template v-else-if="!envInfo.ffmpeg_path">
                  <code class="font-mono">ffmpeg</code>
                </template>
                以進行下載。
              </span>
            </div>
            <span class="shrink-0 font-medium">環境未就緒</span>
          </div>

          <!-- GStreamer Alert Banner -->
          <div
            v-if="envInfo && envInfo.gstreamer_ready === false"
            class="flex items-center gap-2.5 rounded-2xl bg-ctp-yellow/15 px-4 py-3 text-xs text-ctp-yellow"
          >
            <ShieldAlert class="h-4 w-4 shrink-0" />
            <span>
              多媒體警告：檢測到 Linux 環境缺少 GStreamer 解碼外掛 (如 gst-plugins-good / gst-libav)，內嵌預覽可能無法播放。若遇播放卡頓可使用「複製串流」改以外部播放器 (如 VLC / mpv) 開啟。
            </span>
          </div>

          <!-- Error Banner -->
          <div
            v-if="errorMsg"
            class="flex items-center gap-2.5 rounded-2xl bg-ctp-red/15 px-4 py-3 text-sm text-ctp-red"
          >
            <AlertTriangle class="h-4 w-4 shrink-0" />
            <span>{{ errorMsg }}</span>
          </div>

          <!-- Success Banner -->
          <div
            v-if="successMsg"
            class="flex items-center gap-2.5 rounded-2xl bg-ctp-green/15 px-4 py-3 text-sm text-ctp-green"
          >
            <CheckCircle2 class="h-4 w-4 shrink-0" />
            <span>{{ successMsg }}</span>
          </div>

          <!-- Active Series Workspace -->
          <template v-if="session.metadata.value">
            <SeriesConfig
              v-model:config="config"
              :totalEpisodes="session.metadata.value.episodes.length"
              :coverUrl="session.metadata.value.cover_url"
            />

            <ChannelSelector :session="session" />

            <EpisodePicker :session="session" />
          </template>

          <!-- Empty Workspace State -->
          <div
            v-else
            class="flex flex-col items-center justify-center rounded-2xl bg-ctp-surface0/60 px-6 py-16 text-center"
          >
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-ctp-surface0 text-ctp-mauve">
              <Film class="h-7 w-7" />
            </div>
            <h2 class="mt-4 text-base font-semibold text-ctp-text">開始探索與下載影集</h2>
            <p class="mt-1.5 max-w-md text-sm text-ctp-subtext0">
              在上方搜尋列輸入劇名關鍵字，或切換至「直接輸入網址」貼上影集頁面連結即可解析集數與預覽串流。
            </p>
          </div>
        </div>

        <!-- Sticky Bottom Action Bar (visible when series is loaded) -->
        <div
          v-if="session.metadata.value"
          class="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-ctp-surface1/50 bg-ctp-mantle px-6 py-3.5"
        >
          <div class="flex items-center gap-2 text-xs text-ctp-subtext0 tabular-nums">
            <span class="font-medium text-ctp-text">
              已選 {{ session.selectedEpisodes.value.length }} 集
            </span>
            <span class="text-ctp-overlay0">·</span>
            <span>{{ currentChannelName }}</span>
          </div>

          <button
            type="button"
            @click="startDownload"
            :disabled="session.selectedEpisodes.value.length === 0 || !config.customTitle.trim()"
            class="inline-flex items-center gap-2 rounded-full bg-ctp-mauve px-7 py-2.5 text-sm font-semibold text-ctp-crust transition-opacity hover:opacity-90 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download class="h-4 w-4" />
            <span>開始下載 ({{ session.selectedEpisodes.value.length }} 集)</span>
          </button>
        </div>
      </main>

      <!-- Right Persistent Download Queue Sidebar (~32% / 370-400px) -->
      <aside class="w-full lg:w-[370px] xl:w-[400px] shrink-0 border-t lg:border-t-0 lg:border-l border-ctp-surface1/50 bg-ctp-mantle flex flex-col lg:overflow-hidden">
        <DownloadQueue
          :queue="queue"
          @retry="handleRetry"
          @cancel="handleCancel"
        />
      </aside>
    </div>
  </div>
</template>
