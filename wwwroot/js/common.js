/* ==========================================================================
   LibraryDesk — Common Shared UI Utilities (Toasts, Confirm Modal, DataTables)
   ========================================================================== */

(function (window, $) {
    'use strict';

    const TOAST_STORAGE_KEY = 'ld_pending_toast';

    const TOAST_META = {
        success: { title: 'Success', icon: 'bi-check-circle-fill' },
        error: { title: 'Error', icon: 'bi-x-circle-fill' },
        warning: { title: 'Warning', icon: 'bi-exclamation-triangle-fill' },
        info: { title: 'Notice', icon: 'bi-info-circle-fill' }
    };

    function escapeHtml(text) {
        return $('<div>').text(text == null ? '' : String(text)).html();
    }

    /**
     * Show a premium floating toast notification.
     * @param {string} message - Body message to display.
     * @param {'success'|'error'|'warning'|'info'} [type='success'] - Toast style.
     * @param {string|null} [title=null] - Optional custom heading.
     * @param {number} [duration=3500] - Auto-dismiss time in ms.
     */
    window.showToast = function (message, type = 'success', title = null, duration = 3500) {
        const stack = document.getElementById('toastStack');
        if (!stack) return;

        const kind = TOAST_META[type] ? type : 'info';
        const meta = TOAST_META[kind];
        const heading = title || meta.title;

        const toast = document.createElement('div');
        toast.className = `app-toast app-toast-${kind}`;
        toast.setAttribute('role', kind === 'error' ? 'alert' : 'status');
        toast.innerHTML = `
            <span class="app-toast-icon"><i class="bi ${meta.icon}"></i></span>
            <div class="app-toast-content">
                <div class="app-toast-title">${escapeHtml(heading)}</div>
                <div class="app-toast-message">${escapeHtml(message)}</div>
            </div>
            <button type="button" class="app-toast-close" aria-label="Close">
                <i class="bi bi-x-lg"></i>
            </button>
            <span class="app-toast-progress" style="animation-duration:${duration}ms"></span>
        `;

        stack.appendChild(toast);

        // Trigger slide-in animation on next frame
        requestAnimationFrame(() => toast.classList.add('show'));

        let removed = false;
        const dismiss = () => {
            if (removed) return;
            removed = true;
            toast.classList.remove('show');
            toast.classList.add('hiding');
            setTimeout(() => toast.remove(), 300);
        };

        const timer = setTimeout(dismiss, duration);

        toast.querySelector('.app-toast-close').addEventListener('click', () => {
            clearTimeout(timer);
            dismiss();
        });
    };

    /**
     * Queue a toast notification to appear immediately after a page reload.
     */
    window.queueToast = function (message, type = 'success', title = null) {
        try {
            sessionStorage.setItem(TOAST_STORAGE_KEY, JSON.stringify({ message, type, title }));
        } catch (e) {
            // Fallback if sessionStorage is unavailable
            window.showToast(message, type, title);
        }
    };

    function flushQueuedToast() {
        try {
            const raw = sessionStorage.getItem(TOAST_STORAGE_KEY);
            if (!raw) return;
            sessionStorage.removeItem(TOAST_STORAGE_KEY);
            const data = JSON.parse(raw);
            if (data && data.message) {
                window.showToast(data.message, data.type || 'success', data.title || null);
            }
        } catch (e) {
            sessionStorage.removeItem(TOAST_STORAGE_KEY);
        }
    }

    /**
     * Show the shared premium delete confirmation modal.
     * @param {Object} options
     * @param {string} [options.title]
     * @param {string} [options.message]
     * @param {string} [options.itemName]
     * @param {string} [options.confirmText]
     * @param {Function} options.onConfirm - Callback invoked with (done) helper.
     */
    window.showConfirmDelete = function (options = {}) {
        const modalEl = document.getElementById('confirmDeleteModal');
        if (!modalEl || typeof bootstrap === 'undefined') {
            if (confirm(options.message || 'Delete this record?')) {
                options.onConfirm && options.onConfirm(() => {});
            }
            return;
        }

        const titleEl = document.getElementById('confirmDeleteTitle');
        const msgEl = document.getElementById('confirmDeleteMessage');
        const itemEl = document.getElementById('confirmDeleteItem');
        const confirmBtn = document.getElementById('confirmDeleteBtn');
        const labelEl = confirmBtn.querySelector('.btn-label');
        const spinnerEl = confirmBtn.querySelector('.spinner-border');

        titleEl.textContent = options.title || 'Delete record?';
        msgEl.textContent = options.message || 'This action cannot be undone. The record will be permanently removed.';
        labelEl.textContent = options.confirmText || 'Delete';

        if (options.itemName) {
            itemEl.textContent = options.itemName;
            itemEl.classList.remove('d-none');
        } else {
            itemEl.textContent = '';
            itemEl.classList.add('d-none');
        }

        const setLoading = (loading) => {
            confirmBtn.disabled = loading;
            spinnerEl.classList.toggle('d-none', !loading);
            labelEl.textContent = loading ? 'Deleting...' : (options.confirmText || 'Delete');
        };

        setLoading(false);

        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

        // Replace click handler cleanly so listeners never stack
        const freshBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(freshBtn, confirmBtn);

        freshBtn.addEventListener('click', function () {
            const btnLabel = freshBtn.querySelector('.btn-label');
            const btnSpinner = freshBtn.querySelector('.spinner-border');
            freshBtn.disabled = true;
            btnSpinner.classList.remove('d-none');
            btnLabel.textContent = 'Deleting...';

            const done = (closeModal = true) => {
                freshBtn.disabled = false;
                btnSpinner.classList.add('d-none');
                btnLabel.textContent = options.confirmText || 'Delete';
                if (closeModal) modal.hide();
            };

            if (typeof options.onConfirm === 'function') {
                options.onConfirm(done);
            } else {
                done(true);
            }
        });

        modal.show();
    };

    /**
     * Initialize all tables marked with `.data-table` using shared premium defaults.
     */
    window.initDataTables = function () {
        if (!$.fn.DataTable) return;

        $('table.data-table').each(function () {
            if ($.fn.DataTable.isDataTable(this)) return;

            const emptyTitle = $(this).data('empty-title') || 'No records found';
            const emptySub = $(this).data('empty-sub') || 'Click "Add New" to create your first entry.';

            $(this).DataTable({
                responsive: true,
                pageLength: 10,
                lengthMenu: [5, 10, 25, 50],
                order: [],
                columnDefs: [
                    { targets: 'no-sort', orderable: false, searchable: false }
                ],
                language: {
                    search: '',
                    searchPlaceholder: 'Search records...',
                    lengthMenu: 'Show _MENU_',
                    info: 'Showing _START_ to _END_ of _TOTAL_ entries',
                    infoEmpty: 'No entries to display',
                    infoFiltered: '(filtered from _MAX_ total)',
                    zeroRecords: `
                        <div class="dt-empty-state">
                            <i class="bi bi-search"></i>
                            <strong>No matching records</strong>
                            <span>Try adjusting your search keywords.</span>
                        </div>`,
                    emptyTable: `
                        <div class="dt-empty-state">
                            <i class="bi bi-inbox"></i>
                            <strong>${escapeHtml(emptyTitle)}</strong>
                            <span>${escapeHtml(emptySub)}</span>
                        </div>`,
                    paginate: {
                        first: '<i class="bi bi-chevron-double-left"></i>',
                        previous: '<i class="bi bi-chevron-left"></i>',
                        next: '<i class="bi bi-chevron-right"></i>',
                        last: '<i class="bi bi-chevron-double-right"></i>'
                    }
                }
            });
        });
    };

    // Elevate topbar slightly on scroll
    function bindNavbarScroll() {
        const navbar = document.getElementById('appNavbar');
        if (!navbar) return;
        const toggle = () => navbar.classList.toggle('scrolled', window.scrollY > 8);
        toggle();
        window.addEventListener('scroll', toggle, { passive: true });
    }

    $(function () {
        bindNavbarScroll();
        window.initDataTables();
        flushQueuedToast();
    });

})(window, jQuery);
