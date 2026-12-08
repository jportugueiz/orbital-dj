from pathlib import Path
import os, shutil, subprocess, tempfile, zipfile

here = Path(__file__).resolve().parent
source = here.parents[1] / 'qa_motor_pc' / 'rust_integrado'
tools = Path(tempfile.gettempdir()) / 'orbital-android-build'
ndk = tools / 'android-ndk-r27c' / 'toolchains/llvm/prebuilt/windows-x86_64'
target = 'aarch64-linux-android'
with zipfile.ZipFile(tools / 'ndk-r27c.zip') as archive:
    for name in archive.namelist():
        path = Path(name)
        if '/prebuilt/windows-x86_64/' not in name:
            continue
        needed = (path.parent.name == 'bin' and (path.name in {'clang.exe','ld.lld.exe','aarch64-linux-android26-clang.cmd'} or path.suffix == '.dll')
            or f'/sysroot/usr/lib/{target}/26/' in name
            or '/lib/clang/18/lib/linux/aarch64/' in name
            or name.endswith('/libclang_rt.builtins-aarch64-android.a'))
        if needed and not (tools / name).exists():
            archive.extract(name,tools)

work = tools / 'dj-nativo'
work.mkdir(exist_ok=True)
for name in ['Cargo.toml','Cargo.lock']:
    shutil.copyfile(source/name,work/name)
shutil.copytree(source/'src',work/'src',dirs_exist_ok=True)
shutil.copyfile(here/'aaudio.rs',work/'src'/'aaudio.rs')

def replace_once(path,old,new):
    text = path.read_text(encoding='utf-8')
    if text.count(old)!=1:
        raise RuntimeError(f'No se reconoce el punto de integración en {path.name}: {old}')
    path.write_text(text.replace(old,new),encoding='utf-8')

# Keep the original desktop DSP, mixer and render loop byte-for-byte.
audio=work/'src/audio.rs'
replace_once(audio,'#[cfg(not(windows))]\nfn backend(','''#[cfg(target_os="android")]
#[path="aaudio.rs"]
mod aaudio;
#[cfg(target_os="android")]
use aaudio::backend;

#[cfg(not(any(windows,target_os="android")))]
fn backend(''')
engine=work/'src/engine.rs'
shutil.copyfile(here/'calibracion.rs',work/'src/calibracion.rs')
replace_once(engine,'pub struct Row {','#[path="calibracion.rs"]\nmod calibracion;\n\npub struct Row {\n    calibracion: calibracion::SpatialCalibration,')
replace_once(engine,'name: name.to_string(),','name: name.to_string(),\n            calibracion: calibracion::SpatialCalibration::new(),')
replace_once(engine,'r.ku.target(p, f as f64 / SR);','r.calibracion.position(p);\n        r.ku.target(p, f as f64 / SR);')
replace_once(engine,'    r.ku.process(hr, Some(&x),','    r.calibracion.process(&mut x);\n    r.ku.process(hr, Some(&x),')
server=work/'src/server.rs'
replace_once(server,'match op {','''match op {
        "reflector" => Ok(r#"{"reflector":true}"#.into()),
        "altura" => Ok(r#"{"altura":true}"#.into()),''')
replace_once(server,'let mut clen = 0usize;', '''let mut clen = 0usize;
        let session = std::env::var("ORBITAL_ANDROID_COOKIE").unwrap_or_default();
        let mut authenticated = false;''')
replace_once(server,'if k.trim().eq_ignore_ascii_case("content-length") {','''if k.trim().eq_ignore_ascii_case("cookie") && !session.is_empty() {
                    authenticated |= v.split(';').filter_map(|cookie|cookie.trim().split_once('='))
                        .any(|(name,value)| name=="orbital_session" && value==session);
                }
                if k.trim().eq_ignore_ascii_case("content-length") {''')
replace_once(server,'let mut body = vec![0u8; clen];','''if !authenticated { reply(&mut s,"403 Forbidden","text/plain",b"Forbidden",""); return; }
        if clen > 256*1024*1024 { reply(&mut s,"413 Payload Too Large","text/plain",b"",""); return; }
        let mut body = vec![0u8; clen];''')
start = server.read_text(encoding='utf-8').index('            ("GET", _) => {')
text = server.read_text(encoding='utf-8')
end = text.index('            _ => reply(',start)
server.write_text(text[:start]+'            ("GET", _) => reply(&mut s,"404 Not Found","text/plain",b"",""),\n'+text[end:],encoding='utf-8')
cargo=Path.home()/'.cargo/bin/cargo.exe'
env=dict(os.environ,CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=str(ndk/'bin/clang.exe'),
         CARGO_TARGET_AARCH64_LINUX_ANDROID_RUSTFLAGS='-C link-arg=--target=aarch64-linux-android26 -C link-arg=-Wl,-z,max-page-size=16384')
subprocess.run([cargo,'build','--locked','--offline','--release','--target',target],cwd=work,env=env,check=True)
shutil.copyfile(work/'target'/target/'release/orbital-motor',here/'liborbital_dj.so')
