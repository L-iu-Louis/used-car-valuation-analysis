window.Pages = window.Pages || {};

window.Pages.Login = {
    name: 'Login',
    template: `
        <div class="login-page">
                        <div class="login-left">
                <img src="./login-bg/login-bg.jpg" alt="背景" class="login-bg-img" />
                <div class="login-center-text">
                    <h1 class="center-title">数据驱动</h1>
                    <h1 class="center-title">让每一辆二手车</h1>
                    <h1 class="center-title">
                        都有<span class="center-highlight">真实的价</span>
                    </h1>
                    <p class="center-desc">基于真实成交数据，为您的爱车精准定价</p>
                </div>
            </div>

            <div class="login-right">
                <div class="login-card">

                    <template v-if="mode === 'login'">
                        <h2 class="form-title">欢迎回来</h2>
                        <p class="form-sub">登录您的账号，继续探索</p>

                        <div class="form-field">
                            <label>用户名 / 邮箱</label>
                            <input type="text" v-model="loginForm.username"
                                   placeholder="请输入用户名或邮箱"
                                   @keyup.enter="doLogin" />
                        </div>

                        <div class="form-field">
                            <label>密码</label>
                            <input type="password" v-model="loginForm.password"
                                   placeholder="请输入密码"
                                   @keyup.enter="doLogin" />
                        </div>

                        <div class="form-row-inline">
                            <a class="link-forgot" @click="mode = 'forgot'">忘记密码？</a>
                        </div>

                        <button class="btn-login" @click="doLogin" :disabled="loading">
                            {{ loading ? '登录中...' : '登 录' }}
                        </button>

                        <div class="form-footer">
                            还没有账号？<a @click="mode = 'register'">立即注册</a>
                        </div>
                    </template>

                    <template v-else-if="mode === 'register'">
                        <h2 class="form-title">创建账号</h2>
                        <p class="form-sub">注册后即可使用完整功能</p>

                        <div class="form-field">
                            <label>用户名 <span class="required">*</span></label>
                            <input type="text" v-model="registerForm.username"
                                   placeholder="4-16 位字母或数字"
                                   @blur="validateField('username')" />
                            <div v-if="errors.username" class="field-error">{{ errors.username }}</div>
                        </div>

                        <div class="form-field">
                            <label>邮箱 <span class="required">*</span></label>
                            <input type="text" v-model="registerForm.email"
                                   placeholder="请输入邮箱地址"
                                   @blur="validateField('email')" />
                            <div v-if="errors.email" class="field-error">{{ errors.email }}</div>
                        </div>

                        <div class="form-field">
                            <label>邮箱验证码 <span class="required">*</span></label>
                            <div class="code-row">
                                <input type="text" v-model="registerForm.code"
                                       placeholder="6 位验证码" maxlength="6" />
                                <button class="btn-code"
                                        :disabled="codeCooldown > 0"
                                        @click="sendCode">
                                    {{ codeCooldown > 0 ? codeCooldown + 's' : '获取验证码' }}
                                </button>
                            </div>
                            <div v-if="errors.code" class="field-error">{{ errors.code }}</div>
                        </div>

                        <div class="form-field">
                            <label>密码 <span class="required">*</span></label>
                            <input type="password" v-model="registerForm.password"
                                   placeholder="8-20 位，含字母和数字"
                                   @blur="validateField('password')" />
                            <div v-if="errors.password" class="field-error">{{ errors.password }}</div>
                        </div>

                        <div class="form-field">
                            <label>确认密码 <span class="required">*</span></label>
                            <input type="password" v-model="registerForm.confirmPassword"
                                   placeholder="请再次输入密码"
                                   @blur="validateField('confirmPassword')" />
                            <div v-if="errors.confirmPassword" class="field-error">{{ errors.confirmPassword }}</div>
                        </div>

                        <button class="btn-login" @click="doRegister" :disabled="loading">
                            {{ loading ? '注册中...' : '注 册' }}
                        </button>

                        <div class="form-footer">
                            已有账号？<a @click="mode = 'login'">返回登录</a>
                        </div>
                    </template>

                    <template v-else-if="mode === 'forgot'">
                        <h2 class="form-title">重置密码</h2>
                        <p class="form-sub">通过邮箱验证找回您的账号</p>

                        <div class="form-field">
                            <label>邮箱 <span class="required">*</span></label>
                            <input type="text" v-model="forgotForm.email"
                                   placeholder="请输入注册时的邮箱" />
                        </div>

                        <div class="form-field">
                            <label>验证码 <span class="required">*</span></label>
                            <div class="code-row">
                                <input type="text" v-model="forgotForm.code"
                                       placeholder="6 位验证码" maxlength="6" />
                                <button class="btn-code"
                                        :disabled="codeCooldown > 0"
                                        @click="sendCode">
                                    {{ codeCooldown > 0 ? codeCooldown + 's' : '获取验证码' }}
                                </button>
                            </div>
                        </div>

                        <div class="form-field">
                            <label>新密码 <span class="required">*</span></label>
                            <input type="password" v-model="forgotForm.password"
                                   placeholder="8-20 位，含字母和数字" />
                        </div>

                        <div class="form-field">
                            <label>确认新密码 <span class="required">*</span></label>
                            <input type="password" v-model="forgotForm.confirmPassword"
                                   placeholder="请再次输入新密码" />
                        </div>

                        <button class="btn-login" @click="doReset" :disabled="loading">
                            {{ loading ? '重置中...' : '重置密码' }}
                        </button>

                        <div class="form-footer">
                            <a @click="mode = 'login'">返回登录</a>
                        </div>
                    </template>

                </div>
            </div>
        </div>
    `,
    setup() {
        const { ref, reactive } = Vue;

        const mode = ref('login');
        const loading = ref(false);
        const codeCooldown = ref(0);

        const loginForm = reactive({ username: '', password: '', remember: false });
        const registerForm = reactive({
            username: '', email: '', code: '', password: '', confirmPassword: ''
        });
        const forgotForm = reactive({
            email: '', code: '', password: '', confirmPassword: ''
        });

        const errors = reactive({
            username: '', email: '', code: '', password: '', confirmPassword: ''
        });

        const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=]{8,20}$/;
        const USERNAME_REGEX = /^[a-zA-Z0-9_]{4,16}$/;

        function validateField(field) {
            errors[field] = '';
            if (field === 'username') {
                if (!registerForm.username) errors.username = '请输入用户名';
                else if (!USERNAME_REGEX.test(registerForm.username)) errors.username = '用户名需 4-16 位字母或数字';
            }
            if (field === 'email') {
                if (!registerForm.email) errors.email = '请输入邮箱';
                else if (!EMAIL_REGEX.test(registerForm.email)) errors.email = '邮箱格式不正确';
            }
            if (field === 'password') {
                if (!registerForm.password) errors.password = '请输入密码';
                else if (!PASSWORD_REGEX.test(registerForm.password)) errors.password = '密码需 8-20 位，含字母和数字';
            }
            if (field === 'confirmPassword') {
                if (!registerForm.confirmPassword) errors.confirmPassword = '请再次输入密码';
                else if (registerForm.confirmPassword !== registerForm.password) errors.confirmPassword = '两次输入的密码不一致';
            }
        }

        async function sendCode() {
            let email = mode.value === 'register' ? registerForm.email : forgotForm.email;
            if (!EMAIL_REGEX.test(email)) { Toast.warning('请先输入正确的邮箱'); return; }
            try {
                const res = await fetch('/api/user/send-code', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                const data = await res.json();
                if (data.success) {
                    Toast.success(data.msg);
                    codeCooldown.value = 60;
                    const timer = setInterval(() => {
                        codeCooldown.value--;
                        if (codeCooldown.value <= 0) clearInterval(timer);
                    }, 1000);
                } else {
                    Toast.error(data.msg || '发送失败');
                }
            } catch (e) {
                Toast.error('网络错误：' + e.message);
            }
        }

        async function doLogin() {
            if (!loginForm.username || !loginForm.password) {
                Toast.warning('请输入账号和密码');
                return;
            }
            loading.value = true;
            try {
                const res = await fetch('/api/user/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: loginForm.username, password: loginForm.password })
                });
                const data = await res.json();
                if (!data.success) {
                    Toast.error(data.msg || '登录失败');
                    return;
                }

                Toast.success('登录成功，欢迎回来！');

                const user = { userId: data.userId,username: data.username, email: data.email, loginTime: Date.now() };
                window.Utils.setUser(user);
                window.dispatchEvent(new Event('user-change'));

                const redirect = JSON.parse(sessionStorage.getItem('redirectAfterLogin') || 'null');
                setTimeout(() => {
                    if (redirect) {
                        window.location.hash = '#' + redirect.from;
                    } else {
                        window.location.hash = '#/';
                    }
                }, 600);
            } catch (e) {
                Toast.error('网络错误：' + e.message);
            } finally {
                loading.value = false;
            }
        }

        async function doRegister() {
            validateField('username');
            validateField('email');
            validateField('password');
            validateField('confirmPassword');
            errors.code = (!registerForm.code || registerForm.code.length !== 6) ? '请输入 6 位验证码' : '';
            if (errors.username || errors.email || errors.password || errors.confirmPassword || errors.code) {
                Toast.warning('请检查表单填写是否正确');
                return;
            }

            loading.value = true;
            try {
                const res = await fetch('/api/user/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: registerForm.username,
                        email: registerForm.email,
                        code: registerForm.code,
                        password: registerForm.password
                    })
                });
                const data = await res.json();
                if (!data.success) {
                    Toast.error(data.msg || '注册失败');
                    return;
                }
                Toast.success('注册成功，正在跳转登录...');
                setTimeout(() => {
                    mode.value = 'login';
                    loginForm.username = registerForm.username;
                }, 800);
            } catch (e) {
                Toast.error('网络错误：' + e.message);
            } finally {
                loading.value = false;
            }
        }

        async function doReset() {
            if (!EMAIL_REGEX.test(forgotForm.email)) { Toast.warning('请输入正确的邮箱'); return; }
            if (forgotForm.password !== forgotForm.confirmPassword) { Toast.warning('两次输入的密码不一致'); return; }
            if (!PASSWORD_REGEX.test(forgotForm.password)) { Toast.warning('密码需 8-20 位，含字母和数字'); return; }

            loading.value = true;
            try {
                const res = await fetch('/api/user/reset-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: forgotForm.email,
                        code: forgotForm.code,
                        password: forgotForm.password
                    })
                });
                const data = await res.json();
                if (!data.success) {
                    Toast.error(data.msg || '重置失败');
                    return;
                }
                Toast.success('密码重置成功，请重新登录');
                setTimeout(() => {
                    mode.value = 'login';
                }, 800);
            } catch (e) {
                Toast.error('网络错误：' + e.message);
            } finally {
                loading.value = false;
            }
        }

        return {
            mode, loading, codeCooldown,
            loginForm, registerForm, forgotForm,
            errors, validateField, sendCode,
            doLogin, doRegister, doReset,
        };
    },
};