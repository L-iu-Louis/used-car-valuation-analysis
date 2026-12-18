
package org.zjkj.used_car.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "car")
public class Car {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String city;

    private String brand;

    private String name;

    @Column(name = "series_model")
    private String seriesModel;

    @Column(name = "reg_year")
    private Integer regYear;

    @Column(name = "car_age")
    private Integer carAge;

    @Column(name = "mileage_km")
    private Float mileageKm;

    @Column(name = "annual_mileage")
    private Float annualMileage;

    @Column(name = "engine_size")
    private Float engineSize;

    @Column(name = "is_ev")
    private Integer isEv;

    private String gearbox;

    @Column(name = "original_price")
    private Float originalPrice;

    private Float price;

    private String emission;

    @Column(name = "transfer_times")
    private Integer transferTimes;

    @Column(name = "length_mm")
    private Float lengthMm;

    @Column(name = "width_mm")
    private Float widthMm;

    @Column(name = "height_mm")
    private Float heightMm;

    @Column(name = "wheelbase_mm")
    private Float wheelbaseMm;

    @Column(name = "curb_weight")
    private Float curbWeight;

    public String getAirForm() {
        return airForm;
    }

    public void setAirForm(String airForm) {
        this.airForm = airForm;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSeriesModel() {
        return seriesModel;
    }

    public void setSeriesModel(String seriesModel) {
        this.seriesModel = seriesModel;
    }

    public Integer getRegYear() {
        return regYear;
    }

    public void setRegYear(Integer regYear) {
        this.regYear = regYear;
    }

    public Integer getCarAge() {
        return carAge;
    }

    public void setCarAge(Integer carAge) {
        this.carAge = carAge;
    }

    public Float getMileageKm() {
        return mileageKm;
    }

    public void setMileageKm(Float mileageKm) {
        this.mileageKm = mileageKm;
    }

    public Float getAnnualMileage() {
        return annualMileage;
    }

    public void setAnnualMileage(Float annualMileage) {
        this.annualMileage = annualMileage;
    }

    public Float getEngineSize() {
        return engineSize;
    }

    public void setEngineSize(Float engineSize) {
        this.engineSize = engineSize;
    }

    public Integer getIsEv() {
        return isEv;
    }

    public void setIsEv(Integer isEv) {
        this.isEv = isEv;
    }

    public String getGearbox() {
        return gearbox;
    }

    public void setGearbox(String gearbox) {
        this.gearbox = gearbox;
    }

    public Float getOriginalPrice() {
        return originalPrice;
    }

    public void setOriginalPrice(Float originalPrice) {
        this.originalPrice = originalPrice;
    }

    public Float getPrice() {
        return price;
    }

    public void setPrice(Float price) {
        this.price = price;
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

    public Float getLengthMm() {
        return lengthMm;
    }

    public void setLengthMm(Float lengthMm) {
        this.lengthMm = lengthMm;
    }

    public Float getWidthMm() {
        return widthMm;
    }

    public void setWidthMm(Float widthMm) {
        this.widthMm = widthMm;
    }

    public Float getHeightMm() {
        return heightMm;
    }

    public void setHeightMm(Float heightMm) {
        this.heightMm = heightMm;
    }

    public Float getWheelbaseMm() {
        return wheelbaseMm;
    }

    public void setWheelbaseMm(Float wheelbaseMm) {
        this.wheelbaseMm = wheelbaseMm;
    }

    public Float getCurbWeight() {
        return curbWeight;
    }

    public void setCurbWeight(Float curbWeight) {
        this.curbWeight = curbWeight;
    }

    public Integer getCylinders() {
        return cylinders;
    }

    public void setCylinders(Integer cylinders) {
        this.cylinders = cylinders;
    }

    public Float getHorsepower() {
        return horsepower;
    }

    public void setHorsepower(Float horsepower) {
        this.horsepower = horsepower;
    }

    public Float getTorque() {
        return torque;
    }

    public void setTorque(Float torque) {
        this.torque = torque;
    }

    public String getFuelType() {
        return fuelType;
    }

    public void setFuelType(String fuelType) {
        this.fuelType = fuelType;
    }

    @Column(name = "air_form")
    private String airForm;

    private Integer cylinders;

    private Float horsepower;

    private Float torque;

    @Column(name = "fuel_type")
    private String fuelType;
}
