"""Adapt the bundled console's audio transport to a phone's memory budget."""

def adaptar(html):
    def cambiar(actual, nuevo):
        nonlocal html
        if html.count(actual) != 1:
            raise ValueError(f'Cambió el cargador DJ: {actual[:80]}')
        html = html.replace(actual, nuevo)

    cambiar('pv=R&&song.id!=="obra:building"?R.preview(song,manifest,{wanted:preview,signal:ac.signal,live,asset:djAsset,url:djAssetUrl}):null;EP=null;', 'pv=null;EP=null;')
    cambiar('const audioDecodificadoPorHuella=new Map()', 'let ultimaCargaDePista=Promise.resolve();\nconst audioDecodificadoPorHuella=new Map()')
    cambiar('await Promise.all(Array.from({length:song.id==="obra:building"?1:Math.min(4,n)},worker));', '''
   const carga=ultimaCargaDePista.then(()=>{if(live()) return worker()});
   ultimaCargaDePista=carga.catch(()=>{});
   await carga;''')
    cambiar('async function prepare(buffer){', 'const clavesTransporte=new Map();\n async function prepare(buffer,origen){')
    cambiar('const payload=assetPayload(buffer),pin=audioPinsSupported?', 'const pin=audioPinsSupported?')
    cambiar('const p=(async()=>{const hash=await crypto.subtle.digest("SHA-256",payload.data)', '''
  const p=(async()=>{
    const consulta=key=>command({op:"lookup",key,...(pin?{pcmPin:pin,pcmEpoch:epoch}:{})});
    const claveConocida=origen && clavesTransporte.get(origen);
    if(claveConocida){
      const previo=await consulta(claveConocida);
      if(previo.asset!=null)return previo;
    }
    const payload=assetPayload(buffer);
    const hash=await crypto.subtle.digest("SHA-256",payload.data)''')
    cambiar('const hit=await command({op:"lookup",key,...(pin?{pcmPin:pin,pcmEpoch:epoch}:{})});return hit.asset', '''
    if(origen){
      clavesTransporte.set(origen,key);
      if(clavesTransporte.size>256)clavesTransporte.delete(clavesTransporte.keys().next().value);
    }
    const hit=await consulta(key);return hit.asset''')
    cambiar('resume:open,decodeAudioData:', 'resume:open,decodeStem:async (bytes,source)=>{const buffer=await real.decodeAudioData(bytes);await prepare(buffer,source);return buffer},decodeAudioData:')
    cambiar('const tarea=c.decodeAudioData(ab).then(buffer=>{', 'const tarea=(c.decodeStem?c.decodeStem(ab,clave):c.decodeAudioData(ab)).then(buffer=>{')
    return html
