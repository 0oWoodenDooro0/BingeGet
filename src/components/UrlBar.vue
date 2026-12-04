<script setup lang="ts">
import { ref } from 'vue';
import { Search, Loader2, Globe, AlertCircle, X } from 'lucide-vue-next';
import SearchResultList from './SearchResultList.vue';
import type { SearchResult } from '../types';

const props = defineProps<{
  loading: boolean;
  onSearch?: (keyword: string) => Promise<SearchResult[]>;
}>();

const emit = defineEmits<{
  (e: 'parse', url: string): void;
  (e: 'select-result', result: SearchResult): void;
}>();

const mode = ref<'search' | 'url'>('search');

// URL mode state
const url = ref('');

// Search mode state
const keyword = ref('');
const searching = ref(false);
const searched = ref(false);
const searchError = ref('');
const results = ref<SearchResult[]>([]);
const popoverOpen = ref(false);

const isTauri = () => {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
};

const switchMode = (nextMode: 'search' | 'url') => {
  mode.value = nextMode;
  if (nextMode === 'url') {
    popoverOpen.value = false;
  }
};

const handleParse = () => {
  if (!url.value.trim() || props.loading) return;
  emit('parse', url.value.trim());
};

const handleSearch = async () => {
  const kw = keyword.value.trim();
  if (!kw || searching.value || props.loading) return;

  searching.value = true;
  searched.value = true;
  searchError.value = '';
  results.value = [];
  popoverOpen.value = true;

  try {
    if (props.onSearch) {
      results.value = await props.onSearch(kw);
    } else if (isTauri()) {
      const { invoke } = await import('@tauri-apps/api/core');
      results.value = await invoke<SearchResult[]>('search_series', { keyword: kw });
    } else {
      // Mock fallback for browser / development
      results.value = [
        {
          title: `${kw} (示範影集)`,
          year: '2024',
          category: '韓劇',
          url: 'https://chinaq.fun/tv-kr/202639642/',
          source_id: 'chinaq',
          source_name: 'ChinaQ',
          cover_url: 'https://chinaq.fun/img/202639642.jpg',
        },
      ];
    }
  } catch (err: unknown) {
    searchError.value = err instanceof Error ? err.message : String(err);
  } finally {
    searching.value = false;
  }
};

const handleSelect = (result: SearchResult) => {
  url.value = result.url;
  popoverOpen.value = false;
  emit('select-result', result);
};

const handleSearchFocus = () => {
  if (searched.value && (results.value.length > 0 || searchError.value)) {
    popoverOpen.value = true;
  }
};

const clearInput = () => {
  if (mode.value === 'search') {
    keyword.value = '';
    searched.value = false;
    results.value = [];
    searchError.value = '';
    popoverOpen.value = false;
  } else {
    url.value = '';
  }
};
</script>

<template>
  <div class="relative w-full">
    <!-- Unified Material 3 Pill Bar -->
    <div
      class="flex items-center gap-2 rounded-full border border-ctp-surface1/70 bg-ctp-surface0 p-1.5 transition-colors focus-within:border-ctp-mauve"
    >
      <!-- Segmented Mode Toggle -->
      <div class="flex shrink-0 items-center rounded-full bg-ctp-mantle p-0.5">
        <button
          type="button"
          data-testid="tab-search"
          @click="switchMode('search')"
          :class="[
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            mode === 'search'
              ? 'bg-ctp-surface1 text-ctp-text'
              : 'text-ctp-subtext0 hover:text-ctp-text'
          ]"
        >
          <Search class="h-3.5 w-3.5" />
          <span>影集搜尋</span>
        </button>

        <button
          type="button"
          data-testid="tab-url"
          @click="switchMode('url')"
          :class="[
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            mode === 'url'
              ? 'bg-ctp-surface1 text-ctp-text'
              : 'text-ctp-subtext0 hover:text-ctp-text'
          ]"
        >
          <Globe class="h-3.5 w-3.5" />
          <span>直接輸入網址</span>
        </button>
      </div>

      <!-- Search Mode Input + Submit -->
      <template v-if="mode === 'search'">
        <div class="relative flex flex-1 items-center min-w-0">
          <input
            v-model="keyword"
            data-testid="search-input"
            type="text"
            placeholder="輸入影集名稱或關鍵字"
            class="w-full bg-transparent px-2.5 py-1.5 text-sm text-ctp-text placeholder-ctp-overlay0 focus:outline-none"
            @focus="handleSearchFocus"
            @keyup.enter="handleSearch"
          />
          <button
            v-if="keyword"
            type="button"
            data-testid="btn-clear-input"
            @click="clearInput"
            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ctp-overlay1 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
            aria-label="清除輸入"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          data-testid="search-btn"
          type="button"
          @click="handleSearch"
          :disabled="searching || loading || !keyword.trim()"
          class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-ctp-mauve px-5 py-1.5 text-sm font-medium text-ctp-crust transition-opacity hover:opacity-90 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Loader2 v-if="searching" class="h-4 w-4 animate-spin" />
          <Search v-else class="h-4 w-4" />
          <span>{{ searching ? '搜尋中' : '搜尋' }}</span>
        </button>
      </template>

      <!-- Direct URL Mode Input + Submit -->
      <template v-else>
        <div class="relative flex flex-1 items-center min-w-0">
          <input
            v-model="url"
            data-testid="url-input"
            type="text"
            placeholder="貼上影集頁面網址"
            class="w-full bg-transparent px-2.5 py-1.5 text-sm text-ctp-text placeholder-ctp-overlay0 focus:outline-none"
            @keyup.enter="handleParse"
          />
          <button
            v-if="url"
            type="button"
            data-testid="btn-clear-input"
            @click="clearInput"
            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ctp-overlay1 transition-colors hover:bg-ctp-surface1 hover:text-ctp-text"
            aria-label="清除輸入"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          data-testid="submit-btn"
          type="button"
          @click="handleParse"
          :disabled="loading || !url.trim()"
          class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-ctp-mauve px-5 py-1.5 text-sm font-medium text-ctp-crust transition-opacity hover:opacity-90 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
          <Search v-else class="h-4 w-4" />
          <span>{{ loading ? '解析中' : '解析' }}</span>
        </button>
      </template>
    </div>

    <!-- Floating Search Results Popover -->
    <div
      v-if="mode === 'search' && popoverOpen && (searching || searched || searchError)"
      class="absolute left-0 right-0 top-full z-40 mt-2 space-y-2"
    >
      <!-- Search Error Banner -->
      <div
        v-if="searchError"
        class="flex items-center justify-between gap-2 rounded-2xl border border-ctp-red/40 bg-ctp-surface0 px-4 py-3 text-xs text-ctp-red"
      >
        <div class="flex items-center gap-2">
          <AlertCircle class="h-4 w-4 shrink-0" />
          <span>{{ searchError }}</span>
        </div>
        <button
          type="button"
          @click="popoverOpen = false"
          class="rounded-full p-1 text-ctp-subtext0 hover:bg-ctp-surface1 hover:text-ctp-text"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>

      <!-- Delegated Search Results & States -->
      <SearchResultList
        v-if="!searchError"
        :results="results"
        :searching="searching"
        :searched="searched"
        :keyword="keyword"
        closable
        @select="handleSelect"
        @close="popoverOpen = false"
        @switch-url-mode="switchMode('url')"
      />
    </div>
  </div>
</template>
