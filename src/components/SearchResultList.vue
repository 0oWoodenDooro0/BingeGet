<script setup lang="ts">
import { reactive } from 'vue';
import { Calendar, Tag, ArrowRight, Film, X } from 'lucide-vue-next';
import type { SearchResult } from '../types';

withDefaults(
  defineProps<{
    results: SearchResult[];
    searching: boolean;
    searched: boolean;
    keyword: string;
    closable?: boolean;
  }>(),
  {
    closable: false,
  }
);

const emit = defineEmits<{
  (e: 'select', result: SearchResult): void;
  (e: 'close'): void;
  (e: 'switch-url-mode'): void;
}>();

const failedImages = reactive<Record<string, boolean>>({});

const handleImageError = (url: string) => {
  failedImages[url] = true;
};
</script>

<template>
  <div
    v-if="searching || results.length > 0 || (searched && !searching)"
    data-testid="search-results-panel"
    class="rounded-2xl border border-ctp-surface1 bg-ctp-surface0 overflow-hidden"
  >
    <!-- Popover Header -->
    <div class="flex items-center justify-between border-b border-ctp-surface1/60 px-4 py-3">
      <div class="flex items-center gap-2.5">
        <span class="text-sm font-semibold text-ctp-text">搜尋結果</span>
        <span
          v-if="!searching && results.length > 0"
          class="rounded-full bg-ctp-surface1 px-2.5 py-0.5 text-xs font-medium text-ctp-subtext0 tabular-nums"
        >
          找到 {{ results.length }} 部影集
        </span>
      </div>
      <button
        v-if="closable"
        type="button"
        data-testid="search-popover-close"
        @click="emit('close')"
        class="flex h-7 w-7 items-center justify-center rounded-full text-ctp-subtext0 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
        aria-label="關閉搜尋結果"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <!-- Loading Skeleton State -->
    <div v-if="searching" data-testid="search-skeleton" class="divide-y divide-ctp-surface1/50 p-2">
      <div
        v-for="i in 3"
        :key="i"
        class="flex animate-pulse items-center justify-between rounded-xl p-3"
      >
        <div class="flex items-center gap-3.5">
          <div class="h-14 w-10 shrink-0 rounded-lg bg-ctp-surface1" />
          <div class="space-y-2">
            <div class="h-4 w-36 rounded-md bg-ctp-surface1" />
            <div class="flex gap-2">
              <div class="h-4 w-12 rounded-full bg-ctp-surface1/70" />
              <div class="h-4 w-14 rounded-full bg-ctp-surface1/70" />
            </div>
          </div>
        </div>
        <div class="h-7 w-16 rounded-full bg-ctp-surface1" />
      </div>
    </div>

    <!-- Search Results List -->
    <div v-else-if="results.length > 0" class="max-h-80 divide-y divide-ctp-surface1/50 overflow-y-auto">
      <div
        v-for="(item, idx) in results"
        :key="item.url || idx"
        data-testid="search-result-item"
        @click="emit('select', item)"
        class="group flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ctp-surface1/50"
      >
        <div class="flex min-w-0 items-center gap-3.5">
          <!-- Cover Thumbnail or Placeholder -->
          <div class="relative flex h-14 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ctp-surface1 bg-ctp-mantle">
            <img
              v-if="item.cover_url && !failedImages[item.url]"
              :src="item.cover_url"
              :alt="item.title"
              loading="lazy"
              @error="handleImageError(item.url)"
              class="h-full w-full object-cover"
              data-testid="search-result-cover"
            />
            <Film
              v-else
              class="h-4 w-4 text-ctp-overlay0"
              data-testid="search-result-placeholder"
            />
          </div>

          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="truncate text-sm font-semibold text-ctp-text transition-colors group-hover:text-ctp-mauve">
                {{ item.title }}
              </span>
              <span
                data-testid="search-result-source"
                class="shrink-0 rounded-full bg-ctp-sapphire/15 px-2 py-0.5 text-[11px] font-medium text-ctp-sapphire"
              >
                {{ item.source_name }}
              </span>
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span
                v-if="item.year"
                class="inline-flex items-center gap-1 rounded-full bg-ctp-mantle px-2 py-0.5 text-[11px] font-medium text-ctp-subtext0 tabular-nums"
              >
                <Calendar class="h-2.5 w-2.5 text-ctp-overlay1" />
                {{ item.year }}
              </span>
              <span
                v-if="item.category"
                class="inline-flex items-center gap-1 rounded-full bg-ctp-mantle px-2 py-0.5 text-[11px] font-medium text-ctp-subtext0"
              >
                <Tag class="h-2.5 w-2.5 text-ctp-overlay1" />
                {{ item.category }}
              </span>
            </div>
          </div>
        </div>

        <span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-ctp-surface1 px-3.5 py-1.5 text-xs font-medium text-ctp-text transition-colors group-hover:bg-ctp-mauve/20 group-hover:text-ctp-mauve">
          <span>載入</span>
          <ArrowRight class="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="searched && !searching && results.length === 0"
      data-testid="search-empty-state"
      class="px-5 py-8 text-center text-xs text-ctp-subtext0"
    >
      <p class="text-sm font-medium text-ctp-text">查無符合「{{ keyword }}」的影集</p>
      <p class="mt-1.5 text-ctp-overlay1">請嘗試不同的關鍵字，或切換至「直接輸入網址」手動載入。</p>
    </div>

    <!-- Subtle Footer Hint -->
    <div class="flex items-center justify-between border-t border-ctp-surface1/60 bg-ctp-mantle/50 px-4 py-2.5 text-xs text-ctp-subtext0">
      <span>找不到想要的影集？可切換至「直接輸入網址」手動載入。</span>
      <button
        type="button"
        @click="emit('switch-url-mode')"
        class="shrink-0 font-medium text-ctp-lavender transition-colors hover:text-ctp-mauve"
      >
        切換網址模式
      </button>
    </div>
  </div>
</template>
