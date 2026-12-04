<script setup lang="ts">
import { ref, watch } from 'vue';
import { Folder, Film, Pencil, Zap, Layers } from 'lucide-vue-next';
import type { SeriesConfigModel } from '../types';

const props = defineProps<{
  config: SeriesConfigModel;
  totalEpisodes: number;
  coverUrl?: string | null;
}>();

const emit = defineEmits<{
  (e: 'update:config', val: SeriesConfigModel): void;
}>();

const coverFailed = ref(false);

watch(
  () => props.coverUrl,
  () => {
    coverFailed.value = false;
  }
);

const concurrentOptions = [
  { value: 1, label: '同時 1 集' },
  { value: 2, label: '同時 2 集' },
  { value: 3, label: '同時 3 集' },
];

const updateField = <K extends keyof SeriesConfigModel>(field: K, value: SeriesConfigModel[K]) => {
  emit('update:config', {
    ...props.config,
    [field]: value,
  });
};

const handleBrowseDir = async () => {
  try {
    const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
    // In web preview without Tauri internals, avoid calling native dialog
    if (!isTauri && import.meta.env.MODE !== 'test') {
      console.warn('Directory dialog is only available in desktop environment');
      return;
    }

    const { open } = await import('@tauri-apps/plugin-dialog');
    const selected = await open({
      directory: true,
      multiple: false,
      defaultPath: props.config.saveDir || undefined,
    });
    if (selected && typeof selected === 'string') {
      updateField('saveDir', selected);
    }
  } catch (err) {
    console.warn('Failed to open directory dialog:', err);
  }
};
</script>

<template>
  <section class="rounded-2xl bg-ctp-surface0 p-5 space-y-4">
    <!-- Top Row: Poster + Title & Metadata -->
    <div class="flex flex-col sm:flex-row gap-5">
      <!-- Series Poster Thumbnail -->
      <div
        v-if="coverUrl && !coverFailed"
        data-testid="series-header-cover"
        class="h-32 w-24 shrink-0 overflow-hidden rounded-xl border border-ctp-surface1 bg-ctp-mantle flex items-center justify-center"
      >
        <img
          :src="coverUrl"
          :alt="config.customTitle || '影集封面'"
          class="h-full w-full object-cover"
          @error="coverFailed = true"
        />
      </div>
      <div
        v-else-if="coverUrl"
        class="h-32 w-24 shrink-0 overflow-hidden rounded-xl border border-ctp-surface1 bg-ctp-mantle flex items-center justify-center text-ctp-overlay0"
      >
        <Film class="h-7 w-7" />
      </div>

      <!-- Title, Season, Filename Preview -->
      <div class="flex-1 min-w-0 flex flex-col justify-between gap-3">
        <div class="space-y-2.5">
          <!-- Editable Series Title -->
          <div class="flex items-center gap-2">
            <input
              :value="config.customTitle"
              @input="updateField('customTitle', ($event.target as HTMLInputElement).value)"
              type="text"
              data-testid="series-title-input"
              placeholder="請輸入劇名"
              class="flex-1 min-w-0 rounded-xl border border-transparent bg-ctp-surface1/60 px-3 py-1.5 text-lg font-semibold text-ctp-text placeholder-ctp-overlay0 transition-colors hover:bg-ctp-surface1 focus:border-ctp-mauve focus:bg-ctp-surface1 focus:outline-none"
            />
            <Pencil class="h-4 w-4 shrink-0 text-ctp-overlay1" />
          </div>

          <!-- Compact Metadata Chips -->
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <label class="inline-flex items-center gap-1.5 rounded-full bg-ctp-mantle px-3 py-1 text-ctp-subtext0">
              <span>第</span>
              <input
                :value="config.season"
                @input="updateField('season', parseInt(($event.target as HTMLInputElement).value) || 1)"
                type="number"
                min="1"
                max="99"
                data-testid="series-season-input"
                aria-label="季數"
                class="w-10 bg-transparent text-center font-mono font-medium text-ctp-text tabular-nums focus:outline-none"
              />
              <span>季</span>
            </label>

            <span
              v-if="totalEpisodes > 0"
              class="inline-flex items-center gap-1 rounded-full bg-ctp-mantle px-3 py-1 font-medium text-ctp-subtext0 tabular-nums"
            >
              共 {{ totalEpisodes }} 集
            </span>

            <span class="inline-flex items-center gap-1.5 rounded-full bg-ctp-mauve/15 px-3 py-1 font-mono text-[11px] font-medium text-ctp-mauve truncate max-w-full">
              {{ config.customTitle.trim() || '劇名' }} - S{{ config.season < 10 ? '0' + config.season : config.season }}E01.mp4
            </span>
          </div>
        </div>

        <!-- Bottom Controls Row: Save Directory + Threads + Concurrency -->
        <div class="flex flex-col xl:flex-row xl:items-center gap-3 pt-3 border-t border-ctp-surface1/60">
          <!-- Save Directory -->
          <div class="flex flex-1 items-center gap-2 min-w-0">
            <div class="relative flex-1 min-w-0 flex items-center rounded-xl border border-transparent bg-ctp-mantle px-3 py-1.5 focus-within:border-ctp-mauve">
              <Folder class="h-4 w-4 shrink-0 text-ctp-subtext0 mr-2" />
              <input
                :value="config.saveDir"
                @input="updateField('saveDir', ($event.target as HTMLInputElement).value)"
                type="text"
                data-testid="save-dir-input"
                placeholder="/home/user/Downloads"
                class="w-full bg-transparent font-mono text-xs text-ctp-text placeholder-ctp-overlay0 focus:outline-none"
              />
            </div>
            <button
              type="button"
              @click="handleBrowseDir"
              data-testid="browse-dir-btn"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ctp-surface1 px-3.5 py-1.5 text-xs font-medium text-ctp-text transition-colors hover:bg-ctp-surface2"
            >
              <Folder class="h-3.5 w-3.5 text-ctp-subtext0" />
              <span>瀏覽</span>
            </button>
          </div>

          <!-- Inline Performance Controls -->
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <div class="flex items-center gap-2 rounded-full bg-ctp-mantle px-3 py-1.5 text-xs">
              <Zap class="h-3.5 w-3.5 text-ctp-mauve shrink-0" />
              <span class="text-ctp-subtext0">線程</span>
              <input
                :value="config.threads"
                @input="updateField('threads', parseInt(($event.target as HTMLInputElement).value))"
                type="range"
                min="4"
                max="32"
                step="4"
                aria-label="分片線程"
                class="w-16 cursor-pointer accent-ctp-mauve"
              />
              <span class="w-5 text-right font-mono font-medium text-ctp-text tabular-nums">
                {{ config.threads }}
              </span>
            </div>

            <div class="flex items-center gap-1.5 rounded-full bg-ctp-mantle px-3 py-1.5 text-xs">
              <Layers class="h-3.5 w-3.5 text-ctp-lavender shrink-0" />
              <select
                :value="config.maxConcurrent"
                @change="updateField('maxConcurrent', parseInt(($event.target as HTMLSelectElement).value))"
                aria-label="同時下載集數"
                class="bg-transparent text-xs font-medium text-ctp-text focus:outline-none cursor-pointer"
              >
                <option
                  v-for="opt in concurrentOptions"
                  :key="opt.value"
                  :value="opt.value"
                  class="bg-ctp-surface0 text-ctp-text"
                >
                  {{ opt.label }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
