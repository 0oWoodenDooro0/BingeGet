<script setup lang="ts">
import { Film } from 'lucide-vue-next';

withDefaults(
  defineProps<{
    envReady?: boolean | null;
  }>(),
  {
    envReady: null,
  }
);
</script>

<template>
  <header class="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-4 border-b border-ctp-surface1/50 bg-ctp-mantle px-5 py-2.5 sm:px-6">
    <!-- Brand -->
    <div class="flex items-center gap-3 shrink-0">
      <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-ctp-surface0 text-ctp-mauve">
        <Film class="h-5 w-5" />
      </div>
      <h1 class="text-base font-semibold tracking-tight text-ctp-text">BingeGet</h1>
    </div>

    <!-- Center Slot (Search / URL Bar) -->
    <div class="order-3 w-full lg:order-2 lg:flex-1 lg:max-w-2xl">
      <slot name="center" />
    </div>

    <!-- Right Status Pill -->
    <div class="order-2 flex items-center gap-2 shrink-0 lg:order-3">
      <span
        v-if="envReady !== null"
        data-testid="env-status-pill"
        :class="[
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
          envReady
            ? 'bg-ctp-green/15 text-ctp-green'
            : 'bg-ctp-peach/15 text-ctp-peach'
        ]"
      >
        <span
          :class="[
            'h-1.5 w-1.5 rounded-full',
            envReady ? 'bg-ctp-green' : 'bg-ctp-peach'
          ]"
        />
        <span>{{ envReady ? '環境就緒' : '環境未就緒' }}</span>
      </span>
    </div>
  </header>
</template>
