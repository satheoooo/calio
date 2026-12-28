import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

if (!GLib.get_home_dir().startsWith('/tmp/calio.'))
    throw new Error('Terminal ini hanya untuk sesi uji Calio.');

const reply = Gio.DBus.session.call_sync('org.gnome.Mutter.Devkit',
    '/org/gnome/Mutter/Devkit', 'org.freedesktop.DBus.Properties', 'Get',
    new GLib.Variant('(ss)', ['org.gnome.Mutter.Devkit', 'Env']),
    new GLib.VariantType('(v)'), Gio.DBusCallFlags.NONE, 5000, null);
const env = reply.recursiveUnpack()[0];
if (!env.DISPLAY)
    throw new Error('Display X11 sesi uji belum tersedia.');

const launcher = new Gio.SubprocessLauncher({flags: Gio.SubprocessFlags.NONE});
for (const [key, value] of Object.entries(env)) launcher.setenv(key, value, true);
launcher.spawnv(['xterm', '-fa', 'Monospace', '-fs', '16', '-T', 'Calio — terminal sesi uji']);
