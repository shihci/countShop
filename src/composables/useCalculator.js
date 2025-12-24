import { ref, computed } from 'vue';
import {
    calculateShopeePrice,
    calculateMaihuoPrice,
    calculateProfit,
    calculateCostBreakdown
} from '../utils/formulas';

export function useCalculator() {
    // 基本輸入
    const productCostInput = ref(0);  // 商品成本輸入值
    const discountCostInput = ref(0); // 優惠價成本輸入值
    const exchangeRate = ref(4.5);
    const useRMB = ref(true);  // 是否使用人民幣（true=人民幣，false=台幣）
    const useDiscountCost = ref(false);  // 是否啟用優惠價成本

    // 蝦皮參數
    const shopeeActivityFee = ref(5.5);
    const shopeePaymentFee = ref(2.5);
    const shopeeServiceFee = ref(6);
    const shopeeHolidayFee = ref(2);
    // const shopeeEnableHolidayFee = ref(false); // 已移除
    const shopeeShippingCost = ref(45);
    const shopeeForwardingCost = ref(20);
    const shopeeTargetProfit = ref(0);

    // 賣貨便參數
    const maihuoServiceFee = ref(5);
    const maihuoEnableServiceFee = ref(true);
    const maihuoForwardingCost = ref(20);
    const maihuoTargetProfit = ref(0);

    // 同利潤設定
    const sameProfitEnabled = ref(false);

    // 監聽同利潤勾選
    const syncProfit = (source) => {
        if (sameProfitEnabled.value) {
            if (source === 'shopee') {
                maihuoTargetProfit.value = shopeeTargetProfit.value;
            } else {
                shopeeTargetProfit.value = maihuoTargetProfit.value;
            }
        }
    };

    // 計算轉換後的成本（台幣）
    const productCost = computed(() => {
        if (useRMB.value) {
            return Math.round(productCostInput.value * exchangeRate.value);
        }
        return productCostInput.value;
    });

    const discountCost = computed(() => {
        if (useRMB.value) {
            return Math.round(discountCostInput.value * exchangeRate.value);
        }
        return discountCostInput.value;
    });

    // 共用參數
    const commonParams = computed(() => ({
        productCost: productCost.value,
        discountCost: discountCost.value,
        useDiscountCost: useDiscountCost.value
    }));

    // 計算蝦皮販售價
    const shopeeSellingPrices = computed(() => {
        if (!productCostInput.value || productCostInput.value <= 0) {
            return { normalPrice: 0, holidayPrice: 0, normalDiscountPrice: 0, holidayDiscountPrice: 0 };
        }
        return calculateShopeePrice({
            targetProfit: shopeeTargetProfit.value,
            ...commonParams.value,
            activityFee: shopeeActivityFee.value,
            paymentFee: shopeePaymentFee.value,
            serviceFee: shopeeServiceFee.value,
            holidayFee: shopeeHolidayFee.value,
            shippingCost: shopeeShippingCost.value,
            forwardingCost: shopeeForwardingCost.value
        });
    });

    // 計算賣貨便販售價
    const maihuoSellingPrices = computed(() => {
        if (!productCostInput.value || productCostInput.value <= 0) {
            return { normalPrice: 0, discountPrice: 0 };
        }
        return calculateMaihuoPrice({
            targetProfit: maihuoTargetProfit.value,
            ...commonParams.value,
            serviceFee: maihuoServiceFee.value,
            enableServiceFee: maihuoEnableServiceFee.value,
            forwardingCost: maihuoForwardingCost.value
        });
    });

    // 計算蝦皮實際利潤
    const shopeeActualProfit = computed(() => {
        if (!productCostInput.value || productCostInput.value <= 0) {
            return { normal: 0, holiday: 0, discount: 0, holidayDiscount: 0 };
        }
        const params = {
            ...commonParams.value,
            activityFee: shopeeActivityFee.value,
            paymentFee: shopeePaymentFee.value,
            serviceFee: shopeeServiceFee.value,
            holidayFee: shopeeHolidayFee.value,
            shippingCost: shopeeShippingCost.value,
            forwardingCost: shopeeForwardingCost.value
        };

        return {
            normal: calculateProfit(shopeeSellingPrices.value.normalPrice, params, 'shopee', false, false),
            holiday: calculateProfit(shopeeSellingPrices.value.holidayPrice, params, 'shopee', false, true),
            discount: calculateProfit(shopeeSellingPrices.value.normalDiscountPrice, params, 'shopee', true, false),
            holidayDiscount: calculateProfit(shopeeSellingPrices.value.holidayDiscountPrice, params, 'shopee', true, true)
        };
    });

    // 計算賣貨便實際利潤
    const maihuoActualProfit = computed(() => {
        if (!productCostInput.value || productCostInput.value <= 0) {
            return { normal: 0, discount: 0 };
        }
        const params = {
            ...commonParams.value,
            serviceFee: maihuoServiceFee.value,
            enableServiceFee: maihuoEnableServiceFee.value,
            forwardingCost: maihuoForwardingCost.value
        };

        return {
            normal: calculateProfit(maihuoSellingPrices.value.normalPrice, params, 'maihuo', false),
            discount: calculateProfit(maihuoSellingPrices.value.discountPrice, params, 'maihuo', true)
        };
    });

    // 計算蝦皮成本結構
    const shopeeCostBreakdown = computed(() => {
        const params = {
            ...commonParams.value,
            activityFee: shopeeActivityFee.value,
            paymentFee: shopeePaymentFee.value,
            serviceFee: shopeeServiceFee.value,
            holidayFee: shopeeHolidayFee.value,
            shippingCost: shopeeShippingCost.value,
            forwardingCost: shopeeForwardingCost.value
        };

        return {
            normal: calculateCostBreakdown(shopeeSellingPrices.value.normalPrice, params, 'shopee', false, false),
            holiday: calculateCostBreakdown(shopeeSellingPrices.value.holidayPrice, params, 'shopee', false, true),
            discount: calculateCostBreakdown(shopeeSellingPrices.value.normalDiscountPrice, params, 'shopee', true, false),
            holidayDiscount: calculateCostBreakdown(shopeeSellingPrices.value.holidayDiscountPrice, params, 'shopee', true, true)
        };
    });

    // 計算賣貨便成本結構
    const maihuoCostBreakdown = computed(() => {
        const params = {
            ...commonParams.value,
            serviceFee: maihuoServiceFee.value,
            enableServiceFee: maihuoEnableServiceFee.value,
            forwardingCost: maihuoForwardingCost.value
        };

        return {
            normal: calculateCostBreakdown(maihuoSellingPrices.value.normalPrice, params, 'maihuo', false),
            discount: calculateCostBreakdown(maihuoSellingPrices.value.discountPrice, params, 'maihuo', true)
        };
    });

    return {
        // 基本輸入
        productCostInput,
        discountCostInput,
        exchangeRate,
        useRMB,
        useDiscountCost,

        // 蝦皮參數
        shopeeActivityFee,
        shopeePaymentFee,
        shopeeServiceFee,
        shopeeHolidayFee,
        shopeeShippingCost,
        shopeeForwardingCost,
        shopeeTargetProfit,

        // 賣貨便參數
        maihuoServiceFee,
        maihuoEnableServiceFee,
        maihuoForwardingCost,
        maihuoTargetProfit,

        // 同利潤設定
        sameProfitEnabled,
        syncProfit,

        // 計算結果
        shopeeSellingPrices,
        maihuoSellingPrices,
        shopeeActualProfit,
        maihuoActualProfit,
        shopeeCostBreakdown,
        maihuoCostBreakdown
    };
}
