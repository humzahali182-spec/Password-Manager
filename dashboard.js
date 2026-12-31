
function renderDashboard(vault) {
    const list = document.getElementById("passwordList");
    const empty = document.getElementById("emptyMessage");
    const search = document.getElementById("searchInput");

    const query = search.value.trim().toLowerCase();

    const accounts = vault.accounts.filter(account =>
        account.site.toLowerCase().includes(query) ||
        account.username.toLowerCase().includes(query)
    );

    list.replaceChildren();
    empty.style.display = accounts.length ? "none" : "block";

    accounts.forEach(account => {
        const item = document.createElement("div");
        item.className = "password-item";

        const top = document.createElement("div");
        top.className = "password-item-top";

        const info = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = "🌐 " + account.site;

        const username = document.createElement("p");
        username.textContent = account.username;

        info.append(title, username);

        const date = document.createElement("p");
        date.textContent = "تم الحفظ: " + new Date(account.createdAt).toLocaleDateString("ar-EG");

        top.append(info, date);

        const actions = document.createElement("div");
        actions.className = "password-actions";

        const copyButton = document.createElement("button");
        copyButton.className = "secondary-btn";
        copyButton.textContent = "📋 نسخ كلمة المرور";

        copyButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(account.password);
                alert("تم نسخ كلمة المرور.");
            } catch {
                alert("تعذر النسخ. تحقق من أذونات المتصفح.");
            }
        });

        const editButton = document.createElement("button");
        editButton.className = "secondary-btn";
        editButton.textContent = "✏️ تعديل";
        editButton.addEventListener("click", () => {
            openEditAccount(account.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "secondary-btn";
        deleteButton.textContent = "🗑️ حذف";

        deleteButton.addEventListener("click", () => {
            deleteAccount(account.id);
        });

        actions.append(copyButton, editButton, deleteButton);
        item.append(top, actions);

        if (account.url) {
            const link = document.createElement("p");
            link.textContent = account.url;
            item.append(link);
        }

        list.append(item);
    });

    document.getElementById("totalPasswords").textContent =
        vault.accounts.length;

    const strong = vault.accounts.filter(account =>
        evaluatePassword(account.password).score >= 6
    ).length;

    document.getElementById("strongPasswords").textContent = strong;
}
