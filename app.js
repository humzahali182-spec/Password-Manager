
let currentVault = null;
let currentKey = null;
let editingAccountId = null;
let busy = false;

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const overlay = $("vaultOverlay");
    const modal = $("accountModal");
    const masterPassword = $("masterPassword");
    const confirmPassword = $("confirmMasterPassword");
    const vaultAction = $("vaultActionBtn");
    const vaultMessage = $("vaultMessage");

    function setVaultScreen() {
        const existing = VaultStorage.exists();

        $("vaultTitle").textContent = existing
            ? "فتح الخزنة الرقمية"
            : "إنشاء خزنتك الرقمية";

        $("vaultDescription").textContent = existing
            ? "أدخل كلمة المرور الرئيسية لفتح خزنتك."
            : "أنشئ كلمة مرور رئيسية لحماية حساباتك.";

        confirmPassword.classList.toggle("hidden", existing);
        vaultAction.textContent = existing ? "فتح الخزنة" : "إنشاء الخزنة";

        masterPassword.value = "";
        confirmPassword.value = "";
        vaultMessage.textContent = "";
    }

    function lockVault() {
        currentVault = null;
        currentKey = null;

        $("vaultStatus").textContent = "مغلقة";
        $("passwordList").replaceChildren();
        $("totalPasswords").textContent = "0";
        $("strongPasswords").textContent = "0";

        masterPassword.value = "";
        confirmPassword.value = "";

        overlay.classList.remove("hidden");
        setVaultScreen();
    }

    async function saveVault() {
        if (!currentVault || !currentKey) {
            throw new Error("الخزنة مقفلة.");
        }

        await VaultStorage.save(currentKey, currentVault);
        renderDashboard(currentVault);
    }

    function openModal(account = null) {
        editingAccountId = account ? account.id : null;

        $("modalTitle").textContent = account
            ? "تعديل الحساب"
            : "إضافة حساب جديد";

        $("siteName").value = account?.site || "";
        $("username").value = account?.username || "";
        $("accountPassword").value = account?.password || "";
        $("siteUrl").value = account?.url || "";

        modal.classList.remove("hidden");
    }

    function closeModal() {
        modal.classList.add("hidden");
        $("accountForm").reset();
        editingAccountId = null;
    }

    window.openEditAccount = id => {
        if (!currentVault) return;

        const account = currentVault.accounts.find(item => item.id === id);
        if (account) openModal(account);
    };

    window.deleteAccount = async id => {
        const account = currentVault?.accounts.find(item => item.id === id);
        if (!account) return;

        if (!confirm("هل تريد حذف حساب " + account.site + "؟")) return;

        currentVault.accounts = currentVault.accounts.filter(
            item => item.id !== id
        );

        try {
            await saveVault();
        } catch (error) {
            alert(error.message);
        }
    };

    // Vault creation and unlocking
    vaultAction.addEventListener("click", async () => {
        if (busy) return;

        const password = masterPassword.value;

        if (!password) {
            vaultMessage.textContent = "أدخل كلمة المرور الرئيسية.";
            return;
        }

        busy = true;
        vaultAction.disabled = true;
        vaultMessage.textContent = "جارٍ تجهيز الخزنة...";

        try {
            let result;

            if (VaultStorage.exists()) {
                result = await VaultStorage.unlock(password);
            } else {
                if (password !== confirmPassword.value) {
                    throw new Error("كلمتا المرور غير متطابقتين.");
                }

                result = await VaultStorage.create(password);
            }

            currentKey = result.key;
            currentVault = result.vault;

            $("vaultStatus").textContent = "مفتوحة";
            overlay.classList.add("hidden");

            renderDashboard(currentVault);

        } catch (error) {
            vaultMessage.textContent = error.message;
        } finally {
            busy = false;
            vaultAction.disabled = false;
        }
    });

    $("lockBtn").addEventListener("click", lockVault);

    // Generator
    const length = $("passwordLength");

    length.addEventListener("input", () => {
        $("lengthValue").textContent = length.value;
    });

    $("generateBtn").addEventListener("click", () => {
        try {
            const password = generatePassword(Number(length.value), {
                uppercase: $("includeUppercase").checked,
                lowercase: $("includeLowercase").checked,
                numbers: $("includeNumbers").checked,
                symbols: $("includeSymbols").checked
            });

            $("generatedPassword").value = password;
        } catch (error) {
            alert(error.message);
        }
    });

    $("copyBtn").addEventListener("click", async () => {
        const password = $("generatedPassword").value;

        if (!password) {
            alert("ولّد كلمة مرور أولاً.");
            return;
        }

        try {
            await navigator.clipboard.writeText(password);
            alert("تم نسخ كلمة المرور.");
        } catch {
            alert("تعذر النسخ. استخدم النسخ اليدوي.");
        }
    });

    // Strength checker
    $("passwordInput").addEventListener("input", () => {
        const result = evaluatePassword($("passwordInput").value);

        $("strengthProgress").style.width = result.percentage + "%";
        $("strengthProgress").style.backgroundColor = result.color;
        $("strengthText").textContent = result.label;
        $("strengthText").style.color = result.color;
        $("strengthPercentage").textContent = result.percentage + "%";
    });

    // Add and edit accounts
    $("addPasswordBtn").addEventListener("click", () => {
        if (!currentVault) return;
        openModal();
    });

    $("cancelModalBtn").addEventListener("click", closeModal);

    $("accountForm").addEventListener("submit", async event => {
        event.preventDefault();

        if (!currentVault) return;

        const site = $("siteName").value.trim();
        const username = $("username").value.trim();
        const password = $("accountPassword").value;
        const url = $("siteUrl").value.trim();

        if (!site || !username || !password) {
            alert("يرجى ملء الحقول المطلوبة.");
            return;
        }

        if (url) {
            try {
                const parsed = new URL(url);

                if (!["http:", "https:"].includes(parsed.protocol)) {
                    throw new Error();
                }
            } catch {
                alert("رابط الموقع غير صالح.");
                return;
            }
        }

        if (editingAccountId) {
            const account = currentVault.accounts.find(
                item => item.id === editingAccountId
            );

            if (account) {
                Object.assign(account, { site, username, password, url });
            }
        } else {
            currentVault.accounts.push({
                id: crypto.randomUUID(),
                site,
                username,
                password,
                url,
                createdAt: Date.now()
            });
        }

        try {
            await saveVault();
            closeModal();
        } catch (error) {
            alert(error.message);
        }
    });

    $("searchInput").addEventListener("input", () => {
        if (currentVault) renderDashboard(currentVault);
    });

    $("toggleAccountPassword").addEventListener("click", () => {
        const input = $("accountPassword");
        const show = input.type === "password";

        input.type = show ? "text" : "password";
        $("toggleAccountPassword").textContent = show ? "إخفاء" : "إظهار";
    });

    // Clear the in-memory vault when the page is hidden.
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && currentVault) {
            lockVault();
        }
    });

    // Initial screen
    setVaultScreen();
});
