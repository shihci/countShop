<template>
  <div class="glass-card p-3 mb-3">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="h5 fw-bold mb-0 gradient-text">📝 歷史記錄</h3>
      <div>
        <button
          class="btn btn-sm btn-outline-danger"
          @click="handleClear"
          :disabled="history.length === 0"
        >
          🗑️ 清除全部
        </button>
      </div>
    </div>

    <div v-if="history.length === 0" class="text-center text-muted py-4">
      <p class="mb-0 small">尚無儲存的記錄</p>
      <small class="text-muted">計算完成後點擊「儲存目前計算」即可保存</small>
    </div>

    <div v-else class="table-responsive">
      <table class="table table-hover table-sm align-middle mb-0">
        <thead class="table-light">
          <tr>
            <th class="small">時間</th>
            <th class="small">成本 / 優惠成本</th>
            <th class="small text-center" colspan="2">蝦皮</th>
            <th class="small text-center" colspan="2">賣貨便</th>
            <th class="small text-center">操作</th>
          </tr>
          <tr>
            <th></th>
            <th></th>
            <th class="small">一般價</th>
            <th class="small">優惠價</th>
            <th class="small">一般價</th>
            <th class="small">優惠價</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in history" :key="record.id" class="animate-fade-in">
            <td class="small">{{ formatDate(record.timestamp) }}</td>
            <td class="small">
              <div>
                <span v-if="record.useRMB">¥{{ record.productCostInput }}</span>
                <span v-else>${{ record.productCostInput }}</span>
              </div>
              <div v-if="record.useDiscountCost && record.discountCostInput" class="text-muted" style="font-size: 0.75rem">
                <span v-if="record.useRMB">¥{{ record.discountCostInput }}</span>
                <span v-else>${{ record.discountCostInput }}</span>
                (優惠)
              </div>
            </td>
            <!-- 蝦皮 -->
            <td class="small">
              <div class="fw-semibold text-primary">${{ record.shopeeSellingPrice }}</div>
              <div class="text-muted" style="font-size: 0.75rem">利潤: ${{ record.shopeeProfit }}</div>
            </td>
            <td class="small">
              <div v-if="record.useDiscountCost && record.shopeeDiscountPrice" class="fw-semibold text-primary">
                ${{ record.shopeeDiscountPrice }}
              </div>
              <div v-if="record.useDiscountCost && record.shopeeDiscountProfit" class="text-muted" style="font-size: 0.75rem">
                利潤: ${{ record.shopeeDiscountProfit }}
              </div>
              <span v-if="!record.useDiscountCost" class="text-muted">-</span>
            </td>
            <!-- 賣貨便 -->
            <td class="small">
              <div class="fw-semibold text-success">${{ record.maihuoSellingPrice }}</div>
              <div class="text-muted" style="font-size: 0.75rem">利潤: ${{ record.maihuoProfit }}</div>
            </td>
            <td class="small">
              <div v-if="record.useDiscountCost && record.maihuoDiscountPrice" class="fw-semibold text-success">
                ${{ record.maihuoDiscountPrice }}
              </div>
              <div v-if="record.useDiscountCost && record.maihuoDiscountProfit" class="text-muted" style="font-size: 0.75rem">
                利潤: ${{ record.maihuoDiscountProfit }}
              </div>
              <span v-if="!record.useDiscountCost" class="text-muted">-</span>
            </td>
            <td class="text-center">
              <button
                class="btn btn-sm btn-outline-primary me-1"
                @click="handleEdit(record)"
                title="編輯"
              >
                ✏️
              </button>
              <button
                class="btn btn-sm btn-outline-danger"
                @click="handleDelete(record.id)"
                title="刪除"
              >
                ×
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="history.length > 0" class="mt-2">
      <small class="text-muted">
        📌 資料儲存於瀏覽器 localStorage，清除瀏覽器資料後將一併清除
      </small>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  history: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['delete', 'clear', 'edit']);

const handleEdit = (record) => {
  emit('edit', record);
};

const handleDelete = (id) => {
  if (confirm('確定要刪除此筆記錄嗎？')) {
    emit('delete', id);
  }
};

const handleClear = () => {
  if (confirm('確定要清除所有歷史記錄嗎？此操作無法復原。')) {
    emit('clear');
  }
};

const formatDate = (timestamp) => {
  // 格式: "2025/12/23 上午9:38:23" -> "12/23 09:38"
  try {
    const parts = timestamp.split(' ');
    const datePart = parts[0]; // "2025/12/23"
    const timePart = parts[2]; // "9:38:23"
    const period = parts[1]; // "上午" or "下午"
    
    const dateSegments = datePart.split('/');
    const month = dateSegments[1];
    const day = dateSegments[2];
    
    const timeSegments = timePart.split(':');
    let hour = parseInt(timeSegments[0]);
    const minute = timeSegments[1];
    
    // 轉換為24小時制
    if (period === '下午' && hour !== 12) {
      hour += 12;
    } else if (period === '上午' && hour === 12) {
      hour = 0;
    }
    
    const hourStr = hour.toString().padStart(2, '0');
    
    return `${month}/${day} ${hourStr}:${minute}`;
  } catch (e) {
    return timestamp;
  }
};
</script>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

.table th {
  background-color: rgba(255, 255, 255, 0.1);
  border-bottom: 2px solid rgba(255, 255, 255, 0.2);
}
</style>
