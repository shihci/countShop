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
        shippingCost,
        forwardingCost
    } = params;

    // 定義計算邏輯 (共用) - 加入迭代驗證確保利潤
    const calculate = (cost, isHoliday) => {
        const paymentFeeRate = paymentFee / 100;
        const currentHolidayFee = isHoliday ? holidayFee : 0;
        const totalFeeRate = (activityFee + serviceFee + currentHolidayFee) / 100;

        const fixedCost = cost + forwardingCost + (shippingCost * paymentFeeRate);
        // 1. 初步反推 (可能因四捨五入導致利潤短少 1 元)
        let price = Math.round((targetProfit + fixedCost) / (1 - totalFeeRate - paymentFeeRate));

        // 2. 迭代驗證：確保扣除「四捨五入後的各項費用」後，利潤 >= 目標利潤
        // 最多嘗試 10 次避免無窮迴圈 (通常只需 +1 或 +2)
        for (let i = 0; i < 10; i++) {
            // 使用 calculateProfit 進行驗證，並傳入明確的成本
            const actualProfit = calculateProfit(price, params, 'shopee', false, isHoliday, cost);
            if (actualProfit >= targetProfit) {
                break;
            }
            price++;
        }
        return price;
    };

    // 1. 一般價格 (不含節日費)
    const normalPrice = calculate(productCost, false);

    // 2. 特定節日價格 (含節日費)
    const holidayPrice = calculate(productCost, true);

    // 3. 優惠價格 (如果有)
    let normalDiscountPrice = 0;
    let holidayDiscountPrice = 0;

    if (useDiscountCost && discountCost > 0) {
        normalDiscountPrice = calculate(discountCost, false);
        holidayDiscountPrice = calculate(discountCost, true);
    }

    return {
        normalPrice,       // 一般日 - 一般價
        holidayPrice,      // 特定日 - 一般價
        normalDiscountPrice,   // 一般日 - 優惠價
        holidayDiscountPrice   // 特定日 - 優惠價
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

    const calculate = (cost) => {
        const serviceFeeRate = enableServiceFee ? serviceFee / 100 : 0;
        const fixedCost = cost + forwardingCost;
        let price = Math.round((targetProfit + fixedCost) / (1 - serviceFeeRate));

        // 迭代驗證
        for (let i = 0; i < 10; i++) {
            // 使用 calculateProfit 進行驗證，並傳入明確的成本
            const actualProfit = calculateProfit(price, params, 'maihuo', false, false, cost);
            if (actualProfit >= targetProfit) {
                break;
            }
            price++;
        }
        return price;
    };

    const normalPrice = calculate(productCost);

    let discountPrice = 0;
    if (useDiscountCost && discountCost > 0) {
        discountPrice = calculate(discountCost);
    }

    return {
        normalPrice,
        discountPrice
    };
}

/**
 * 計算最終利潤 (嚴格模式：依照四捨五入後的費用扣除)
 * @param {number} sellingPrice - 販售價
 * @param {Object} params - 成本參數
 * @param {string} platform - 平台
 * @param {boolean} isDiscount - 僅用於標記 (舊邏輯)，現在主要依賴明確傳入的 explicitCost
 * @param {boolean} isHoliday - 是否為特定節日
 * @param {number} [explicitCost=null] - 明確指定的商品成本金額 (若未傳入則根據 isDiscount 自動判斷)
 * @returns {number} 最終利潤
 */
export function calculateProfit(sellingPrice, params, platform, isDiscount = false, isHoliday = false, explicitCost = null) {
    if (platform === 'shopee') {
        const {
            productCost,
            discountCost,
            activityFee,
            paymentFee,
            serviceFee,
            holidayFee,
            shippingCost,
            forwardingCost
        } = params;

        let cost = explicitCost;
        if (cost === null || cost === undefined) {
            cost = isDiscount ? discountCost : productCost;
        }
        cost = Math.round(cost); // 成本也四捨五入

        const activityCost = Math.round(sellingPrice * (activityFee / 100));
        const paymentCost = Math.round((sellingPrice + shippingCost) * (paymentFee / 100));
        const serviceCost = Math.round(sellingPrice * (serviceFee / 100));
        const holidayCost = Math.round(isHoliday ? sellingPrice * (holidayFee / 100) : 0);

        // Profit = Price - Sum(RoundedCosts)
        const totalCosts = cost + forwardingCost + activityCost + paymentCost + serviceCost + holidayCost;
        return sellingPrice - totalCosts;

    } else if (platform === 'maihuo') {
        const {
            productCost,
            discountCost,
            serviceFee,
            enableServiceFee,
            forwardingCost
        } = params;

        let cost = explicitCost;
        if (cost === null || cost === undefined) {
            cost = isDiscount ? discountCost : productCost;
        }
        cost = Math.round(cost);

        const serviceCost = Math.round(enableServiceFee ? sellingPrice * (serviceFee / 100) : 0);

        const totalCosts = cost + forwardingCost + serviceCost;
        return sellingPrice - totalCosts;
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
export function calculateCostBreakdown(sellingPrice, params, platform, isDiscount = false, isHoliday = false) {
    if (platform === 'shopee') {
        const {
            productCost,
            discountCost,
            activityFee,
            paymentFee,
            serviceFee,
            holidayFee,
            shippingCost,
            forwardingCost
        } = params;

        const cost = Math.round(isDiscount ? discountCost : productCost);
        const activityCost = Math.round(sellingPrice * (activityFee / 100));
        const paymentCost = Math.round((sellingPrice + shippingCost) * (paymentFee / 100));
        const serviceCost = Math.round(sellingPrice * (serviceFee / 100));
        const holidayCost = Math.round(isHoliday ? sellingPrice * (holidayFee / 100) : 0);

        // 使用剩餘法計算利潤，確保總和等於售價
        // SellingPrice = Product + Forwarding + Activity + Service + Holiday + Payment + Profit
        const totalCosts = cost + forwardingCost + activityCost + paymentCost + serviceCost + holidayCost;
        const profit = sellingPrice - totalCosts;

        return {
            productCost: cost,
            forwardingCost: forwardingCost,
            shippingCost: shippingCost,
            activityCost: activityCost,
            paymentCost: paymentCost,
            serviceCost: serviceCost,
            holidayCost: holidayCost,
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

        const cost = Math.round(isDiscount ? discountCost : productCost);
        const serviceCost = Math.round(enableServiceFee ? sellingPrice * (serviceFee / 100) : 0);

        // 使用剩餘法計算利潤
        const totalCosts = cost + forwardingCost + serviceCost;
        const profit = sellingPrice - totalCosts;

        return {
            productCost: cost,
            forwardingCost: forwardingCost,
            serviceCost: serviceCost,
            profit: profit,
            total: sellingPrice
        };
    }

    return {};
}
