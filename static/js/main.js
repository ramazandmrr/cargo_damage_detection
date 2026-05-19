/* ============================================================
   KARGO HATA TESPİTİ — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ——— UPLOAD PAGE ———
    const dropzone     = document.getElementById('dropzone');
    const fileInput    = document.getElementById('fileInput');
    const dropzoneIdle = document.getElementById('dropzoneIdle');
    const dropzonePreview = document.getElementById('dropzonePreview');
    const previewImg   = document.getElementById('previewImg');
    const previewName  = document.getElementById('previewName');
    const previewSize  = document.getElementById('previewSize');
    const removeBtn    = document.getElementById('removeFile');
    const analyzeBtn   = document.getElementById('analyzeBtn');
    const uploadForm   = document.getElementById('uploadForm');
    const btnText      = document.querySelector('.btn-text');
    const btnLoading   = document.querySelector('.btn-loading');

    if (!dropzone) return;

    // Click to open file dialog
    dropzone.addEventListener('click', (e) => {
        if (e.target === removeBtn || removeBtn?.contains(e.target)) return;
        fileInput.click();
    });

    // File selected via input
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            handleFile(fileInput.files[0]);
        }
    });

    // Drag & Drop
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (isValidFile(file)) {
                fileInput.files = files;
                handleFile(file);
            } else {
                showToast('Geçersiz dosya formatı. JPG, PNG, WEBP veya BMP yükleyin.', 'error');
            }
        }
    });

    // Remove file
    removeBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        resetDropzone();
    });

    // Form submit
    uploadForm?.addEventListener('submit', (e) => {
        if (!fileInput.files.length) {
            e.preventDefault();
            return;
        }
        if (btnText) btnText.style.display = 'none';
        if (btnLoading) btnLoading.style.display = 'flex';
        if (analyzeBtn) analyzeBtn.disabled = true;
    });

    function handleFile(file) {
        if (!isValidFile(file)) {
            showToast('Geçersiz dosya formatı.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewName.textContent = file.name;
            previewSize.textContent = formatBytes(file.size);
            dropzoneIdle.style.display = 'none';
            dropzonePreview.style.display = 'block';
            analyzeBtn.disabled = false;
            dropzone.style.padding = '16px';
        };
        reader.readAsDataURL(file);
    }

    function resetDropzone() {
        fileInput.value = '';
        previewImg.src = '';
        dropzonePreview.style.display = 'none';
        dropzoneIdle.style.display = 'block';
        analyzeBtn.disabled = true;
        dropzone.style.padding = '';
    }

    function isValidFile(file) {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp'];
        return allowed.includes(file.type);
    }

    function formatBytes(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    // ——— TOAST NOTIFICATIONS ———
    function showToast(message, type = 'info') {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            right: 24px;
            padding: 14px 20px;
            background: ${type === 'error' ? '#E53935' : '#323232'};
            color: white;
            border-radius: 10px;
            font-family: 'DM Sans', sans-serif;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 8px 24px rgba(0,0,0,.2);
            z-index: 9999;
            transform: translateY(20px);
            opacity: 0;
            transition: all .3s cubic-bezier(.4,0,.2,1);
        `;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.transform = 'translateY(0)';
            toast.style.opacity = '1';
        });

        setTimeout(() => {
            toast.style.transform = 'translateY(20px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    // ——— RESULT PAGE ANIMATIONS ———
    const statusBanner = document.querySelector('.status-banner');
    if (statusBanner) {
        statusBanner.style.opacity = '0';
        statusBanner.style.transform = 'translateY(-16px)';
        statusBanner.style.transition = 'all .5s cubic-bezier(.4,0,.2,1)';
        setTimeout(() => {
            statusBanner.style.opacity = '1';
            statusBanner.style.transform = 'translateY(0)';
        }, 100);
    }

    // Staggered detection items animation
    document.querySelectorAll('.detection-item').forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(-12px)';
        item.style.transition = `all .35s ease ${i * 0.07 + 0.3}s`;
        setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateX(0)';
        }, 50);
    });

    // Action buttons entrance
    document.querySelectorAll('.action-btn').forEach((btn, i) => {
        btn.style.opacity = '0';
        btn.style.transform = 'translateY(20px)';
        btn.style.transition = `all .4s ease ${i * 0.12 + 0.5}s`;
        setTimeout(() => {
            btn.style.opacity = '1';
            btn.style.transform = 'translateY(0)';
        }, 50);
    });

});
