import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gio from 'gi://Gio';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';
import {tabs, ordered, accentNames} from './core/model.js';
import {language} from './core/language.js';

export default class CalioPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const s = this.getSettings(), schema = s.settings_schema;
        const {t} = language(s);
        const page = (title,icon) => {
            const result = new Adw.PreferencesPage({title,icon_name:icon});
            window.add(result);
            return result;
        };
        const names = {...accentNames,id:'Bahasa Indonesia',en:'English',system:t('Sistem','System'),last:t('Tab terakhir','Last tab')};
        const options = (parent,title,keys) => {
            const group = new Adw.PreferencesGroup({title});
            parent.add(group);
            for (const key of keys.split(' ')) {
                const spec = schema.get_key(key);
                const name = t(spec.get_summary(),spec.get_description());
                const [kind,values] = spec.get_range().recursiveUnpack();
                let row;
                if (kind === 'range') {
                    row = Adw.SpinRow.new_with_range(values[0],values[1],1);
                    s.bind(key,row,'value',Gio.SettingsBindFlags.DEFAULT);
                } else if (kind === 'enum') {
                    const labels = values.map(v => key === 'language' ? names[v] :
                        tabs[v] ? t(...tabs[v]) : names[v] ?? v);
                    row = new Adw.ComboRow({model:Gtk.StringList.new(labels),selected:values.indexOf(s.get_string(key))});
                    row.connect('notify::selected',() => {
                        if (values[row.selected]) s.set_string(key,values[row.selected]);
                    });
                    if (key === 'language') row.subtitle = t('Buka kembali preferensi untuk mengganti bahasa jendela.',
                        'Reopen preferences to translate this window.');
                } else {
                    row = new Adw.SwitchRow();
                    s.bind(key,row,'active',Gio.SettingsBindFlags.DEFAULT);
                }
                row.title = name;
                group.add(row);
            }
            return group;
        };
        const appearance = page(t('Tampilan','Appearance'),'applications-graphics-symbolic');
        options(appearance,'Calio','language material accent width corner seconds');
        const glass = options(appearance,t('Kaca','Glass'),'panel panel-blur island-blur desktop-blur blur transparency darkness border reflection');
        const saving = new Adw.ActionRow({title:t('Mode hemat sumber daya menonaktifkan blur','Low resource mode disables blur')});
        s.bind('low',saving,'visible',Gio.SettingsBindFlags.GET);
        const resume = new Gtk.Button({label:t('Matikan mode hemat','Turn off low resource mode'),valign:Gtk.Align.CENTER});
        resume.connect('clicked',() => s.set_boolean('low',false));
        saving.add_suffix(resume);
        glass.add(saving);
        const actions = page(t('Interaksi','Interaction'),'input-mouse-symbolic');
        options(actions,t('Maskot','Mascot'),'mascot tracking blink expressions idle-motion sleep');
        options(actions,t('Interaksi','Interaction'),'hover collapse speed pin-click scroll fullscreen');
        options(actions,t('Pengatur waktu','Timer'),'focus short long');
        const widgets = page(t('Widget','Widgets'),'view-grid-symbolic');
        options(widgets,t('Navigasi','Navigation'),'start');
        options(widgets,t('Musik','Music'),'lyrics-online');
        options(widgets,'Clipboard','clipboard-history');
        const order = new Adw.PreferencesGroup({title:t('Urutan dan visibilitas','Order and visibility')});
        widgets.add(order);
        const rows = [];
        const populate = () => {
            for (const row of rows.splice(0)) order.remove(row);
            const keys = ordered(s.get_strv('tabs'));
            const hidden = new Set(s.get_strv('hidden'));
            keys.forEach((key,index) => {
                const row = new Adw.ActionRow({title:t(...tabs[key])});
                if (key !== 'settings') {
                    const toggle = new Gtk.Switch({active:!hidden.has(key),valign:Gtk.Align.CENTER});
                    toggle.connect('notify::active',() => {
                        if (toggle.active) hidden.delete(key); else hidden.add(key);
                        s.set_strv('hidden',[...hidden]);
                    });
                    row.add_suffix(toggle);
                    row.activatable_widget = toggle;
                }
                for (const delta of [-1,1]) {
                    const next = index+delta;
                    const b = new Gtk.Button({icon_name:delta < 0 ? 'go-up-symbolic' : 'go-down-symbolic',
                        tooltip_text:delta < 0 ? t('Naik','Move up') : t('Turun','Move down'),
                        valign:Gtk.Align.CENTER,sensitive:next >= 0 && next < keys.length});
                    b.connect('clicked',() => {
                        [keys[index],keys[next]] = [keys[next],keys[index]];
                        s.set_strv('tabs',keys);
                        populate();
                    });
                    row.add_suffix(b);
                }
                rows.push(row);
                order.add(row);
            });
        };
        populate();
        const perf = page(t('Kinerja','Performance'),'utilities-system-monitor-symbolic');
        options(perf,t('Hemat daya','Power saving'),'low reduce-blur reduce-motion decoration');
        options(perf,t('Interval pemantauan','Sampling intervals'),'refresh network-rate sensors storage-rate background');
        options(perf,t('Ambang batas','Thresholds'),'alerts cpu-limit ram-limit heat-limit battery-limit');
        const info = new Adw.PreferencesGroup({title:'Calio '+this.metadata['version-name'],description:'Your Little Desktop Companion.'});
        perf.add(info);
        const clear = new Gtk.Button({label:t('Bersihkan cache sampul','Clear cover cache')});
        clear.connect('clicked',() => s.set_int('cache-generation',(s.get_int('cache-generation')+1)%2147483647));
        info.add(clear);
        const reset = new Gtk.Button({label:t('Atur ulang preferensi…','Reset preferences…'),css_classes:['destructive-action']});
        info.add(reset);
        reset.connect('clicked',() => {
            const dialog = new Adw.AlertDialog({heading:t('Kembalikan pengaturan awal?','Restore defaults?')});
            dialog.add_response('cancel',t('Batal','Cancel'));
            dialog.add_response('reset',t('Atur ulang','Reset'));
            dialog.set_response_appearance('reset',Adw.ResponseAppearance.DESTRUCTIVE);
            dialog.connect('response',(_d,id) => {
                if (id !== 'reset') return;
                s.delay();
                for (const key of schema.list_keys()) s.reset(key);
                s.apply();
                window.close();
            });
            dialog.present(window);
        });
    }
}
