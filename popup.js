(() => {
    let toastHideTimeout;
    let toastRemoveTimeout;

    const message = `
このアプリ内に表記している参加料金・フィールドマップは古い情報の場合がございます。
ここでの情報は参考程度に、最新の情報は各施設の公式サイトをご確認ください。`;

    function showToast(message) {
        let toast = document.querySelector('.app-toast');
        clearTimeout(toastHideTimeout);
        clearTimeout(toastRemoveTimeout);

        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'app-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        requestAnimationFrame(() => toast.classList.add('app-toast-visible'));

        toastHideTimeout = setTimeout(() => {
            toast.classList.remove('app-toast-visible');
            toastRemoveTimeout = setTimeout(() => toast.remove(), 250);
        }, 3000);
    }

    function showStartupPopup() {
        const overlay = document.createElement('div');
        overlay.className = 'startup-popup-overlay';
        overlay.setAttribute('role', 'presentation');

        const popup = document.createElement('div');
        popup.className = 'startup-popup';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-modal', 'true');
        popup.setAttribute('aria-labelledby', 'startup-popup-title');

        const title = document.createElement('h2');
        title.id = 'startup-popup-title';
        title.textContent = 'はじめに';

        const content = document.createElement('p');
        content.className = 'startup-popup-message';
        content.textContent = message;

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'startup-popup-close';
        closeButton.textContent = '閉じる';

        const closePopup = () => {
            overlay.remove();
        };

        closeButton.addEventListener('click', closePopup);

        popup.append(title, content, closeButton);
        overlay.appendChild(popup);
        document.body.appendChild(overlay);

        closeButton.focus();
    }

    function openPopupOverlay(overlay, closeButton, trigger) {
        const existingOverlay = document.querySelector('.share-popup-overlay, .opinion-popup-overlay');
        if (existingOverlay) existingOverlay.remove();

        const closePopup = () => {
            if (!overlay.isConnected) return;
            document.removeEventListener('keydown', handleEscape);
            overlay.remove();
            if (trigger && typeof trigger.focus === 'function') trigger.focus();
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') closePopup();
        };

        closeButton.addEventListener('click', closePopup);
        overlay.addEventListener('click', (event) => {
            if (event.target === overlay) closePopup();
        });
        document.addEventListener('keydown', handleEscape);

        document.body.appendChild(overlay);
        closeButton.focus();
        return closePopup;
    }

    // share popup

    function showSharePopup(trigger) {
        const overlay = document.createElement('div');
        overlay.className = 'share-popup-overlay';
        overlay.setAttribute('role', 'presentation');

        const popup = document.createElement('div');
        popup.className = 'share-popup';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-modal', 'true');
        popup.setAttribute('aria-labelledby', 'share-popup-title');

        const title = document.createElement('h2');
        title.id = 'share-popup-title';
        title.textContent = 'share';

        const qrImage = document.createElement('img');
        qrImage.className = 'share-popup-qr';
        qrImage.src = 'images/QR.png';
        qrImage.alt = '共有用QRコード';

        const linkRow = document.createElement('div');
        linkRow.className = 'share-popup-link-row';

        const link = document.createElement('input');
        link.type = 'text';
        link.className = 'share-popup-link';
        link.value = 'https://yoshi615.github.io/AirsoftFieldMap-public-/';
        link.readOnly = true;
        link.setAttribute('aria-label', '共有リンク');

        const copyButton = document.createElement('button');
        copyButton.type = 'button';
        copyButton.className = 'share-popup-copy';
        copyButton.setAttribute('aria-label', 'リンクをコピー');

        const copyStatus = document.createElement('p');
        copyStatus.className = 'share-popup-status';
        copyStatus.setAttribute('aria-live', 'polite');

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'share-popup-close';
        closeButton.textContent = '閉じる';

        copyButton.addEventListener('click', async () => {
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(link.value);
                } else {
                    throw new Error('Clipboard API is unavailable');
                }
                copyStatus.textContent = 'リンクをコピーしました';
            } catch (error) {
                copyStatus.textContent = 'コピーに失敗しました。リンクを選択してコピーしてください。';
                console.error('couldn\'t copy the link:', error);
            }
        });

        linkRow.append(link, copyButton);
        popup.append(title, qrImage, linkRow, copyStatus, closeButton);
        overlay.appendChild(popup);
        openPopupOverlay(overlay, closeButton, trigger);
    }

    // opinion box popup

    function showOpinionPopup(trigger) {
        const formspreeEndpoint = 'https://formspree.io/f/mnpvgjlr';
        const overlay = document.createElement('div');
        overlay.className = 'opinion-popup-overlay';
        overlay.setAttribute('role', 'presentation');

        const popup = document.createElement('div');
        popup.className = 'opinion-popup';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-modal', 'true');
        popup.setAttribute('aria-labelledby', 'opinion-popup-title');

        const title = document.createElement('h2');
        title.id = 'opinion-popup-title';
        title.textContent = '意見箱';

        const senderLabel = document.createElement('label');
        senderLabel.className = 'opinion-popup-sender-label';
        senderLabel.textContent = '返信先メールアドレス（送信元）';

        const sender = document.createElement('input');
        sender.type = 'email';
        sender.name = 'email';
        sender.className = 'opinion-popup-sender';
        sender.placeholder = 'example@example.com';
        sender.setAttribute('aria-label', '返信先メールアドレス');

        const messageLabel = document.createElement('label');
        messageLabel.className = 'opinion-popup-message-label';
        messageLabel.textContent = 'ご意見・ご感想';

        const opinion = document.createElement('textarea');
        opinion.className = 'opinion-popup-message';
        opinion.name = 'message';
        opinion.rows = 6;
        opinion.placeholder = 'ご意見をご記入ください';
        opinion.setAttribute('aria-label', 'ご意見・ご感想');

        const status = document.createElement('p');
        status.className = 'opinion-popup-status';
        status.setAttribute('aria-live', 'polite');

        const sendButton = document.createElement('button');
        sendButton.type = 'button';
        sendButton.className = 'opinion-popup-send';
        sendButton.textContent = 'メールで送る';

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'opinion-popup-close';
        closeButton.textContent = '閉じる';

        sendButton.addEventListener('click', async () => {
            const email = sender.value.trim();
            const text = opinion.value.trim();

            if (!email) {
                status.textContent = '返信先メールアドレスを入力してください。';
                sender.focus();
                return;
            }

            if (!sender.checkValidity()) {
                status.textContent = 'メールアドレスの形式が正しくありません。';
                sender.focus();
                return;
            }

            if (!text) {
                status.textContent = 'ご意見を入力してください。';
                opinion.focus();
                return;
            }

            const formData = new FormData();
            formData.set('email', email);
            formData.set('_subject', 'AirsoftFieldMapへのご意見');
            formData.set('message', text);

            sendButton.disabled = true;
            sendButton.textContent = '送信中...';
            status.textContent = '';

            try {
                const response = await fetch(formspreeEndpoint, {
                    method: 'POST',
                    headers: { Accept: 'application/json' },
                    body: formData
                });

                if (!response.ok) {
                    status.textContent = response.status === 429
                        ? '今月の送信上限に達した可能性があります。時間をおいて再度お試しください。'
                        : `送信に失敗しました（HTTP ${response.status}）。しばらくしてから再度お試しください。`;
                    return;
                }
                status.textContent = '送信を受け付けました。ありがとうございます。';
                opinion.value = '';
            } catch (error) {
                console.error('Failed to submit opinion to Formspree:', error);
                status.textContent = '通信に失敗しました。インターネット接続を確認して再度お試しください。';
            } finally {
                sendButton.disabled = false;
                sendButton.textContent = 'メールで送る';
            }
        });

        popup.append(
            title,
            senderLabel,
            sender,
            messageLabel,
            opinion,
            status,
            sendButton,
            closeButton
        );
        overlay.appendChild(popup);
        openPopupOverlay(overlay, closeButton, trigger);
    }

    const shareButton = document.getElementById('share-button');
    if (shareButton) shareButton.addEventListener('click', (event) => showSharePopup(event.currentTarget));

    const opinionButton = document.getElementById('opinion-button');
    if (opinionButton) opinionButton.addEventListener('click', (event) => showOpinionPopup(event.currentTarget));

    showStartupPopup();
})();