$(function () {
    // Add New and Edit: load the form partial
    $(document).on('click', '[data-load]', function () {
        const url = $(this).data('load');
        $.get(url)
            .done(function (html) {
                const container = $('#divForm');
                container.html(html);
                const top = container.offset();
                if (top) {
                    $('html, body').animate({ scrollTop: Math.max(0, top.top - 90) }, 220);
                }
            })
            .fail(showAjaxError);
    });

    // Save: any form with class ajax-form
    $(document).on('submit', 'form.ajax-form', function (e) {
        e.preventDefault();
        const form = $(this);
        const submitBtn = form.find('button[type="submit"]');
        const originalHtml = submitBtn.html();

        submitBtn.prop('disabled', true).html(
            '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span> Saving...'
        );

        $.post(form.attr('action'), form.serialize())
            .done(function (res) {
                if (res && res.success) {
                    window.queueToast(res.message || 'Record saved successfully.', 'success');
                    window.location.reload();
                } else {
                    window.showToast((res && res.message) || 'Could not save record.', 'error');
                    submitBtn.prop('disabled', false).html(originalHtml);
                }
            })
            .fail(function (xhr) {
                submitBtn.prop('disabled', false).html(originalHtml);
                showAjaxError(xhr);
            });
    });

    // Delete: uses shared premium confirmation modal
    $(document).on('click', '[data-delete]', function () {
        const btn = $(this);
        const url = btn.data('delete');
        const id = btn.data('id');
        const itemName = btn.data('name') || '';
        const title = btn.data('title') || 'Delete record?';
        const message = btn.data('message') || 'This action cannot be undone. The record will be permanently removed.';
        const token = $('input[name="__RequestVerificationToken"]').first().val();

        window.showConfirmDelete({
            title: title,
            message: message,
            itemName: itemName,
            confirmText: 'Delete',
            onConfirm: function (done) {
                $.post(url, {
                    id: id,
                    __RequestVerificationToken: token
                })
                    .done(function (res) {
                        if (res && res.success) {
                            done(true);
                            window.queueToast(res.message || 'Record deleted successfully.', 'success');
                            window.location.reload();
                        } else {
                            done(true);
                            window.showToast((res && res.message) || 'Could not delete record.', 'error');
                        }
                    })
                    .fail(function (xhr) {
                        done(true);
                        showAjaxError(xhr);
                    });
            }
        });
    });

    // Close form panel
    $(document).on('click', '[data-close]', function () {
        $('#divForm').empty();
    });

    function showAjaxError(xhr) {
        const msg = xhr.status === 0
            ? 'Network error. Please check your connection and try again.'
            : `Request failed (${xhr.status}${xhr.statusText ? ': ' + xhr.statusText : ''}).`;
        window.showToast(msg, 'error', 'Request Error');
    }
});
