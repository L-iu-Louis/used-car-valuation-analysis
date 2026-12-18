window.Pages = window.Pages || {};

window.Pages.Cars = {
    name: 'Cars',

    template: `
        <div class="cars-page">

            <div class="page-header" style="display: flex; justify-content: space-between; align-items: center; gap: 20px;">
                <div>
                    <h1>全部车源</h1>
                    <p>共 {{ totalCars }} 辆车符合当前筛选条件</p>
                </div>

                <div class="search-box">
                    <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="m21 21-4.35-4.35"></path>
                    </svg>

                    <input type="text"
                           v-model="keyword"
                           @input="onKeywordInput"
                           placeholder="搜索车型名称" />

                    <span v-if="keyword" class="clear-icon" @click="clearKeyword">×</span>
                </div>
            </div>

            <div class="filter-card">

                <!-- 上牌年份 -->
                <div class="filter-row">
                    <div class="filter-label">上牌年份</div>

                    <div class="filter-options">
                        <div class="chip"
                             :class="{ active: selectedYears.length === 0 }"
                             @click="clearYears">
                            不限
                        </div>

                        <div class="chip"
                             v-for="y in yearOptions"
                             :key="y"
                             :class="{ active: selectedYears.includes(y) }"
                             @click="toggleYear(y)">
                            {{ y }}年
                        </div>
                    </div>
                </div>

                <!-- 变速箱类型 (新增) -->
                <div class="filter-row">
                    <div class="filter-label">变速箱</div>

                    <div class="filter-options">
                        <div class="chip"
                             :class="{ active: selectedGearbox === '' }"
                             @click="clearGearbox">
                            不限
                        </div>

                        <div class="chip"
                             v-for="g in gearboxOptions"
                             :key="g"
                             :class="{ active: selectedGearbox === g }"
                             @click="toggleGearbox(g)">
                            {{ g }}
                        </div>
                    </div>
                </div>

                <!-- 品牌筛选 -->
                <div class="filter-row brand-filter-row">
                    <div class="filter-label">品牌</div>

                    <div class="brand-filter-content">

                        <!-- 首字母选择 -->
                        <div class="brand-initials">
                            <span class="chip"
                                  :class="{ active: selectedInitial === '' }"
                                  @click="selectInitial('')">
                                热门
                            </span>

                            <span class="chip"
                                  v-for="letter in brandLetters"
                                  :key="letter"
                                  :class="{ active: selectedInitial === letter }"
                                  @click="selectInitial(letter)">
                                {{ letter }}
                            </span>
                        </div>

                        <!-- 品牌列表 -->
                        <div class="filter-options brand-options">

                            <div class="chip"
                                 :class="{ active: selectedBrands.length === 0 }"
                                 @click="clearBrands">
                                不限
                            </div>

                            <div class="chip"
                                 v-for="b in displayBrandOptions"
                                 :key="b"
                                 :class="{ active: selectedBrands.includes(b) }"
                                 @click="toggleBrand(b)">
                                {{ b }}
                            </div>

                            <span v-if="displayBrandOptions.length === 0"
                                  class="brand-empty">
                                当前首字母暂无品牌
                            </span>
                        </div>

                    </div>
                </div>

                <!-- 已选条件 -->
                <div class="filter-row filter-summary"
                     v-if="selectedYears.length || selectedBrands.length || selectedGearbox || keyword">

                    <div class="filter-label">已选</div>

                    <div class="filter-options">

                        <div class="tag" v-if="keyword">
                            搜索: {{ keyword }}
                            <span class="x" @click="clearKeyword">×</span>
                        </div>

                        <div class="tag" v-if="selectedGearbox">
                            {{ selectedGearbox }}
                            <span class="x" @click="clearGearbox">×</span>
                        </div>

                        <div class="tag"
                             v-for="y in selectedYears"
                             :key="'ty'+y">
                            {{ y }}年
                            <span class="x" @click="toggleYear(y)">×</span>
                        </div>

                        <div class="tag"
                             v-for="b in selectedBrands"
                             :key="'tb'+b">
                            {{ b }}
                            <span class="x" @click="toggleBrand(b)">×</span>
                        </div>

                        <div class="clear-all" @click="clearAll">
                            清空全部
                        </div>
                    </div>
                </div>

            </div>

            <!-- 车辆列表 -->
            <div class="car-grid" v-if="!loading && cars.length > 0">

                <div class="car-card"
                     v-for="(car, idx) in cars"
                     :key="car.id"
                     @click="openDetail(car, idx)">

                    <div class="car-img" :style="bgGradient(idx)">

                        <img v-if="!car._logoFail && logoUrl(car.brand)"
                             :src="logoUrl(car.brand)"
                             class="brand-logo-img"
                             @error="car._logoFail = true" />

                        <div v-else
                             class="brand-badge"
                             :style="badgeGradient(car.brand)">
                            {{ brandShort(car.brand) }}
                        </div>

                    </div>

                    <div class="car-info">

                        <div class="car-title">
                            {{ car.name }}
                        </div>

                        <div class="car-meta">
                            {{ car.regYear }} 年 ·
                            {{ car.mileageKm ? (car.mileageKm/10000).toFixed(1) : '-' }} 万公里
                            <br/>
                            {{ car.gearbox }} · {{ car.fuelType }} · {{ car.emission }}
                        </div>

                        <div class="car-price">
                            ¥ {{ car.price ? car.price.toLocaleString() : '-' }}
                        </div>

                    </div>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="empty-tip">
                <div class="loading-spinner" style="margin: 0 auto 12px;"></div>
                加载中...
            </div>

            <!-- 空数据 -->
            <div v-else-if="cars.length === 0" class="empty-tip">
                没有符合条件的车辆，试试调整筛选条件
            </div>

            <!-- 分页 -->
            <div class="pagination" v-if="totalPages > 1">

                <button class="page-btn"
                        :disabled="currentPage === 1"
                        @click="changePage(currentPage - 1)">
                    上一页
                </button>

                <span class="page-info">
                    第 {{ currentPage }} / {{ totalPages }} 页
                </span>

                <button class="page-btn"
                        :disabled="currentPage === totalPages"
                        @click="changePage(currentPage + 1)">
                    下一页
                </button>

            </div>

            <!-- 车辆详情弹窗 -->
            <div class="modal-mask"
                 v-if="detailCar"
                 @click.self="detailCar = null">

                <div class="detail-modal">

                    <div class="detail-head" :style="bgGradient(detailIdx)">

                        <img v-if="!detailCar._logoFail && logoUrl(detailCar.brand)"
                             :src="logoUrl(detailCar.brand)"
                             class="brand-logo-img"
                             @error="detailCar._logoFail = true" />

                        <div v-else
                             class="brand-badge"
                             :style="badgeGradient(detailCar.brand)">
                            {{ brandShort(detailCar.brand) }}
                        </div>

                    </div>

                    <div class="detail-body">

                        <h2>{{ detailCar.name }}</h2>

                        <div class="detail-row">
                            <div class="k">品牌</div>
                            <div class="v">{{ detailCar.brand }}</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">城市</div>
                            <div class="v">{{ detailCar.city }}</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">上牌时间</div>
                            <div class="v">{{ detailCar.regYear }} 年</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">行驶里程</div>
                            <div class="v">
                                {{ detailCar.mileageKm ? (detailCar.mileageKm/10000).toFixed(1) : '-' }} 万公里
                            </div>
                        </div>

                        <div class="detail-row">
                            <div class="k">排量</div>
                            <div class="v">{{ detailCar.engineSize }} L</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">变速箱</div>
                            <div class="v">{{ detailCar.gearbox }}</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">燃油类型</div>
                            <div class="v">{{ detailCar.fuelType }}</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">排放标准</div>
                            <div class="v">{{ detailCar.emission }}</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">马力</div>
                            <div class="v">{{ detailCar.horsepower }} HP</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">扭矩</div>
                            <div class="v">{{ detailCar.torque }} Nm</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">过户次数</div>
                            <div class="v">{{ detailCar.transferTimes }} 次</div>
                        </div>

                        <div class="detail-row">
                            <div class="k">新车指导价</div>
                            <div class="v">
                                {{ detailCar.originalPrice ? '¥ ' + detailCar.originalPrice.toLocaleString() : '-' }}
                            </div>
                        </div>

                        <div class="detail-row">
                            <div class="k">售价</div>
                            <div class="v price">
                                ¥ {{ detailCar.price.toLocaleString() }}
                            </div>
                        </div>

                        <button class="modal-btn close"
                                @click="detailCar = null">
                            关闭
                        </button>

                    </div>
                </div>
            </div>

        </div>
    `,

    setup() {
        const {
            ref,
            computed,
            onMounted,
            watch
        } = Vue;

        const {
            logoUrl,
            badgeGradient,
            brandShort,
            bgGradient
        } = window.Utils;

        const cars = ref([]);
        const yearOptions = ref([]);
        const brandOptions = ref([]);

        // 变速箱选项（自动挡/手动挡）
        const gearboxOptions = ref(['自动', '手动']);

        const loading = ref(false);

        // ==================== 品牌首字母筛选 ====================

        const selectedInitial = ref('');
        const brandLetters = 'ABCDFGHIJKLMNOQRSTWXYZ'.split('');

        // 品牌名称 -> 拼音首字母 (保持你原本的映射表不变)
        const brandInitialMap = {
            '阿维塔': 'A', '阿尔法罗密欧': 'A', '阿斯顿马丁': 'A', '奥迪': 'A', '爱驰': 'A', '安凯': 'A',
            '宝马': 'B', '奔驰': 'B', '比亚迪': 'B', '别克': 'B', '宝骏': 'B', '北京汽车': 'B', '北汽': 'B', '奔腾': 'B', '标致': 'B', '本田': 'B', '宾利': 'B', '保时捷': 'B', '布加迪': 'B', '宝沃': 'B',
            '长安': 'C', '长城': 'C', '长安欧尚': 'C', '长安汽车': 'C', '长城汽车': 'C', '昌河': 'C', '超境汽车': 'C', '成功汽车': 'C',
            '大众': 'D', '东风': 'D', '东风风神': 'D', '东风风行': 'D', '东南': 'D', '大通': 'D', '上汽大通': 'S', '大运': 'D', '道奇': 'D', '大宇': 'D', '东风日产': 'D',
            '丰田': 'F', '福特': 'F', '法拉利': 'F', '菲亚特': 'F', '福田': 'F', '方程豹': 'F', '飞凡': 'F',
            '广汽传祺': 'G', '广汽': 'G', '光冈': 'G', '观致': 'G',
            '红旗': 'H', '哈弗': 'H', '海马': 'H', '华晨宝马': 'H', '华晨': 'H', '悍马': 'H', '黄海': 'H', '恒天': 'H', '汉腾': 'H', '哈飞': 'H', '华泰': 'H', '华境': 'H',
            '吉利': 'J', '江淮': 'J', 'Jeep': 'J', '捷豹': 'J', '金杯': 'J', '江铃': 'J', '解放': 'J', '九龙': 'J', '极氪': 'J', '捷途': 'J', '捷达': 'J', '极狐': 'J',
            '凯迪拉克': 'K', '克莱斯勒': 'K', '开瑞': 'K', '凯翼': 'K',
            '雷克萨斯': 'L', '铃木': 'L', '路虎': 'L', '林肯': 'L', '雷诺': 'L', '力帆': 'L', '领克': 'L', '劳斯莱斯': 'L', '兰博基尼': 'L', '莲花': 'L', '理想': 'L', '岚图': 'L', '乐道': 'L', '猎豹': 'L', '陆风': 'L', '蓝电': 'L', '菱势汽车': 'L', '零跑': 'L',
            '马自达': 'M', '名爵': 'M', '玛莎拉蒂': 'M', 'MINI': 'M', '迈巴赫': 'M', '迈凯伦': 'M', '摩根': 'M',
            '哪吒': 'N', '纳智捷': 'N',
            '讴歌': 'O', '欧宝': 'O', '欧拉': 'O', '欧朗': 'O',
            '奇瑞': 'Q', '起亚': 'Q', '启辰': 'Q', '庆铃': 'Q', '青年莲花': 'Q',
            '日产': 'R', '荣威': 'R', '瑞麒': 'R',
            '三菱': 'S', '斯柯达': 'S', '斯巴鲁': 'S', '双龙': 'S', '上汽': 'S', '上汽大通': 'S', '赛力斯': 'S', '思铭': 'S', '思皓': 'S', '深蓝': 'S', '斯威': 'S', '尚界': 'S', 'smart': 'S',
            '特斯拉': 'T', '腾势': 'T', '天籁': 'T', '通用': 'T', '坦克': 'T',
            '沃尔沃': 'W', '五菱': 'W', '威马': 'W', '蔚来': 'W', '威麟': 'W', '魏牌': 'W', '问界': 'W', '五十铃': 'W',
            '现代': 'X', '新宝骏': 'X', '小鹏': 'X', '星途': 'X', '夏利': 'X', '雪佛兰': 'X', '雪铁龙': 'X', '小米': 'X', '享界': 'X',
            '英菲尼迪': 'Y', '一汽': 'Y', '依维柯': 'Y', '野马': 'Y', '远程': 'Y',
            '中华': 'Z', '众泰': 'Z', '中兴': 'Z', '智己': 'Z', '知豆': 'Z', '智界': 'Z'
        };

        const chineseFirstCharMap = {
            '阿': 'A', '爱': 'A', '安': 'A', '宝': 'B', '北': 'B', '奔': 'B', '本': 'B', '比': 'B', '别': 'B', '标': 'B', '宾': 'B', '布': 'B',
            '长': 'C', '昌': 'C', '超': 'C', '成': 'C', '大': 'D', '东': 'D', '道': 'D', '方': 'F', '飞': 'F', '丰': 'F', '福': 'F', '法': 'F',
            '广': 'G', '观': 'G', '哈': 'H', '海': 'H', '汉': 'H', '红': 'H', '华': 'H', '黄': 'H', '悍': 'H', '吉': 'J', '江': 'J', '金': 'J',
            '捷': 'J', '极': 'J', '解': 'J', '凯': 'K', '开': 'K', '克': 'K', '理': 'L', '岚': 'L', '乐': 'L', '猎': 'L', '陆': 'L', '蓝': 'L',
            '菱': 'L', '零': 'L', '雷': 'L', '路': 'L', '林': 'L', '领': 'L', '力': 'L', '铃': 'L', '劳': 'L', '兰': 'L', '莲': 'L', '马': 'M',
            '名': 'M', '玛': 'M', '迈': 'M', '哪': 'N', '纳': 'N', '讴': 'O', '欧': 'O', '奇': 'Q', '起': 'Q', '启': 'Q', '庆': 'Q', '荣': 'R',
            '瑞': 'R', '三': 'S', '上': 'S', '赛': 'S', '思': 'S', '深': 'S', '斯': 'S', '双': 'S', '尚': 'S', '特': 'T', '腾': 'T', '坦': 'T',
            '问': 'W', '沃': 'W', '五': 'W', '威': 'W', '蔚': 'W', '小': 'X', '新': 'X', '星': 'X', '雪': 'X', '现': 'X', '享': 'X', '英': 'Y',
            '一': 'Y', '依': 'Y', '野': 'Y', '远': 'Y', '智': 'Z', '中': 'Z', '众': 'Z', '知': 'Z'
        };

        function getBrandInitial(brand) {
            if (!brand) return '#';
            const name = brand.trim();
            if (brandInitialMap[name]) return brandInitialMap[name];
            const englishMatch = name.match(/[A-Za-z]/);
            if (englishMatch) return englishMatch[0].toUpperCase();
            const firstChar = name.charAt(0);
            if (chineseFirstCharMap[firstChar]) return chineseFirstCharMap[firstChar];
            return '#';
        }

        const popularBrandOptions = computed(() => {
            return brandOptions.value.slice(0, 10);
        });

        const displayBrandOptions = computed(() => {
            if (selectedInitial.value === '') return popularBrandOptions.value;
            if (selectedInitial.value === '#') return brandOptions.value.filter(brand => getBrandInitial(brand) === '#');
            return brandOptions.value.filter(brand => getBrandInitial(brand) === selectedInitial.value);
        });

        function selectInitial(letter) {
            selectedInitial.value = letter;
        }

        // ==================== 分页 ====================

        const currentPage = ref(1);
        const pageSize = ref(20);
        const totalCars = ref(0);

        const totalPages = computed(() => {
            return Math.ceil(totalCars.value / pageSize.value) || 1;
        });

        // ==================== 筛选条件 ====================

        const selectedYears = ref([]);
        const selectedBrands = ref([]);

        // 修改为变速箱状态
        const selectedGearbox = ref('');

        const selectedCity = ref('');
        const selectedEmission = ref('');
        const keyword = ref('');

        // ==================== 详情弹窗 ====================

        const detailCar = ref(null);
        const detailIdx = ref(0);

        // ==================== 搜索防抖 ====================

        let keywordTimer = null;

        function onKeywordInput() {
            if (keywordTimer) clearTimeout(keywordTimer);
            keywordTimer = setTimeout(() => {
                currentPage.value = 1;
                fetchCars();
            }, 400);
        }

        function clearKeyword() {
            keyword.value = '';
            currentPage.value = 1;
        }

        // ==================== 获取车辆 ====================

        async function fetchCars() {
            loading.value = true;

            try {
                const params = new URLSearchParams();
                params.append('page', currentPage.value - 1);
                params.append('size', pageSize.value);

                if (selectedYears.value.length) params.append('years', selectedYears.value.join(','));
                if (selectedBrands.value.length) params.append('brands', selectedBrands.value.join(','));

                // 修改为传递 gearbox 参数
                if (selectedGearbox.value) params.append('gearbox', selectedGearbox.value);

                if (selectedCity.value) params.append('city', selectedCity.value);
                if (selectedEmission.value) params.append('emission', selectedEmission.value);
                if (keyword.value.trim()) params.append('keyword', keyword.value.trim());

                const response = await fetch(`/api/market/cars?${params}`);

                if (!response.ok) throw new Error('车辆列表请求失败');

                const res = await response.json();

                cars.value = (res.content || []).map(car => ({
                    ...car,
                    _logoFail: false
                }));

                totalCars.value = res.totalElements || 0;

            } catch (e) {
                console.error('[Cars] fetchCars error:', e);
                cars.value = [];
                totalCars.value = 0;
            } finally {
                loading.value = false;
            }
        }

        // ==================== 筛选操作 ====================

        function toggleYear(year) {
            const index = selectedYears.value.indexOf(year);
            if (index >= 0) {
                selectedYears.value.splice(index, 1);
            } else {
                selectedYears.value.push(year);
            }
            currentPage.value = 1;
        }

        function toggleBrand(brand) {
            const index = selectedBrands.value.indexOf(brand);
            if (index >= 0) {
                selectedBrands.value.splice(index, 1);
            } else {
                selectedBrands.value.push(brand);
            }
            currentPage.value = 1;
        }

        // 修改为变速箱操作逻辑
        function toggleGearbox(gearbox) {
            if (selectedGearbox.value === gearbox) {
                selectedGearbox.value = ''; // 取消选中
            } else {
                selectedGearbox.value = gearbox;
            }
            currentPage.value = 1;
        }

        function clearGearbox() {
            selectedGearbox.value = '';
            currentPage.value = 1;
        }

        function clearYears() {
            selectedYears.value = [];
            currentPage.value = 1;
        }

        function clearBrands() {
            selectedBrands.value = [];
            currentPage.value = 1;
        }

        function clearAll() {
            selectedYears.value = [];
            selectedBrands.value = [];
            selectedGearbox.value = ''; // 清空变速箱
            keyword.value = '';
            currentPage.value = 1;
        }

        // ==================== 分页切换 ====================

        function changePage(page) {
            if (page < 1 || page > totalPages.value) return;
            currentPage.value = page;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // ==================== 车辆详情 ====================

        function openDetail(car, index) {
            if (!car._logoFail) car._logoFail = false;
            detailCar.value = car;
            detailIdx.value = index;
        }

        // ==================== 监听筛选条件 ====================

        watch(
            [
                selectedYears,
                selectedBrands,
                selectedGearbox, // 监听变速箱
                selectedCity,
                selectedEmission,
                currentPage
            ],
            () => {
                fetchCars();
            },
            { deep: true, immediate: true }
        );

        // ==================== 加载品牌/年份 ====================

        async function loadBrands() {
            try {
                const response = await fetch('/api/market/brand');
                if (!response.ok) throw new Error('品牌列表请求失败');
                const brands = await response.json();
                brandOptions.value = brands.map(item => item[0]).filter(Boolean);
            } catch (e) {
                console.error('[Cars] loadBrands error:', e);
            }
        }

        async function loadYears() {
            try {
                const response = await fetch('/api/market/cars/years');
                if (!response.ok) throw new Error('年份列表请求失败');
                yearOptions.value = await response.json();
            } catch (e) {
                console.warn('[Cars] /cars/years 不可用，降级处理:', e);
                try {
                    const response = await fetch('/api/market/cars?page=0&size=1000');
                    const fallback = await response.json();
                    const yearSet = new Set();
                    (fallback.content || []).forEach(car => {
                        if (car.regYear) yearSet.add(car.regYear);
                    });
                    yearOptions.value = Array.from(yearSet).sort((a, b) => b - a);
                } catch (e2) {
                    console.error('[Cars] loadYears fallback error:', e2);
                }
            }
        }

        // ==================== 页面初始化 ====================

        onMounted(() => {
            const hash = window.location.hash;
            const queryIndex = hash.indexOf('?');

            if (queryIndex >= 0) {
                const params = new URLSearchParams(hash.substring(queryIndex + 1));

                const brands = params.get('brands');
                const years = params.get('years');
                const gearbox = params.get('gearbox'); // 获取URL中的变速箱类型
                const city = params.get('city');
                const emission = params.get('emission');

                if (brands) selectedBrands.value = brands.split(',').filter(Boolean);
                if (years) selectedYears.value = years.split(',').map(year => parseInt(year)).filter(Boolean);
                if (gearbox) selectedGearbox.value = gearbox;
                if (city) selectedCity.value = city;
                if (emission) selectedEmission.value = emission;
            }

            loadBrands();
            loadYears();
        });

        return {
            cars,
            yearOptions,
            brandOptions,
            gearboxOptions,

            selectedInitial,
            brandLetters,
            displayBrandOptions,
            selectInitial,

            loading,
            currentPage,
            pageSize,
            totalCars,
            totalPages,
            changePage,

            selectedYears,
            selectedBrands,
            selectedGearbox,
            selectedCity,
            selectedEmission,
            keyword,

            toggleYear,
            toggleBrand,
            toggleGearbox,
            clearGearbox,
            clearYears,
            clearBrands,
            clearAll,

            onKeywordInput,
            clearKeyword,

            detailCar,
            detailIdx,
            openDetail,

            logoUrl,
            badgeGradient,
            brandShort,
            bgGradient
        };
    }
};