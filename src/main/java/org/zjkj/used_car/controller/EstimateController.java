package org.zjkj.used_car.controller;

import org.zjkj.used_car.service.EstimateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/estimate")
@CrossOrigin
public class EstimateController {

    @Autowired
    private EstimateService estimateService;

    /**
     * 估价接口
     * 请求体示例：
     *
     * {
     *   "brand": 6,
     *   "model": 30,
     *   "bodyType": 1,
     *   "fuelType": 0,
     *   "gearbox": 0,
     *   "regionCode": 1046,
     *   "seller": 0,
     *   "power": 60,
     *   "kilometer": 12.5,
     *   "not_repaired_damage": 0,
     *   "reg_year": 2004,
     *   "reg_month": 4
     * }
     */
    @PostMapping
    public Map<String, Object> estimate(@RequestBody Map<String, Object> car) {
        return estimateService.predict(car);
    }
}