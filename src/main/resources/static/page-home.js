window.Pages = window.Pages || {};

window.Pages.Home = {
    name: 'Home',
    template: `
        <div class="home-page">

            <!-- Banner 悬浮轮播 -->
            <div class="banner" @mouseenter="pauseBanner" @mouseleave="resumeBanner">
                <div class="banner-bg"
                    v-for="(b, i) in banners"
                    :key="i"
                    :class="{ active: currentBanner === i }"
                    :style="{ backgroundImage: 'url(' + b.image + ')' }">
                </div>

                <div class="banner-text" v-if="banners[currentBanner]">
                    <div class="banner-title">{{ banners[currentBanner].title }}</div>
                    <div class="banner-sub">{{ banners[currentBanner].sub }}</div>
                </div>

                <!-- 左右切换箭头 -->
                <button class="banner-arrow prev" @click="prevBanner" aria-label="上一张">‹</button>
                <button class="banner-arrow next" @click="nextBanner" aria-label="下一张">›</button>

                <!-- 底部圆点 -->
                <div class="banner-dots">
                    <span v-for="(b, i) in banners" :key="'d' + i"
                          :class="{ active: currentBanner === i }"
                          @click="goBanner(i)"></span>
                </div>
            </div>

            <!-- 热门车辆推荐 -->
            <div class="section-title">
                热门车辆推荐
                <span class="more">共 {{ total.toLocaleString() }} 辆车源</span>
            </div>

            <div class="car-grid">
                <div class="car-card" v-for="(car, idx) in hotCars" :key="car.id" @click="openDetail(car, idx)">
                    <div class="car-img" :style="bgGradient(idx)">
                        <img v-if="!car._logoFail && logoUrl(car.brand)"
                             :src="logoUrl(car.brand)"
                             class="brand-logo-img"
                             @error="car._logoFail = true" />
                        <div v-else class="brand-badge" :style="badgeGradient(car.brand)">
                            {{ brandShort(car.brand) }}
                        </div>
                    </div>
                    <div class="car-info">
                        <div class="car-title">{{ car.name }}</div>
                        <div class="car-meta">
                            {{ car.regYear }} 年 · {{ car.mileageKm ? (car.mileageKm/10000).toFixed(1) : '-' }} 万公里<br/>
                            {{ car.gearbox }} · {{ car.fuelType }} · {{ car.emission }}
                        </div>
                        <div class="car-price">¥ {{ car.price ? car.price.toLocaleString() : '-' }}</div>
                    </div>
                </div>
            </div>

            <!-- 车辆详情弹窗 -->
            <div class="modal-mask" v-if="detailCar" @click.self="detailCar = null">
                <div class="detail-modal">
                    <div class="detail-head" :style="bgGradient(detailIdx)">
                        <img v-if="!detailCar._logoFail && logoUrl(detailCar.brand)"
                             :src="logoUrl(detailCar.brand)"
                             class="brand-logo-img"
                             @error="detailCar._logoFail = true" />
                        <div v-else class="brand-badge" :style="badgeGradient(detailCar.brand)">
                            {{ brandShort(detailCar.brand) }}
                        </div>
                    </div>
                    <div class="detail-body">
                        <h2>{{ detailCar.name }}</h2>
                        <div class="detail-row"><div class="k">品牌</div><div class="v">{{ detailCar.brand }}</div></div>
                        <div class="detail-row"><div class="k">城市</div><div class="v">{{ detailCar.city }}</div></div>
                        <div class="detail-row"><div class="k">上牌时间</div><div class="v">{{ detailCar.regYear }} 年</div></div>
                        <div class="detail-row"><div class="k">行驶里程</div><div class="v">{{ detailCar.mileageKm ? (detailCar.mileageKm/10000).toFixed(1) : '-' }} 万公里</div></div>
                        <div class="detail-row"><div class="k">排量</div><div class="v">{{ detailCar.engineSize }} L</div></div>
                        <div class="detail-row"><div class="k">变速箱</div><div class="v">{{ detailCar.gearbox }}</div></div>
                        <div class="detail-row"><div class="k">燃油类型</div><div class="v">{{ detailCar.fuelType }}</div></div>
                        <div class="detail-row"><div class="k">排放标准</div><div class="v">{{ detailCar.emission }}</div></div>
                        <div class="detail-row"><div class="k">最大马力</div><div class="v">{{ detailCar.horsepower }} HP</div></div>
                        <div class="detail-row"><div class="k">最大扭矩</div><div class="v">{{ detailCar.torque }} Nm</div></div>
                        <div class="detail-row"><div class="k">过户次数</div><div class="v">{{ detailCar.transferTimes }} 次</div></div>
                        <div class="detail-row"><div class="k">新车指导价</div><div class="v">{{ detailCar.originalPrice ? '¥ ' + detailCar.originalPrice.toLocaleString() : '-' }}</div></div>
                        <div class="detail-row">
                            <div class="k">售价</div>
                            <div class="v price">¥ {{ detailCar.price.toLocaleString() }}</div>
                        </div>
                        <button class="modal-btn close" @click="detailCar = null">关闭</button>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const { ref, computed, onMounted, onUnmounted } = Vue;
        const { logoUrl, badgeGradient, brandShort, bgGradient } = window.Utils;

        const total = ref(0);
        const hotCars = ref([]);
        const detailCar = ref(null);
        const detailIdx = ref(0);

        // ======================== Banner 轮播 ========================
        const currentBanner = ref(0);
        let bannerTimer = null;

        const banners = [
            { image: './images/banner-1.jpg', title: '发现好车'},
            { image: './images/banner-2.jpg', title: '行情洞察'},
            { image: './images/banner-3.jpg', title: '专业估价' },
            { image: './images/banner-4.jpg', title: '值得信赖' },
        ];

        function startBanner() {
            stopBanner();
            bannerTimer = setInterval(() => {
                currentBanner.value = (currentBanner.value + 1) % banners.length;
            }, 3500);
        }
        function stopBanner() {
            if (bannerTimer) { clearInterval(bannerTimer); bannerTimer = null; }
        }
        function pauseBanner() { stopBanner(); }
        function resumeBanner() { startBanner(); }

        function nextBanner() {
            currentBanner.value = (currentBanner.value + 1) % banners.length;
            restartTimer();
        }
        function prevBanner() {
            currentBanner.value = (currentBanner.value - 1 + banners.length) % banners.length;
            restartTimer();
        }
        function goBanner(i) {
            currentBanner.value = i;
            restartTimer();
        }
        function restartTimer() { stopBanner(); startBanner(); }

        // ======================== 详情弹窗 ========================
        function openDetail(car, idx) {
            if (!car._logoFail) car._logoFail = false;
            detailCar.value = car;
            detailIdx.value = idx;
        }

        // ======================== 加载数据 ========================
        async function loadData() {
            try {
                const ov = await fetch('/api/market/overview').then(r => r.json());
                total.value = ov.total || 0;

                const pageSize = 12;
                // 每次组件第一次挂载时，直接随机生成一个页码
                const totalPages = Math.ceil(total.value / pageSize) || 1;
                const randomPage = Math.floor(Math.random() * totalPages);

                const cars = await fetch(`/api/market/cars?page=${randomPage}&size=${pageSize}`).then(r => r.json());
                hotCars.value = (cars.content || []).map(c => ({ ...c, _logoFail: false }));

            } catch (e) {
                console.error('[Home] loadData error:', e);
            }
        }

        onMounted(async () => {
            await loadData();
            startBanner();
        });

        onUnmounted(() => {
            stopBanner();
        });

        return {
            total, hotCars,
            detailCar, detailIdx, openDetail,
            banners, currentBanner,
            pauseBanner, resumeBanner,
            nextBanner, prevBanner, goBanner,
            logoUrl, badgeGradient, brandShort, bgGradient,
        };
    },
};