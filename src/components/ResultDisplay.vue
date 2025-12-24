```html
<template>
  <div class="glass-card p-3 mb-0">
    <h3 class="h5 fw-bold mb-3 gradient-text">💰 計算結果</h3>
    
    <!-- 蝦皮結果 -->
    <div class="mb-3">
      <h4 class="h6 fw-bold mb-2 text-primary">🛒 蝦皮</h4>
      <div class="row g-2">
        <!-- 一般售價 -->
        <div :class="useDiscountCost ? 'col-md-6' : 'col-12'">
          <div class="p-3 rounded-3 bg-light">
            <div class="mb-2">
              <div class="small text-muted mb-1">建議販售價</div>
              <div class="d-flex align-items-baseline gap-2">
                <div class="h4 fw-bold text-primary mb-0">
                  ${{ shopeeSellingPrices.normalPrice.toLocaleString() }}
                </div>
                <span class="text-muted small">/</span>
                <div class="h5 fw-bold text-danger mb-0">
                  ${{ shopeeSellingPrices.holidayPrice.toLocaleString() }}
                </div>
              </div>
            </div>
            
            <div>
              <div class="small text-muted mb-1">最終利潤</div>
              <div class="d-flex align-items-baseline gap-2">
                <div class="h5 mb-0" :class="shopeeActualProfit.normal >= 0 ? 'profit-positive' : 'profit-negative'">
                  ${{ shopeeActualProfit.normal.toLocaleString() }}
                </div>
                <span class="text-muted small">/</span>
                <div class="h5 mb-0" :class="shopeeActualProfit.holiday >= 0 ? 'profit-positive' : 'profit-negative'">
                  ${{ shopeeActualProfit.holiday.toLocaleString() }}
                </div>
              </div>
              
              <!-- 虧損警告 -->
              <div v-if="shopeeActualProfit.normal < 0 || shopeeActualProfit.holiday < 0" class="alert alert-danger mt-2 mb-0 py-1">
                <small><strong>⚠️ 此價格將產生虧損！</strong></small>
              </div>
            </div>
          </div>
        </div>

        <!-- 優惠售價 -->
        <div v-if="useDiscountCost && shopeeSellingPrices.normalDiscountPrice > 0" class="col-md-6">
          <div class="p-3 rounded-3 bg-light border border-primary">
            <div class="mb-2">
              <div class="small text-muted mb-1">🎁 優惠販售價</div>
              <div class="d-flex align-items-baseline gap-2">
                <div class="h4 fw-bold text-primary mb-0">
                  ${{ shopeeSellingPrices.normalDiscountPrice.toLocaleString() }}
                </div>
                <span class="text-muted small">/</span>
                <div class="h5 fw-bold text-danger mb-0">
                  ${{ shopeeSellingPrices.holidayDiscountPrice.toLocaleString() }}
                </div>
              </div>
            </div>
            
            <div>
              <div class="small text-muted mb-1">優惠價利潤</div>
              <div class="d-flex align-items-baseline gap-2">
                <div class="h5 mb-0" :class="shopeeActualProfit.discount >= 0 ? 'profit-positive' : 'profit-negative'">
                  ${{ shopeeActualProfit.discount.toLocaleString() }}
                </div>
                <span class="text-muted small">/</span>
                <div class="h5 mb-0" :class="shopeeActualProfit.holidayDiscount >= 0 ? 'profit-positive' : 'profit-negative'">
                  ${{ shopeeActualProfit.holidayDiscount.toLocaleString() }}
                </div>
              </div>
              
              <!-- 虧損警告 -->
              <div v-if="shopeeActualProfit.discount < 0 || shopeeActualProfit.holidayDiscount < 0" class="alert alert-danger mt-2 mb-0 py-1">
                <small><strong>⚠️ 優惠價將產生虧損！</strong></small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 賣貨便結果 -->
    <div>
      <h4 class="h6 fw-bold mb-2 text-success">📦 賣貨便</h4>
      <div class="row g-2">
        <!-- 一般售價 -->
        <div :class="useDiscountCost ? 'col-md-6' : 'col-12'">
          <div class="p-3 rounded-3 bg-light">
            <div class="mb-2">
              <div class="small text-muted mb-1">建議販售價</div>
              <div class="h4 fw-bold text-success mb-0">
                ${{ maihuoSellingPrices.normalPrice.toLocaleString() }}
              </div>
            </div>
            
            <div>
              <div class="small text-muted mb-1">最終利潤</div>
              <div class="h5 mb-0" :class="maihuoActualProfit.normal >= 0 ? 'profit-positive' : 'profit-negative'">
                ${{ maihuoActualProfit.normal.toLocaleString() }}
              </div>
              
              <!-- 虧損警告 -->
              <div v-if="maihuoActualProfit.normal < 0" class="alert alert-danger mt-2 mb-0 py-1">
                <small><strong>⚠️ 此價格將產生虧損！</strong></small>
              </div>
            </div>
          </div>
        </div>

        <!-- 優惠售價 -->
        <div v-if="useDiscountCost && maihuoSellingPrices.discountPrice > 0" class="col-md-6">
          <div class="p-3 rounded-3 bg-light border border-success">
            <div class="mb-2">
              <div class="small text-muted mb-1">🎁 優惠販售價</div>
              <div class="h4 fw-bold text-success mb-0">
                ${{ maihuoSellingPrices.discountPrice.toLocaleString() }}
              </div>
            </div>
            
            <div>
              <div class="small text-muted mb-1">優惠價利潤</div>
              <div class="h5 mb-0" :class="maihuoActualProfit.discount >= 0 ? 'profit-positive' : 'profit-negative'">
                ${{ maihuoActualProfit.discount.toLocaleString() }}
              </div>
              
              <!-- 虧損警告 -->
              <div v-if="maihuoActualProfit.discount < 0" class="alert alert-danger mt-2 mb-0 py-1">
                <small><strong>⚠️ 優惠價將產生虧損！</strong></small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  shopeeSellingPrices: {
    type: Object,
    default: () => ({ normalPrice: 0, discountPrice: 0 })
  },
  maihuoSellingPrices: {
    type: Object,
    default: () => ({ normalPrice: 0, discountPrice: 0 })
  },
  shopeeActualProfit: {
    type: Object,
    default: () => ({ normal: 0, discount: 0 })
  },
  maihuoActualProfit: {
    type: Object,
    default: () => ({ normal: 0, discount: 0 })
  },
  useDiscountCost: {
    type: Boolean,
    default: false
  }
});
</script>
