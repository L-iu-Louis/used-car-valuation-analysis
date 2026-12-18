
package org.zjkj.used_car.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class EstimateService {

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private EstimateLogService estimateLogService;

    @Value("${python.api.url}")
    private String pythonApiUrl;

    public Map<String, Object> predict(Map<String, Object> carMap) {

        // 1. 读取车辆基本信息
        String brand = getString(carMap, "brand", "");
        String city = getString(carMap, "city", "");
        String series = getString(carMap, "series", "");
        String model = getString(carMap, "model", "");

        // 优先使用前端传入的完整车型名称
        String seriesModel = getString(carMap, "series_model", "");

        if (seriesModel.isEmpty()) {
            seriesModel = !model.isEmpty() ? model : series;
        }

        if (brand.isEmpty()) {
            throw new IllegalArgumentException("请选择车辆品牌");
        }

        if (seriesModel.isEmpty()) {
            throw new IllegalArgumentException("请选择具体车型");
        }

        Integer regYear = getInteger(carMap, "reg_year", null);

        if (regYear == null) {
            throw new IllegalArgumentException("请填写车辆上牌年份");
        }

        // 2. 处理行驶里程，统一转换为公里
        double mileageKm;

        if (carMap.get("mileage_km") != null) {
            mileageKm = toDouble(carMap.get("mileage_km"), -1);
        } else if (carMap.get("mileage_wan") != null) {
            mileageKm = toDouble(carMap.get("mileage_wan"), -1) * 10000;
        } else {
            throw new IllegalArgumentException("请填写车辆行驶里程");
        }

        if (mileageKm < 0 || !Double.isFinite(mileageKm)) {
            throw new IllegalArgumentException("车辆行驶里程不正确");
        }

        // 新车指导价，单位：元
        double originalPrice = toDouble(
                carMap.get("original_price"), -1
        );

        if (originalPrice <= 0 || !Double.isFinite(originalPrice)) {
            throw new IllegalArgumentException("请填写正确的新车指导价");
        }

        // 3. 组装 Python 模型参数
        Map<String, Object> request = new HashMap<>();

        request.put("brand", brand);
        request.put("series_model", seriesModel);
        request.put("city", city.isEmpty() ? "未知" : city);
        request.put("reg_year", regYear);
        request.put("mileage_km", mileageKm);
        request.put("original_price", originalPrice);

        request.put(
                "gearbox",
                getString(carMap, "gearbox", "未知")
        );

        request.put(
                "emission",
                getString(carMap, "emission", "未知")
        );

        String fuelType = getString(
                carMap, "fuel_type", "未知"
        );

        request.put("fuel_type", fuelType);

        request.put(
                "air_form",
                getString(carMap, "air_form", "未知")
        );

        request.put(
                "engine_size",
                getNullableDouble(carMap, "engine_size")
        );

        request.put(
                "transfer_times",
                toDouble(carMap.get("transfer_times"), 0)
        );

        // 根据燃料类型识别新能源车辆
        Integer isEv = getInteger(carMap, "is_ev", null);

        if (isEv == null) {
            isEv = fuelType.contains("电") ? 1 : 0;
        }

        request.put("is_ev", isEv);

        request.put(
                "horsepower",
                getNullableDouble(carMap, "horsepower")
        );

        request.put(
                "torque",
                getNullableDouble(carMap, "torque")
        );

        request.put(
                "length_mm",
                getNullableDouble(carMap, "length_mm")
        );

        request.put(
                "width_mm",
                getNullableDouble(carMap, "width_mm")
        );

        request.put(
                "height_mm",
                getNullableDouble(carMap, "height_mm")
        );

        request.put(
                "wheelbase_mm",
                getNullableDouble(carMap, "wheelbase_mm")
        );

        request.put(
                "curb_weight",
                getNullableDouble(carMap, "curb_weight")
        );

        request.put(
                "cylinders",
                getNullableDouble(carMap, "cylinders")
        );

        // 4. 调用 Python 估价接口
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity =
                new HttpEntity<>(request, headers);

        Map<String, Object> pythonResult = restTemplate.postForObject(
                pythonApiUrl + "/predict",
                entity,
                Map.class
        );

        if (pythonResult == null || pythonResult.get("price") == null) {
            throw new RuntimeException("Python 估价接口未返回有效价格");
        }

        // 使用新的 Map 保存结果，避免直接修改 Python 返回对象
        Map<String, Object> result = new HashMap<>(pythonResult);

        // 5. 根据车辆历史性质计算折价
        String carCondition = normalizeCarCondition(
                getString(carMap, "car_condition", "normal")
        );

        double discountRate = getHistoryDiscountRate(carCondition);

        // Python 模型输出的基础估价，单位：元
        double basePrice = toDouble(result.get("price"), -1);

        if (basePrice <= 0 || !Double.isFinite(basePrice)) {
            throw new RuntimeException("Python 返回的车辆估价不正确");
        }

        // 折价金额
        double discountAmount = basePrice * discountRate;

        // 最终估价
        double finalPrice = basePrice * (1 - discountRate);

        // Python 返回的价格区间
        double basePriceLow = toDouble(
                result.get("price_low"), basePrice
        );

        double basePriceHigh = toDouble(
                result.get("price_high"), basePrice
        );

        // 防止 Python 返回异常区间
        if (!Double.isFinite(basePriceLow) || basePriceLow < 0) {
            basePriceLow = basePrice;
        }

        if (!Double.isFinite(basePriceHigh) || basePriceHigh < 0) {
            basePriceHigh = basePrice;
        }

        // 价格区间同步折价
        double finalPriceLow = basePriceLow * (1 - discountRate);
        double finalPriceHigh = basePriceHigh * (1 - discountRate);

        // 统一保留两位小数
        finalPrice = roundMoney(finalPrice);
        finalPriceLow = roundMoney(finalPriceLow);
        finalPriceHigh = roundMoney(finalPriceHigh);
        discountAmount = roundMoney(discountAmount);

        // 6. 更新返回给前端的估价结果
        result.put("base_price", roundMoney(basePrice));
        result.put("history_discount_rate", discountRate);
        result.put("history_discount_amount", discountAmount);
        result.put("car_condition", carCondition);
        result.put("car_condition_label", getConditionLabel(carCondition));

        // price 为折价后的最终估价
        result.put("price", finalPrice);
        result.put("price_low", finalPriceLow);
        result.put("price_high", finalPriceHigh);

        // 7. 保存估价历史记录
        try {
            Long userId = carMap.get("userId") != null
                    ? Long.valueOf(carMap.get("userId").toString())
                    : null;

            String username = getString(
                    carMap, "username", ""
            );

            Integer transferTimes = getInteger(
                    carMap, "transfer_times", 0
            );

            Float mileageWan = (float) (mileageKm / 10000);

            // 历史记录中的新车指导价单位为万元
            Float originalPriceWan = (float) (
                    originalPrice / 10000
            );

            // 历史记录保存折价后的最终价格
            Double price = finalPrice;
            Double priceLow = finalPriceLow;
            Double priceHigh = finalPriceHigh;

            // 优先使用 Python 模型返回的基准年份
            Integer referenceYear = getInteger(
                    result, "reference_year", null
            );

            Integer carAge = referenceYear != null
                    ? Math.max(referenceYear - regYear, 0)
                    : null;

            if (userId != null) {
                estimateLogService.save(
                        userId,
                        username,
                        brand,
                        series,
                        model,
                        city,
                        regYear,
                        mileageWan,
                        getString(carMap, "emission", ""),
                        transferTimes,
                        price,
                        priceLow,
                        priceHigh,
                        carCondition,
                        carAge,
                        originalPriceWan
                );
            }

        } catch (Exception e) {
            System.err.println(
                    "保存估价记录失败：" + e.getMessage()
            );
        }

        return result;
    }

    /**
     * 统一车辆历史性质，避免前端传入旧值或非法值
     */
    private String normalizeCarCondition(String carCondition) {
        switch (carCondition) {
            case "minor_repair":
                return "minor_repair";

            case "major_repair":
                return "major_repair";

            case "normal":
            default:
                return "normal";
        }
    }

    /**
     * 获取车辆历史性质折价比例
     *
     * 正常家用车：0%
     * 轻微维修：2%
     * 重大维修：10%
     */
    private double getHistoryDiscountRate(String carCondition) {
        switch (carCondition) {
            case "minor_repair":
                return 0.02;

            case "major_repair":
                return 0.10;

            case "normal":
            default:
                return 0.0;
        }
    }

    /**
     * 获取车辆历史性质中文名称
     */
    private String getConditionLabel(String carCondition) {
        switch (carCondition) {
            case "minor_repair":
                return "轻微维修";

            case "major_repair":
                return "重大维修";

            case "normal":
            default:
                return "正常家用车";
        }
    }

    /**
     * 金额保留两位小数
     */
    private double roundMoney(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private String getString(
            Map<String, Object> map,
            String key,
            String defaultValue
    ) {
        Object value = map.get(key);

        if (value == null) {
            return defaultValue;
        }

        String result = value.toString().trim();

        return result.isEmpty() ? defaultValue : result;
    }

    private double toDouble(
            Object value,
            double defaultValue
    ) {
        if (value == null) {
            return defaultValue;
        }

        try {
            return Double.parseDouble(value.toString());
        } catch (Exception e) {
            return defaultValue;
        }
    }

    private Integer getInteger(
            Map<String, Object> map,
            String key,
            Integer defaultValue
    ) {
        Object value = map.get(key);

        if (value == null) {
            return defaultValue;
        }

        try {
            return Integer.valueOf(value.toString());
        } catch (Exception e) {
            return defaultValue;
        }
    }

    private Double getNullableDouble(
            Map<String, Object> map,
            String key
    ) {
        Object value = map.get(key);

        if (value == null) {
            return null;
        }

        try {
            return Double.valueOf(value.toString());
        } catch (Exception e) {
            return null;
        }
    }
}
