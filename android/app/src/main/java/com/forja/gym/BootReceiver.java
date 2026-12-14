package com.forja.gym;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Android borra las zonas al reiniciar; aqui se vuelven a registrar. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        if (!Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
        Gym.prefs(c).edit().remove("since").remove("confirmed").apply();
        Gym.register(c, null, null);
    }
}
