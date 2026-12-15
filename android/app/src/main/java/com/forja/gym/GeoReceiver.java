package com.forja.gym;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.view.KeyEvent;
import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingEvent;

/** Entrar anota la hora; quedarse 1 minuto confirma; salir antes cancela. */
public class GeoReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        GeofencingEvent event = GeofencingEvent.fromIntent(intent);
        if (event == null || event.hasError()) return;
        SharedPreferences p = Gym.prefs(c);
        int type = event.getGeofenceTransition();
        if (type == Geofence.GEOFENCE_TRANSITION_EXIT) {
            // Solo cuenta como salida si la llegada ya estaba confirmada.
            if (p.getBoolean("confirmed", false) && p.getBoolean("autoclose", true)) Session.leaving(c);
            p.edit().remove("since").remove("confirmed").apply();
            return;
        }
        if (p.getLong("since", 0) == 0) p.edit().putLong("since", System.currentTimeMillis()).apply();
        if (type == Geofence.GEOFENCE_TRANSITION_DWELL && !p.getBoolean("confirmed", false)) {
            p.edit().putBoolean("confirmed", true).apply();
            if (p.getBoolean("autoplay", false)) Gym.mediaKey(c, KeyEvent.KEYCODE_MEDIA_PLAY);
            show(c, p);
        }
    }

    private void show(Context c, SharedPreferences p) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel("gym", "Gym", NotificationManager.IMPORTANCE_HIGH));
        String link = p.getString("link", "");
        Intent open = link.startsWith("https://") ? new Intent(Intent.ACTION_VIEW, Uri.parse(link)) : c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open == null) return;
        PendingIntent tap = PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, "gym") : new Notification.Builder(c);
        b.setSmallIcon(c.getApplicationInfo().icon).setContentTitle(p.getString("title", "Forja")).setContentText(p.getString("body", "")).setContentIntent(tap).setAutoCancel(true);
        try {
            nm.notify(77, b.build());
        } catch (SecurityException ignored) {
            // Sin permiso de notificaciones: el tiempo igual queda registrado.
        }
    }
}
