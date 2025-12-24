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
    const shopeeEnableHolidayFee = ref(false);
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
            return productCostInput.value * exchangeRate.value;
        }
        return productCostInput.value;
    });

    const discountCost = computed(() => {
        if (useRMB.value) {
            return discountCostInput.value * exchangeRate.value;
        }
        return discountCostInput.value;
    });

    // 計算蝦皮販售價
    const shopeeSellingPrices = computed(() => {
        if (productCostInput.value <= 0 || shopeeTargetProfit.value < 0) {
            return { normalPrice: 0, discountPrice: 0 };
        }

        return calculateShopeePrice({
            targetProfit: shopeeTargetProfit.value,
            productCost: productCost.value,
            discountCost: discountCost.value,
            useDiscountCost: useDiscountCost.value,
            activityFee: shopeeActivityFee.value,
            paymentFee: shopeePaymentFee.value,
            serviceFee: shopeeServiceFee.value,
            holidayFee: shopeeHolidayFee.value,
            enableHolidayFee: shopeeEnableHolidayFee.value,
            shippingCost: shopeeShippingCost.value,
            forwardingCost: shopeeForwardingCost.value
        });
    });

    // 計算賣貨便販售價
    const maihuoSellingPrices = computed(() => {
        if (productCostInput.value <= 0 || maihuoTargetProfit.value < 0) {
            return { normalPrice: 0, discountPrice: 0 };
        }

        return calculateMaihuoPrice({
            targetProfit: maihuoTargetProfit.value,
            productCost: productCost.value,
            discountCost: discountCost.value,
            useDiscountCost: useDiscountCost.value,
            serviceFee: maihuoServiceFee.value,
            enableServiceFee: maihuoEnableServiceFee.value,
            forwardingCost: maihuoForwardingCost.value
        });
    });

    // 計算蝦皮實際利潤
    const shopeeActualProfit = computed(() => {
        if (shopeeSellingPrices.value.normalPrice === 0) return { normal: 0, discount: 0 };

        const normal = calculateProfit(shopeeSellingPrices.value.normalPrice, {
            productCost: productCost.value,
            discountCost: discountCost.value,
            activityFee: shopeeActivityFee.value,
            paymentFee: shopeePaymentFee.value,
            serviceFee: shopeeServiceFee.value,
            holidayFee: shopeeHolidayFee.value,
            enableHolidayFee: shopeeEnableHolidayFee.value,
            shippingCost: shopeeShippingCost.value,
            forwardingCost: shopeeForwardingCost.value
        }, 'shopee', false);

        let discount = 0;
        if (useDiscountCost.value && shopeeSellingPrices.value.discountPrice > 0) {
            discount = calculateProfit(shopeeSellingPrices.value.discountPrice, {
                productCost: productCost.value,
                discountCost: discountCost.value,
                activityFee: shopeeActivityFee.value,
                paymentFee: shopeePaymentFee.value,
                serviceFee: shopeeServiceFee.value,
                holidayFee: shopeeHolidayFee.value,
                enableHolidayFee: shopeeEnableHolidayFee.value,
                shippingCost: shopeeShippingCost.value,
                forwardingCost: shopeeForwardingCost.value
            }, 'shopee', true);
        }

        return { normal, discount };
    });

    // 計算賣貨便實際利潤
    const maihuoActualProfit = computed(() => {
        if (maihuoSellingPrices.value.normalPrice === 0) return { normal: 0, discount: 0 };

        const normal = calculateProfit(maihuoSellingPrices.value.normalPrice, {
            productCost: productCost.value,
            discountCost: discountCost.value,
            serviceFee: maihuoServiceFee.value,
            enableServiceFee: maihuoEnableServiceFee.value,
            forwardingCost: maihuoForwardingCost.value
        }, 'maihuo', false);

        let discount = 0;
        if (useDiscountCost.value && maihuoSellingPrices.value.discountPrice > 0) {
            discount = calculateProfit(maihuoSellingPrices.value.discountPrice, {
                productCost: productCost.value,
                discountCost: discountCost.value,
                serviceFee: maihuoServiceFee.value,
                enableServiceFee: maihuoEnableServiceFee.value,
                forwardingCost: maihuoForwardingCost.value
            }, 'maihuo', true);
        }

        return { normal, discount };
    });

    // 計算蝦皮成本結構
    const shopeeCostBreakdown = computed(() => {
        if (shopeeSellingPrices.value.normalPrice === 0) return { normal: {}, discount: {} };

        const normal = calculateCostBreakdown(shopeeSellingPrices.value.normalPrice, {
            productCost: productCost.value,
            discountCost: discountCost.value,
            activityFee: shopeeActivityFee.value,
            paymentFee: shopeePaymentFee.value,
            serviceFee: shopeeServiceFee.value,
            holidayFee: shopeeHolidayFee.value,
            enableHolidayFee: shopeeEnableHolidayFee.value,
            shippingCost: shopeeShippingCost.value,
            forwardingCost: shopeeForwardingCost.value
        }, 'shopee', false);

        let discount = {};
        if (useDiscountCost.value && shopeeSellingPrices.value.discountPrice > 0) {
            discount = calculateCostBreakdown(shopeeSellingPrices.value.discountPrice, {
                productCost: productCost.value,
                discountCost: discountCost.value,
                activityFee: shopeeActivityFee.value,
                paymentFee: shopeePaymentFee.value,
                serviceFee: shopeeServiceFee.value,
                holidayFee: shopeeHolidayFee.value,
                enableHolidayFee: shopeeEnableHolidayFee.value,
                shippingCost: shopeeShippingCost.value,
                forwardingCost: shopeeForwardingCost.value
            }, 'shopee', true);
        }

        return { normal, discount };
    });

    // 計算賣貨便成本結構
    const maihuoCostBreakdown = computed(() => {
        if (maihuoSellingPrices.value.normalPrice === 0) return { normal: {}, discount: {} };

        const normal = calculateCostBreakdown(maihuoSellingPrices.value.normalPrice, {
            productCost: productCost.value,
            discountCost: discountCost.value,
            serviceFee: maihuoServiceFee.value,
            enableServiceFee: maihuoEnableServiceFee.value,
            forwardingCost: maihuoForwardingCost.value
        }, 'maihuo', false);

        let discount = {};
        if (useDiscountCost.value && maihuoSellingPrices.value.discountPrice > 0) {
            discount = calculateCostBreakdown(maihuoSellingPrices.value.discountPrice, {
                productCost: productCost.value,
                discountCost: discountCost.value,
                serviceFee: maihuoServiceFee.value,
                enableServiceFee: maihuoEnableServiceFee.value,
                forwardingCost: maihuoForwardingCost.value
            }, 'maihuo', true);
        }

        return { normal, discount };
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
        shopeeEnableHolidayFee,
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
