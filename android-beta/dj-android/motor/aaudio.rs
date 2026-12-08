use super::{Renderer, Shared};
use std::ffi::c_void;
use std::ptr;
use std::sync::atomic::Ordering;
use std::sync::Arc;

type Handle = *mut c_void;
#[link(name = "aaudio")]
extern "C" {
    fn AAudio_createStreamBuilder(builder: *mut Handle) -> i32;
    fn AAudioStreamBuilder_delete(builder: Handle) -> i32;
    fn AAudioStreamBuilder_setChannelCount(builder: Handle, channels: i32);
    fn AAudioStreamBuilder_setSampleRate(builder: Handle, rate: i32);
    fn AAudioStreamBuilder_setFormat(builder: Handle, format: i32);
    fn AAudioStreamBuilder_setPerformanceMode(builder: Handle, mode: i32);
    fn AAudioStreamBuilder_openStream(builder: Handle, stream: *mut Handle) -> i32;
    fn AAudioStream_requestStart(stream: Handle) -> i32;
    fn AAudioStream_close(stream: Handle) -> i32;
    fn AAudioStream_getSampleRate(stream: Handle) -> i32;
    fn AAudioStream_getChannelCount(stream: Handle) -> i32;
    fn AAudioStream_getFormat(stream: Handle) -> i32;
    fn AAudioStream_getFramesPerBurst(stream: Handle) -> i32;
    fn AAudioStream_setBufferSizeInFrames(stream: Handle, frames: i32) -> i32;
    fn AAudioStream_getXRunCount(stream: Handle) -> i32;
    fn AAudioStream_write(stream: Handle, data: *const c_void, frames: i32, timeout_ns: i64) -> i32;
}
const PCM_FLOAT: i32 = 2;
const LOW_LATENCY: i32 = 12;
struct Stream(Handle);
impl Drop for Stream {
    fn drop(&mut self) { unsafe { AAudioStream_close(self.0); } }
}
fn check(code: i32, operation: &str) -> Result<i32,String> {
    if code < 0 { Err(format!("AAudio {operation}: {code}")) } else { Ok(code) }
}
fn open(rate: i32) -> Result<Stream,String> {
    let mut builder = ptr::null_mut();
    let mut handle = ptr::null_mut();
    unsafe {
        check(AAudio_createStreamBuilder(&mut builder), "create builder")?;
        AAudioStreamBuilder_setChannelCount(builder, 2);
        AAudioStreamBuilder_setSampleRate(builder, rate);
        AAudioStreamBuilder_setFormat(builder, PCM_FLOAT);
        AAudioStreamBuilder_setPerformanceMode(builder, LOW_LATENCY);
        let result = AAudioStreamBuilder_openStream(builder, &mut handle);
        AAudioStreamBuilder_delete(builder);
        check(result, "open")?;
        let stream = Stream(handle);
        if AAudioStream_getFormat(handle) != PCM_FLOAT || AAudioStream_getSampleRate(handle) != rate || AAudioStream_getChannelCount(handle) != 2 {
            return Err("AAudio: incompatible output format".into());
        }
        Ok(stream)
    }
}
pub(super) fn backend(sh: &Arc<Shared>, renderer: &mut Renderer, rate: u32) -> Result<(),String> {
    let running = || !sh.quit.load(Ordering::Relaxed) && !sh.reopen.load(Ordering::Relaxed);
    while running() && !sh.eng.lock().unwrap().device_open {
        std::thread::sleep(std::time::Duration::from_millis(15));
    }
    if !running() {return Ok(())}
    let stream = open(rate as i32)?;
    let burst = unsafe { AAudioStream_getFramesPerBurst(stream.0) }.clamp(64,2048);
    let buffer_size = unsafe { AAudioStream_setBufferSizeInFrames(stream.0, burst * 4) };
    check(buffer_size,"set buffer size")?;
    let mut pcm = vec![0.0f32; burst as usize * 2];
    sh.eng.lock().unwrap().device = format!("AAudio · {rate} Hz · estéreo · {buffer_size} cuadros");
    unsafe { check(AAudioStream_requestStart(stream.0),"start")?; }
    let mut xruns = 0;
    while running() && sh.eng.lock().unwrap().device_open {
        renderer.render(&mut pcm);
        let mut sent = 0;
        while sent < burst && running() {
            let data=pcm[(sent as usize)*2..].as_ptr().cast::<c_void>();
            let result=unsafe {AAudioStream_write(stream.0,data,burst-sent,100_000_000)};
            let n=check(result,"write")?;
            if n == 0 { return Err("AAudio: output timed out".into()); }
            sent += n;
            sh.frames_sent.fetch_add(n as u64,Ordering::Relaxed);
        }
        let measured=unsafe {AAudioStream_getXRunCount(stream.0)};
        if measured>xruns {
            sh.missed_delivery.fetch_add((measured-xruns) as u64,Ordering::Relaxed);
            xruns=measured;
        }
    }
    Ok(())
}
