package org.zjkj.used_car.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.zjkj.used_car.entity.EstimateLog;
import org.zjkj.used_car.repository.EstimateLogRepository;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class EstimateLogService {

    @Autowired
    private EstimateLogRepository estimateLogRepository;

    /** 保存记录 */
    public EstimateLog save(Long userId, String username,
                            String brand, String series, String model, String city,
                            Integer regYear, Float mileageWan, String emission, Integer transferTimes,
                            Double predictedPrice, Double priceLow, Double priceHigh, String carCondition,
                            Integer carAge, Float originalPrice) {
        EstimateLog log = new EstimateLog();
        log.setUserId(userId);
        log.setUsername(username);
        log.setBrand(brand);
        log.setSeries(series);
        log.setModel(model);
        log.setCity(city);
        log.setRegYear(regYear);
        log.setMileageWan(mileageWan);
        log.setEmission(emission);
        log.setTransferTimes(transferTimes);
        log.setPredictedPrice(predictedPrice != null ? predictedPrice.intValue() : null);
        log.setPriceLow(priceLow != null ? priceLow.intValue() : null);
        log.setPriceHigh(priceHigh != null ? priceHigh.intValue() : null);
        log.setCreateTime(LocalDateTime.now());
        log.setCarCondition(carCondition);
        log.setCarAge(carAge);
        log.setOriginalPrice(originalPrice);
        return estimateLogRepository.save(log);
    }

    /** 查询某用户全部记录 */
    public List<EstimateLog> list(Long userId) {
        return estimateLogRepository.findByUserIdOrderByCreateTimeDesc(userId);
    }

    /** 删除单条 */
    @Transactional
    public Map<String, Object> delete(Long id, Long userId) {
        Map<String, Object> result = new HashMap<>();
        estimateLogRepository.deleteByIdAndUserId(id, userId);
        result.put("success", true);
        result.put("msg", "删除成功");
        return result;
    }

    /** 清空全部 */
    @Transactional
    public Map<String, Object> clearAll(Long userId) {
        Map<String, Object> result = new HashMap<>();
        estimateLogRepository.deleteByUserId(userId);
        result.put("success", true);
        result.put("msg", "已清空");
        return result;
    }
}