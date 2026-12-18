window.Router = {
    routes: [
        {
            path: '/',
            component: window.Pages.Home,
            meta: { keepAlive: true } // ★ 关键1：只给首页打上缓存标记
        },
        { path: '/cars',      component: window.Pages.Cars },
        { path: '/market',    component: window.Pages.Market },
        { path: '/estimate',  component: window.Pages.Estimate },
        { path: '/login',     component: window.Pages.Login },
        { path: '/profile',   component: window.Pages.Profile },
    ],
    router: null,
};

(function () {
    const { createRouter, createWebHashHistory } = VueRouter;
    const { ref, onMounted, onUnmounted } = Vue;
    const { getUser, clearUser } = window.Utils;

    const router = createRouter({
        history: createWebHashHistory(),
        routes: window.Router.routes,
    });

    window.Router.router = router;

    const App = {
        template: `
            <div class="layout">
                <div class="topbar">
                    <!-- 第一行：Logo + 用户区 -->
                    <div class="topbar-row-1">
                        <div class="logo">
                            中国二手车 · 估价与市场分析
                            <small>Used Car Analysis System</small>
                        </div>
                        <div class="topbar-user">
                            <div v-if="!user" class="btn-topbar-login" @click="go('/login')">
                                👤 登录 / 注册
                            </div>
                            <template v-else>
                                <span class="user-name" @click="go('/profile')">👤 {{ user.username }}</span>
                                <button class="btn-logout" @click="logout">退出</button>
                            </template>
                        </div>
                    </div>

                    <!-- 第二行：菜单 -->
                    <div class="menu">
                        <div class="menu-item" :class="{active: isActive('/')}" @click="go('/')">
                            <span class="menu-icon">首页</span>
                        </div>
                        <div class="menu-item" :class="{active: isActive('/cars')}" @click="go('/cars')">
                            <span class="menu-icon">全部车源</span>
                        </div>
                        <div class="menu-item" :class="{active: isActive('/market')}" @click="go('/market')">
                            <span class="menu-icon">市场分析</span>
                        </div>
                        <div class="menu-item" :class="{active: isActive('/estimate')}" @click="go('/estimate')">
                            <span class="menu-icon">车辆估价</span>
                        </div>
                    </div>
                </div>

                <div class="main">
                    <!-- ★ 关键2：根据路由的 meta 判断是否使用 keep-alive 缓存 -->
                    <router-view v-slot="{ Component }">
                        <keep-alive>
                            <component :is="Component" v-if="$route.meta.keepAlive" />
                        </keep-alive>
                        <component :is="Component" v-if="!$route.meta.keepAlive" />
                    </router-view>
                </div>
            </div>
        `,
        setup() {
            const currentPath = ref(router.currentRoute.value.path || '/');
            const user = ref(getUser());

            const removeAfterEach = router.afterEach((to) => {
                currentPath.value = to.path || '/';
            });

            function isActive(path) {
                if (path === '/') return currentPath.value === '/';
                return currentPath.value === path
                    || currentPath.value.startsWith(path + '/')
                    || currentPath.value.startsWith(path + '?');
            }

            function go(path) {
                router.push(path);
            }

            function logout() {
                window.Toast.confirm('确定要退出登录吗？', () => {
                    clearUser();
                    user.value = null;
                    window.dispatchEvent(new Event('user-change'));
                    router.push('/');
                    window.Toast.success('已退出登录');
                });
            }

            onMounted(() => {
                window.addEventListener('user-change', () => {
                    user.value = getUser();
                });
            });

            onUnmounted(() => {
                removeAfterEach();
            });

            return { currentPath, user, go, logout, isActive };
        },
    };

    const app = Vue.createApp(App);
    app.use(router);
    app.mount('#app');
})();