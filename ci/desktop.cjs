const {chromium}=require('playwright-core');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.join(process.env.RUNNER_TEMP,'orbital-desktop');
async function main(){
  const server=await require(path.join(root,'servidor.cjs')).start({listenPort:0});
  let browser;
  try {
    browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']});
    const page=await browser.newPage();
    await page.goto(server.base+'/?dj=1&mode=8d&engine=benzai');
    await page.waitForFunction(()=>window.LAB_DJ_UI?.songs || typeof LAB_DJ_UI!=='undefined' && LAB_DJ_UI.songs);
    const wave=Buffer.alloc(44+48000*12*2);
    wave.write('RIFF');wave.writeUInt32LE(wave.length-8,4);wave.write('WAVEfmt ',8);
    wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(1,22);wave.writeUInt32LE(48000,24);
    wave.writeUInt32LE(96000,28);wave.writeUInt16LE(2,32);wave.writeUInt16LE(16,34);wave.write('data',36);wave.writeUInt32LE(wave.length-44,40);
    for(let i=44;i<wave.length;i+=2)wave.writeInt16LE(Math.round(7000*Math.sin((i-44)*Math.PI*440/48000)),i);
    await page.evaluate(async b=>{
      const file=new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],'CI 440 Hz.wav',{type:'audio/wav'});
      await LAB_DJ_UI.songs.importFiles([file]);
    },wave.toString('base64'));
    await page.waitForFunction(()=>LAB_DJ_UI.songs.tracks.length===1 && !LAB_DJ_UI.songs.loading);
    const headers={'x-orbital-rec':'desktop-ci'};
    const start=await page.request.post(server.base+'/dj-grabacion/iniciar',{headers});
    assert(start.ok(),await start.text());
    await page.evaluate(()=>LAB_DJ_UI.songs.play());
    await page.waitForFunction(()=>LAB_DJ_UI.songs.state==='playing');
    await new Promise(ok=>setTimeout(ok,2400));
    const end=await page.request.post(server.base+'/dj-grabacion/terminar',{headers});
    assert(end.ok(),'Capture failed: '+end.status());
    const wav=await end.body();assert.equal(wav.toString('ascii',0,4),'RIFF');
    const metrics=await page.evaluate(async b=>{
      const ctx=new OfflineAudioContext(2,1,48000);
      const a=await ctx.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
      return [a.duration,a.getChannelData(0).some(v=>Math.abs(v)>.001)];
    },wav.toString('base64'));
    console.log('Recorded seconds and signal',metrics,'size',wav.length,'native',await page.evaluate(()=>{const n=LAB_DJ._k.native,s=n.status;return {open:s?.deviceOpen,frames:s?.frames,peak:s?.peak,outputs:s?.outputs,fault:n.deviceFault,error:String(n.error),voices:s?.activeVoices}}));
    assert(metrics[0]>=1 && metrics[1],'Expected audible captured PCM');
    console.log('Verified desktop startup, imported WAV playback and capture',metrics);
  }finally{await browser?.close();await server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
