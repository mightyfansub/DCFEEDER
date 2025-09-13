
export function replaceTagsFromJson(str, json) {
    return str.replace(/\{(.*?)\}/g, (match, tag) => {
        const keys = tag.split('.'); // Eğer JSON içindeki değerler iç içeyse
        let value = json;
        for (const key of keys) {
            if (value && key in value) {
                value = value[key];
            } else {
                return match; // JSON'da bulunamazsa orijinal tag bırakılır
            }
        }
        return value;
    });
}
export function replaceTags(str, value) {
    return str.replace(/\{(.*?)\}/g, (match, tag) => value || match);
}

// Function to extract series name from title
export function slugify(str) {
    str = str.replace(/^\s+|\s+$/g, ''); // trim
    str = str.toLowerCase();
    str = str.replace(/[^a-z0-9 -]/g, '') // remove non-alphanumeric
        .replace(/\s+/g, '-') // spaces to hyphens
        .replace(/-+/g, '-'); // remove consecutive hyphens
    return str;
}