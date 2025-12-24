import { ref } from 'vue';

const STORAGE_KEY = 'pricing_calculator_history';

export function useStorage() {
    const history = ref([]);

    // 載入歷史記錄
    const loadHistory = () => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                history.value = JSON.parse(data);
            }
        } catch (error) {
            console.error('載入歷史記錄失敗：', error);
            history.value = [];
        }
    };

    // 儲存計算結果
    const saveCalculation = (data) => {
        try {
            const newRecord = {
                id: Date.now(),
                timestamp: new Date().toLocaleString('zh-TW'),
                ...data
            };

            history.value.unshift(newRecord);

            // 限制最多保留 50 筆記錄
            if (history.value.length > 50) {
                history.value = history.value.slice(0, 50);
            }

            localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value));

            return true;
        } catch (error) {
            console.error('儲存失敗：', error);
            return false;
        }
    };

    // 刪除單筆記錄
    const deleteRecord = (id) => {
        try {
            history.value = history.value.filter(record => record.id !== id);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value));
            return true;
        } catch (error) {
            console.error('刪除失敗：', error);
            return false;
        }
    };

    // 更新單筆記錄
    const updateRecord = (id, data) => {
        try {
            const index = history.value.findIndex(record => record.id === id);
            if (index !== -1) {
                // 更新記錄，保留原 ID 和時間戳
                history.value[index] = {
                    ...history.value[index],
                    ...data,
                    timestamp: new Date().toLocaleString('zh-TW')
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value));
                return true;
            }
            return false;
        } catch (error) {
            console.error('更新失敗：', error);
            return false;
        }
    };

    // 清除所有記錄
    const clearHistory = () => {
        try {
            history.value = [];
            localStorage.removeItem(STORAGE_KEY);
            return true;
        } catch (error) {
            console.error('清除失敗：', error);
            return false;
        }
    };

    // 初始載入
    loadHistory();

    return {
        history,
        saveCalculation,
        updateRecord,
        deleteRecord,
        clearHistory,
        loadHistory
    };
}

