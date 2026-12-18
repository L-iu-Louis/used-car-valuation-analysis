
package org.zjkj.used_car.repository;

import org.zjkj.used_car.entity.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CarRepository extends
        JpaRepository<Car, Integer>,
        JpaSpecificationExecutor<Car> {

    // ==================== 市场统计 ====================

    @Query("""
            SELECT c.brand, COUNT(c), AVG(c.price)
            FROM Car c
            GROUP BY c.brand
            ORDER BY COUNT(c) DESC
            """)
    List<Object[]> statByBrand();

    @Query("""
            SELECT c.city, COUNT(c)
            FROM Car c
            WHERE c.city IS NOT NULL
            GROUP BY c.city
            ORDER BY COUNT(c) DESC
            """)
    List<Object[]> statByCity();

    @Query("""
            SELECT c.regYear, COUNT(c), AVG(c.price)
            FROM Car c
            WHERE c.regYear IS NOT NULL
            GROUP BY c.regYear
            ORDER BY c.regYear DESC
            """)
    List<Object[]> statByYear();

    @Query("""
            SELECT c.gearbox, COUNT(c)
            FROM Car c
            WHERE c.gearbox IS NOT NULL
            GROUP BY c.gearbox
            ORDER BY COUNT(c) DESC
            """)
    List<Object[]> statByGearbox();

    @Query("""
            SELECT c.emission, COUNT(c), AVG(c.price)
            FROM Car c
            WHERE c.emission IS NOT NULL
            GROUP BY c.emission
            ORDER BY COUNT(c) DESC
            """)
    List<Object[]> statByEmission();

    @Query("""
            SELECT DISTINCT c.regYear
            FROM Car c
            WHERE c.regYear IS NOT NULL
            ORDER BY c.regYear DESC
            """)
    List<Integer> findDistinctYears();

    // ==================== 估价级联查询 ====================

    /**
     * 根据品牌查询车型名称
     */
    @Query("""
            SELECT DISTINCT c.name
            FROM Car c
            WHERE c.brand = :brand
              AND c.name IS NOT NULL
            ORDER BY c.name
            """)
    List<String> findModelsByBrand(@Param("brand") String brand);

    /**
     * 根据品牌查询数据库中真实存在的车系
     */
    @Query("""
            SELECT DISTINCT c.seriesModel
            FROM Car c
            WHERE c.brand = :brand
              AND c.seriesModel IS NOT NULL
              AND c.seriesModel <> ''
            ORDER BY c.seriesModel
            """)
    List<String> findSeriesByBrand(@Param("brand") String brand);

    /**
     * 根据品牌和车系查询车型
     */
    @Query("""
            SELECT DISTINCT c.name
            FROM Car c
            WHERE c.brand = :brand
              AND c.seriesModel = :series
              AND c.name IS NOT NULL
            ORDER BY c.name
            """)
    List<String> findModelsByBrandAndSeries(
            @Param("brand") String brand,
            @Param("series") String series
    );

    /**
     * 根据品牌和车型查询变速箱选项
     */
    @Query("""
            SELECT DISTINCT c.gearbox
            FROM Car c
            WHERE c.brand = :brand
              AND c.name = :model
              AND c.gearbox IS NOT NULL
            ORDER BY c.gearbox
            """)
    List<String> findGearboxOptionsByModel(
            @Param("brand") String brand,
            @Param("model") String model
    );

    /**
     * 根据品牌和车型查询燃料类型
     */
    @Query("""
            SELECT DISTINCT c.fuelType
            FROM Car c
            WHERE c.brand = :brand
              AND c.name = :model
              AND c.fuelType IS NOT NULL
            ORDER BY c.fuelType
            """)
    List<String> findFuelOptionsByModel(
            @Param("brand") String brand,
            @Param("model") String model
    );

    /**
     * 根据品牌和车型查询排放标准
     */
    @Query("""
            SELECT DISTINCT c.emission
            FROM Car c
            WHERE c.brand = :brand
              AND c.name = :model
              AND c.emission IS NOT NULL
            ORDER BY c.emission
            """)
    List<String> findEmissionOptionsByModel(
            @Param("brand") String brand,
            @Param("model") String model
    );

    /**
     * 查询车型平均马力、扭矩和排量
     */
    @Query("""
            SELECT AVG(c.horsepower), AVG(c.torque), AVG(c.engineSize)
            FROM Car c
            WHERE c.brand = :brand
              AND c.name = :model
            """)
    List<Object[]> findAvgSpecByModel(
            @Param("brand") String brand,
            @Param("model") String model
    );

    /**
     * 查询车型进气形式
     */
    @Query("""
            SELECT DISTINCT c.airForm
            FROM Car c
            WHERE c.brand = :brand
              AND c.name = :model
              AND c.airForm IS NOT NULL
            ORDER BY c.airForm
            """)
    List<String> findAirFormByModel(
            @Param("brand") String brand,
            @Param("model") String model
    );

    /**
     * 查询车型平均新车指导价
     */
    @Query("""
            SELECT AVG(c.originalPrice)
            FROM Car c
            WHERE c.brand = :brand
              AND c.name = :model
            """)
    Double findAvgOriginalPriceByModel(
            @Param("brand") String brand,
            @Param("model") String model
    );
}
