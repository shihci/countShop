<template>
  <div class="glass-card p-3 mb-0">
    <h3 class="h5 fw-bold mb-3 gradient-text">📊 成本結構分析</h3>
    
    <div class="row g-3">
      <!-- 蝦皮成本結構 -->
      <div class="col-md-6" v-if="shopeeCostBreakdown.normal && shopeeCostBreakdown.normal.total">
        <h4 class="h6 fw-bold mb-3 text-primary">🛒 蝦皮成本結構</h4>
        
        <div class="mb-3">
          <div class="small mb-1">一般售價成本</div>
          <div class="progress mb-1" style="height: 20px;">
            <div class="progress-bar bg-warning" :style="{ width: getPercentage(shopeeCostBreakdown.normal.productCost, shopeeCostBreakdown.normal.total) + '%' }" title="商品成本">
              {{ shopeeCostBreakdown.normal.productCost }}
            </div>
            <div class="progress-bar bg-info" :style="{ width: getPercentage(shopeeCostBreakdown.normal.activityCost, shopeeCostBreakdown.normal.total) + '%' }" title="活動費">
              {{ shopeeCostBreakdown.normal.activityCost }}
            </div>
            <div class="progress-bar bg-primary" :style="{ width: getPercentage(shopeeCostBreakdown.normal.paymentCost, shopeeCostBreakdown.normal.total) + '%' }" title="金流費">
              {{ shopeeCostBreakdown.normal.paymentCost }}
            </div>
            <div class="progress-bar bg-success" :style="{ width: getPercentage(shopeeCostBreakdown.normal.profit, shopeeCostBreakdown.normal.total) + '%' }" title="利潤">
              {{ shopeeCostBreakdown.normal.profit }}
            </div>
          </div>
          <small class="text-muted">總額：${{ shopeeCostBreakdown.normal.total }}</small>
        </div>

        <div v-if="useDiscountCost && shopeeCostBreakdown.discount && shopeeCostBreakdown.discount.total">
          <div class="small mb-1">優惠價成本</div>
          <div class="progress mb-1" style="height: 20px;">
            <div class="progress-bar bg-warning" :style="{ width: getPercentage(shopeeCostBreakdown.discount.productCost, shopeeCostBreakdown.discount.total) + '%' }" title="商品成本">
              {{ shopeeCostBreakdown.discount.productCost }}
            </div>
            <div class="progress-bar bg-info" :style="{ width: getPercentage(shopeeCostBreakdown.discount.activityCost, shopeeCostBreakdown.discount.total) + '%' }" title="活動費">
              {{ shopeeCostBreakdown.discount.activityCost }}
            </div>
            <div class="progress-bar bg-primary" :style="{ width: getPercentage(shopeeCostBreakdown.discount.paymentCost, shopeeCostBreakdown.discount.total) + '%' }" title="金流費">
              {{ shopeeCostBreakdown.discount.paymentCost }}
            </div>
            <div class="progress-bar bg-success" :style="{ width: getPercentage(shopeeCostBreakdown.discount.profit, shopeeCostBreakdown.discount.total) + '%' }" title="利潤">
              {{ shopeeCostBreakdown.discount.profit }}
            </div>
          </div>
          <small class="text-muted">總額：${{ shopeeCostBreakdown.discount.total }}</small>
        </div>
      </div>

      <!-- 賣貨便成本結構 -->
      <div class="col-md-6" v-if="maihuoCostBreakdown.normal && maihuoCostBreakdown.normal.total">
        <h4 class="h6 fw-bold mb-3 text-success">📦 賣貨便成本結構</h4>
        
        <div class="mb-3">
          <div class="small mb-1">一般售價成本</div>
          <div class="progress mb-1" style="height: 20px;">
            <div class="progress-bar bg-warning" :style="{ width: getPercentage(maihuoCostBreakdown.normal.productCost, maihuoCostBreakdown.normal.total) + '%' }" title="商品成本">
              {{ maihuoCostBreakdown.normal.productCost }}
            </div>
            <div class="progress-bar bg-info" :style="{ width: getPercentage(maihuoCostBreakdown.normal.serviceCost, maihuoCostBreakdown.normal.total) + '%' }" title="服務費">
              {{ maihuoCostBreakdown.normal.serviceCost }}
            </div>
            <div class="progress-bar bg-success" :style="{ width: getPercentage(maihuoCostBreakdown.normal.profit, maihuoCostBreakdown.normal.total) + '%' }" title="利潤">
              {{ maihuoCostBreakdown.normal.profit }}
            </div>
          </div>
          <small class="text-muted">總額：${{ maihuoCostBreakdown.normal.total }}</small>
        </div>

        <div v-if="useDiscountCost && maihuoCostBreakdown.discount && maihuoCostBreakdown.discount.total">
          <div class="small mb-1">優惠價成本</div>
          <div class="progress mb-1" style="height: 20px;">
            <div class="progress-bar bg-warning" :style="{ width: getPercentage(maihuoCostBreakdown.discount.productCost, maihuoCostBreakdown.discount.total) + '%' }" title="商品成本">
              {{ maihuoCostBreakdown.discount.productCost }}
            </div>
            <div class="progress-bar bg-info" :style="{ width: getPercentage(maihuoCostBreakdown.discount.serviceCost, maihuoCostBreakdown.discount.total) + '%' }" title="服務費">
              {{ maihuoCostBreakdown.discount.serviceCost }}
            </div>
            <div class="progress-bar bg-success" :style="{ width: getPercentage(maihuoCostBreakdown.discount.profit, maihuoCostBreakdown.discount.total) + '%' }" title="利潤">
              {{ maihuoCostBreakdown.discount.profit }}
            </div>
          </div>
          <small class="text-muted">總額：${{ maihuoCostBreakdown.discount.total }}</small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  shopeeCostBreakdown: {
    type: Object,
    default: () => ({ normal: {}, discount: {} })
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

const getPercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100);
};
</script>
