const PLACEHOLDER = 'Hasil terjemahan akan muncul di sini';

const optionsMap = {
    'indo': [
        { val: 'ngoko', label: 'Jawa Ngoko' },
        { val: 'krama-lugu', label: 'Jawa Krama Lugu' },
        { val: 'krama-alus', label: 'Jawa Krama Alus' }
    ],
    'jawa': [
        { val: 'indo', label: 'Indonesia' }
    ]
};

let toastTimer = null;

document.addEventListener('DOMContentLoaded', () => {
    updateOptions();
});

function updateOptions() {
    const fromVal = document.getElementById('lang-from').value;
    const toSelect = document.getElementById('lang-to');

    toSelect.innerHTML = '';

    optionsMap[fromVal].forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.val;
        option.textContent = opt.label;
        toSelect.appendChild(option);
    });
}

function switchMode(mode) {
    const isBasa = mode === 'basa';

    document.querySelectorAll('.segment').forEach(btn => {
        const active = btn.dataset.mode === mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });

    document.getElementById('basa-section').hidden = !isBasa;
    document.getElementById('aksara-section').hidden = isBasa;

    resetResult();
}

function resetResult() {
    const el = document.getElementById('result-text');
    el.textContent = PLACEHOLDER;
    el.classList.remove('error');
    el.classList.add('placeholder');
}

async function doTranslate() {
    const text = document.getElementById('input-text').value.trim();
    const from = document.getElementById('lang-from').value;
    const to = document.getElementById('lang-to').value;

    if (!text) {
        showToast('Isi teks terlebih dahulu');
        return;
    }

    await request('/api/translate', { text, from, to });
}

async function doAksara() {
    const text = document.getElementById('input-aksara').value.trim();
    const direction = document.getElementById('aksara-direction').value;

    if (!text) {
        showToast('Isi teks terlebih dahulu');
        return;
    }

    await request('/api/aksara', { text, direction });
}

async function request(url, body) {
    showLoading(true);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await response.json().catch(() => null);

        if (data && data.success) {
            displayResult(data.result, false);
        } else {
            displayResult((data && data.error) || `Server error (${response.status})`, true);
        }
    } catch (e) {
        displayResult('Terjadi kesalahan koneksi.', true);
    } finally {
        showLoading(false);
    }
}

function displayResult(text, isError) {
    const el = document.getElementById('result-text');
    el.classList.remove('placeholder');
    el.classList.toggle('error', isError);
    el.textContent = text;
}

function showLoading(isLoading) {
    document.getElementById('loading').hidden = !isLoading;
    document.querySelectorAll('.primary-btn').forEach(btn => {
        btn.disabled = isLoading;
    });
}

function copyText() {
    const el = document.getElementById('result-text');

    if (el.classList.contains('placeholder') || !el.textContent) return;

    if (!navigator.clipboard) {
        showToast('Salin tidak didukung di browser ini');
        return;
    }

    navigator.clipboard.writeText(el.textContent)
        .then(() => showToast('Teks disalin'))
        .catch(() => showToast('Gagal menyalin'));
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}
