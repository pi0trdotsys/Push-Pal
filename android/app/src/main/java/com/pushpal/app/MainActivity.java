package com.pushpal.app;

import android.os.Bundle;
import android.content.Intent;
import com.getcapacitor.BridgeActivity;
import com.pushpal.app.backup.BackupFilePlugin;
import com.pushpal.app.repsensor.RepSensorPlugin;
import com.pushpal.app.update.AppUpdatePlugin;
import com.pushpal.app.widget.TrainingWidgetPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RepSensorPlugin.class);
        registerPlugin(TrainingWidgetPlugin.class);
        registerPlugin(BackupFilePlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        AppSplash.show(this);
        super.onCreate(savedInstanceState);
        RestoredLanguage.correct(this);
    }
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent.getBooleanExtra("push_session", false) && getBridge() != null) {
            getBridge().getWebView().evaluateJavascript("window.dispatchEvent(new Event('push-widget-start'))", null);
        }
    }
}
