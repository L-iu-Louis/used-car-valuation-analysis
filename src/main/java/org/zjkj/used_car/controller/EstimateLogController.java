package org.zjkj.used_car.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.zjkj.used_car.entity.EstimateLog;
import org.zjkj.used_car.service.EstimateLogService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/estimate-log")
@CrossOrigin
public class EstimateLogController {

    @Autowired
    private EstimateLogService estimateLogService;

    /** 查询某用户全部记录 */
    @GetMapping("/list")
    public List<EstimateLog> list(@RequestParam Long userId) {
        return estimateLogService.list(userId);
    }

    /** 删除单条 */
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, @RequestParam Long userId) {
        return estimateLogService.delete(id, userId);
    }

    /** 清空全部 */
    @DeleteMapping("/clear")
    public Map<String, Object> clear(@RequestParam Long userId) {
        return estimateLogService.clearAll(userId);
    }
}