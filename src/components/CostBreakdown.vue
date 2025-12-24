<template>
  <div class="glass-card p-0 mb-0 overflow-hidden">
    <!-- 標題與分頁 -->
    <div class="p-3 bg-light border-bottom">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h3 class="h5 fw-bold mb-0 gradient-text">📊 成本結構分析</h3>
        
        <ul class="nav nav-pills nav-sm" role="tablist">
          <li class="nav-item">
            <button 
              class="nav-link py-1 px-3 small fw-bold" 
              :class="{ active: activeTab === 'shopee' }"
              @click="activeTab = 'shopee'"
            >
              🛒 蝦皮
            </button>
          </li>
          <li class="nav-item">
            <button 
              class="nav-link py-1 px-3 small fw-bold" 
              :class="{ active: activeTab === 'maihuo' }"
              @click="activeTab = 'maihuo'"
            >
              📦 賣貨便
            </button>
          </li>
        </ul>
      </div>
    </div>
    
    <div class="p-3">
      <!-- 蝦皮內容 -->
      <div v-show="activeTab === 'shopee'" class="animate-fade-in">
        <div class="row g-3">
          <!-- 1. 一般價 -->
          <div class="col-md-6" v-if="shopeeCostBreakdown.normal">
            <div class="p-3 bg-white rounded-3 border h-100 shadow-sm">
              <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                <span class="badge bg-primary">一般價格</span>
                <span class="fw-bold text-dark">${{ shopeeCostBreakdown.normal.total }}</span>
              </div>
              <CostBar :items="getCostItems(shopeeCostBreakdown.normal)" :total="shopeeCostBreakdown.normal.total" />
            </div>
          </div>

          <!-- 2. 特定節日價 -->
          <div class="col-md-6" v-if="shopeeCostBreakdown.holiday">
            <div class="p-3 bg-white rounded-3 border h-100 shadow-sm">
              <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                <span class="badge bg-danger">特定節日</span>
                <span class="fw-bold text-dark">${{ shopeeCostBreakdown.holiday.total }}</span>
              </div>
              <CostBar :items="getCostItems(shopeeCostBreakdown.holiday)" :total="shopeeCostBreakdown.holiday.total" />
            </div>
          </div>

          <!-- 3. 一般優惠價 -->
          <div class="col-md-6" v-if="useDiscountCost && shopeeCostBreakdown.discount">
            <div class="p-3 bg-white rounded-3 border h-100 shadow-sm">
              <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                <span class="badge bg-info">優惠價格</span>
                <span class="fw-bold text-dark">${{ shopeeCostBreakdown.discount.total }}</span>
              </div>
              <CostBar :items="getCostItems(shopeeCostBreakdown.discount)" :total="shopeeCostBreakdown.discount.total" />
            </div>
          </div>

          <!-- 4. 特定節日優惠價 -->
          <div class="col-md-6" v-if="useDiscountCost && shopeeCostBreakdown.holidayDiscount">
            <div class="p-3 bg-white rounded-3 border h-100 shadow-sm">
              <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                <span class="badge bg-purple text-white" style="background-color: #6f42c1;">優惠特定日</span>
                <span class="fw-bold text-dark">${{ shopeeCostBreakdown.holidayDiscount.total }}</span>
              </div>
              <CostBar :items="getCostItems(shopeeCostBreakdown.holidayDiscount)" :total="shopeeCostBreakdown.holidayDiscount.total" />
            </div>
          </div>
        </div>
      </div>

      <!-- 賣貨便內容 -->
      <div v-show="activeTab === 'maihuo'" class="animate-fade-in">
        <div class="row g-3">
          <!-- 1. 一般價 -->
          <div class="col-md-6" v-if="maihuoCostBreakdown.normal">
            <div class="p-3 bg-white rounded-3 border h-100 shadow-sm">
              <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                <span class="badge bg-success">一般價格</span>
                <span class="fw-bold text-dark">${{ maihuoCostBreakdown.normal.total }}</span>
              </div>
              <CostBar :items="getCostItems(maihuoCostBreakdown.normal)" :total="maihuoCostBreakdown.normal.total" />
            </div>
          </div>

          <!-- 2. 優惠價 -->
          <div class="col-md-6" v-if="useDiscountCost && maihuoCostBreakdown.discount">
            <div class="p-3 bg-white rounded-3 border h-100 shadow-sm">
              <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                <span class="badge bg-info">優惠價格</span>
                <span class="fw-bold text-dark">${{ maihuoCostBreakdown.discount.total }}</span>
              </div>
              <CostBar :items="getCostItems(maihuoCostBreakdown.discount)" :total="maihuoCostBreakdown.discount.total" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import CostBar from './CostBar.vue';

defineProps({
  shopeeCostBreakdown: {
    type: Object,
    default: () => ({ normal: {}, holiday: {}, discount: {}, holidayDiscount: {} })
  },
  maihuoCostBreakdown: {
    type: Object,
    default: () => ({ normal: {}, discount: {} })
  },
  useDiscountCost: {
    type: Boolean,
    default: false
  }
});

const activeTab = ref('shopee');

const getCostItems = (data) => {
  if (!data) return [];
  const items = [
    { label: '商品成本', value: data.productCost, color: 'bg-warning' },
    { label: '集運費', value: data.forwardingCost, color: 'bg-secondary' },
    { label: '活動費', value: data.activityCost, color: 'bg-info' },
    { label: '金流費', value: data.paymentCost, color: 'bg-primary' },
    { label: '服務費', value: data.serviceCost, color: 'bg-dark' },
    { label: '運費', value: data.shippingCost, color: 'bg-dark' },
    { label: '節日費', value: data.holidayCost, color: 'bg-danger' },
    { label: '利潤', value: data.profit, color: 'bg-success' }
  ];
  return items.filter(item => item.value !== 0 || item.label === '利潤');
};
</script>

<style scoped>
.nav-pills .nav-link {
  color: #6c757d;
  background-color: transparent;
  transition: all 0.2s;
}
.nav-pills .nav-link.active {
  color: #fff;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 2px 4px rgba(16, 185, 129, 0.2);
}
.nav-pills .nav-link:hover:not(.active) {
  background-color: #e9ecef;
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-in-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
