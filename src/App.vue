<template>
  <div id="app" class="min-vh-100 py-5">
    <div class="container">
      <!-- 標題 -->
      <div class="text-center mb-5">
        <h1 class="display-4 fw-bold text-white mb-2">💰 商品定價反推計算工具</h1>
        <p class="text-white-50">輸入成本與目標利潤，自動計算建議販售價</p>
      </div>

      <!-- 輸入表單 -->
      <InputForm
        v-model:productName="productName"
        v-model:productCostInput="productCostInput"
        v-model:discountCostInput="discountCostInput"
        v-model:exchangeRate="exchangeRate"
        v-model:useRMB="useRMB"
        v-model:useDiscountCost="useDiscountCost"
        v-model:shopeeActivityFee="shopeeActivityFee"
        v-model:shopeePaymentFee="shopeePaymentFee"
        v-model:shopeeServiceFee="shopeeServiceFee"
        v-model:shopeeHolidayFee="shopeeHolidayFee"
        v-model:shopeeEnableHolidayFee="shopeeEnableHolidayFee"
        v-model:shopeeShippingCost="shopeeShippingCost"
        v-model:shopeeForwardingCost="shopeeForwardingCost"
        v-model:shopeeTargetProfit="shopeeTargetProfit"
        v-model:maihuoServiceFee="maihuoServiceFee"
        v-model:maihuoEnableServiceFee="maihuoEnableServiceFee"
        v-model:maihuoPaymentFee="maihuoPaymentFee"
        v-model:maihuoEnablePaymentFee="maihuoEnablePaymentFee"
        v-model:maihuoForwardingCost="maihuoForwardingCost"
        v-model:maihuoTargetProfit="maihuoTargetProfit"
        v-model:sameProfitEnabled="sameProfitEnabled"
        :shopeeSellingPrices="shopeeSellingPrices"
        :maihuoSellingPrices="maihuoSellingPrices"
        :isEditing="!!editingId"
        @syncProfit="syncProfit"
        @save="handleSaveFromForm"
      />

      <!-- 計算結果與成本分析並排 -->
      <div class="row g-3 mb-3">
        <div class="col-lg-6">
          <ResultDisplay
            :shopeeSellingPrices="shopeeSellingPrices"
            :maihuoSellingPrices="maihuoSellingPrices"
            :shopeeActualProfit="shopeeActualProfit"
            :maihuoActualProfit="maihuoActualProfit"
            :useDiscountCost="useDiscountCost"
          />
        </div>
        <div class="col-lg-6">
          <CostBreakdown
            :shopeeCostBreakdown="shopeeCostBreakdown"
            :maihuoCostBreakdown="maihuoCostBreakdown"
            :useDiscountCost="useDiscountCost"
          />
        </div>
      </div>

      <!-- 歷史記錄 -->
      <HistoryTable
        :history="history"
        @delete="handleDelete"
        @clear="handleClear"
        @edit="handleEdit"
      />

      <!-- 頁尾 -->
      <div class="text-center mt-5 text-white-50">
        <small>© 2025 商品定價反推計算工具 | 資料儲存於瀏覽器本地</small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useCalculator } from './composables/useCalculator';
import { useStorage } from './composables/useStorage';
import InputForm from './components/InputForm.vue';
import ResultDisplay from './components/ResultDisplay.vue';
import CostBreakdown from './components/CostBreakdown.vue';
import HistoryTable from './components/HistoryTable.vue';

// 基本輸入
const productName = ref('');

// 使用計算器
const {
  productCostInput,
  discountCostInput,
  exchangeRate,
  useRMB,
  useDiscountCost,
  shopeeActivityFee,
  shopeePaymentFee,
  shopeeServiceFee,
  shopeeHolidayFee,
  shopeeEnableHolidayFee,
  shopeeShippingCost,
  shopeeForwardingCost,
  shopeeTargetProfit,
  maihuoServiceFee,
  maihuoEnableServiceFee,
  maihuoPaymentFee,
  maihuoEnablePaymentFee,
  maihuoForwardingCost,
  maihuoTargetProfit,
  sameProfitEnabled,
  syncProfit,
  shopeeSellingPrices,
  maihuoSellingPrices,
  shopeeActualProfit,
  maihuoActualProfit,
  shopeeCostBreakdown,
  maihuoCostBreakdown
} = useCalculator();

// 使用儲存功能
const { history, saveCalculation, deleteRecord, clearHistory, updateRecord } = useStorage();

// 編輯狀態
const editingId = ref(null);

// 處理儲存
const handleSave = (data) => {
  let success = false;
  
  if (editingId.value) {
    // 更新現有記錄
    success = updateRecord(editingId.value, data);
    if (success) {
      editingId.value = null; // 清除編輯狀態
      productName.value = ''; // 清空商品名稱
      alert('✅ 更新成功！');
    } else {
      alert('❌ 更新失敗，請稍後再試。');
    }
  } else {
    // 新增記錄
    success = saveCalculation(data);
    if (success) {
      productName.value = ''; // 清空商品名稱
      alert('✅ 儲存成功！');
    } else {
      alert('❌ 儲存失敗，請稍後再試。');
    }
  }
};

// 處理刪除
const handleDelete = (id) => {
  deleteRecord(id);
};

// 處理清除
const handleClear = () => {
  clearHistory();
};

// 處理編輯
const handleEdit = (record) => {
  // 設置編輯狀態
  editingId.value = record.id;
  
  // 回填資料
  productName.value = record.productName || '';
  productCostInput.value = record.productCostInput;
  discountCostInput.value = record.discountCostInput || 0;
  
  // 1. 自動判斷是否勾選優惠價 (如果有優惠成本值)
  useDiscountCost.value = record.useDiscountCost || (record.discountCostInput > 0);
  
  // 2. 處理匯率與人民幣勾選
  useRMB.value = record.useRMB !== undefined ? record.useRMB : true;
  exchangeRate.value = record.exchangeRate || 4.5;

  // 3. 從販售價和利潤反推目標利潤
  shopeeTargetProfit.value = record.shopeeProfit;
  maihuoTargetProfit.value = record.maihuoProfit;
  
  // 4. 自動判斷同利潤 (如果兩者利潤一致)
  sameProfitEnabled.value = (record.shopeeProfit === record.maihuoProfit);
  
  // 5. 確保賣貨便金流費率正確顯示 (維持默認 2.2)
  // 如果未來支援儲存費率，可在此處回填
  
  // 滾動到頁面頂部讓用戶看到回填的數據
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  // 顯示提示
  alert('📝 已載入歷史記錄（編輯模式），您可以修改參數後點擊儲存來更新此筆記錄');
};

// 從表單觸發的儲存
const handleSaveFromForm = () => {
  const data = {
    productName: productName.value,
    productCostInput: productCostInput.value,
    useRMB: useRMB.value,
    exchangeRate: exchangeRate.value, // 新增：儲存匯率
    shopeeSellingPrice: shopeeSellingPrices.value.normalPrice,
    shopeeHolidayPrice: shopeeSellingPrices.value.holidayPrice, // 新增
    shopeeProfit: shopeeActualProfit.value.normal,
    shopeeHolidayProfit: shopeeActualProfit.value.holiday, // 新增
    shopeeDiscountPrice: shopeeSellingPrices.value.normalDiscountPrice,
    shopeeDiscountHolidayPrice: shopeeSellingPrices.value.holidayDiscountPrice, // 新增
    shopeeDiscountProfit: shopeeActualProfit.value.discount,
    shopeeDiscountHolidayProfit: shopeeActualProfit.value.holidayDiscount, // 新增
    maihuoSellingPrice: maihuoSellingPrices.value.normalPrice,
    maihuoProfit: maihuoActualProfit.value.normal,
    maihuoDiscountPrice: maihuoSellingPrices.value.discountPrice,
    maihuoDiscountProfit: maihuoActualProfit.value.discount,
    useDiscountCost: useDiscountCost.value,
    discountCostInput: discountCostInput.value
  };
  handleSave(data);
};
</script>
