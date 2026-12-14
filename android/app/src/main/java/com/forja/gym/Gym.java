package com.forja.gym;

import android.Manifest;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.os.Build;
import android.view.KeyEvent;
import androidx.core.content.ContextCompat;
import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingRequest;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.tasks.OnFailureListener;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.android.gms.tasks.Task;
import java.util.Collections;

/** Zona del gimnasio y botones de musica, compartidos por el plugin y los receptores. */
final class Gym {
    static final String ID = "gym";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("forja_gym", Context.MODE_PRIVATE);
    }

    static boolean hasLocation(Context c) {
        return ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private static PendingIntent geoIntent(Context c) {
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
        return PendingIntent.getBroadcast(c, 0, new Intent(c, GeoReceiver.class), flags);
    }

    static void register(Context c, OnSuccessListener<Void> ok, OnFailureListener fail) {
        SharedPreferences p = prefs(c);
        if (!p.contains("lat") || !hasLocation(c)) return;
        Geofence fence = new Geofence.Builder()
            .setRequestId(ID)
            .setCircularRegion(Double.parseDouble(p.getString("lat", "0")), Double.parseDouble(p.getString("lng", "0")), p.getInt("radius", 80))
            .setExpirationDuration(Geofence.NEVER_EXPIRE)
            .setTransitionTypes(Geofence.GEOFENCE_TRANSITION_ENTER | Geofence.GEOFENCE_TRANSITION_DWELL | Geofence.GEOFENCE_TRANSITION_EXIT)
            .setLoiteringDelay(60000)
            .build();
        GeofencingRequest request = new GeofencingRequest.Builder()
            .setInitialTrigger(GeofencingRequest.INITIAL_TRIGGER_ENTER | GeofencingRequest.INITIAL_TRIGGER_DWELL)
            .addGeofence(fence)
            .build();
        try {
            Task<Void> task = LocationServices.getGeofencingClient(c).addGeofences(request, geoIntent(c));
            if (ok != null) task.addOnSuccessListener(ok);
            if (fail != null) task.addOnFailureListener(fail);
        } catch (SecurityException e) {
            if (fail != null) fail.onFailure(e);
        }
    }

    static void remove(Context c) {
        LocationServices.getGeofencingClient(c).removeGeofences(Collections.singletonList(ID));
        prefs(c).edit().clear().apply();
    }

    static void mediaKey(Context c, int code) {
        AudioManager audio = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        audio.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, code));
        audio.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, code));
    }
}
