
function secureRandomIndex(max) {
    const range = 4294967296;
    const limit = range - (range % max);
    const values = new Uint32Array(1);

    do {
        crypto.getRandomValues(values);
    } while (values[0] >= limit);

    return values[0] % max;
}

function generatePassword(length, options) {
    if (!Number.isInteger(length) || length < 8 || length > 64) {
        throw new Error("الطول يجب أن يكون بين 8 و64.");
    }

    const groups = [];

    if (options.uppercase) groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if (options.lowercase) groups.push("abcdefghijklmnopqrstuvwxyz");
    if (options.numbers) groups.push("0123456789");
    if (options.symbols) groups.push("!@#$%^&*()-_=+[]{}");

    if (!groups.length) throw new Error("اختر نوعاً واحداً على الأقل.");
    if (length < groups.length) throw new Error("الطول غير كافٍ.");

    const all = groups.join("");
    const result = [];

    groups.forEach(group => {
        result.push(group[secureRandomIndex(group.length)]);
    });

    while (result.length < length) {
        result.push(all[secureRandomIndex(all.length)]);
    }

    for (let i = result.length - 1; i > 0; i--) {
        const j = secureRandomIndex(i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result.join("");
}
