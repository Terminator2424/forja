package com.forja.gym;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Botones de la notificacion, fin de descanso y salida del gym. */
public class SessionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        if (intent.getAction() != null) Session.handle(c, intent.getAction(), intent);
    }
}
