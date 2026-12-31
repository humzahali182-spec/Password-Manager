
const VaultStorage = (() => {
    const STORAGE_KEY = "password_manager_encrypted_vault_v1";
    const ITERATIONS = 600000;

    function toBase64(bytes) {
        let binary = "";
        bytes.forEach(byte => binary += String.fromCharCode(byte));
        return btoa(binary);
    }

    function fromBase64(value) {
        return Uint8Array.from(atob(value), c => c.charCodeAt(0));
    }

    async function deriveKey(password, salt) {
        const material = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveKey"]
        );

        return crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt,
                iterations: ITERATIONS,
                hash: "SHA-256"
            },
            material,
            {
                name: "AES-GCM",
                length: 256
            },
            false,
            ["encrypt", "decrypt"]
        );
    }

    function getRecord() {
        const value = localStorage.getItem(STORAGE_KEY);
        return value ? JSON.parse(value) : null;
    }

    async function create(password) {
        if (password.length < 12) {
            throw new Error("استخدم كلمة مرور رئيسية من 12 حرفاً على الأقل.");
        }

        if (getRecord()) {
            throw new Error("الخزنة موجودة بالفعل.");
        }

        const salt = crypto.getRandomValues(new Uint8Array(16));
        const key = await deriveKey(password, salt);

        const vault = {
            accounts: []
        };

        const iv = crypto.getRandomValues(new Uint8Array(12));

        const encrypted = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            new TextEncoder().encode(JSON.stringify(vault))
        );

        const record = {
            version: 1,
            iterations: ITERATIONS,
            salt: toBase64(salt),
            iv: toBase64(iv),
            ciphertext: toBase64(new Uint8Array(encrypted))
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));

        return { key, vault };
    }

    async function unlock(password) {
        const record = getRecord();

        if (!record) {
            throw new Error("الخزنة غير موجودة.");
        }

        if (record.version !== 1 || record.iterations !== ITERATIONS) {
            throw new Error("إصدار الخزنة غير مدعوم.");
        }

        const salt = fromBase64(record.salt);
        const iv = fromBase64(record.iv);
        const ciphertext = fromBase64(record.ciphertext);

        const key = await deriveKey(password, salt);

        try {
            const decrypted = await crypto.subtle.decrypt(
                { name: "AES-GCM", iv },
                key,
                ciphertext
            );

            const vault = JSON.parse(
                new TextDecoder().decode(decrypted)
            );

            if (!vault || !Array.isArray(vault.accounts)) {
                throw new Error("بيانات الخزنة غير صالحة.");
            }

            return { key, vault };
        } catch {
            throw new Error("كلمة المرور الرئيسية غير صحيحة.");
        }
    }

    async function save(key, vault) {
        const record = getRecord();

        if (!record) throw new Error("الخزنة غير موجودة.");

        const iv = crypto.getRandomValues(new Uint8Array(12));

        const encrypted = await crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            key,
            new TextEncoder().encode(JSON.stringify(vault))
        );

        record.iv = toBase64(iv);
        record.ciphertext = toBase64(new Uint8Array(encrypted));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    }

    function exists() {
        return !!getRecord();
    }

    return {
        create,
        unlock,
        save,
        exists
    };
})();
