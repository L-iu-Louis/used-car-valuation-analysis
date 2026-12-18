// 全局消息提示组件（替代 alert / confirm）
window.Toast = (function () {

    let container = null;

    function ensureContainer() {
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
        return container;
    }

    function show(message, type = 'info', duration = 2500) {
        const c = ensureContainer();
        const el = document.createElement('div');
        el.className = 'toast-item toast-' + type;

        const icons = { success: '✓', error: '✕', warning: '!', info: 'i' };
        el.innerHTML = `
            <div class="toast-icon">${icons[type] || 'i'}</div>
            <div class="toast-message">${message}</div>
        `;

        c.appendChild(el);

        requestAnimationFrame(() => el.classList.add('toast-show'));

        const timer = setTimeout(() => close(el), duration);
        el.addEventListener('click', () => { clearTimeout(timer); close(el); });
    }

    function close(el) {
        el.classList.remove('toast-show');
        el.classList.add('toast-hide');
        setTimeout(() => el.remove(), 300);
    }

    /**
     * 自定义确认弹窗
     * @param {string} message 消息
     * @param {function} onConfirm 点击确定的回调
     * @param {string} title 标题
     */
    function confirm(message, onConfirm, title = '提示') {
        const mask = document.createElement('div');
        mask.className = 'toast-modal-mask';
        mask.innerHTML = `
            <div class="toast-modal">
                <div class="toast-modal-title">${title}</div>
                <div class="toast-modal-message">${message}</div>
                <div class="toast-modal-actions">
                    <button class="toast-btn toast-btn-cancel">取消</button>
                    <button class="toast-btn toast-btn-confirm">确定</button>
                </div>
            </div>
        `;
        document.body.appendChild(mask);

        requestAnimationFrame(() => mask.classList.add('toast-modal-show'));

        const closeModal = () => {
            mask.classList.remove('toast-modal-show');
            setTimeout(() => mask.remove(), 250);
        };

        mask.querySelector('.toast-btn-cancel').onclick = closeModal;
        mask.querySelector('.toast-btn-confirm').onclick = () => {
            closeModal();
            if (typeof onConfirm === 'function') onConfirm();
        };
        mask.onclick = (e) => { if (e.target === mask) closeModal(); };
    }

    return {
        success: (msg, d) => show(msg, 'success', d),
        error:   (msg, d) => show(msg, 'error',   d || 3500),
        warning: (msg, d) => show(msg, 'warning', d),
        info:    (msg, d) => show(msg, 'info',    d),
        confirm: confirm,
    };
})();