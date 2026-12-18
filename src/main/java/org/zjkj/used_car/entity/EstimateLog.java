package org.zjkj.used_car.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "estimate_log")
public class EstimateLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 50)
    private String username;

    @Column(length = 50)
    private String brand;

    @Column(length = 100)
    private String series;

    @Column(length = 200)
    private String model;

    @Column(length = 50)
    private String city;

    @Column(name = "reg_year")
    private Integer regYear;

    @Column(name = "mileage_wan")
    private Float mileageWan;

    @Column(length = 20)
    private String emission;

    @Column(name = "transfer_times")
    private Integer transferTimes;

    @Column(name = "predicted_price")
    private int predictedPrice;

    @Column(name = "price_low")
    private int priceLow;

    @Column(name = "price_high")
    private int priceHigh;

    @Column(name = "create_time")
    private LocalDateTime createTime;

    @Column(name = "car_condition", length = 20)
    private String carCondition;

    @Column(name = "car_age")
    private Integer carAge;

    @Column(name = "original_price")
    private Float originalPrice;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getSeries() {
        return series;
    }

    public void setSeries(String series) {
        this.series = series;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Integer getRegYear() {
        return regYear;
    }

    public void setRegYear(Integer regYear) {
        this.regYear = regYear;
    }

    public Float getMileageWan() {
        return mileageWan;
    }

    public void setMileageWan(Float mileageWan) {
        this.mileageWan = mileageWan;
    }

    public String getEmission() {
        return emission;
    }

    public void setEmission(String emission) {
        this.emission = emission;
    }

    public Integer getTransferTimes() {
        return transferTimes;
    }

    public void setTransferTimes(Integer transferTimes) {
        this.transferTimes = transferTimes;
    }

    public int getPredictedPrice() {
        return predictedPrice;
    }

    public void setPredictedPrice(int predictedPrice) {
        this.predictedPrice = predictedPrice;
    }

    public int getPriceLow() {
        return priceLow;
    }

    public void setPriceLow(int priceLow) {
        this.priceLow = priceLow;
    }

    public int getPriceHigh() {
        return priceHigh;
    }

    public void setPriceHigh(int priceHigh) {
        this.priceHigh = priceHigh;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }

    public String getCarCondition() {
        return carCondition;
    }

    public void setCarCondition(String carCondition) {
        this.carCondition = carCondition;
    }

    public Integer getCarAge() {
        return carAge;
    }

    public void setCarAge(Integer carAge) {
        this.carAge = carAge;
    }

    public Float getOriginalPrice() {
        return originalPrice;
    }

    public void setOriginalPrice(Float originalPrice) {
        this.originalPrice = originalPrice;
    }
}