package com.forja.gym;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.media.session.MediaController;
import android.media.session.MediaSession;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.KeyEvent;
import androidx.core.app.NotificationManagerCompat;
import java.util.List;

/**
 * Botones de los audifonos durante la rutina.
 * "Siguiente" (dos toques) avanza la serie como el boton grande de la notificacion.
 * Play/pausa y "anterior" se le pasan a la app de musica que este sonando.
 */
final class Headset {
    private static MediaSession session;

    private Headset() {}

    static synchronized void sync(Context c, boolean wanted) {
        if (wanted && listening(c)) start(c.getApplicationContext());
        else stop();
    }

    /** Sin el permiso de ver la musica no se puede reenviar play/pausa, asi que no se activa. */
    static boolean listening(Context c) {
        return NotificationManagerCompat.getEnabledListenerPackages(c).contains(c.getPackageName());
    }

    private static void start(final Context app) {
        if (session != null) return;
        MediaSession s = new MediaSession(app, "Forja");
        s.setCallback(new MediaSession.Callback() {
            @Override
            public boolean onMediaButtonEvent(Intent intent) {
                KeyEvent key = intent.getParcelableExtra(Intent.EXTRA_KEY_EVENT);
                if (key == null) return false;
                if (key.getAction() == KeyEvent.ACTION_DOWN && key.getRepeatCount() == 0) press(app, key.getKeyCode());
                return true;
            }
        });
        s.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS)
            .setState(PlaybackState.STATE_PLAYING, 0, 0f)
            .build());
        s.setActive(true);
        session = s;
    }

    static synchronized void stop() {
        if (session == null) return;
        session.setActive(false);
        session.release();
        session = null;
    }

    private static void press(Context c, int code) {
        if (code == KeyEvent.KEYCODE_MEDIA_NEXT) {
            Session.advance(c);
            buzz(c);
            return;
        }
        MediaController player = player(c);
        if (player == null) return;
        MediaController.TransportControls controls = player.getTransportControls();
        if (code == KeyEvent.KEYCODE_MEDIA_PREVIOUS) {
            controls.skipToPrevious();
        } else if (code == KeyEvent.KEYCODE_HEADSETHOOK || code == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE
            || code == KeyEvent.KEYCODE_MEDIA_PLAY || code == KeyEvent.KEYCODE_MEDIA_PAUSE) {
            PlaybackState state = player.getPlaybackState();
            if (state != null && state.getState() == PlaybackState.STATE_PLAYING) controls.pause();
            else controls.play();
        }
    }

    /** La app de musica que esta sonando, sin contar la nuestra. */
    private static MediaController player(Context c) {
        try {
            MediaSessionManager manager = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
            List<MediaController> all = manager.getActiveSessions(new ComponentName(c, MediaListener.class));
            for (MediaController k : all) {
                if (!c.getPackageName().equals(k.getPackageName())) return k;
            }
        } catch (SecurityException e) {
            return null;
        }
        return null;
    }

    private static void buzz(Context c) {
        Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null) return;
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(70, VibrationEffect.DEFAULT_AMPLITUDE));
        else v.vibrate(70);
    }
}
