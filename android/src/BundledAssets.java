package app.formset.training;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Serve only packaged assets. The HTTPS origin makes storage and wasm fetches reliable. */
final class BundledAssets extends WebViewClient {
    private static final String HOST = "appassets.androidplatform.net";
    static final String INDEX = "https://" + HOST + "/index.html";
    private static final String POLICY =
            "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; "
          + "img-src 'self' data: blob:; connect-src 'self'; "
          + "style-src 'self' 'unsafe-inline'; font-src 'self' data:; "
          + "media-src 'self' data: blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
    private final AssetManager assets;

    BundledAssets(AssetManager assets) { this.assets = assets; }

    private static boolean ownOrigin(Uri url) {
        return "https".equals(url.getScheme()) && HOST.equals(url.getEncodedAuthority());
    }
    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        return !request.isForMainFrame() || !ownOrigin(uri) || !"/index.html".equals(uri.getPath());
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        // WebView may also intercept embedded GIF and blob URLs. Their bytes already
        // live in the document. Defer these subresources to WebView's own decoder.
        if (!request.isForMainFrame() && ("data".equals(url.getScheme())
                || "blob".equals(url.getScheme()))) return null;
        if (!ownOrigin(url) || !"GET".equals(request.getMethod())) return notFound();
        String path = url.getPath();
        if (path == null || !path.startsWith("/") || path.contains("/.")
            || path.contains("//") || path.contains("\\") || path.indexOf(0) >= 0) return notFound();
        String file = path.substring(1);
        String type = mime(file);
        if (type == null) return notFound();
        try {
            InputStream data = assets.open(file, AssetManager.ACCESS_STREAMING);
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            headers.put("Content-Security-Policy", POLICY);
            boolean text = type.startsWith("text/") || type.equals("application/json");
            return new WebResourceResponse(type, text ? "UTF-8" : null, 200, "OK", headers, data);
        } catch (IOException missing) {
            return notFound();
        }
    }
    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }
    private static String mime(String name) {
        switch (name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "txt": return "text/plain";
            case "css": return "text/css";
            case "mjs": case "js": return "text/javascript";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "wasm": return "application/wasm";
            case "png": return "image/png";
            case "ico": return "image/x-icon";
            case "svg": return "image/svg+xml";
            case "webp": return "image/webp";
            case "avif": return "image/avif";
            case "jpg": case "jpeg": return "image/jpeg";
            case "gif": return "image/gif";
            case "otf": return "font/otf";
            case "ttf": return "font/ttf";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            case "mp3": return "audio/mpeg";
            case "wav": return "audio/wav";
            case "ogg": return "audio/ogg";
            default: return null;
        }
    }
}
