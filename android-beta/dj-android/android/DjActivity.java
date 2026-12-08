package studio.orbital.dj.beta;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.*;
import android.view.ViewGroup;
import java.io.*;
import java.net.ServerSocket;
import java.net.InetAddress;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

public final class DjActivity extends Activity {
    private static final String HOST="127.0.0.1";
    private volatile Process engine;
    private volatile boolean closed;
    private String origin;
    private WebView console;
    private ValueCallback<Uri[]> chooser;
    private final String session=UUID.randomUUID().toString();
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        WebView.setWebContentsDebuggingEnabled(getIntent().getBooleanExtra("orbital_qa",false)
            && android.provider.Settings.Global.getInt(getContentResolver(),"adb_enabled",0)==1);
        text("Abriendo Orbital DJ…");
        new Thread(this::startEngine,"Orbital-DJ").start();
    }
    private void text(String s){
        TextView t=new TextView(this);
        t.setText(s);t.setTextSize(18);t.setPadding(24,32,24,20);setContentView(t);
    }
    private int reservePort() throws IOException {
        int saved=getPreferences(MODE_PRIVATE).getInt("port",0);
        if(saved>0)return saved;
        try(ServerSocket socket=new ServerSocket(0,1,InetAddress.getByName(HOST))){
            int port=socket.getLocalPort();
            if(!getPreferences(MODE_PRIVATE).edit().putInt("port",port).commit())throw new IOException("No se pudo guardar el puerto local");
            return port;
        }
    }
    private void startEngine(){
        try {
            File dir=new File(getFilesDir(),"consola");dir.mkdirs();
            File index=new File(dir,"index_live.html");
            try(InputStream in=getAssets().open("dj/index_live.html")){
                Files.copy(in,index.toPath(),StandardCopyOption.REPLACE_EXISTING);
            }
            int port=reservePort();origin="http://"+HOST+":"+port;
            File binary=new File(getApplicationInfo().nativeLibraryDir,"liborbital_dj.so");
            ProcessBuilder launch=new ProcessBuilder(binary.toString(),"--app",dir.getPath(),"--puerto",Integer.toString(port),"--log",new File(getFilesDir(),"native.log").getPath());
            launch.environment().put("ORBITAL_ANDROID_COOKIE",session);
            launch.redirectErrorStream(true);
            launch.redirectOutput(new File(getCacheDir(),"native-start.log"));
            synchronized(this){ if(closed)return;engine=launch.start(); }
            long deadline=android.os.SystemClock.elapsedRealtime()+25000;
            while(!closed&&android.os.SystemClock.elapsedRealtime()<deadline){
                if(!engine.isAlive())throw new IOException("El motor se detuvo durante el inicio.");
                HttpURLConnection c=(HttpURLConnection)new URL(origin+"/native/health").openConnection();
                c.setRequestProperty("Cookie","orbital_session="+session);
                c.setConnectTimeout(450);c.setReadTimeout(450);
                try {if(c.getResponseCode()==200){runOnUiThread(this::openConsole);return;}}
                catch(IOException waiting){} finally {c.disconnect();}
                Thread.sleep(100);
            }
            if(!closed)throw new IOException("El motor no respondió al inicio.");
        }catch(Exception e){ if(!closed)runOnUiThread(()->text("Orbital DJ no pudo iniciar. "+e.getMessage()));}
    }
    private static String type(String path){
        String ext=path.substring(path.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
        if(ext.equals("js")||ext.equals("mjs"))return "application/javascript";
        if(ext.equals("wasm"))return "application/wasm";
        if(ext.equals("json"))return "application/json";
        if(ext.equals("ogg")||ext.equals("opus"))return "audio/ogg";
        if(ext.equals("flac"))return "audio/flac";
        String m=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return m==null?"application/octet-stream":m;
    }
    private WebResourceResponse fail(int code,String reason,String message){
        return new WebResourceResponse("application/json","UTF-8",code,reason,Collections.emptyMap(),new ByteArrayInputStream(("{\"error\":\""+message+"\"}").getBytes(StandardCharsets.UTF_8)));
    }
    private boolean local(Uri u){ return (u.getScheme()+"://"+u.getEncodedAuthority()).equals(origin); }
    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){ return !local(req.getUrl()); }
        @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
            Uri u=req.getUrl();String path=u.getPath();
            if(!local(u))return fail(403,"Forbidden","Origen no permitido");
            if(path==null||path.contains("..")||path.contains("\\"))return fail(400,"Bad Request","Ruta no válida");
            if(path.equals("/")||path.equals("/index_live.html")||path.equals("/index.html")||path.startsWith("/native/"))return null;
            if(!req.getMethod().equals("GET")||path.startsWith("/dj-separacion/")||path.startsWith("/dj-grabacion/"))
                return fail(501,"Not Implemented","Esta función todavía no está disponible en la DJ móvil");
            String relative=path.substring(1);
            if(relative.startsWith("musica/canciones/")&&relative.endsWith("/manifest.json")){
                String[] parts=relative.split("/");relative="audio-web/"+parts[parts.length-2]+"/manifest.json";
            }
            try{
                InputStream input=getAssets().open("dj/"+relative);
                return new WebResourceResponse(type(relative),null,input);
            }catch(IOException e){return fail(404,"Not Found","Archivo no incluido en esta beta");}
        }
    }
    private void openConsole(){
        if(closed)return;
        CookieManager cookies=CookieManager.getInstance();cookies.setAcceptCookie(true);
        cookies.setCookie(origin,"orbital_session="+session+"; Path=/; HttpOnly; SameSite=Strict",ok->{
            if(closed)return;
            if(!ok){text("No se pudo autorizar la consola con el motor local.");return;}
            console=new WebView(this);
            console.getSettings().setJavaScriptEnabled(true);
            console.getSettings().setDomStorageEnabled(true);
            console.getSettings().setAllowFileAccess(false);
            console.getSettings().setAllowContentAccess(false);
            console.getSettings().setMediaPlaybackRequiresUserGesture(false);
            console.setWebViewClient(new LocalClient());
            console.setWebChromeClient(new WebChromeClient(){
                @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> callback,FileChooserParams params){
                    if(chooser!=null)chooser.onReceiveValue(null);chooser=callback;
                    try{startActivityForResult(params.createIntent(),19);return true;}
                    catch(android.content.ActivityNotFoundException e){chooser=null;return false;}
                }
            });
            setContentView(console);console.loadUrl(origin+"/index_live.html?dj=1&mode=8d&engine=benzai");
        });
    }
    @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);if(req==19&&chooser!=null){chooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));chooser=null;}}
    @Override public void onBackPressed(){if(console!=null&&console.canGoBack())console.goBack();else super.onBackPressed();}
    @Override protected synchronized void onDestroy(){
        closed=true;
        if(console!=null){console.destroy();console=null;}
        if(engine!=null)engine.destroy();
        super.onDestroy();
    }
}
