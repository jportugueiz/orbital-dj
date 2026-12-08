"""Package the existing DJ console, its ARM64 engine and the verified local song library."""
from pathlib import Path
import json
import os
import shutil
import subprocess
import tempfile
import zipfile
from carga_movil import adaptar

here = Path(__file__).resolve().parent
project = here.parent
pc = Path(os.environ['LOCALAPPDATA']) / 'ORBITAL'
sdk = Path(tempfile.gettempdir()) / 'orbital-android-build'
java = next((sdk / 'jdk').rglob('javac.exe')).parent
android = next((sdk / 'platform').rglob('android.jar'))
bt = next((sdk / 'build').rglob('aapt2.exe')).parent
env = dict(os.environ, JAVA_HOME=str(java.parent), PATH=str(java)+';'+os.environ['PATH'])
out = here/'Orbital-DJ-Beta.apk'
def run(*argv):
    subprocess.run([str(a) for a in argv], check=True, env=env)
def locate(name):
    for directory in ['app','media']:
        candidate = pc/directory/name
        if candidate.is_file():
            return candidate
    raise FileNotFoundError(name)

assets = {}
songs = json.loads((project/'ui/canciones.json').read_text(encoding='utf-8-sig'))
for tracklist in songs:
    m = tracklist['manifest']
    assets[m] = locate(m)
    tracks = json.loads(assets[m].read_text(encoding='utf-8-sig'))['tracks']
    if len(tracks) != tracklist['tracks']:
        raise ValueError(m+' tiene un recuento diferente')
    for track in tracks:
        key = track['file']
        if Path(key).is_absolute() or '..' in Path(key).parts:
            raise ValueError(key)
        assets[key] = locate(key)
for directory in ['sonidos_dj','fonts','inst','visuales','benzai-console','benzai-engineer','show-center']:
    for root in [pc/'media',pc/'app']:
        src = root/directory
        for path in src.rglob('*'):
            if path.is_file() and not path.name.endswith(('.bak','.tmp')):
                assets[path.relative_to(root).as_posix()] = path
for name in ['ainstein-campo.mjs','ainstein-consulta.js','lame.min.js','orbital-spatial.wasm','orbital-spatial-worklet.js','benzai-strip.js','dj_movil.js']:
    assets[name] = locate(name)
assets['canciones.json'] = project/'ui/canciones.json'
# Native engine reads the included HRIRK block from this same entry document.
source=(project/'ui/index_live.html').read_text(encoding='utf8')
source=adaptar(source)
start=source.index('const builtInSongs=[')
end=source.index('const db=',start)
def song_id(slug):
    return 'demo:orbital' if slug=='orbital' else 'obra:building' if slug=='building' else 'collection:'+slug
builtin=[dict(id=song_id(s['id']),name=s['title'],manifest=s['manifest']) for s in songs]
source=source[:start]+'const builtInSongs='+json.dumps(builtin,ensure_ascii=False)+';\n'+source[end:]
print('Canciones:',len(songs),'pistas:',sum(s['tracks'] for s in songs),'archivos:',len(assets),flush=True)
with tempfile.TemporaryDirectory(prefix='orbital-dj-beta-') as tmp:
    t=Path(tmp);classes=t/'classes';classes.mkdir()
    run(java/'javac.exe','-encoding','UTF-8','--release','8','-classpath',android,'-d',classes,here/'DjActivity.java')
    run(java/'jar.exe','cf',t/'app.jar','-C',classes,'.')
    run(java/'java.exe','-cp',bt/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',android,'--output',t,t/'app.jar')
    run(bt/'aapt2.exe','compile','--dir',here/'res','-o',t/'resources.zip')
    run(bt/'aapt2.exe','link','-I',android,'--manifest',here/'AndroidManifest.xml','-o',t/'base.apk',t/'resources.zip')
    with zipfile.ZipFile(t/'base.apk','a') as z:
        z.write(t/'classes.dex','classes.dex')
        z.write(project/'motor/liborbital_dj.so','lib/arm64-v8a/liborbital_dj.so')
        z.writestr('assets/dj/index_live.html',source.encode(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=3)
        for name,p in sorted(assets.items()):
            c = zipfile.ZIP_DEFLATED if p.suffix.lower() in {'.json','.js','.mjs','.html','.css','.svg'} else zipfile.ZIP_STORED
            z.write(p,'assets/dj/'+name,compress_type=c,compresslevel=2)
    run(bt/'zipalign.exe','-f','-P','16','4',t/'base.apk',t/'aligned.apk')
    signer=[java/'java.exe','-jar',bt/'lib/apksigner.jar']
    run(*signer,'sign','--ks',Path.home()/'.android/orbital-mobile-demo.jks','--ks-pass','pass:android','--v4-signing-enabled','false','--out',t/'signed.apk',t/'aligned.apk')
    run(*signer,'verify',t/'signed.apk')
    with zipfile.ZipFile(t/'signed.apk') as z:
        names=set(z.namelist())
        assert all('assets/dj/'+name in names for name in assets)
        assert z.read('lib/arm64-v8a/liborbital_dj.so')==(project/'motor/liborbital_dj.so').read_bytes()
    shutil.move(t/'signed.apk',out)
print(out,out.stat().st_size)
