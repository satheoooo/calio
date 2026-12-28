import GLib from 'gi://GLib';

export function language(settings) {
    const choice = settings.get_string('language');
    const system = GLib.get_language_names()[0].split('.')[0].replace('_', '-');
    let locale = choice === 'id' ? 'id-ID' : 'en-GB';
    if (choice === 'system') {
        try { locale = Intl.DateTimeFormat.supportedLocalesOf([system])[0]; }
        catch { locale = undefined; }
    }
    const en = !(locale ?? '').startsWith('id');
    return {locale, en, t: (id, english) => en ? english : id};
}
