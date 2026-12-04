<script setup lang="ts">
import { computed } from 'vue';
import { RotateCcw, X, CheckCircle2, Clock, Loader2, Inbox } from 'lucide-vue-next';
import type { QueueItem } from '../types';

const props = defineProps<{
  queue: QueueItem[];
}>();

const emit = defineEmits<{
  (e: 'retry', episode: number): void;
  (e: 'cancel', episode: number): void;
}>();

const activeCount = computed(() => {
  return props.queue.filter((item) =>
    item.state.type === 'Downloading' ||
    item.state.type === 'Progress' ||
    item.state.type === 'Muxing' ||
    item.state.type === 'Queued'
  ).length;
});

const completedCount = computed(() => {
  return props.queue.filter((item) => item.state.type === 'Completed').length;
});

const getPercent = (item: QueueItem): number => {
  if (item.state.type === 'Completed') return 100;
  if (item.state.type === 'Progress') return item.state.data.percent;
  if (item.state.type === 'Muxing') return 99;
  return 0;
};

const formatTwoDigits = (num: number) => (num < 10 ? `0${num}` : `${num}`);
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Sidebar Header -->
    <div class="flex items-center justify-between gap-2 px-5 py-4 border-b border-ctp-surface1/50 shrink-0">
      <h2 class="text-base font-semibold text-ctp-text">下載佇列</h2>
      <span class="rounded-full bg-ctp-surface0 px-3 py-1 text-xs font-medium text-ctp-subtext0 tabular-nums">
        <template v-if="queue.length > 0">
          {{ activeCount }} 進行中 · {{ completedCount }} 已完成
        </template>
        <template v-else>
          0 個任務
        </template>
      </span>
    </div>

    <!-- Queue Cards List -->
    <div v-if="queue.length > 0" class="flex-1 overflow-y-auto p-4 space-y-3">
      <div
        v-for="item in queue"
        :key="item.id"
        data-testid="queue-item"
        class="rounded-2xl bg-ctp-surface0 p-4 space-y-2.5"
      >
        <!-- Top Row: Title & Actions/Badge -->
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="truncate text-sm font-semibold text-ctp-text">
              {{ item.spec.custom_title }}
              <span class="font-mono text-xs font-medium text-ctp-subtext1 ml-1">
                S{{ formatTwoDigits(item.spec.season) }}E{{ formatTwoDigits(item.spec.episode) }}
              </span>
            </div>

            <!-- Subtext Metadata -->
            <div
              v-if="item.state.type === 'Progress'"
              class="mt-1 font-mono text-xs text-ctp-subtext0 tabular-nums"
            >
              {{ item.state.data.speed }} · 剩餘 {{ item.state.data.eta }}
            </div>
            <div
              v-else-if="item.state.type === 'Downloading'"
              class="mt-1 inline-flex items-center gap-1.5 text-xs text-ctp-subtext0"
            >
              <Loader2 class="h-3 w-3 animate-spin text-ctp-mauve" />
              <span>準備下載串流...</span>
            </div>
            <div
              v-else-if="item.state.type === 'Queued'"
              class="mt-1 inline-flex items-center gap-1.5 text-xs text-ctp-overlay1"
            >
              <Clock class="h-3 w-3" />
              <span>排隊等待中</span>
            </div>
            <div
              v-else-if="item.state.type === 'Failed'"
              class="mt-1.5 inline-flex items-center rounded-full bg-ctp-red/15 px-2.5 py-0.5 text-[11px] font-medium text-ctp-red max-w-full truncate"
              :title="item.state.error"
            >
              {{ item.state.error }}
            </div>
          </div>

          <!-- Right Action / Status Pill -->
          <div class="flex items-center gap-1.5 shrink-0">
            <span
              v-if="item.state.type === 'Muxing'"
              class="inline-flex items-center gap-1 rounded-full bg-ctp-sapphire/15 px-2.5 py-1 text-[11px] font-medium text-ctp-sapphire"
            >
              <Loader2 class="h-3 w-3 animate-spin" />
              合併封裝中
            </span>

            <span
              v-else-if="item.state.type === 'Completed'"
              class="inline-flex items-center gap-1 rounded-full bg-ctp-green/15 px-2.5 py-1 text-[11px] font-medium text-ctp-green"
            >
              <CheckCircle2 class="h-3 w-3" />
              已完成
            </span>

            <button
              v-if="item.state.type === 'Failed'"
              @click="emit('retry', item.spec.episode)"
              type="button"
              class="inline-flex items-center gap-1 rounded-full bg-ctp-surface1 px-3 py-1 text-xs font-medium text-ctp-text transition-colors hover:bg-ctp-surface2"
              title="重試"
            >
              <RotateCcw class="h-3 w-3" />
              <span>重試</span>
            </button>

            <button
              v-if="item.state.type !== 'Completed'"
              @click="emit('cancel', item.spec.episode)"
              type="button"
              class="flex h-7 w-7 items-center justify-center rounded-full text-ctp-subtext0 transition-colors hover:bg-ctp-surface1 hover:text-ctp-red"
              title="取消"
              aria-label="取消下載"
            >
              <X class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <!-- Linear Progress Bar (for active downloading / progress items) -->
        <div
          v-if="item.state.type === 'Progress' || item.state.type === 'Downloading'"
          class="flex items-center gap-3 pt-0.5"
        >
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-ctp-surface1">
            <div
              class="h-full rounded-full bg-ctp-mauve transition-all duration-300"
              :style="{ width: `${getPercent(item)}%` }"
            />
          </div>
          <span class="font-mono text-xs font-medium text-ctp-subtext0 tabular-nums shrink-0">
            {{ Math.round(getPercent(item)) }}%
          </span>
        </div>
      </div>
    </div>

    <!-- Empty Queue State -->
    <div
      v-else
      class="flex flex-1 flex-col items-center justify-center p-8 text-center text-ctp-overlay1"
    >
      <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-ctp-surface0 text-ctp-overlay0">
        <Inbox class="h-5 w-5" />
      </div>
      <p class="mt-3 text-sm font-medium text-ctp-subtext0">目前沒有下載任務</p>
      <p class="mt-1 text-xs text-ctp-overlay0">選擇集數後點擊「開始下載」即可在此追蹤進度</p>
    </div>
  </div>
</template>
