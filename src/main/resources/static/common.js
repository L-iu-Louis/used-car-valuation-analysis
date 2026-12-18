window.Utils = (function () {

    // =====================================================
    // 品牌名称归一化
    // 只用于前端识别和显示车标，不修改数据库品牌
    // =====================================================

    const BRAND_ALIASES = {
        // ---------- 主品牌归并 ----------
        '广汽传祺': '传祺',
        '北京': '北京汽车',
        '北汽': '北京汽车',
        '新宝骏': '宝骏',
        '奇瑞QQ': 'QQ',
        '奇瑞 QQ': 'QQ',
        '上汽大通MAXUS': '上汽大通',
        '上汽大通 MAXUS': '上汽大通',
        '江汽集团': '江淮',
        '华晨中华': '中华',

        // ---------- 子品牌归到母品牌 ----------
        '吉利银河': '吉利',
        '银河': '吉利',
        '吉利几何': '吉利',
        '几何': '吉利',
        '长安启源': '长安',
        '长安欧尚': '长安',
        '欧尚': '长安',
        '北京越野': '北京汽车',
        '东风风行': '东风',
        '东风风神': '东风',
        '东风风光': '东风',
        '风光': '东风',

        // ---------- 合资前缀 ----------
        '一汽大众': '大众',
        '上汽大众': '大众',
        '一汽丰田': '丰田',
        '广汽丰田': '丰田',
        '东风日产': '日产',
        '郑州日产': '日产',
        '广汽本田': '本田',
        '东风本田': '本田',
        '长安福特': '福特',
        '江铃福特': '福特',
        '北京奔驰': '奔驰',
        '华晨宝马': '宝马',
        '一汽奥迪': '奥迪',
        '上汽斯柯达': '斯柯达',
        '东风标致': '标致',
        '东风雪铁龙': '雪铁龙',
        '长安铃木': '铃木',
        '昌河铃木': '铃木',
        '东南三菱': '三菱',
        '广汽三菱': '三菱',
        '一汽马自达': '马自达',
        '长安马自达': '马自达',
        '沃尔沃亚太': '沃尔沃',
        '奇瑞捷豹路虎': '路虎'
    };


    const BRAND_LOGO_FILES = {
        // ---------- 英文及特殊品牌 ----------
        'DS': 'ds.png',
        'iCAR': 'icar.png',
        'Jeep': 'jeep.png',
        'MINI': 'mini.png',
        'QQ': 'qq.png',
        'smart': 'smart.png',

        // ---------- 主流合资 ----------
        '大众': 'dazhong.png',
        '丰田': 'fengtian.png',
        '本田': 'bentian.png',
        '宝马': 'baoma.png',
        '奔驰': 'benchi.png',
        '别克': 'bieke.png',
        '福特': 'fute.png',
        '日产': 'richan.png',
        '现代': 'xiandai.png',
        '奥迪': 'aodi.png',
        '雪佛兰': 'xuefulan.png',
        '起亚': 'qiya.png',
        '马自达': 'mazida.png',
        '标致': 'biaozhi.png',
        '雪铁龙': 'xuetielong.png',
        '斯柯达': 'sikeda.png',
        '三菱': 'sanling.png',
        '铃木': 'lingmu.png',
        '沃尔沃': 'woerwo.png',
        '雷克萨斯': 'leikesasi.png',
        '凯迪拉克': 'kaidilake.png',
        '林肯': 'linken.png',
        '捷豹': 'jiebao.png',
        '路虎': 'luhu.jpg',
        '保时捷': 'baoshijie.png',
        '特斯拉': 'tesila.png',
        '英菲尼迪': 'yingfeinidi.png',
        '讴歌': 'ouge.png',
        '雷诺': 'leinuo.png',
        '菲亚特': 'feiyate.png',
        '玛莎拉蒂': 'mashaladi.png',
        '斯巴鲁': 'sibalu.png',
        '五十铃': 'wushiling.png',
        '大运': 'dayun.png',
        '宝沃': 'baowo.png',
        '悍马': 'hanma.png',

        // ---------- 国产主流 ----------
        '比亚迪': 'byd.png',
        '奇瑞': 'qirui.png',
        '吉利': 'jili.png',
        '长安': 'changan.png',
        '长城': 'changcheng.png',
        '哈弗': 'hafu.jpg',
        '红旗': 'hongqi.png',
        '荣威': 'rongwei.png',
        '名爵': 'mingjue.png',
        '五菱': 'wuling.png',
        '宝骏': 'baojun.png',
        '东风': 'dongfeng.png',
        '东南': 'dongnan.png',
        '传祺': 'guangqi.png',
        '上汽大通': 'shangqidatong.png',
        '江淮': 'jianghuai.png',
        '北京汽车': 'beiqi.png',
        '奔腾': 'benteng.png',
        '中华': 'zhonghua.png',
        '金杯': 'jinbei.png',
        '众泰': 'zhongtai.png',
        '陆风': 'lufeng.png',
        '猎豹': 'liebao.png',
        '海马': 'haima.png',
        '福田': 'futian.png',
        '江铃': 'jiangling.png',
        '观致': 'guanzhi.png',
        '凯翼': 'kaiyi.png',
        '启辰': 'qichen.png',
        '捷途': 'jietu.png',
        '星途': 'xingtu.png',
        '坦克': 'tanke.png',
        '魏牌': 'weipai.png',
        '欧拉': 'oula.png',
        '捷达': 'jieda.png',
        '华泰': 'huatai.png',
        '思皓': 'sihao.png',
        '华境': 'huajing.png',
        '恒天': 'hengtian.png',
        '汉腾': 'hanteng.png',
        '斯威': 'siwei.png',
        '纳智捷': 'nazhijie.png',


        // ---------- 新能源 ----------
        '蔚来': 'weilai.png',
        '小鹏': 'xiaopeng.png',
        '理想': 'lixiang.png',
        '问界': 'wenjie.png',
        '智界': 'zhijie.png',
        '享界': 'xiangjie.png',
        '尚界': 'shangjie.png',
        '零跑': 'lingpao.png',
        '哪吒': 'nezha.png',
        '极氪': 'jike.png',
        '岚图': 'lantu.png',
        '深蓝': 'shenlan.jpg',
        '阿维塔': 'aweida.png',
        '智己': 'zhiji.png',
        '飞凡': 'feifan.png',
        '腾势': 'tengshi.png',
        '方程豹': 'fangchengbao.png',
        '小米': 'xiaomi.png',
        '乐道': 'ledao.png',
        '领克': 'lingke.png',
        '蓝电': 'landian.png'

    };


    // =====================================================
    // 品牌颜色（未命中的用名称哈希生成）
    // =====================================================

    const BRAND_COLORS = {
        '大众': ['#0a3d62', '#3c6382'],
        '丰田': ['#b71540', '#eb2f06'],
        '本田': ['#c0392b', '#e74c3c'],
        '宝马': ['#1e3799', '#4a69bd'],
        '奔驰': ['#2c3e50', '#34495e'],
        '奥迪': ['#7f8c8d', '#95a5a6'],
        '别克': ['#b33939', '#cd6133'],
        '福特': ['#1e3799', '#0652DD'],
        '日产': ['#c0392b', '#e74c3c'],
        '现代': ['#218c74', '#2ed573'],
        '雪佛兰': ['#c0392b', '#b71540'],
        '起亚': ['#b71540', '#e55039'],
        '比亚迪': ['#1e3799', '#0652DD'],
        '特斯拉': ['#b71540', '#e74c3c'],
        '法拉利': ['#b71540', '#e55039'],
        '兰博基尼': ['#222f3e', '#b71540'],
        '东南': ['#c0392b', '#e74c3c']
    };


    const BG_GRADIENTS = [
        'linear-gradient(135deg, #f8fafc, #e2e8f0)',
        'linear-gradient(135deg, #f1f5f9, #cbd5e1)',
        'linear-gradient(135deg, #eef2ff, #e0e7ff)',
        'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
        'linear-gradient(135deg, #f7fee7, #ecfccb)',
        'linear-gradient(135deg, #fef3c7, #fde68a)',
        'linear-gradient(135deg, #fce7f3, #fbcfe8)',
        'linear-gradient(135deg, #ede9fe, #ddd6fe)'
    ];


    // =====================================================
    // 品牌名称清理
    // =====================================================

    function cleanBrandName(brand) {
        if (!brand) return '';

        return String(brand)
            .trim()
            .replace(/[\s\u3000]+/g, '')
            .replace(/（/g, '(')
            .replace(/）/g, ')');
    }


    // =====================================================
    // 获取标准品牌名称
    // =====================================================

    function normalizeBrand(brand) {
        let s = cleanBrandName(brand);

        if (!s) return '';

        // 英文品牌统一大小写
        const upper = s.toUpperCase();

        if (upper === 'DS') return 'DS';
        if (upper === 'ICAR') return 'iCAR';
        if (upper === 'JEEP') return 'Jeep';
        if (upper === 'MINI') return 'MINI';
        if (upper === 'QQ') return 'QQ';
        if (upper === 'SMART') return 'smart';

        s = BRAND_ALIASES[s] || s;

        // 「吉利汽车」「五菱汽车」这类统一去掉后缀
        if (!BRAND_LOGO_FILES[s] && s.endsWith('汽车')) {
            s = s.slice(0, -2);
        }

        return s;
    }


    // =====================================================
    // 品牌车标地址（自动识别 png / jpg）
    // =====================================================

    function logoUrl(brand) {
        const key = normalizeBrand(brand);
        if (!key) return '';
        const file = BRAND_LOGO_FILES[key];
        return file ? './logos/' + file + '?v=3' : '';
    }


    // =====================================================
    // 品牌徽章背景
    // =====================================================

    function badgeGradient(brand) {
        if (!brand) {
            return { background: '#ccc' };
        }

        const normalized = normalizeBrand(brand);

        const colors =
            BRAND_COLORS[normalized] ||
            BRAND_COLORS[brand];

        if (colors) {
            return {
                background:
                    `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`
            };
        }

        let hash = 0;

        for (let i = 0; i < normalized.length; i++) {
            hash = normalized.charCodeAt(i) +
                ((hash << 5) - hash);
        }

        const hue = Math.abs(hash) % 360;

        const color1 = `hsl(${hue}, 65%, 55%)`;
        const color2 = `hsl(${(hue + 30) % 360}, 65%, 40%)`;

        return {
            background:
                `linear-gradient(135deg, ${color1}, ${color2})`
        };
    }


    // =====================================================
    // 品牌简称
    // =====================================================

    function brandShort(brand) {
        const normalized = normalizeBrand(brand);

        if (!normalized) return '?';

        if (
            normalized === 'DS' ||
            normalized === 'iCAR' ||
            normalized === 'Jeep' ||
            normalized === 'MINI' ||
            normalized === 'QQ' ||
            normalized === 'smart'
        ) {
            return normalized;
        }

        return normalized.substring(0, 2);
    }


    // =====================================================
    // 背景渐变
    // =====================================================

    function bgGradient(idx) {
        return {
            background:
                BG_GRADIENTS[idx % BG_GRADIENTS.length]
        };
    }


    // =====================================================
    // 图片加载失败时显示文字徽章
    // =====================================================

    function onLogoError(imgElement, brand) {
        if (!imgElement) return;

        imgElement.style.display = 'none';

        let fallback = imgElement.nextElementSibling;

        if (!fallback) {
            fallback = document.createElement('span');

            fallback.className = 'brand-fallback-badge';

            fallback.style.width = '100%';
            fallback.style.height = '100%';
            fallback.style.display = 'flex';
            fallback.style.alignItems = 'center';
            fallback.style.justifyContent = 'center';
            fallback.style.color = '#fff';
            fallback.style.borderRadius = '50%';
            fallback.style.fontSize = '14px';
            fallback.style.fontWeight = 'bold';

            imgElement.parentNode.appendChild(fallback);
        }

        fallback.innerText = brandShort(brand);

        const gradient = badgeGradient(brand);

        fallback.style.background = gradient.background;
        fallback.style.display = 'flex';
    }


    // =====================================================
    // 用户状态工具
    // =====================================================

    function getUser() {
        try {
            return JSON.parse(
                localStorage.getItem('user') || 'null'
            );
        } catch (e) {
            return null;
        }
    }


    function setUser(user) {
        localStorage.setItem(
            'user',
            JSON.stringify(user)
        );
    }


    function clearUser() {
        localStorage.removeItem('user');
    }


    function isLoggedIn() {
        return getUser() !== null;
    }


    // =====================================================
    // 对外暴露
    // =====================================================

    return {
        BRAND_ALIASES,
        BRAND_LOGO_FILES,
        BRAND_COLORS,
        BG_GRADIENTS,

        cleanBrandName,
        normalizeBrand,

        logoUrl,
        badgeGradient,
        brandShort,
        bgGradient,
        onLogoError,

        getUser,
        setUser,
        clearUser,
        isLoggedIn
    };

})();