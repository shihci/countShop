/**
 * 數學公式模組 - 計算定價反推
 */

/**
 * 計算蝦皮建議販售價（反推公式）
 * @param {Object} params - 參數物件
 * @param {number} params.targetProfit - 目標最終淨利
 * @param {number} params.productCost - 商品成本（已轉換為台幣）
 * @param {number} params.discountCost - 優惠價成本（已轉換為台幣）
 * @param {boolean} params.useDiscountCost - 是否使用優惠價成本
 * @param {number} params.activityFee - 活動費率（%）
 * @param {number} params.paymentFee - 金流費率（%）
 * @param {number} params.serviceFee - 活動服務費率（%）
 * @param {number} params.holidayFee - 特定節日費率（%）
 * @param {boolean} params.enableHolidayFee - 是否啟用節日費率
 * @param {number} params.shippingCost - 運費
 * @param {number} params.forwardingCost - 集運費
 * @returns {Object} { normalPrice: 一般售價, discountPrice: 優惠售價 }
 */
export function calculateShopeePrice(params) {
    const {
        targetProfit,
        productCost,
        discountCost = 0,
        useDiscountCost = false,
        activityFee,
        paymentFee,
        serviceFee,
        holidayFee,
        enableHolidayFee,
        shippingCost,
        forwardingCost
    } = params;

    // 計算總費率
    const totalFeeRate = (activityFee + serviceFee + (enableHolidayFee ? holidayFee : 0)) / 100;
    const paymentFeeRate = paymentFee / 100;

    // 一般價格計算
    const normalFixedCost = productCost + forwardingCost + (shippingCost * paymentFeeRate);
    const normalPrice = Math.round((targetProfit + normalFixedCost) / (1 - totalFeeRate - paymentFeeRate));

    // 優惠價格計算（如果啟用）
    let discountPrice = 0;
    if (useDiscountCost && discountCost > 0) {
        const discountFixedCost = discountCost + forwardingCost + (shippingCost * paymentFeeRate);
        discountPrice = Math.round((targetProfit + discountFixedCost) / (1 - totalFeeRate - paymentFeeRate));
    }

    return {
        normalPrice,
        discountPrice
    };
}

/**
 * 計算賣貨便建議販售價（反推公式）
 * @param {Object} params - 參數物件
 * @param {number} params.targetProfit - 目標最終淨利
 * @param {number} params.productCost - 商品成本（已轉換為台幣）
 * @param {number} params.discountCost - 優惠價成本（已轉換為台幣）
 * @param {boolean} params.useDiscountCost - 是否使用優惠價成本
 * @param {number} params.serviceFee - 服務費率（%）
 * @param {boolean} params.enableServiceFee - 是否啟用服務費
 * @param {number} params.forwardingCost - 集運費
 * @returns {Object} { normalPrice, discountPrice }
 */
export function calculateMaihuoPrice(params) {
    const {
        targetProfit,
        productCost,
        discountCost = 0,
        useDiscountCost = false,
        serviceFee,
        enableServiceFee,
        forwardingCost
    } = params;

    // 服務費率
    const serviceFeeRate = enableServiceFee ? serviceFee / 100 : 0;

    // 一般價格計算
    const normalFixedCost = productCost + forwardingCost;
    const normalPrice = Math.round((targetProfit + normalFixedCost) / (1 - serviceFeeRate));

    // 優惠價格計算
    let discountPrice = 0;
    if (useDiscountCost && discountCost > 0) {
        const discountFixedCost = discountCost + forwardingCost;
        discountPrice = Math.round((targetProfit + discountFixedCost) / (1 - serviceFeeRate));
    }

    return {
        normalPrice,
        discountPrice
    };
}

/**
 * 計算最終利潤（驗證用）
 * @param {number} sellingPrice - 販售價
 * @param {Object} params - 成本參數
 * @param {string} platform - 平台
 * @param {boolean} isDiscount - 是否為優惠價計算
 * @returns {number} 最終利潤
 */
export function calculateProfit(sellingPrice, params, platform, isDiscount = false) {
    if (platform === 'shopee') {
        const {
            productCost,
            discountCost,
            activityFee,
            paymentFee,
            serviceFee,
            holidayFee,
            enableHolidayFee,
            shippingCost,
            forwardingCost
        } = params;

        const cost = isDiscount ? discountCost : productCost;

        const activityCost = sellingPrice * (activityFee / 100);
        const paymentCost = (sellingPrice + shippingCost) * (paymentFee / 100);
        const serviceCost = sellingPrice * (serviceFee / 100);
        const holidayCost = enableHolidayFee ? sellingPrice * (holidayFee / 100) : 0;

        const profit = sellingPrice - activityCost - paymentCost - serviceCost - holidayCost - cost - forwardingCost;

        return Math.round(profit);
    } else if (platform === 'maihuo') {
        const {
            productCost,
            discountCost,
            serviceFee,
            enableServiceFee,
            forwardingCost
        } = params;

        const cost = isDiscount ? discountCost : productCost;
        const serviceCost = enableServiceFee ? sellingPrice * (serviceFee / 100) : 0;
        const profit = sellingPrice - serviceCost - cost - forwardingCost;

        return Math.round(profit);
    }

    return 0;
}

/**
 * 計算成本結構明細
 * @param {number} sellingPrice - 販售價
 * @param {Object} params - 成本參數
 * @param {string} platform - 平台
 * @param {boolean} isDiscount - 是否為優惠價
 * @returns {Object} 成本結構
 */
export function calculateCostBreakdown(sellingPrice, params, platform, isDiscount = false) {
    if (platform === 'shopee') {
        const {
            productCost,
            discountCost,
            activityFee,
            paymentFee,
            serviceFee,
            holidayFee,
            enableHolidayFee,
            shippingCost,
            forwardingCost
        } = params;

        const cost = isDiscount ? discountCost : productCost;
        const activityCost = sellingPrice * (activityFee / 100);
        const paymentCost = (sellingPrice + shippingCost) * (paymentFee / 100);
        const serviceCost = sellingPrice * (serviceFee / 100);
        const holidayCost = enableHolidayFee ? sellingPrice * (holidayFee / 100) : 0;
        const profit = calculateProfit(sellingPrice, params, platform, isDiscount);

        return {
            productCost: Math.round(cost),
            forwardingCost: forwardingCost,
            activityCost: Math.round(activityCost),
            paymentCost: Math.round(paymentCost),
            serviceCost: Math.round(serviceCost),
            holidayCost: Math.round(holidayCost),
            profit: profit,
            total: sellingPrice
        };
    } else if (platform === 'maihuo') {
        const {
            productCost,
            discountCost,
            serviceFee,
            enableServiceFee,
            forwardingCost
        } = params;

        const cost = isDiscount ? discountCost : productCost;
        const serviceCost = enableServiceFee ? sellingPrice * (serviceFee / 100) : 0;
        const profit = calculateProfit(sellingPrice, params, platform, isDiscount);

        return {
            productCost: Math.round(cost),
            forwardingCost: forwardingCost,
            serviceCost: Math.round(serviceCost),
            profit: profit,
            total: sellingPrice
        };
    }

    return {};
}
