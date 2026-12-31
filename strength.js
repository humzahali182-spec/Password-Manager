
function evaluatePassword(password) {
    if (!password) {
        return {
            score: 0,
            label: "لم يتم التقييم بعد",
            color: "#64748b",
            percentage: 0
        };
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (/(.)\1{3,}/.test(password)) score -= 2;
    if (/12345|password|qwerty|admin/i.test(password)) score -= 2;

    score = Math.max(0, Math.min(7, score));

    let label, color;

    if (score <= 2) {
        label = "ضعيفة";
        color = "#ef4444";
    } else if (score <= 4) {
        label = "متوسطة";
        color = "#f59e0b";
    } else if (score <= 5) {
        label = "قوية";
        color = "#22c55e";
    } else {
        label = "قوية جداً";
        color = "#06b6d4";
    }

    return {
        score,
        label,
        color,
        percentage: Math.round(score / 7 * 100)
    };
}
