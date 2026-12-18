"""
二手车数据清洗 (终极覆盖版：全量填补，纯电排量置0)
"""
import pandas as pd
import numpy as np

INPUT_FILE = "cars_2026.csv"
OUTPUT_FILE = "processed_cars_2026.csv"
CURRENT_YEAR = 2026

def main():
    print(f"1. 读取数据: {INPUT_FILE}")
    df = pd.read_csv(INPUT_FILE)
    print(f"   原始数据量: {len(df)} 条")

    # 1. 基础清洗
    df = df.dropna(subset=['price', 'original_price', 'reg_year'])
    df = df[(df['price'] > 0) & (df['original_price'] > 0)]
    df = df[df['price'] <= df['original_price'] * 1.05]
    df = df[(df['reg_year'] >= 1990) & (df['reg_year'] <= CURRENT_YEAR)]
    df = df[df['mileage_km'] <= 1000000]

    # ==========================================
    # 品牌归一化：把奇奇怪怪的名字变成标准品牌
    # ==========================================
    print("正在执行品牌归一化...")
    BRAND_MAP = {
        # 修复爬虫乱码/空格截断
        "瑞": "奇瑞", "瑞虎": "奇瑞", "奇瑞QQ": "奇瑞", "奇瑞新能源": "奇瑞",
        
        # 集团子品牌合并（吉利、长安、东风、北汽等）
        "吉利汽车": "吉利", "吉利几何": "吉利", "吉利银河": "吉利", "银河": "吉利",
        "长安汽车": "长安", "长安欧尚": "长安", "长安启源": "长安", "长安凯程": "长安",
        "东风风神": "东风", "东风风行": "东风", "东风奕派": "东风", 
        "东风小康": "东风", "东风风度": "东风", "风行": "东风", "风光": "东风",
        "北京": "北汽", "北京汽车": "北汽", "北京越野": "北汽", "北汽幻速": "北汽", 
        "北汽威旺": "北汽", "北汽新能源": "北汽", "北汽昌河": "北汽", "北汽制造": "北汽",
        "传祺": "广汽传祺", 
        
        # 新势力去后缀
        "理想汽车": "理想", "小米汽车": "小米", "零跑汽车": "零跑", "岚图汽车": "岚图",
        "哪吒汽车": "哪吒", "江汽集团": "江淮", "江淮汽车": "江淮", "瑞风": "江淮",
        "上汽大通MAXUS": "上汽大通", "智己汽车": "智己", "深蓝汽车": "深蓝", 
        "捷途山海": "捷途", "捷途纵横": "捷途", 
        "SWM斯威汽车": "斯威", "汉腾汽车": "汉腾", "猎豹汽车": "猎豹", 
        "华泰汽车": "华泰", "长城汽车": "长城",
        
        # 统一英文大写等
        "奥迪AUDI": "奥迪", "MINI": "MINI", "smart": "smart", "DS": "DS",
        "一汽大众": "大众", "上汽大众": "大众", "一汽丰田": "丰田", 
        "广汽丰田": "丰田", "东风日产": "日产", "东风本田": "本田", "广汽本田": "本田"
    }
    
    # 应用映射
    df['brand'] = df['brand'].replace(BRAND_MAP)
    
    # 强制修复特殊情况（防止品牌列为空或错乱）
    df.loc[df['name'].str.contains('瑞虎', na=False), 'brand'] = '奇瑞'
    df.loc[df['name'].str.contains('理想', na=False), 'brand'] = '理想'
    df.loc[df['name'].str.contains('问界', na=False), 'brand'] = '问界'
    df.loc[df['name'].str.contains('蔚来', na=False), 'brand'] = '蔚来'
    df.loc[df['name'].str.contains('小鹏', na=False), 'brand'] = '小鹏'

    # 2. 类型转换
    num_cols = ['mileage_km', 'engine_size', 'original_price', 'price', 'transfer_times', 
                'torque', 'horsepower', 'length_mm', 'width_mm', 'height_mm', 
                'wheelbase_mm', 'curb_weight', 'cylinders']
    for col in num_cols:
        df[col] = pd.to_numeric(df[col], errors='coerce')

    # 3. 衍生特征
    df['car_age'] = CURRENT_YEAR - df['reg_year']
    df['car_age'] = df['car_age'].apply(lambda x: max(x, 0.5))
    df['annual_mileage'] = df['mileage_km'] / df['car_age']
    df['is_ev'] = df['fuel_type'].apply(lambda x: 1 if '电' in str(x) else 0)

    # 4. 类别文本处理
    cat_cols = ['name', 'brand', 'series_model', 'city', 'gearbox', 'emission', 'air_form', 'fuel_type']
    for col in cat_cols:
        df[col] = df[col].fillna('未知').astype(str)
        
    df.loc[df['is_ev'] == 1, 'air_form'] = '无'
    df.loc[df['is_ev'] == 1, 'emission'] = '新能源'
    df['transfer_times'] = df['transfer_times'].fillna(0)

    # ==========================================
    # ★ 核心动作：填补所有物理参数（仅排量特殊处理）
    # ==========================================
    print("2. 正在强行填满所有数值空缺（车长、马力等）...")
    
    # 需要填补的列（不包含 engine_size）
    fill_cols = ['horsepower', 'torque', 'length_mm', 'width_mm', 'height_mm', 'wheelbase_mm', 'curb_weight', 'cylinders']
    
    for col in fill_cols:
        series_median = df.groupby('series_model')[col].transform('median')
        brand_median = df.groupby('brand')[col].transform('median')
        global_median = df[col].median()
        if pd.isna(global_median):
            global_median = 0
            
        # 按优先级填补：同车系 -> 同品牌 -> 全局中位数
        df[col] = df[col].fillna(series_median).fillna(brand_median).fillna(global_median)

    # 处理排量 engine_size
    # 燃油车排量缺失，用中位数填补
    engine_series_median = df.groupby('series_model')['engine_size'].transform('median')
    df['engine_size'] = df['engine_size'].fillna(engine_series_median).fillna(df['engine_size'].median())
    
    # 纯电车排量强制置为 0.0，代表无排量，前端可据此展示为 "-" 或 "纯电"
    df.loc[df['is_ev'] == 1, 'engine_size'] = 0.0

    # 5. 保存
    print(f"\n3. 最终保留数据: {len(df)} 条")
    df.to_csv(OUTPUT_FILE, index=False, encoding="utf-8-sig")
    print(f"4. 数据已保存至: {OUTPUT_FILE}")

if __name__ == "__main__":
    main()