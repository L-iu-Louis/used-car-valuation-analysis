window.Pages = window.Pages || {};

window.Pages.Profile = {
    name: 'Profile',
    template: `
        <div class="profile-page">
            <div class="page-header">
                <h1>个人中心</h1>
                <p>查看您的估价历史记录</p>
            </div>

            <div class="profile-card">
                <!-- 用户信息 -->
                <div class="user-info">
                    <div class="user-avatar">{{ avatarText }}</div>
                    <div class="user-detail">
                        <div class="user-name-big">{{ user.username }}</div>
                        <div class="user-email">{{ user.email || '未绑定邮箱' }}</div>
                    </div>

                    <!-- ★ 右上角：修改密码按钮 -->
                    <div class="user-actions">
                        <button class="btn-change-pwd" @click="openPwdModal">
                            ⚙️ 修改密码
                        </button>
                    </div>

                    <div class="user-stats">
                        <div class="stat-item">
                            <div class="stat-num">{{ logs.length }}</div>
                            <div class="stat-label">估价次数</div>
                        </div>
                    </div>
                </div>

                <!-- 估价记录 -->
                <div class="section-title-bar">
                    <span>估价历史</span>
                    <span v-if="logs.length > 0" class="btn-clear" @click="clearAll">清空全部</span>
                </div>

                <div v-if="loading" class="empty-tip">
                    <div class="loading-spinner" style="margin: 0 auto 12px;"></div>
                    加载中...
                </div>

                <div v-else-if="logs.length === 0" class="empty-tip">
                    还没有估价记录，去<a @click="$router.push('/estimate')" style="color:#409eff;cursor:pointer;">估价</a>试试吧
                </div>

                <div v-else class="log-list">
                    <div v-for="log in logs" :key="log.id" class="log-item">
                        <div class="log-left">
                            <div class="log-title">
                                {{ log.model }}
                                <!-- ★ 列表里增加车况标签 -->
                                <span class="condition-tag" :class="getConditionClass(log.carCondition)">
                                    {{ getConditionText(log.carCondition) }}
                                </span>
                            </div>
                            <div class="log-meta">
                                {{ log.brand }} · {{ log.regYear }} 年 ·
                                {{ log.mileageWan ? log.mileageWan.toFixed(1) : '-' }} 万公里
                                <span v-if="log.city"> · {{ log.city }}</span>
                            </div>
                            <div class="log-time">{{ formatTime(log.createTime) }}</div>
                        </div>
                        <div class="log-right">
                            <div class="log-price">¥ {{ formatPrice(log.predictedPrice) }}</div>
                            <div class="log-range">
                                {{ formatPrice(log.priceLow) }} ~ {{ formatPrice(log.priceHigh) }}
                            </div>
                            <div class="log-actions">
                                <span class="log-view" @click="openDetail(log)">查看详情</span>
                                <span class="log-delete" @click="removeLog(log.id)">删除</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 估价详情弹窗 -->
            <div class="modal-mask" v-if="detailLog" @click.self="detailLog = null">
                <div class="detail-modal">
                    <div class="detail-body">
                        <h2>估价详情</h2>
                        <div class="detail-row"><div class="k">车型</div><div class="v">{{ detailLog.model }}</div></div>
                        <div class="detail-row"><div class="k">品牌</div><div class="v">{{ detailLog.brand }}</div></div>
                        <div class="detail-row" v-if="detailLog.series"><div class="k">车系</div><div class="v">{{ detailLog.series }}</div></div>
                        <div class="detail-row" v-if="detailLog.city"><div class="k">城市</div><div class="v">{{ detailLog.city }}</div></div>
                        <div class="detail-row"><div class="k">上牌年份</div><div class="v">{{ detailLog.regYear }} 年</div></div>
                        <div class="detail-row"><div class="k">行驶里程</div><div class="v">{{ detailLog.mileageWan ? detailLog.mileageWan.toFixed(1) : '-' }} 万公里</div></div>
                        <div class="detail-row" v-if="detailLog.emission"><div class="k">排放标准</div><div class="v">{{ detailLog.emission }}</div></div>
                        <div class="detail-row"><div class="k">过户次数</div><div class="v">{{ detailLog.transferTimes }} 次</div></div>
                        
                        <!-- ★ 新增：展示估价时确认的车龄和原价 -->
                        <div class="detail-row" v-if="detailLog.carAge != null">
                            <div class="k">估价时确认车龄</div>
                            <div class="v">{{ detailLog.carAge }} 年</div>
                        </div>
                        <div class="detail-row" v-if="detailLog.originalPrice != null">
                            <div class="k">估价时确认原价</div>
                            <div class="v">¥ {{ formatPrice(detailLog.originalPrice) }}万元</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="k">车辆历史性质</div>
                            <div class="v" :style="{ color: getConditionColor(detailLog.carCondition) }">
                                {{ getConditionText(detailLog.carCondition) }}
                            </div>
                        </div>

                        <div class="detail-row"><div class="k">估价结果</div><div class="v price">¥ {{ formatPrice(detailLog.predictedPrice) }}</div></div>
                        <div class="detail-row"><div class="k">参考区间</div><div class="v">{{ formatPrice(detailLog.priceLow) }} ~ {{ formatPrice(detailLog.priceHigh) }}</div></div>
                        <div class="detail-row"><div class="k">估价时间</div><div class="v">{{ formatTime(detailLog.createTime) }}</div></div>
                        <button class="modal-btn close" style="margin-top: 20px;" @click="detailLog = null">关闭</button>
                    </div>
                </div>
            </div>

            <!-- ★ 修改密码弹窗 -->
            <div class="modal-mask" v-if="showPwdModal" @click.self="closePwdModal">
                <div class="modal" style="min-width: 420px; text-align: left;">
                    <div style="font-size: 18px; font-weight: 700; color: #1e2a45; margin-bottom: 24px; text-align: center;">
                        修改密码
                    </div>

                    <div class="form-field">
                        <label>原密码 <span class="required">*</span></label>
                        <input type="password" v-model="pwdForm.oldPassword" placeholder="请输入原密码" />
                    </div>

                    <div class="form-field">
                        <label>新密码 <span class="required">*</span></label>
                        <input type="password" v-model="pwdForm.newPassword" placeholder="8-20 位，含字母和数字" />
                        <div v-if="pwdError" class="field-error">{{ pwdError }}</div>
                    </div>

                    <div class="form-field">
                        <label>确认新密码 <span class="required">*</span></label>
                        <input type="password" v-model="pwdForm.confirmPassword" placeholder="请再次输入新密码" />
                    </div>

                    <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px;">
                        <button class="modal-btn close" @click="closePwdModal">取消</button>
                        <button class="modal-btn" @click="submitPwd" :disabled="pwdLoading">
                            {{ pwdLoading ? '提交中...' : '确认修改' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const { ref, reactive, computed, onMounted } = Vue;
        const { getUser } = window.Utils;

        const user = ref(getUser() || {});
        const logs = ref([]);
        const loading = ref(true);
        const detailLog = ref(null);

        // ★ 修改密码相关
        const showPwdModal = ref(false);
        const pwdLoading = ref(false);
        const pwdError = ref('');
        const pwdForm = reactive({
            oldPassword: '',
            newPassword: '',
            confirmPassword: '',
        });

        const avatarText = computed(() => {
            const name = user.value.username || '?';
            return name.substring(0, 1).toUpperCase();
        });

        // ★ 辅助方法：格式化车况文本
        function getConditionText(condition) {
            if (condition === 'accident') return '事故车';
            if (condition === 'water') return '泡水车';
            return '正常家用车';
        }

        // ★ 辅助方法：车况颜色 (用于详情弹窗)
        function getConditionColor(condition) {
            if (condition === 'accident' || condition === 'water') return '#f56c6c';
            return '#67c23a';
        }

        // ★ 辅助方法：车况标签样式类 (用于列表)
        function getConditionClass(condition) {
            if (condition === 'accident' || condition === 'water') return 'tag-danger';
            return 'tag-normal';
        }

        function formatPrice(v) {
            if (v == null || v === '') return '-';

            const price = Number(v);

            if (!Number.isFinite(price)) return '-';

            return price.toLocaleString('zh-CN', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            });
        }

        function formatTime(t) {
            if (!t) return '';
            return t.replace('T', ' ').substring(0, 16);
        }

        async function loadLogs() {
            loading.value = true;
            try {
                const userId = user.value.userId;
                if (!userId) {
                    logs.value = [];
                    return;
                }
                const res = await fetch('/api/estimate-log/list?userId=' + userId).then(r => r.json());
                logs.value = res || [];
            } catch (e) {
                console.error(e);
                logs.value = [];
            } finally {
                loading.value = false;
            }
        }

        function openDetail(log) {
            detailLog.value = log;
        }

        function removeLog(id) {
            window.Toast.confirm('确定删除这条记录吗？', async () => {
                try {
                    const res = await fetch('/api/estimate-log/' + id + '?userId=' + user.value.userId, {
                        method: 'DELETE'
                    });
                    if (!res.ok) {
                        window.Toast.error('删除失败');
                        return;
                    }
                    window.Toast.success('已删除');
                    loadLogs();
                } catch (e) {
                    window.Toast.error('网络错误：' + e.message);
                }
            });
        }

        function clearAll() {
            window.Toast.confirm('确定清空全部估价记录吗？', async () => {
                try {
                    const res = await fetch('/api/estimate-log/clear?userId=' + user.value.userId, {
                        method: 'DELETE'
                    });
                    if (!res.ok) {
                        window.Toast.error('清空失败');
                        return;
                    }
                    window.Toast.success('已清空');
                    loadLogs();
                } catch (e) {
                    window.Toast.error('网络错误：' + e.message);
                }
            });
        }

        // ★ 打开修改密码弹窗
        function openPwdModal() {
            pwdForm.oldPassword = '';
            pwdForm.newPassword = '';
            pwdForm.confirmPassword = '';
            pwdError.value = '';
            showPwdModal.value = true;
        }

        function closePwdModal() {
            showPwdModal.value = false;
            pwdLoading.value = false;
            pwdError.value = '';
        }

        // ★ 提交修改密码
        async function submitPwd() {
            pwdError.value = '';

            if (!pwdForm.oldPassword) {
                pwdError.value = '请输入原密码';
                return;
            }
            if (!pwdForm.newPassword) {
                pwdError.value = '请输入新密码';
                return;
            }
            if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=]{8,20}$/.test(pwdForm.newPassword)) {
                pwdError.value = '新密码需 8-20 位，含字母和数字';
                return;
            }
            if (pwdForm.newPassword !== pwdForm.confirmPassword) {
                pwdError.value = '两次输入的密码不一致';
                return;
            }

            pwdLoading.value = true;
            try {
                const res = await fetch('/api/user/change-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: user.value.username,
                        oldPassword: pwdForm.oldPassword,
                        newPassword: pwdForm.newPassword,
                    })
                });
                const data = await res.json();
                if (!data.success) {
                    pwdError.value = data.msg || '修改失败';
                    return;
                }
                window.Toast.success('密码修改成功');
                closePwdModal();
            } catch (e) {
                pwdError.value = '网络错误：' + e.message;
            } finally {
                pwdLoading.value = false;
            }
        }

        onMounted(loadLogs);

        return {
            user, logs, loading, detailLog, avatarText,
            formatPrice, formatTime,
            getConditionText, getConditionColor, getConditionClass, // ★ 导出新增的方法
            openDetail, removeLog, clearAll,
            showPwdModal, pwdLoading, pwdError, pwdForm,
            openPwdModal, closePwdModal, submitPwd,
        };
    },
};