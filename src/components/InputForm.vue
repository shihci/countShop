<template>
  <div class="glass-card p-3 mb-3">
    <div class="row g-3">
      <!-- 左側：基本輸入 -->
      <div class="col-lg-6">
        <h3 class="h5 fw-bold mb-3 gradient-text">基本輸入</h3>
        


        <!-- 商品名稱 -->
        <div class="mb-3">
          <label class="form-label fw-semibold small">商品名稱</label>
          <div class="d-flex gap-2 align-items-center mb-2">
            <input
              type="text"
              class="form-control form-control-sm input-focus"
              v-model="localProductName"
              placeholder="請輸入或選擇商品名稱"
            />
          </div>
          <!-- 快捷按鈕 -->
          <div class="d-flex flex-wrap gap-1">
            <button
              v-for="name in presetNames"
              :key="name"
              class="btn btn-xs btn-outline-secondary"
              @click="localProductName = name"
            >
              {{ name }}
            </button>
          </div>
        </div>

  <!-- 商品成本 -->
        <div class="mb-2">
          <label class="form-label fw-semibold small">
            商品成本（{{ localUseRMB ? '人民幣 RMB' : '台幣 TWD' }}）
          </label>
          <input
            type="number"
            class="form-control form-control-sm input-focus"
            v-model.number="localProductCostInput"
            min="0"
            step="0.01"
            placeholder="請輸入商品成本"
          />
        </div>

    <!-- 匯率設定 -->
    <div class="mb-3 p-3 bg-light rounded-3 border">
      <div class="form-check form-switch mb-2">
        <input
          class="form-check-input"
          type="checkbox"
          id="useRMBCheck"
          v-model="localUseRMB"
        />
        <label class="form-check-label fw-bold small" for="useRMBCheck">
          使用人民幣計價（勾選後需輸入匯率）
        </label>
      </div>
      
      <div v-if="localUseRMB" class="animate-fade-in">
        <label class="form-label fw-semibold small">人民幣匯率</label>
        <div class="input-group input-group-sm">
          <span class="input-group-text bg-white">1 RMB =</span>
          <input
            type="number"
            class="form-control input-focus"
            v-model.number="localExchangeRate"
            min="0"
            step="0.01"
            placeholder="4.5"
          />
          <span class="input-group-text bg-white">TWD</span>
        </div>
      </div>
    </div>

  


        <!-- 優惠價成本 -->
        <div class="form-check mb-2">
          <input
            class="form-check-input"
            type="checkbox"
            id="useDiscountCostCheck"
            v-model="localUseDiscountCost"
          />
          <label class="form-check-label fw-semibold small" for="useDiscountCostCheck">
            使用優惠價成本（檔期優惠）
          </label>
        </div>

        <div v-if="localUseDiscountCost" class="mb-2">
          <label class="form-label fw-semibold small">
            優惠價成本（{{ localUseRMB ? '人民幣 RMB' : '台幣 TWD' }}）
          </label>
          <input
            type="number"
            class="form-control form-control-sm input-focus"
            v-model.number="localDiscountCostInput"
            min="0"
            step="0.01"
            placeholder="請輸入優惠價成本"
          />
        </div>
      </div>

      <!-- 右側：目標利潤設定 -->
      <div class="col-lg-6">
        <h3 class="h5 fw-bold mb-3 gradient-text">目標利潤設定</h3>
        
        <div class="form-check mb-2">
          <input
            class="form-check-input"
            type="checkbox"
            id="sameProfitCheck"
            v-model="localSameProfitEnabled"
          />
          <label class="form-check-label fw-semibold small" for="sameProfitCheck">
            兩平台使用相同目標利潤（以蝦皮利潤為主）
          </label>
        </div>

        <div class="mb-2">
          <label class="form-label fw-semibold small">蝦皮目標最終淨利（元）</label>
          <input
            type="number"
            class="form-control form-control-sm input-focus"
            v-model.number="localShopeeTargetProfit"
            min="0"
            placeholder="請輸入目標利潤"
          />
        </div>
        
        <div class="mb-2">
          <label class="form-label fw-semibold small">賣貨便目標最終淨利（元）</label>
          <input
            type="number"
            class="form-control form-control-sm input-focus"
            v-model.number="localMaihuoTargetProfit"
            min="0"
            placeholder="請輸入目標利潤"
            :disabled="localSameProfitEnabled"
            :class="{ 'bg-light': localSameProfitEnabled }"
          />
          <small v-if="localSameProfitEnabled" class="text-muted">
            已啟用同利潤，將自動同步蝦皮利潤
          </small>
        </div>

        <div class="alert alert-info mb-0 py-2">
          <small>
            <strong>💡 利潤定義說明：</strong><br/>
            最終利潤 = 販售價 − 所有成本 − 平台費 − 相關服務費
          </small>
        </div>
      </div>
    </div>

    <hr class="my-3" />

    <!-- 目標利潤 -->
    <h3 class="h5 fw-bold mb-3 gradient-text d-none">目標利潤設定</h3>

    
    <!-- 儲存按鈕 -->
    <div class="d-grid mb-3">
      <button
        class="btn btn-gradient"
        @click="handleSave"
        :disabled="!canSave"
      >
        <span v-if="isEditing">💾 更新此筆記錄</span>
        <span v-else>💾 儲存目前計算</span>
      </button>
    </div>

    <hr class="my-3" />

    <!-- 平台參數摺疊區 -->
    <div class="mb-0">
      <button
        class="btn btn-outline-secondary btn-sm w-100 d-flex justify-content-between align-items-center"
        @click="showParams = !showParams"
      >
        <span>
          <strong>⚙️ 平台參數設定</strong>
          <small class="text-muted ms-2">
            蝦皮: {{ shopeeParamsSummary }} | 賣貨便: {{ maihuoParamsSummary }}
          </small>
        </span>
        <i :class="showParams ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"></i>
      </button>

      <div v-show="showParams" class="mt-3">
        <!-- 蝦皮參數設定 -->
        <h3 class="h6 fw-bold mb-2 gradient-text">🛒 蝦皮平台參數設定</h3>
        
        <div class="row g-2 mb-2">
          <div class="col-md-4">
            <label class="form-label small">活動費率（%）</label>
            <input
              type="number"
              class="form-control form-control-sm input-focus"
              v-model.number="localShopeeActivityFee"
              min="0"
              step="0.1"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label small">金流費率（%）</label>
            <input
              type="number"
              class="form-control form-control-sm input-focus"
              v-model.number="localShopeePaymentFee"
              min="0"
              step="0.1"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label small">活動服務費率（%）</label>
            <input
              type="number"
              class="form-control form-control-sm input-focus"
              v-model.number="localShopeeServiceFee"
              min="0"
              step="0.1"
            />
          </div>
        </div>

        <div class="row g-2 mb-2">
          <div class="col-md-4">
            <label class="form-label small">運費（元）</label>
            <input
              type="number"
              class="form-control form-control-sm input-focus"
              v-model.number="localShopeeShippingCost"
              min="0"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label small">集運費（元）</label>
            <input
              type="number"
              class="form-control form-control-sm input-focus"
              v-model.number="localShopeeForwardingCost"
              min="0"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label small">特定節日費率（%）</label>
            <div class="input-group input-group-sm">
              <input
                type="number"
                class="form-control input-focus"
                v-model.number="localShopeeHolidayFee"
                min="0"
                step="0.1"
                :disabled="!localShopeeEnableHolidayFee"
              />
              <div class="input-group-text">
                <input
                  class="form-check-input mt-0"
                  type="checkbox"
                  v-model="localShopeeEnableHolidayFee"
                  title="啟用節日費率"
                />
              </div>
            </div>
          </div>
        </div>

        <hr class="my-3" />

        <!-- 賣貨便參數設定 -->
        <h3 class="h6 fw-bold mb-2 gradient-text">📦 賣貨便平台參數設定</h3>
        
        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label small">服務費率（%）</label>
            <div class="input-group input-group-sm">
              <input
                type="number"
                class="form-control input-focus"
                v-model.number="localMaihuoServiceFee"
                min="0"
                step="0.1"
                :disabled="!localMaihuoEnableServiceFee"
              />
              <div class="input-group-text">
                <input
                  class="form-check-input mt-0"
                  type="checkbox"
                  v-model="localMaihuoEnableServiceFee"
                  title="啟用服務費"
                />
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <label class="form-label small">金流費率（%）</label>
            <div class="input-group input-group-sm">
              <input
                type="number"
                class="form-control input-focus"
                v-model.number="localMaihuoPaymentFee"
                min="0"
                step="0.1"
                :disabled="!localMaihuoEnablePaymentFee"
              />
              <div class="input-group-text">
                <input
                  class="form-check-input mt-0"
                  type="checkbox"
                  v-model="localMaihuoEnablePaymentFee"
                  title="啟用金流費"
                />
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <label class="form-label small">集運費（元）</label>
            <input
              type="number"
              class="form-control form-control-sm input-focus"
              v-model.number="localMaihuoForwardingCost"
              min="0"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
  productName: String,
  productCostInput: Number,
  discountCostInput: Number,
  exchangeRate: Number,
  useRMB: Boolean,
  useDiscountCost: Boolean,
  shopeeActivityFee: Number,
  shopeePaymentFee: Number,
  shopeeServiceFee: Number,
  shopeeHolidayFee: Number,
  shopeeEnableHolidayFee: Boolean,
  shopeeShippingCost: Number,
  shopeeForwardingCost: Number,
  shopeeTargetProfit: Number,
  maihuoServiceFee: Number,
  maihuoEnableServiceFee: Boolean,
  maihuoPaymentFee: Number, // New
  maihuoEnablePaymentFee: Boolean, // New
  maihuoForwardingCost: Number,
  maihuoTargetProfit: Number,
  sameProfitEnabled: Boolean,
  shopeeSellingPrices: Object,
  maihuoSellingPrices: Object,
  isEditing: Boolean
});

const emit = defineEmits([
  'update:productName',
  'update:productCostInput',
  'update:discountCostInput',
  'update:exchangeRate',
  'update:useRMB',
  'update:useDiscountCost',
  'update:shopeeActivityFee',
  'update:shopeePaymentFee',
  'update:shopeeServiceFee',
  'update:shopeeHolidayFee',
  'update:shopeeEnableHolidayFee',
  'update:shopeeShippingCost',
  'update:shopeeForwardingCost',
  'update:shopeeTargetProfit',
  'update:maihuoServiceFee',
  'update:maihuoEnableServiceFee',
  'update:maihuoPaymentFee', // New
  'update:maihuoEnablePaymentFee', // New
  'update:maihuoForwardingCost',
  'update:maihuoTargetProfit',
  'update:sameProfitEnabled',
  'syncProfit',
  'save'
]);

// 預設商品名稱
const presetNames = [
  '徽章', '壓克力掛件', '壓克力立牌', '色紙', '壓克力色紙',
  '流沙立牌', '流沙掛件', '衣服', '包包'
];

// 本地響應式變數
const localProductName = ref(props.productName);
const localProductCostInput = ref(props.productCostInput);
const localDiscountCostInput = ref(props.discountCostInput);
const localExchangeRate = ref(props.exchangeRate);
const localUseRMB = ref(props.useRMB);
const localUseDiscountCost = ref(props.useDiscountCost);
const localShopeeActivityFee = ref(props.shopeeActivityFee);
const localShopeePaymentFee = ref(props.shopeePaymentFee);
const localShopeeServiceFee = ref(props.shopeeServiceFee);
const localShopeeHolidayFee = ref(props.shopeeHolidayFee);
const localShopeeEnableHolidayFee = ref(props.shopeeEnableHolidayFee);
const localShopeeShippingCost = ref(props.shopeeShippingCost);
const localShopeeForwardingCost = ref(props.shopeeForwardingCost);
const localShopeeTargetProfit = ref(props.shopeeTargetProfit);
const localMaihuoServiceFee = ref(props.maihuoServiceFee);
const localMaihuoEnableServiceFee = ref(props.maihuoEnableServiceFee);
const localMaihuoPaymentFee = ref(props.maihuoPaymentFee); // New
const localMaihuoEnablePaymentFee = ref(props.maihuoEnablePaymentFee); // New
const localMaihuoForwardingCost = ref(props.maihuoForwardingCost);
const localMaihuoTargetProfit = ref(props.maihuoTargetProfit);
const localSameProfitEnabled = ref(props.sameProfitEnabled);

// 參數摺疊狀態
const showParams = ref(false);

// 是否可以儲存
const canSave = computed(() => {
  if (!props.shopeeSellingPrices || !props.maihuoSellingPrices) return false;
  return props.shopeeSellingPrices.normalPrice > 0 || props.maihuoSellingPrices.normalPrice > 0;
});

// 蝦皮參數摘要
const shopeeParamsSummary = computed(() => {
  const fees = [];
  fees.push(`${localShopeeActivityFee.value}%`);
  fees.push(`${localShopeePaymentFee.value}%`);
  fees.push(`${localShopeeServiceFee.value}%`);
  if (localShopeeEnableHolidayFee.value) {
    fees.push(`節日${localShopeeHolidayFee.value}%`);
  }
  fees.push(`運$${localShopeeShippingCost.value}`);
  fees.push(`集運$${localShopeeForwardingCost.value}`);
  return fees.join(', ');
});

// 賣貨便參數摘要
const maihuoParamsSummary = computed(() => {
  const fees = [];
  if (localMaihuoEnableServiceFee.value) {
    fees.push(`服務${localMaihuoServiceFee.value}%`);
  }
  if (localMaihuoEnablePaymentFee.value) {
    fees.push(`金流${localMaihuoPaymentFee.value}%`);
  }
  fees.push(`集運$${localMaihuoForwardingCost.value}`);
  return fees.join(', ');
});

// 處理儲存
const handleSave = () => {
  if (!canSave.value) return;
  emit('save');
};

// 監聽本地變數變化，向父組件發射事件
watch(localProductName, (val) => emit('update:productName', val));
watch(localProductCostInput, (val) => emit('update:productCostInput', val));
watch(localDiscountCostInput, (val) => emit('update:discountCostInput', val));
watch(localExchangeRate, (val) => emit('update:exchangeRate', val));
watch(localUseRMB, (val) => emit('update:useRMB', val));
watch(localUseDiscountCost, (val) => emit('update:useDiscountCost', val));
watch(localShopeeActivityFee, (val) => emit('update:shopeeActivityFee', val));
watch(localShopeePaymentFee, (val) => emit('update:shopeePaymentFee', val));
watch(localShopeeServiceFee, (val) => emit('update:shopeeServiceFee', val));
watch(localShopeeHolidayFee, (val) => emit('update:shopeeHolidayFee', val));
watch(localShopeeEnableHolidayFee, (val) => emit('update:shopeeEnableHolidayFee', val));
watch(localShopeeShippingCost, (val) => emit('update:shopeeShippingCost', val));
watch(localShopeeForwardingCost, (val) => emit('update:shopeeForwardingCost', val));
watch(localShopeeTargetProfit, (val) => emit('update:shopeeTargetProfit', val));
watch(localMaihuoServiceFee, (val) => emit('update:maihuoServiceFee', val));
watch(localMaihuoEnableServiceFee, (val) => emit('update:maihuoEnableServiceFee', val));
watch(localMaihuoPaymentFee, (val) => emit('update:maihuoPaymentFee', val)); // New
watch(localMaihuoEnablePaymentFee, (val) => emit('update:maihuoEnablePaymentFee', val)); // New
watch(localMaihuoForwardingCost, (val) => emit('update:maihuoForwardingCost', val));
watch(localMaihuoTargetProfit, (val) => emit('update:maihuoTargetProfit', val));
watch(localSameProfitEnabled, (val) => emit('update:sameProfitEnabled', val));

// 監聽同利潤勾選狀態變化
watch(localSameProfitEnabled, (newVal) => {
  if (newVal) {
    localMaihuoTargetProfit.value = localShopeeTargetProfit.value;
    emit('update:maihuoTargetProfit', localShopeeTargetProfit.value);
  }
});

// 監聽蝦皮利潤變化，如果啟用同利潤則自動同步
watch(localShopeeTargetProfit, (newVal) => {
  if (localSameProfitEnabled.value) {
    localMaihuoTargetProfit.value = newVal;
    emit('update:maihuoTargetProfit', newVal);
  }
});

// 監聽 props 變化
watch(() => props.productName, (newVal) => { localProductName.value = newVal; });
watch(() => props.productCostInput, (newVal) => { localProductCostInput.value = newVal; });
watch(() => props.discountCostInput, (newVal) => { localDiscountCostInput.value = newVal; });
watch(() => props.exchangeRate, (newVal) => { localExchangeRate.value = newVal; });
watch(() => props.useRMB, (newVal) => { localUseRMB.value = newVal; });
watch(() => props.useDiscountCost, (newVal) => { localUseDiscountCost.value = newVal; });
watch(() => props.shopeeTargetProfit, (newVal) => { localShopeeTargetProfit.value = newVal; });
watch(() => props.maihuoTargetProfit, (newVal) => { localMaihuoTargetProfit.value = newVal; });
watch(() => props.shopeeActivityFee, (newVal) => { localShopeeActivityFee.value = newVal; });
watch(() => props.shopeePaymentFee, (newVal) => { localShopeePaymentFee.value = newVal; });
watch(() => props.shopeeServiceFee, (newVal) => { localShopeeServiceFee.value = newVal; });
watch(() => props.shopeeHolidayFee, (newVal) => { localShopeeHolidayFee.value = newVal; });
watch(() => props.shopeeEnableHolidayFee, (newVal) => { localShopeeEnableHolidayFee.value = newVal; });
watch(() => props.shopeeShippingCost, (newVal) => { localShopeeShippingCost.value = newVal; });
watch(() => props.shopeeForwardingCost, (newVal) => { localShopeeForwardingCost.value = newVal; });
watch(() => props.maihuoServiceFee, (newVal) => { localMaihuoServiceFee.value = newVal; });
watch(() => props.maihuoEnableServiceFee, (newVal) => { localMaihuoEnableServiceFee.value = newVal; });
watch(() => props.maihuoPaymentFee, (newVal) => { localMaihuoPaymentFee.value = newVal; }); // New
watch(() => props.maihuoEnablePaymentFee, (newVal) => { localMaihuoEnablePaymentFee.value = newVal; }); // New
watch(() => props.maihuoForwardingCost, (newVal) => { localMaihuoForwardingCost.value = newVal; });
watch(() => props.sameProfitEnabled, (newVal) => { localSameProfitEnabled.value = newVal; });
</script>

<style scoped>
.bi-chevron-up,
.bi-chevron-down {
  font-size: 1rem;
}

.bi-chevron-up::before {
  content: "▲";
}

.bi-chevron-down::before {
  content: "▼";
}

.btn-xs {
  padding: 0.1rem 0.4rem;
  font-size: 0.75rem;
}
</style>
