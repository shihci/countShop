<template>
  <div>
    <div class="cost-item mb-2" v-for="(item, key) in items" :key="key">
      <div class="d-flex justify-content-between small mb-1">
        <span>{{ item.label }}</span>
        <span>${{ item.value }} ({{ getPercentage(item.value, total) }}%)</span>
      </div>
      <div class="progress" style="height: 6px;">
        <div :class="['progress-bar', item.color]" :style="{ width: getPercentage(item.value, total) + '%' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    required: true
  },
  total: {
    type: Number,
    required: true
  }
});

const getPercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100);
};
</script>
