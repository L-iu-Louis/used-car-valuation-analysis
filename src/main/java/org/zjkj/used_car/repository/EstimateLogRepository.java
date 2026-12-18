package org.zjkj.used_car.repository;

import org.zjkj.used_car.entity.EstimateLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EstimateLogRepository extends JpaRepository<EstimateLog, Long> {

    /** 按用户查记录，按时间倒序 */
    List<EstimateLog> findByUserIdOrderByCreateTimeDesc(Long userId);

    /** 删除某条记录（校验归属） */
    void deleteByIdAndUserId(Long id, Long userId);

    /** 清空某用户全部记录 */
    void deleteByUserId(Long userId);
}