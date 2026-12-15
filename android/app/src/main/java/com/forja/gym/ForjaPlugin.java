package com.forja.gym;

import android.Manifest;
import android.content.ClipData;
import android.content.ComponentName;
import android.util.Base64;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.KeyEvent;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.Priority;
import java.util.List;

@CapacitorPlugin(name = "Forja", permissions = {
    @Permission(alias = "location", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }),
    @Permission(alias = "background", strings = { Manifest.permission.ACCESS_BACKGROUND_LOCATION })
})
public class ForjaPlugin extends Plugin {

    @PluginMethod
    public void getLocation(PluginCall call) {
        if (getPermissionState("location") != PermissionState.GRANTED) {
            requestPermissionForAlias("location", call, "locationDone");
            return;
        }
        readLocation(call);
    }

    @PermissionCallback
    private void locationDone(PluginCall call) {
        if (Gym.hasLocation(getContext())) readLocation(call);
        else call.reject("location");
    }

    private void readLocation(PluginCall call) {
        try {
            LocationServices.getFusedLocationProviderClient(getContext())
                .getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, null)
                .addOnSuccessListener(loc -> {
                    if (loc == null) {
                        call.reject("nofix");
                        return;
                    }
                    call.resolve(new JSObject().put("lat", loc.getLatitude()).put("lng", loc.getLongitude()).put("accuracy", loc.getAccuracy()));
                })
                .addOnFailureListener(e -> call.reject("nofix"));
        } catch (SecurityException e) {
            call.reject("location");
        }
    }

    @PluginMethod
    public void askBackground(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 29 && getPermissionState("background") != PermissionState.GRANTED) {
            requestPermissionForAlias("background", call, "backgroundDone");
        } else {
            call.resolve();
        }
    }

    @PermissionCallback
    private void backgroundDone(PluginCall call) {
        Gym.register(getContext(), null, null);
        call.resolve();
    }

    @PluginMethod
    public void setGym(PluginCall call) {
        Double lat = call.getDouble("lat"), lng = call.getDouble("lng");
        if (lat == null || lng == null || !Gym.hasLocation(getContext())) {
            call.reject("location");
            return;
        }
        Gym.prefs(getContext()).edit()
            .putString("lat", String.valueOf(lat)).putString("lng", String.valueOf(lng))
            .putInt("radius", call.getInt("radius", 80))
            .putString("title", call.getString("title", "Forja")).putString("body", call.getString("body", ""))
            .putBoolean("autoplay", call.getBoolean("autoplay", false))
            .putString("link", call.getString("link", ""))
            .putBoolean("autoclose", call.getBoolean("autoclose", true))
            .apply();
        Gym.register(getContext(), v -> call.resolve(), e -> call.reject("geofence"));
    }

    @PluginMethod
    public void clearGym(PluginCall call) {
        Gym.remove(getContext());
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        call.resolve(new JSObject()
            .put("since", Gym.prefs(c).getLong("since", 0))
            .put("confirmed", Gym.prefs(c).getBoolean("confirmed", false))
            .put("background", Build.VERSION.SDK_INT < 29 || getPermissionState("background") == PermissionState.GRANTED));
    }

    @PluginMethod
    public void media(PluginCall call) {
        String action = call.getString("action", "toggle");
        int code = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        if ("next".equals(action)) code = KeyEvent.KEYCODE_MEDIA_NEXT;
        if ("prev".equals(action)) code = KeyEvent.KEYCODE_MEDIA_PREVIOUS;
        Gym.mediaKey(getContext(), code);
        call.resolve();
    }

    @PluginMethod
    public void nowPlaying(PluginCall call) {
        Context c = getContext();
        JSObject out = new JSObject();
        boolean allowed = ContextCompat.getSystemService(c, MediaSessionManager.class) != null;
        try {
            MediaSessionManager manager = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            List<MediaController> sessions = manager.getActiveSessions(new ComponentName(c, MediaListener.class));
            if (!sessions.isEmpty()) {
                MediaController player = sessions.get(0);
                MediaMetadata meta = player.getMetadata();
                PlaybackState state = player.getPlaybackState();
                if (meta != null) {
                    out.put("title", meta.getString(MediaMetadata.METADATA_KEY_TITLE));
                    out.put("artist", meta.getString(MediaMetadata.METADATA_KEY_ARTIST));
                }
                out.put("playing", state != null && state.getState() == PlaybackState.STATE_PLAYING);
            }
        } catch (SecurityException e) {
            allowed = false;
        }
        call.resolve(out.put("allowed", allowed));
    }

    @PluginMethod
    public void openNotificationAccess(PluginCall call) {
        getActivity().startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
        call.resolve();
    }

    private String shared = "";

    @Override
    public void load() {
        readShare(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        readShare(intent);
    }

    /** Recibe lo que otra app envia con Compartir (el enlace de una playlist). */
    private void readShare(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text != null && text.length() < 2000) shared = text;
        intent.removeExtra(Intent.EXTRA_TEXT);
    }

    @PluginMethod
    public void takeShared(PluginCall call) {
        call.resolve(new JSObject().put("text", shared));
        shared = "";
    }

    @PluginMethod
    public void getVolume(PluginCall call) {
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        double max = Math.max(1, audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        call.resolve(new JSObject().put("level", audio.getStreamVolume(AudioManager.STREAM_MUSIC) / max));
    }

    @PluginMethod
    public void setVolume(PluginCall call) {
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        double level = Math.max(0, Math.min(1, call.getDouble("level", 0.5)));
        audio.setStreamVolume(AudioManager.STREAM_MUSIC, (int) Math.round(level * audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)), 0);
        call.resolve();
    }

    @PluginMethod
    public void session(PluginCall call) {
        Session.save(getContext(), call.getData());
        call.resolve();
    }

    @PluginMethod
    public void endSession(PluginCall call) {
        Session.end(getContext());
        call.resolve();
    }

    @PluginMethod
    public void takeEvents(PluginCall call) {
        try {
            call.resolve(new JSObject().put("events", Session.takeEvents(getContext())));
        } catch (Exception e) {
            call.reject("events");
        }
    }

    @PluginMethod
    public void widget(PluginCall call) {
        TodayWidget.save(getContext(), call.getString("title", "Forja"), call.getString("lines", ""), call.getString("color", "#FF5A2C"));
        call.resolve();
    }

    @PluginMethod
    public void shareImage(PluginCall call) {
        try {
            byte[] png = Base64.decode(call.getString("data", ""), Base64.DEFAULT);
            File dir = new File(getContext().getCacheDir(), "share");
            if (!dir.isDirectory() && !dir.mkdirs()) {
                call.reject("share");
                return;
            }
            File file = new File(dir, "forja-semana.png");
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(png);
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(ClipData.newRawUri("", uri));
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (IOException | IllegalArgumentException e) {
            call.reject("share");
        }
    }

    @PluginMethod
    public void openApp(PluginCall call) {
        Intent launch = getContext().getPackageManager().getLaunchIntentForPackage(call.getString("pkg", ""));
        if (launch == null) {
            call.reject("app");
            return;
        }
        getActivity().startActivity(launch);
        call.resolve();
    }

    @PluginMethod
    public void openLink(PluginCall call) {
        String link = call.getString("url", "");
        if (!link.startsWith("https://")) {
            call.reject("link");
            return;
        }
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(link)));
            call.resolve();
        } catch (android.content.ActivityNotFoundException e) {
            call.reject("link");
        }
    }
}
