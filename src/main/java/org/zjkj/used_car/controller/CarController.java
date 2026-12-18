
package org.zjkj.used_car.controller;

import org.zjkj.used_car.entity.Car;
import org.zjkj.used_car.repository.CarRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.bind.annotation.*;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/market")
@CrossOrigin
public class CarController {

    @Autowired
    private CarRepository carRepository;

    // ==================== 市场概览 ====================

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        Map<String, Object> result = new HashMap<>();
        result.put("total", carRepository.count());
        return result;
    }

    // ==================== 市场统计 ====================

    @GetMapping("/brand")
    @Cacheable(value = "brands", key = "'all'")
    public List<Object[]> brandStat() {
        return carRepository.statByBrand();
    }

    @GetMapping("/cars/years")
    @Cacheable(value = "years", key = "'all'")
    public List<Integer> yearList() {
        return carRepository.findDistinctYears();
    }

    @GetMapping("/city")
    public List<Object[]> cityStat() {
        return carRepository.statByCity();
    }

    @GetMapping("/year")
    public List<Object[]> yearStat() {
        return carRepository.statByYear();
    }

    @GetMapping("/gearbox")
    public List<Object[]> gearboxStat() {
        return carRepository.statByGearbox();
    }

    @GetMapping("/emission")
    public List<Object[]> emissionStat() {
        return carRepository.statByEmission();
    }

    // ==================== 车辆列表 ====================

    @GetMapping("/cars")
    public Page<Car> cars(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String years,
            @RequestParam(required = false) String brands,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String gearbox,
            @RequestParam(required = false) String emission,
            @RequestParam(required = false) String keyword) {

        // 防止非法分页参数
        page = Math.max(page, 0);
        size = Math.max(1, Math.min(size, 100));

        // ==================== 年份筛选 ====================

        List<Integer> yearList = null;

        if (years != null && !years.trim().isEmpty()) {
            yearList = Arrays.stream(years.split(","))
                    .map(String::trim)
                    .filter(value -> !value.isEmpty())
                    .filter(value -> value.matches("\\d{4}"))
                    .map(Integer::parseInt)
                    .collect(Collectors.toList());
        }

        // ==================== 品牌筛选 ====================

        List<String> brandList = null;

        if (brands != null && !brands.trim().isEmpty()) {
            brandList = Arrays.stream(brands.split(","))
                    .map(String::trim)
                    .filter(value -> !value.isEmpty())
                    .collect(Collectors.toList());

        } else if (brand != null && !brand.trim().isEmpty()) {
            brandList = List.of(brand.trim());
        }

        final List<Integer> finalYearList = yearList;
        final List<String> finalBrandList = brandList;

        final String finalCity = normalize(city);
        final String finalGearbox = normalize(gearbox);
        final String finalEmission = normalize(emission);
        final String finalKeyword = normalize(keyword);

        // ==================== 动态查询条件 ====================

        Specification<Car> spec = (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            if (finalYearList != null && !finalYearList.isEmpty()) {
                predicates.add(
                        root.get("regYear").in(finalYearList)
                );
            }

            if (finalBrandList != null && !finalBrandList.isEmpty()) {
                predicates.add(
                        root.get("brand").in(finalBrandList)
                );
            }

            if (finalCity != null) {
                predicates.add(
                        cb.equal(root.get("city"), finalCity)
                );
            }

            if (finalGearbox != null) {
                predicates.add(
                        cb.equal(root.get("gearbox"), finalGearbox)
                );
            }

            if (finalEmission != null) {
                predicates.add(
                        cb.equal(root.get("emission"), finalEmission)
                );
            }

            if (finalKeyword != null) {
                predicates.add(
                        cb.like(
                                root.get("name"),
                                "%" + finalKeyword + "%"
                        )
                );
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "id")
        );

        return carRepository.findAll(spec, pageable);
    }

    // ==================== 估价级联接口 ====================

    /**
     * 根据品牌查询车型
     */
    @GetMapping("/models")
    public List<String> modelsByBrand(
            @RequestParam String brand) {

        return carRepository.findModelsByBrand(brand);
    }

    /**
     * 根据品牌查询车系
     */
    @GetMapping("/series")
    public List<String> seriesByBrand(
            @RequestParam String brand) {

        return carRepository.findSeriesByBrand(brand);
    }

    /**
     * 根据品牌和车系查询车型
     */
    @GetMapping("/models-by-series")
    public List<String> modelsBySeries(
            @RequestParam String brand,
            @RequestParam String series) {

        return carRepository.findModelsByBrandAndSeries(
                brand,
                series
        );
    }

    /**
     * 根据品牌和车型返回车型配置
     */
    @GetMapping("/spec")
    public Map<String, Object> specByBrandModel(
            @RequestParam String brand,
            @RequestParam String model) {

        Map<String, Object> result = new HashMap<>();

        // 变速箱选项
        result.put(
                "gearboxes",
                carRepository.findGearboxOptionsByModel(brand, model)
        );

        // 燃料类型选项
        result.put(
                "fuels",
                carRepository.findFuelOptionsByModel(brand, model)
        );

        // 排放标准选项
        result.put(
                "emissions",
                carRepository.findEmissionOptionsByModel(brand, model)
        );

        // 上牌年份
        result.put(
                "regYear",
                extractYearFromModel(model)
        );

        // ==================== 平均车型参数 ====================

        List<Object[]> avgList =
                carRepository.findAvgSpecByModel(brand, model);

        if (avgList != null && !avgList.isEmpty()) {

            Object[] avg = avgList.get(0);

            if (avg != null && avg.length >= 3) {

                result.put(
                        "avgHorsepower",
                        avg[0] != null
                                ? Math.round(((Number) avg[0]).doubleValue())
                                : 110
                );

                result.put(
                        "avgTorque",
                        avg[1] != null
                                ? Math.round(((Number) avg[1]).doubleValue())
                                : 155
                );

                result.put(
                        "avgEngineSize",
                        avg[2] != null
                                ? Math.round(
                                ((Number) avg[2]).doubleValue() * 10.0
                        ) / 10.0
                                : 1.6
                );

            } else {
                putDefaultSpec(result);
            }

        } else {
            putDefaultSpec(result);
        }

        // ==================== 进气形式 ====================

        List<String> airForms =
                carRepository.findAirFormByModel(brand, model);

        result.put(
                "avgAirForm",
                airForms != null && !airForms.isEmpty()
                        ? airForms.get(0)
                        : "自然吸气"
        );

        // ==================== 新车指导价 ====================

        Double avgOriginalPrice =
                carRepository.findAvgOriginalPriceByModel(brand, model);

        result.put(
                "avgOriginalPrice",
                avgOriginalPrice != null
                        ? avgOriginalPrice
                        : 150000.0
        );

        // ==================== 表单限制 ====================

        result.put("mileageMax", 50);
        result.put("transferTimesMax", 10);

        return result;
    }

    // ==================== 私有辅助方法 ====================

    private String normalize(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private void putDefaultSpec(Map<String, Object> result) {
        result.put("avgHorsepower", 110);
        result.put("avgTorque", 155);
        result.put("avgEngineSize", 1.6);
    }

    /**
     * 从车型名称中提取年份，例如：
     * 宝马3系 2021款 320Li
     */
    private Integer extractYearFromModel(String model) {

        if (model == null) {
            return 2020;
        }

        java.util.regex.Matcher matcher =
                java.util.regex.Pattern
                        .compile("(\\d{4})\\s*款")
                        .matcher(model);

        if (matcher.find()) {
            try {
                int year = Integer.parseInt(matcher.group(1));

                if (year >= 1990 && year <= 2030) {
                    return year;
                }

            } catch (NumberFormatException ignored) {
            }
        }

        return 2020;
    }
}
