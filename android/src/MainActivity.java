package app.formset.training;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.Window;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

/** Single offline origin, no JS-to-native interface or platform permissions. */
public final class MainActivity extends Activity {
    private WebView browser;
    private boolean backInFlight;

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        final FrameLayout frame = new FrameLayout(this);
        final int dark = getColor(R.color.frame);
        frame.setBackgroundColor(dark);
        if (Build.VERSION.SDK_INT >= 30) InsetsApi30.attach(getWindow(), frame);
        setContentView(frame);

        browser = new WebView(this);
        browser.setBackgroundColor(dark);
        browser.setWebViewClient(new BundledAssets(getAssets()));
        browser.setWebChromeClient(new WebChromeClient() {
            @Override public void onReceivedTitle(WebView view, String title) {
                // Keep the current demonstration visible during a foreground training session.
                view.setKeepScreenOn("Formset • Workout".equals(title));
            }
        });
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        frame.addView(browser, new FrameLayout.LayoutParams(-1, -1));
        frame.requestApplyInsets();
        browser.loadUrl(BundledAssets.INDEX);
        if (Build.VERSION.SDK_INT >= 33) BackApi33.register(this);
    }

    // WebView handles the keyboard natively. The web app handles sheets and nested screens.
    private void handleBack() {
        if (backInFlight || browser == null || isFinishing()) return;
        backInFlight = true;
        browser.evaluateJavascript(
            "typeof window.formsetBack === 'function' && !!window.formsetBack()",
            consumed -> {
                backInFlight = false;
                if (!"true".equals(consumed) && !isFinishing() && !isDestroyed()) {
                    if (!moveTaskToBack(true)) finish();
                }
            }
        );
    }

    @Override public void onBackPressed() { handleBack(); }

    @Override protected void onPause() {
        if (browser != null) browser.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (browser != null) browser.onResume();
    }
    @Override protected void onDestroy() {
        if (browser != null) {
            ((FrameLayout) browser.getParent()).removeView(browser);
            browser.destroy();
            browser = null;
        }
        super.onDestroy();
    }

    // Keep references to newer types out of the class loaded on API 26–29.
    private static final class InsetsApi30 {
        static void attach(Window window, FrameLayout root) {
            window.setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
    }
    private static final class BackApi33 {
        static void register(MainActivity activity) {
            activity.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, activity::handleBack);
        }
    }
}
