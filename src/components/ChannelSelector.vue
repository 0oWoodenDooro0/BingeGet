<script setup lang="ts">
import { computed } from 'vue';
import { Radio, Check } from 'lucide-vue-next';
import type { ChannelOption } from '../types';
import type { StreamQualityInfo } from '../utils/channelQuality';
import type { SeriesSession } from '../composables/useSeriesSession';

const props = withDefaults(
  defineProps<{
    channels?: ChannelOption[];
    selectedChannel?: string;
    probeMap?: Record<string, StreamQualityInfo>;
    session?: SeriesSession;
  }>(),
  {
    channels: undefined,
    selectedChannel: '',
    probeMap: undefined,
    session: undefined,
  }
);

const emit = defineEmits<{
  (e: 'update:selectedChannel', val: string): void;
}>();

const effectiveChannels = computed<ChannelOption[]>(() => {
  if (props.session?.metadata?.value?.channels) {
    return props.session.metadata.value.channels;
  }
  return props.channels || [];
});

const currentSelectedChannel = computed<string>(() => {
  if (props.session) {
    return props.session.selectedChannel.value;
  }
  return props.selectedChannel;
});

const handleSelect = (channelId: string) => {
  if (props.session) {
    props.session.selectChannel(channelId);
  }
  emit('update:selectedChannel', channelId);
};
</script>

<template>
  <section v-if="effectiveChannels.length > 0" class="flex flex-wrap items-center gap-3">
    <!-- Section Label -->
    <div class="flex items-center gap-2 shrink-0">
      <Radio class="h-4 w-4 text-ctp-mauve" />
      <span class="text-sm font-semibold text-ctp-text">播放頻道</span>
      <span
        data-testid="channel-summary-counter"
        class="rounded-full bg-ctp-surface0 px-2.5 py-0.5 text-xs text-ctp-subtext0 tabular-nums"
      >
        {{ effectiveChannels.length }} 個可用
      </span>
    </div>

    <!-- M3 Filter Chips -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        v-for="channel in effectiveChannels"
        :key="channel.id"
        data-testid="channel-item"
        :data-channel-id="channel.id"
        :data-selected="currentSelectedChannel === channel.id"
        @click="handleSelect(channel.id)"
        :class="[
          'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer select-none',
          currentSelectedChannel === channel.id
            ? 'border-ctp-mauve/60 bg-ctp-mauve/15 text-ctp-mauve'
            : 'border-ctp-surface1/60 bg-ctp-surface0 text-ctp-subtext0 hover:bg-ctp-surface1 hover:text-ctp-text'
        ]"
      >
        <Check v-if="currentSelectedChannel === channel.id" class="h-3.5 w-3.5 shrink-0" />
        <span class="truncate">{{ channel.name }}</span>
      </button>
    </div>
  </section>
</template>
