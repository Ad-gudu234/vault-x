let currentNote = '';

const gate = document.getElementById('accessGate');
const receiverView = document.getElementById('receiverView');
const errorView = document.getElementById('errorView');
const codeInput = document.getElementById('joinCodeInput');

codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') validateAndJoin();
});
codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.replace(/\D/g, '');
});

async function validateAndJoin() {
    const code = codeInput.value.trim();
    const btn = document.getElementById('connectBtn');

    if (code.length !== 4) {
        toast('Enter a 4-digit key');
        return;
    }

    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Connecting...';
    btn.disabled = true;

    try {
        const res = await fetch('get_room.php?code=' + encodeURIComponent(code));
        const data = await res.json();

        if (data.status === 'success') {
            showReceiverView(code, data);
        } else {
            showError(data.message || 'Room not found');
        }
    } catch (err) {
        console.error(err);
        showError('Connection failed — check your PHP server');
    } finally {
        btn.innerHTML = '<i class="fa-solid fa-plug"></i> Connect';
        btn.disabled = false;
    }
}

function showReceiverView(code, data) {
    gate.classList.add('hidden');
    errorView.classList.add('hidden');
    receiverView.classList.remove('hidden');

    document.getElementById('displayCode').textContent = code;
    currentNote = data.note || '';
    document.getElementById('receivedNote').textContent = currentNote || '(no text message)';

    const fileArea = document.getElementById('fileDownloadArea');
    if (data.file_name) {
        fileArea.classList.remove('hidden');
        document.getElementById('receivedFileName').textContent = data.file_name.replace(/^\d+_/, '');
        document.getElementById('downloadBtn').href = data.file_url;
        document.getElementById('downloadBtn').setAttribute('download', '');
    } else {
        fileArea.classList.add('hidden');
    }
}

function showError(message) {
    gate.classList.add('hidden');
    receiverView.classList.add('hidden');
    errorView.classList.remove('hidden');
    document.getElementById('errorMessage').textContent = message;
}

function resetGate() {
    errorView.classList.add('hidden');
    gate.classList.remove('hidden');
    codeInput.value = '';
    codeInput.focus();
}

function copyReceivedText() {
    if (!currentNote) {
        toast('Nothing to copy');
        return;
    }
    navigator.clipboard.writeText(currentNote);
    toast('Text copied');
}
