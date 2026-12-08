"""Ajustes exclusivos para la distribución Android."""
def aplicar(html):
    cambios = {
        'defs.show=["Show Center","VIDEO · CÁMARA · LUCES","▣"];': '',
    }
    import re
    html,count=re.subn(r'^defs\.show=\[[^\n]+?\];','',html,count=1,flags=re.M)
    if count!=1: raise ValueError("Falta la definición de Show Center")
    cambios={
        '["pads","fx","songs","effects","space","mix","record","iah","show"]':'["pads","fx","songs","effects","space","mix","record","iah"]',
        'workHead.append(liveShow);':'',
        'const showController=LAB_DJ_SHOW.mount(panes.show,liveShow);':'',
        'showAction:a=>{navigate("show");return showController.geniusAction(a)},showState:showController.geniusState':'showAction:()=>false,showState:()=>({available:false})',
        'function navigate(id,{toggle=false}={}){':'function navigate(id,{toggle=false}={}){if(id==="show")return;',
        '},viewDJButton,view8DButton));':'},view8DButton));',
        'async function requestMode(mode){':'async function requestMode(mode){if(mode==="classic"&&!root?.hasAttribute("data-entrada-lab"))return false;',
        'async function enter(){if(on)return;btn.disabled=true;try{if(api.viewMode':'async function enter(){if(on)return;btn.disabled=true;root.setAttribute("data-entrada-lab","");try{if(api.viewMode',
        'toast("No se pudo abrir LAB: "+e.message)}finally{btn.disabled=false}':'toast("No se pudo abrir LAB: "+e.message)}finally{root.removeAttribute("data-entrada-lab");btn.disabled=false}',
        'const wanted=["classic","8d"].includes(queryMode)?queryMode:savedMode;':'const wanted="8d";',
        'setViewMode(currentMode==="classic"?"dj":"8d",false);let savedMode;':'setViewMode("8d",false);let savedMode;',
    }
    cambios.update({'function setViewMode(mode,persist=true){': 'function setViewMode(mode,persist=true){if(mode==="dj"&&!root?.hasAttribute("data-entrada-lab")&&!root?.classList.contains("orb-lab"))mode="8d";', 'if(!modeBusy&&native?.on&&["classic","8d"].includes(native.mode)&&(native.mode==="classic")!==soloDJ)setViewMode(native.mode==="classic"?"dj":"8d",false);': 'if(!modeBusy&&native?.on&&native.mode==="classic"&&!root.hasAttribute("data-entrada-lab")&&!root.classList.contains("orb-lab")){void requestMode("8d")}else if(!modeBusy&&native?.on&&["classic","8d"].includes(native.mode)&&(native.mode==="classic")!==soloDJ)setViewMode(native.mode==="classic"?"dj":"8d",false);'})
    for origen,destino in cambios.items():
        if html.count(origen)!=1: raise ValueError("No se encontró el bloque Android: "+origen)
        html=html.replace(origen,destino)
    return html
