
window.Pages = window.Pages || {};

window.Pages.Market = {
    name: 'Market',

    template: `
        <div class="market-page">
            <div class="page-header">
                <h1>市场分析</h1>
                <p>基于 {{ total.toLocaleString() }} 条真实二手车交易数据 · 更新于 {{ updateTime }}</p>
            </div>

            <div v-if="loading" class="market-loading">
                <div class="loading-spinner"></div>
                <div style="margin-top:16px;color:#909399;">正在加载市场数据...</div>
            </div>

            <div v-else class="chart-grid">
                <div class="card">
                    <h3>车辆数量最多的 20 个品牌</h3>
                    <div id="chartBrand" class="chart"></div>
                    <div class="chart-summary">
                        Top 3：
                        <span v-for="(b, i) in topBrands" :key="b[0]">
                            {{ b[0] }}（{{ b[1] }}）
                            <span v-if="i < topBrands.length - 1"> · </span>
                        </span>
                    </div>
                </div>

                <div class="card">
                    <h3>平均售价最高的 15 个品牌（样本量≥30）</h3>
                    <div id="chartBrandPrice" class="chart"></div>
                </div>

                <div class="card">
                    <h3>上牌年份与平均售价关系</h3>
                    <div id="chartYear" class="chart"></div>
                </div>

                <div class="card">
                    <h3>车辆数量最多的 15 个城市</h3>
                    <div id="chartCity" class="chart"></div>
                </div>

                <div class="card">
                    <h3>变速箱类型分布</h3>
                    <div id="chartGearbox" class="chart"></div>
                </div>

                <div class="card">
                    <h3>排放标准与平均售价关系</h3>
                    <div id="chartEmission" class="chart"></div>
                </div>
            </div>
        </div>
    `,

    setup() {
        const {
            ref,
            reactive,
            onMounted,
            onUnmounted,
            onActivated,
            onDeactivated,
            nextTick
        } = Vue;

        const total = ref(0);
        const updateTime = ref('');
        const loading = ref(true);

        const charts = {};
        let resizeHandler = null;

        const stats = reactive({
            brandCount: 0,
            cityCount: 0,
            avgPrice: 0
        });

        const topBrands = ref([]);

        const rawData = reactive({
            brands: [],
            years: [],
            cities: [],
            gearboxes: [],
            emissions: []
        });

        // ==================== 加载市场统计数据 ====================

        async function loadData() {
            const ov = await fetch('/api/market/overview').then(r => r.json());
            total.value = ov.total || 0;

            rawData.brands = await fetch('/api/market/brand').then(r => r.json());

            stats.brandCount = rawData.brands.length;
            topBrands.value = rawData.brands.slice(0, 3);

            const priceAll = rawData.brands.reduce(
                (s, d) => s + (d[2] || 0),
                0
            );

            stats.avgPrice = rawData.brands.length
                ? Math.round(priceAll / rawData.brands.length)
                : 0;

            rawData.years = await fetch('/api/market/year').then(r => r.json());

            rawData.cities = await fetch('/api/market/city').then(r => r.json());
            stats.cityCount = rawData.cities.length;

            rawData.gearboxes = await fetch('/api/market/gearbox').then(r => r.json());

            rawData.emissions = await fetch('/api/market/emission').then(r => r.json());

            updateTime.value = new Date().toLocaleDateString('zh-CN');
        }

        // ==================== 跳转车辆大厅 ====================

        function jumpToCars(param) {
            const qs = Object.keys(param)
                .map(k => k + '=' + encodeURIComponent(param[k]))
                .join('&');

            window.location.hash = '#/cars?' + qs;
        }

        // ==================== 销毁图表实例 ====================

        function disposeAllCharts() {
            // 移除窗口尺寸监听
            if (resizeHandler) {
                window.removeEventListener('resize', resizeHandler);
                resizeHandler = null;
            }

            // 销毁所有 ECharts 实例
            Object.keys(charts).forEach(key => {
                const chart = charts[key];

                if (chart && !chart.isDisposed()) {
                    chart.dispose();
                }

                delete charts[key];
            });
        }

        // ==================== 绑定窗口尺寸监听 ====================

        function bindResize() {
            if (resizeHandler) {
                window.removeEventListener('resize', resizeHandler);
            }

            resizeHandler = () => {
                Object.values(charts).forEach(chart => {
                    if (chart && !chart.isDisposed()) {
                        chart.resize();
                    }
                });
            };

            window.addEventListener('resize', resizeHandler);
        }

        // ==================== 初始化全部图表 ====================

        function initAllCharts() {
            // 防止重复初始化
            disposeAllCharts();

            const anim = {
                animation: true,
                animationDuration: 1000,
                animationEasing: 'cubicOut'
            };

            // 1. 品牌数量统计
            const top20 = rawData.brands.slice(0, 20).reverse();
            const el1 = document.getElementById('chartBrand');

            if (el1) {
                const c1 = echarts.init(el1);
                charts.chartBrand = c1;

                c1.setOption({
                    ...anim,
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: { type: 'shadow' }
                    },
                    grid: {
                        left: 90,
                        right: 30,
                        top: 20,
                        bottom: 30
                    },
                    xAxis: {
                        type: 'value',
                        name: '车辆数量'
                    },
                    yAxis: {
                        type: 'category',
                        data: top20.map(d => d[0]),
                        axisLabel: {
                            width: 80,
                            overflow: 'truncate'
                        }
                    },
                    series: [{
                        type: 'bar',
                        data: top20.map(d => d[1]),
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                                { offset: 0, color: '#409eff' },
                                { offset: 1, color: '#67c23a' }
                            ]),
                            borderRadius: [0, 6, 6, 0]
                        }
                    }]
                });

                c1.on('click', p => {
                    jumpToCars({ brands: p.name });
                });
            }

            // 2. 品牌平均售价
            const priceBrands = rawData.brands
                .filter(d => d[1] >= 30)
                .sort((a, b) => b[2] - a[2])
                .slice(0, 15)
                .reverse();

            const el2 = document.getElementById('chartBrandPrice');

            if (el2) {
                const c2 = echarts.init(el2);
                charts.chartBrandPrice = c2;

                c2.setOption({
                    ...anim,
                    tooltip: {
                        trigger: 'axis',
                        formatter: p =>
                            p[0].name + '<br/>均价：¥' +
                            Math.round(p[0].value).toLocaleString()
                    },
                    grid: {
                        left: 90,
                        right: 40,
                        top: 20,
                        bottom: 30
                    },
                    xAxis: {
                        type: 'value',
                        name: '平均售价（元）'
                    },
                    yAxis: {
                        type: 'category',
                        data: priceBrands.map(d => d[0]),
                        axisLabel: {
                            width: 80,
                            overflow: 'truncate'
                        }
                    },
                    series: [{
                        type: 'bar',
                        data: priceBrands.map(d => Math.round(d[2])),
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                                { offset: 0, color: '#e6a23c' },
                                { offset: 1, color: '#f56c6c' }
                            ]),
                            borderRadius: [0, 6, 6, 0]
                        }
                    }]
                });

                c2.on('click', p => {
                    jumpToCars({ brands: p.name });
                });
            }

            // 3. 上牌年份与平均售价
            const yearFiltered = rawData.years.filter(d => d[0] != null);
            const el3 = document.getElementById('chartYear');

            if (el3) {
                const c3 = echarts.init(el3);
                charts.chartYear = c3;

                c3.setOption({
                    ...anim,
                    tooltip: {
                        trigger: 'axis'
                    },
                    grid: {
                        left: 80,
                        right: 30,
                        top: 30,
                        bottom: 40
                    },
                    xAxis: {
                        type: 'category',
                        data: yearFiltered.map(d => d[0]),
                        name: '上牌年份'
                    },
                    yAxis: {
                        type: 'value',
                        name: '平均售价（元）'
                    },
                    series: [{
                        type: 'line',
                        smooth: true,
                        data: yearFiltered.map(d => Math.round(d[2])),
                        itemStyle: {
                            color: '#409eff'
                        },
                        symbol: 'circle',
                        symbolSize: 8,
                        lineStyle: {
                            width: 3
                        },
                        areaStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: 'rgba(64,158,255,0.4)' },
                                { offset: 1, color: 'rgba(64,158,255,0.05)' }
                            ])
                        }
                    }]
                });

                c3.on('click', p => {
                    jumpToCars({ years: p.name });
                });
            }

            // 4. 城市车辆数量
            const cityTop = rawData.cities.slice(0, 15);
            const el4 = document.getElementById('chartCity');

            if (el4) {
                const c4 = echarts.init(el4);
                charts.chartCity = c4;

                c4.setOption({
                    ...anim,
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: { type: 'shadow' }
                    },
                    grid: {
                        left: 70,
                        right: 30,
                        top: 20,
                        bottom: 60
                    },
                    xAxis: {
                        type: 'category',
                        data: cityTop.map(d => d[0]),
                        axisLabel: {
                            rotate: 30
                        }
                    },
                    yAxis: {
                        type: 'value',
                        name: '车辆数量'
                    },
                    series: [{
                        type: 'bar',
                        data: cityTop.map(d => d[1]),
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#67c23a' },
                                { offset: 1, color: '#95d475' }
                            ]),
                            borderRadius: [6, 6, 0, 0]
                        }
                    }]
                });

                c4.on('click', p => {
                    jumpToCars({ city: p.name });
                });
            }

            // 5. 变速箱类型分布
            const el5 = document.getElementById('chartGearbox');

            if (el5) {
                const c5 = echarts.init(el5);
                charts.chartGearbox = c5;

                c5.setOption({
                    ...anim,
                    tooltip: {
                        trigger: 'item',
                        formatter: '{b}<br/>{c} 辆（{d}%）'
                    },
                    legend: {
                        bottom: 0,
                        icon: 'circle'
                    },
                    color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c'],
                    series: [{
                        type: 'pie',
                        radius: ['45%', '65%'],
                        data: rawData.gearboxes.map(d => ({
                            name: d[0],
                            value: d[1]
                        })),
                        label: {
                            formatter: '{b}{c} 辆',
                            fontSize: 12
                        },
                        itemStyle: {
                            borderColor: '#fff',
                            borderWidth: 2
                        }
                    }]
                });

                c5.on('click', p => {
                    jumpToCars({ gearbox: p.name });
                });
            }

            // 6. 排放标准与平均售价
            const el6 = document.getElementById('chartEmission');

            if (el6) {
                const c6 = echarts.init(el6);
                charts.chartEmission = c6;

                c6.setOption({
                    ...anim,
                    tooltip: {
                        trigger: 'axis',
                        formatter: p =>
                            p[0].name + '<br/>均价：¥' +
                            Math.round(p[0].value).toLocaleString()
                    },
                    grid: {
                        left: 80,
                        right: 30,
                        top: 20,
                        bottom: 40
                    },
                    xAxis: {
                        type: 'category',
                        data: rawData.emissions.map(d => d[0])
                    },
                    yAxis: {
                        type: 'value',
                        name: '平均售价（元）'
                    },
                    series: [{
                        type: 'bar',
                        data: rawData.emissions.map(d => Math.round(d[2])),
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#909399' },
                                { offset: 1, color: '#c0c4cc' }
                            ]),
                            borderRadius: [6, 6, 0, 0]
                        }
                    }]
                });

                c6.on('click', p => {
                    jumpToCars({ emission: p.name });
                });
            }

            // 初始化完成后绑定窗口尺寸监听
            bindResize();
        }

        // ==================== 页面生命周期 ====================

        onMounted(async () => {
            await nextTick();

            try {
                await loadData();
            } catch (e) {
                console.error('[Market] loadData error:', e);
            } finally {
                loading.value = false;

                await nextTick();

                initAllCharts();
            }
        });

        // 从缓存页面重新进入时重新初始化图表
        onActivated(async () => {
            await nextTick();

            // 首次进入时 onMounted 已经完成初始化
            // 再次进入时图表实例已被销毁，需要重新创建
            if (!loading.value && Object.keys(charts).length === 0) {
                initAllCharts();
            } else {
                Object.values(charts).forEach(chart => {
                    if (chart && !chart.isDisposed()) {
                        chart.resize();
                    }
                });
            }
        });

        // 页面被 KeepAlive 缓存停用时，销毁图表
        onDeactivated(() => {
            disposeAllCharts();
        });

        // 页面真正销毁时再次清理，兼容未使用 KeepAlive 的情况
        onUnmounted(() => {
            disposeAllCharts();
        });

        return {
            total,
            updateTime,
            loading,
            stats,
            topBrands
        };
    }
};
