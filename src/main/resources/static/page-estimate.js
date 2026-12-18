window.Pages = window.Pages || {};

window.Pages.Estimate = {
    name: 'Estimate',

    template: `
        <div class="estimate-page">
            <div class="page-header">
                <h1>车辆估价</h1>
                <p>选择您的车辆信息，系统自动估算价格</p>
            </div>

            <div class="estimate-card">
                <div class="section-title">车辆信息</div>

                <div class="form-row">
                    <div class="form-group">
                        <label>品牌 <span class="required">*</span></label>

                        <div class="searchable-select" @click.stop>
                            <input
                                type="text"
                                v-model="brandInput"
                                :placeholder="form.brand || '搜索或选择品牌'"
                                @focus="onBrandFocus"
                                @input="onBrandInput"
                                @blur="onBrandBlur"
                            />

                            <span class="arrow">▼</span>

                            <div class="dropdown" v-show="brandOpen">
                                <div v-if="filteredBrands.length === 0" class="empty">
                                    没有匹配的品牌
                                </div>

                                <div
                                    v-for="b in filteredBrands"
                                    :key="b"
                                    class="option"
                                    :class="{ selected: b === form.brand }"
                                    @mousedown.prevent="selectBrand(b)"
                                >
                                    <img
                                        v-if="logoUrl(b)"
                                        :src="logoUrl(b)"
                                        class="brand-logo-option"
                                        @error="e => e.target.style.visibility = 'hidden'"
                                    />

                                    <span
                                        v-else
                                        class="brand-logo-placeholder"
                                    ></span>

                                    <span class="brand-name">{{ b }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>车系 <span class="required">*</span></label>

                        <select
                            v-model="form.series"
                            @change="onSeriesChange"
                            :disabled="!form.brand"
                        >
                            <option value="">请选择车系</option>

                            <option
                                v-for="s in seriesOptions"
                                :key="s"
                                :value="s"
                            >
                                {{ s }}
                            </option>
                        </select>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label>具体车型 <span class="required">*</span></label>

                        <select
                            v-model="form.model"
                            @change="onModelChange"
                            :disabled="!form.series"
                        >
                            <option value="">请选择车型</option>

                            <option
                                v-for="m in modelOptions"
                                :key="m"
                                :value="m"
                            >
                                {{ m }}
                            </option>
                        </select>
                    </div>

                    <div class="form-group"></div>
                </div>

                <template v-if="specLoaded">
                    <div class="section-title">车辆配置</div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>变速箱</label>
                            <div class="static-info">
                                {{ form.gearbox || '未知' }}
                            </div>
                        </div>

                        <div class="form-group">
                            <label>排放标准 <span class="required">*</span></label>
                            <div class="static-info">
                                {{ form.emission || '未知' }}
                            </div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>燃料类型</label>
                            <div class="static-info">
                                {{ form.fuelType || '未知' }}
                            </div>
                        </div>

                        <div class="form-group">
                            <label>排量（L）</label>
                            <div class="static-info">
                                {{ form.engineSize ?? '未知' }}
                            </div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>首次上牌年份 <span class="required">*</span></label>

                            <input
                                type="number"
                                step="1"
                                min="1990"
                                :max="currentYear"
                                v-model.number="form.regYear"
                                :class="{ 'input-error': errors.regYear }"
                                placeholder="如 2018"
                            />

                            <div v-if="errors.regYear" class="error-tip">
                                {{ errors.regYear }}
                            </div>

                            <div
                                v-else-if="form.modelYear"
                                style="font-size:12px;color:#909399;margin-top:4px;"
                            >
                                该车型为 {{ form.modelYear }} 款，首次上牌年份应在
                                {{ form.modelYear }}—{{ currentYear }} 年之间
                            </div>

                            <div
                                v-else
                                style="font-size:12px;color:#909399;margin-top:4px;"
                            >
                                请填写车辆实际首次登记的年份，范围为
                                1990—{{ currentYear }} 年
                            </div>
                        </div>

                        <div class="form-group">
                            <label>新车指导价（万元） <span class="required">*</span></label>

                            <input
                                type="number"
                                step="0.1"
                                min="0.1"
                                max="1000"
                                v-model.number="form.originalPriceWan"
                                placeholder="如 15"
                            />

                            <div
                                style="font-size:12px;color:#909399;margin-top:4px;"
                            >
                                请以对应车型、款式的官方新车指导价为准。
                            </div>
                        </div>
                    </div>
                </template>

                <template v-if="specLoaded">
                    <div class="section-title">使用情况</div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>所在城市 <span class="required">*</span></label>

                            <div class="searchable-select" @click.stop>
                                <input
                                    type="text"
                                    v-model="cityInput"
                                    :placeholder="form.city || '搜索或输入城市'"
                                    @focus="onCityFocus"
                                    @input="onCityInput"
                                    @blur="onCityBlur"
                                />

                                <span class="arrow">▼</span>

                                <div class="dropdown" v-show="cityOpen">
                                    <div
                                        v-if="filteredCities.length === 0"
                                        class="empty"
                                    >
                                        没有匹配的城市
                                    </div>

                                    <div
                                        v-for="c in filteredCities"
                                        :key="c"
                                        class="option"
                                        :class="{ selected: c === form.city }"
                                        @mousedown.prevent="selectCity(c)"
                                    >
                                        <span class="brand-name">{{ c }}</span>
                                    </div>

                                    <div
                                        v-if="
                                            cityInput.trim() &&
                                            !normalizedCities.includes(cityInput.trim())
                                        "
                                        class="option"
                                        @mousedown.prevent="selectCity(cityInput.trim())"
                                    >
                                        <span class="brand-name">
                                            使用输入城市：{{ cityInput.trim() }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label>行驶里程（万公里） <span class="required">*</span></label>

                            <input
                                type="number"
                                step="0.1"
                                min="0"
                                max="50"
                                v-model.number="form.mileageWan"
                                :class="{ 'input-error': errors.mileage }"
                                placeholder="如 5.0"
                            />

                            <div v-if="errors.mileage" class="error-tip">
                                {{ errors.mileage }}
                            </div>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>过户次数 <span class="required">*</span></label>

                            <input
                                type="number"
                                step="1"
                                min="0"
                                max="20"
                                v-model.number="form.transferTimes"
                                :class="{ 'input-error': errors.transferTimes }"
                                placeholder="如 1"
                            />

                            <div v-if="errors.transferTimes" class="error-tip">
                                {{ errors.transferTimes }}
                            </div>
                        </div>

                        <div class="form-group">
                            <label>车辆历史性质 <span class="required">*</span></label>

                            <select v-model="form.carCondition">
                                <option value="normal">
                                    正常家用车
                                </option>

                                <option value="minor_repair">
                                    轻微维修
                                </option>

                                <option value="major_repair">
                                    重大维修
                                </option>
                            </select>

                            <div
                                style="font-size:12px;color:#909399;margin-top:5px;"
                            >
                                请根据车辆实际维修情况选择。
                            </div>
                        </div>
                    </div>
                </template>

                <div class="btn-wrap" v-if="specLoaded">
                    <button
                        class="btn-primary"
                        @click="estimate"
                        :disabled="loading"
                    >
                        {{ loading ? '估价中...' : '开始估价' }}
                    </button>
                </div>
            </div>

            <!-- 估价结果弹窗 -->
            <div
                class="modal-mask"
                v-if="showResultModal"
                @click.self="closeModal"
            >
                <div class="modal">
                    <div v-if="loading" style="padding:30px 0;">
                        <div class="loading-spinner"></div>

                        <div style="margin-top:16px;color:#909399;">
                            模型计算中...
                        </div>
                    </div>

                    <div v-else-if="result">
                        <div class="modal-title">车辆估价结果</div>

                        <div
                            style="font-size:13px;color:#909399;margin-bottom:12px;"
                        >
                            估价模型：
                            {{
                                result.model_name ||
                                result.model_version ||
                                result.model ||
                                '车辆估价模型'
                            }}
                        </div>

                        <div class="modal-price">
                            <small>¥</small>
                            {{ Math.round(Number(result.price)).toLocaleString() }}
                        </div>

                        <div
                            style="
                                margin-top:16px;
                                padding:14px 18px;
                                background:#f5f7fa;
                                border-radius:8px;
                                color:#606266;
                                font-size:14px;
                                line-height:1.8;
                            "
                        >
                            <div>
                                价格下限：
                                <strong style="color:#303133;">
                                    ¥{{ Math.round(Number(result.price_low ?? result.price)).toLocaleString() }}
                                </strong>
                            </div>

                            <div>
                                价格上限：
                                <strong style="color:#303133;">
                                    ¥{{ Math.round(Number(result.price_high ?? result.price)).toLocaleString() }}
                                </strong>
                            </div>
                        </div>

                        <div class="modal-note">
                            以上为系统综合车辆信息得出的预估价格
                        </div>

                        <button class="modal-btn" @click="closeModal">
                            确定
                        </button>
                    </div>

                    <div v-else>
                        <div style="color:#f56c6c;margin-bottom:16px;">
                            {{ errorMsg }}
                        </div>

                        <button
                            class="modal-btn close"
                            @click="closeModal"
                        >
                            关闭
                        </button>
                    </div>
                </div>
            </div>

            <!-- 表单验证弹窗 -->
            <div
                class="modal-mask"
                v-if="showValidateModal"
                @click.self="showValidateModal = false"
            >
                <div class="modal">
                    <div style="color:#606266;margin-bottom:24px;">
                        {{ validateMsg }}
                    </div>

                    <button
                        class="modal-btn"
                        @click="showValidateModal = false"
                    >
                        好的
                    </button>
                </div>
            </div>
        </div>
    `,

    setup() {
        const {
            ref,
            reactive,
            computed,
            onMounted,
            onUnmounted
        } = Vue;

        const { logoUrl } = window.Utils;

        const currentYear = new Date().getFullYear();

        const brandOptions = ref([]);
        const brandInput = ref('');
        const brandOpen = ref(false);

        const seriesOptions = ref([]);
        const modelOptions = ref([]);
        const cityOptions = ref([]);

        const cityInput = ref('');
        const cityOpen = ref(false);

        const avgOriginalPrice = ref(0);

        const filteredBrands = computed(() => {
            const keyword = (brandInput.value || '').trim();

            if (!keyword) {
                return brandOptions.value.slice(0, 100);
            }

            return brandOptions.value
                .filter(b => String(b).includes(keyword))
                .slice(0, 100);
        });

        const normalizedCities = computed(() => {
            return cityOptions.value
                .map(c => Array.isArray(c) ? c[0] : c)
                .filter(c => c != null)
                .map(c => String(c).trim())
                .filter(c => c.length > 0);
        });

        const filteredCities = computed(() => {
            const keyword = (cityInput.value || '').trim();

            if (!keyword) {
                return normalizedCities.value.slice(0, 100);
            }

            return normalizedCities.value
                .filter(c => c.includes(keyword))
                .slice(0, 100);
        });

        const form = reactive({
            brand: '',
            series: '',
            model: '',

            modelYear: null,
            regYear: null,

            city: '',
            emission: '',

            mileageWan: null,
            transferTimes: null,

            gearbox: '',
            fuelType: '',
            airForm: '',

            engineSize: null,
            horsepower: null,
            torque: null,

            carCondition: 'normal',

            originalPriceWan: null
        });

        const spec = reactive({
            mileageMax: 50,
            transferTimesMax: 20
        });

        const specLoaded = ref(false);
        const loading = ref(false);

        const result = ref(null);
        const errorMsg = ref('');

        const showResultModal = ref(false);
        const showValidateModal = ref(false);

        const validateMsg = ref('');

        const errors = reactive({
            regYear: '',
            mileage: '',
            transferTimes: ''
        });

        // =========================
        // 品牌搜索
        // =========================

        function onBrandFocus() {
            brandOpen.value = true;
            brandInput.value = '';
        }

        function onBrandInput() {
            brandOpen.value = true;
        }

        function onBrandBlur() {
            setTimeout(() => {
                brandOpen.value = false;

                if (brandInput.value.trim()) {
                    const matched = brandOptions.value.find(
                        b => b === brandInput.value.trim()
                    );

                    if (!matched) {
                        brandInput.value = '';
                    }
                }
            }, 200);
        }

        function selectBrand(brand) {
            brandInput.value = '';
            brandOpen.value = false;

            // 再次选择当前品牌时不清空已经填写的信息。
            if (brand === form.brand) {
                return;
            }

            form.brand = brand;
            onBrandChange();
        }

        // =========================
        // 城市搜索和手动输入
        // =========================

        function onCityFocus() {
            cityOpen.value = true;
            cityInput.value = '';
        }

        function onCityInput() {
            cityOpen.value = true;
        }

        function onCityBlur() {
            setTimeout(() => {
                cityOpen.value = false;

                const value = cityInput.value.trim();

                if (value) {
                    form.city = value;
                }

                cityInput.value = '';
            }, 200);
        }

        function selectCity(city) {
            const value = String(city || '').trim();

            if (!value) {
                return;
            }

            form.city = value;
            cityInput.value = '';
            cityOpen.value = false;
        }

        function onDocClick() {
            brandOpen.value = false;
            cityOpen.value = false;
        }

        // =========================
        // 切换车辆时清空上一辆车的输入信息
        // =========================

        function resetVehicleInputs() {
            // 清空车辆配置
            form.modelYear = null;
            form.regYear = null;
            form.gearbox = '';
            form.fuelType = '';
            form.emission = '';
            form.airForm = '';
            form.engineSize = null;
            form.horsepower = null;
            form.torque = null;

            // 清空用户填写的车辆使用信息
            form.city = '';
            form.mileageWan = null;
            form.transferTimes = null;
            form.carCondition = 'normal';
            form.originalPriceWan = null;

            // 清理城市搜索框
            cityInput.value = '';
            cityOpen.value = false;

            // 清理校验提示
            errors.regYear = '';
            errors.mileage = '';
            errors.transferTimes = '';
            validateMsg.value = '';
            showValidateModal.value = false;

            // 清理上一次估价结果
            result.value = null;
            errorMsg.value = '';
            showResultModal.value = false;
            loading.value = false;

            specLoaded.value = false;
            avgOriginalPrice.value = 0;
        }

        // =========================
        // 品牌 -> 车系
        // =========================

        async function onBrandChange() {
            form.series = '';
            form.model = '';

            resetVehicleInputs();

            seriesOptions.value = [];
            modelOptions.value = [];

            if (!form.brand) {
                return;
            }

            try {
                const response = await fetch(
                    '/api/market/series?brand=' +
                    encodeURIComponent(form.brand)
                );

                if (!response.ok) {
                    throw new Error('获取车系失败');
                }

                seriesOptions.value = await response.json();
            } catch (e) {
                console.error(e);
            }
        }

        // =========================
        // 车系 -> 车型
        // =========================

        async function onSeriesChange() {
            form.model = '';

            resetVehicleInputs();

            modelOptions.value = [];

            if (!form.series) {
                return;
            }

            try {
                const url =
                    '/api/market/models-by-series?brand=' +
                    encodeURIComponent(form.brand) +
                    '&series=' +
                    encodeURIComponent(form.series);

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error('获取车型失败');
                }

                modelOptions.value = await response.json();
            } catch (e) {
                console.error(e);
            }
        }

        function toNullableNumber(value) {
            if (
                value === null ||
                value === undefined ||
                value === ''
            ) {
                return null;
            }

            const number = Number(value);

            return Number.isFinite(number) ? number : null;
        }

        // =========================
        // 车型 -> 车辆配置
        // =========================

        async function onModelChange() {
            // 更换具体车型时，清除上一款车型对应的信息。
            resetVehicleInputs();

            if (!form.model) {
                return;
            }

            try {
                const url =
                    '/api/market/spec?brand=' +
                    encodeURIComponent(form.brand) +
                    '&model=' +
                    encodeURIComponent(form.model);

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error('获取车辆配置失败');
                }

                const res = await response.json();

                form.gearbox = (res.gearboxes || [])[0] || '';
                form.fuelType = (res.fuels || [])[0] || '';

                form.emission =
                    res.emissions && res.emissions.length > 0
                        ? res.emissions[0]
                        : '';

                // 车型款型年份，不是首次上牌年份
                form.modelYear = toNullableNumber(res.regYear);

                form.regYear = null;

                form.engineSize = toNullableNumber(
                    res.avgEngineSize
                );

                form.horsepower = toNullableNumber(
                    res.avgHorsepower
                );

                form.torque = toNullableNumber(
                    res.avgTorque
                );

                form.airForm = res.avgAirForm || '';

                avgOriginalPrice.value =
                    toNullableNumber(res.avgOriginalPrice) || 0;

                spec.mileageMax = 50;
                spec.transferTimesMax = 20;

                specLoaded.value = true;
            } catch (e) {
                console.error(e);

                validateMsg.value =
                    '获取车辆配置失败，请重新选择车型。';

                showValidateModal.value = true;
            }
        }

        // =========================
        // 估价
        // =========================

        async function estimate() {
            const { isLoggedIn } = window.Utils;

            if (!isLoggedIn()) {
                sessionStorage.setItem(
                    'redirectAfterLogin',
                    JSON.stringify({
                        from: '/estimate',
                        formData: {
                            brand: form.brand,
                            series: form.series,
                            model: form.model,
                            regYear: form.regYear,
                            city: form.city,
                            mileageWan: form.mileageWan,
                            transferTimes: form.transferTimes,
                            carCondition: form.carCondition,
                            originalPriceWan: form.originalPriceWan
                        }
                    })
                );

                window.location.hash = '#/login';
                return;
            }

            errors.regYear = '';
            errors.mileage = '';
            errors.transferTimes = '';
            validateMsg.value = '';

            const missing = [];

            if (!form.brand) missing.push('品牌');
            if (!form.series) missing.push('车系');
            if (!form.model) missing.push('具体车型');
            if (!form.city) missing.push('所在城市');
            if (!form.emission) missing.push('排放标准');

            if (
                form.regYear === null ||
                form.regYear === ''
            ) {
                missing.push('首次上牌年份');
            }

            if (
                form.mileageWan === null ||
                form.mileageWan === ''
            ) {
                missing.push('行驶里程');
            }

            if (
                form.transferTimes === null ||
                form.transferTimes === ''
            ) {
                missing.push('过户次数');
            }

            if (
                form.originalPriceWan === null ||
                form.originalPriceWan === ''
            ) {
                missing.push('新车指导价');
            }

            if (missing.length > 0) {
                validateMsg.value =
                    '请填写以下必填项：' + missing.join('、');

                showValidateModal.value = true;
                return;
            }

            // 首次上牌年份验证
            if (
                !Number.isInteger(form.regYear) ||
                form.regYear < 1990 ||
                form.regYear > currentYear
            ) {
                errors.regYear =
                    '首次上牌年份必须为 1990—' +
                    currentYear +
                    ' 年之间的整数';

                validateMsg.value = errors.regYear;
                showValidateModal.value = true;
                return;
            }

            // 上牌年份不能早于车型款型年份
            if (
                form.modelYear !== null &&
                form.regYear < form.modelYear
            ) {
                errors.regYear =
                    '首次上牌年份不能早于该车型的款型年份 ' +
                    form.modelYear +
                    ' 年';

                validateMsg.value = errors.regYear;
                showValidateModal.value = true;
                return;
            }

            // 新车指导价验证
            if (
                !Number.isFinite(form.originalPriceWan) ||
                form.originalPriceWan < 0.1 ||
                form.originalPriceWan > 1000
            ) {
                validateMsg.value =
                    '新车指导价应在 0.1—1000 万元之间';

                showValidateModal.value = true;
                return;
            }

            // 行驶里程验证
            if (
                !Number.isFinite(form.mileageWan) ||
                form.mileageWan < 0 ||
                form.mileageWan > spec.mileageMax
            ) {
                errors.mileage =
                    '行驶里程应在 0—' +
                    spec.mileageMax +
                    ' 万公里之间';

                validateMsg.value = errors.mileage;
                showValidateModal.value = true;
                return;
            }

            // 过户次数验证
            if (
                !Number.isInteger(form.transferTimes) ||
                form.transferTimes < 0 ||
                form.transferTimes > spec.transferTimesMax
            ) {
                errors.transferTimes =
                    '过户次数应为 0—' +
                    spec.transferTimesMax +
                    ' 之间的整数';

                validateMsg.value = errors.transferTimes;
                showValidateModal.value = true;
                return;
            }

            // 车辆历史性质验证
            const validConditions = [
                'normal',
                'minor_repair',
                'major_repair'
            ];

            if (!validConditions.includes(form.carCondition)) {
                validateMsg.value =
                    '请选择正确的车辆历史性质';

                showValidateModal.value = true;
                return;
            }

            loading.value = true;
            result.value = null;
            errorMsg.value = '';
            showResultModal.value = true;

            const user = window.Utils.getUser() || {};

            const payload = {
                userId: user.userId,
                username: user.username,

                brand: form.brand,
                series: form.series,
                model: form.model,
                city: form.city,

                gearbox: form.gearbox,
                emission: form.emission,
                fuel_type: form.fuelType,
                air_form: form.airForm,

                reg_year: form.regYear,

                mileage_wan: form.mileageWan,

                engine_size: form.engineSize,
                horsepower: form.horsepower,
                torque: form.torque,

                transfer_times: form.transferTimes,

                original_price:
                    form.originalPriceWan * 10000,

                car_condition: form.carCondition
            };

            try {
                const response = await fetch('/api/estimate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    const errorText = await response.text();

                    throw new Error(
                        '接口返回 ' +
                        response.status +
                        (errorText ? '：' + errorText : '')
                    );
                }

                const data = await response.json();

                if (data.error) {
                    errorMsg.value =
                        data.error +
                        (data.detail ? '：' + data.detail : '');
                } else if (
                    data.price === null ||
                    data.price === undefined ||
                    !Number.isFinite(Number(data.price))
                ) {
                    errorMsg.value =
                        '估价接口没有返回有效价格，请稍后重试。';
                } else {
                    result.value = data;
                }
            } catch (e) {
                errorMsg.value = '估价失败：' + e.message;
            } finally {
                loading.value = false;
            }
        }

        function closeModal() {
            showResultModal.value = false;
            loading.value = false;
            result.value = null;
            errorMsg.value = '';
        }

        // =========================
        // 页面初始化
        // =========================

        onMounted(async () => {
            document.addEventListener('click', onDocClick);

            try {
                const brandResponse = await fetch(
                    '/api/market/brand'
                );

                if (!brandResponse.ok) {
                    throw new Error('获取品牌列表失败');
                }

                const brands = await brandResponse.json();

                brandOptions.value = brands.map(b => b[0]);

                const cityResponse = await fetch(
                    '/api/market/city'
                );

                if (!cityResponse.ok) {
                    throw new Error('获取城市列表失败');
                }

                cityOptions.value = await cityResponse.json();

            } catch (e) {
                console.error(e);
            }

            // 恢复登录前填写的估价信息
            let redirect = null;

            try {
                redirect = JSON.parse(
                    sessionStorage.getItem(
                        'redirectAfterLogin'
                    ) || 'null'
                );
            } catch (e) {
                sessionStorage.removeItem(
                    'redirectAfterLogin'
                );
            }

            if (
                redirect &&
                redirect.from === '/estimate' &&
                redirect.formData
            ) {
                const fd = redirect.formData;

                if (fd.brand) {
                    form.brand = fd.brand;
                    await onBrandChange();
                }

                if (fd.series) {
                    form.series = fd.series;
                    await onSeriesChange();
                }

                if (fd.model) {
                    form.model = fd.model;
                    await onModelChange();
                }

                if (fd.city) {
                    form.city = fd.city;
                }

                if (fd.regYear != null) {
                    form.regYear = fd.regYear;
                }

                if (fd.mileageWan != null) {
                    form.mileageWan = fd.mileageWan;
                }

                if (fd.transferTimes != null) {
                    form.transferTimes = fd.transferTimes;
                }

                if (
                    fd.carCondition &&
                    [
                        'normal',
                        'minor_repair',
                        'major_repair'
                    ].includes(fd.carCondition)
                ) {
                    form.carCondition = fd.carCondition;
                }

                if (fd.originalPriceWan != null) {
                    form.originalPriceWan =
                        fd.originalPriceWan;
                }

                sessionStorage.removeItem(
                    'redirectAfterLogin'
                );
            }
        });

        onUnmounted(() => {
            document.removeEventListener(
                'click',
                onDocClick
            );
        });

        return {
            currentYear,

            brandOptions,
            brandInput,
            brandOpen,
            filteredBrands,

            selectBrand,
            onBrandFocus,
            onBrandInput,
            onBrandBlur,
            onDocClick,

            seriesOptions,
            modelOptions,
            cityOptions,

            cityInput,
            cityOpen,
            normalizedCities,
            filteredCities,

            onCityFocus,
            onCityInput,
            onCityBlur,
            selectCity,

            form,
            spec,
            specLoaded,
            loading,

            result,
            errorMsg,

            showResultModal,
            showValidateModal,
            validateMsg,

            errors,

            onBrandChange,
            onSeriesChange,
            onModelChange,

            estimate,
            closeModal,

            logoUrl,

            avgOriginalPrice
        };
    }
};