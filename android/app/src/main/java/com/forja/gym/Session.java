package com.forja.gym;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * La rutina en curso vista desde la notificacion. Avanza sola con la app cerrada y
 * guarda cada accion para que la app la aplique al abrirse.
 */
final class Session {
    static final String GO = "go", DONE = "done", NOTE = "note", MORE = "more", OVER = "over", LEAVE = "leave";
    static final String REPLY = "reply";
    private static final int ID = 42;
    private static final Pattern SET = Pattern.compile("^\\s*(?:(\\d{1,4}(?:[.,]\\d{1,2})?)\\s*[xX*\\s]\\s*)?(\\d{1,4})\\s*$");

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("forja_session", Context.MODE_PRIVATE);
    }

    static synchronized void save(Context c, JSONObject data) {
        prefs(c).edit().putString("state", data.toString()).apply();
        show(c, data, false);
        schedule(c, data);
        Headset.sync(c, data.optBoolean("headset"));
    }

    /** Lo mismo que el boton grande de la notificacion: empezar la serie, terminarla o saltar el descanso. */
    static synchronized void advance(Context c) {
        String raw = prefs(c).getString("state", null);
        if (raw == null) return;
        try {
            handle(c, "set".equals(new JSONObject(raw).optString("phase")) ? DONE : GO, null);
        } catch (JSONException e) {
            end(c);
        }
    }

    static synchronized void end(Context c) {
        prefs(c).edit().remove("state").apply();
        schedule(c, null);
        manager(c).cancel(ID);
        Headset.stop();
    }

    /** Saliste del gym: si en 10 minutos no vuelves, la rutina se cierra con la hora de salida. */
    static synchronized void leaving(Context c) {
        if (prefs(c).getString("state", null) == null) return;
        long now = System.currentTimeMillis();
        prefs(c).edit().putLong("left", now).apply();
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE))
            .setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, now + 10 * 60000L, action(c, LEAVE, false));
    }

    static synchronized JSONArray takeEvents(Context c) throws JSONException {
        JSONArray events = new JSONArray(prefs(c).getString("events", "[]"));
        prefs(c).edit().remove("events").apply();
        return events;
    }

    static synchronized void handle(Context c, String action, Intent intent) {
        try {
            String raw = prefs(c).getString("state", null);
            if (raw == null) return;
            JSONObject s = new JSONObject(raw);
            JSONArray queue = s.getJSONArray("queue");
            long now = System.currentTimeMillis();
            boolean alert = false;
            if (LEAVE.equals(action)) {
                // Si volviste a entrar, no se cierra nada.
                if (Gym.prefs(c).getLong("since", 0) != 0) return;
                event(c, new JSONObject().put("type", "close").put("at", prefs(c).getLong("left", now)));
                end(c);
                return;
            }
            if (OVER.equals(action)) {
                if (!"rest".equals(s.optString("phase"))) return;
                s.put("phase", "ready");
                alert = true;
            } else if (GO.equals(action)) {
                s.put("phase", "set").put("start", now);
                event(c, new JSONObject().put("type", "go").put("at", now));
            } else if (MORE.equals(action)) {
                long end = Math.max(now, s.optLong("end")) + 30000;
                s.put("end", end);
                event(c, new JSONObject().put("type", "more").put("end", end));
            } else if ((DONE.equals(action) || NOTE.equals(action)) && queue.length() > 0 && "set".equals(s.optString("phase"))) {
                JSONObject set = queue.getJSONObject(0);
                double weight = set.optDouble("weight", 0);
                int reps = set.optInt("reps", 0);
                if (NOTE.equals(action)) {
                    android.os.Bundle input = RemoteInput.getResultsFromIntent(intent);
                    CharSequence typed = input == null ? null : input.getCharSequence(REPLY);
                    Matcher m = SET.matcher(typed == null ? "" : typed);
                    if (!m.matches()) {
                        // Texto que no se entiende: se vuelve a mostrar sin anotar nada.
                        show(c, s, false);
                        return;
                    }
                    if (m.group(1) != null) weight = Double.parseDouble(m.group(1).replace(',', '.'));
                    // Con peso hay que escribir los dos numeros.
                    else if ("w".equals(set.optString("kind"))) {
                        show(c, s, false);
                        return;
                    }
                    reps = Integer.parseInt(m.group(2));
                }
                if (DONE.equals(action) && "time".equals(set.optString("kind"))) reps = (int) ((now - s.optLong("start", now)) / 1000);
                event(c, new JSONObject().put("type", "log").put("at", now).put("slot", set.getInt("slot")).put("weight", weight).put("reps", reps));
                queue.remove(0);
                // Las series que siguen del mismo ejercicio parten del peso recien anotado.
                for (int i = 0; i < queue.length(); i++) {
                    JSONObject next = queue.getJSONObject(i);
                    if (next.getInt("slot") == set.getInt("slot")) next.put("weight", weight).put("reps", reps);
                }
                int rest = set.optInt("rest", 0);
                s.put("phase", rest > 0 ? "rest" : "ready").put("end", now + rest * 1000L);
            } else {
                show(c, s, false);
                return;
            }
            prefs(c).edit().putString("state", s.toString()).apply();
            show(c, s, alert);
            schedule(c, s);
        } catch (JSONException e) {
            end(c);
        }
    }

    private static void event(Context c, JSONObject e) throws JSONException {
        JSONArray all = new JSONArray(prefs(c).getString("events", "[]"));
        prefs(c).edit().putString("events", all.put(e).toString()).apply();
    }

    private static NotificationManager manager(Context c) {
        return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private static PendingIntent action(Context c, String name, boolean mutable) {
        Intent i = new Intent(c, SessionReceiver.class).setAction(name);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= mutable && Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : mutable ? 0 : PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, name.hashCode(), i, flags);
    }

    /** Alarma exacta para avisar que se acabo el descanso, incluso con la pantalla apagada. */
    private static void schedule(Context c, JSONObject s) {
        AlarmManager alarms = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent over = action(c, OVER, false);
        alarms.cancel(over);
        if (s == null || !"rest".equals(s.optString("phase")) || s.optLong("end") <= System.currentTimeMillis()) return;
        if (Build.VERSION.SDK_INT >= 31 && !alarms.canScheduleExactAlarms()) {
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, s.optLong("end"), over);
        } else {
            alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, s.optLong("end"), over);
        }
    }

    private static Notification.Action button(Context c, String label, String name) {
        return new Notification.Action.Builder(null, label, action(c, name, false)).build();
    }

    private static void show(Context c, JSONObject s, boolean alert) {
        JSONObject text = s.optJSONObject("text");
        JSONArray queue = s.optJSONArray("queue");
        if (text == null || queue == null) return;
        String channel = alert ? (s.optBoolean("vibrate", true) ? "rest_over" : "rest_quiet") : "session";
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(channel, alert ? "Fin del descanso" : "Rutina en curso",
                alert ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_LOW);
            if ("rest_over".equals(channel)) {
                ch.enableVibration(true);
                ch.setVibrationPattern(new long[] { 0, 400, 150, 400, 150, 600 });
            }
            manager(c).createNotificationChannel(ch);
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, channel) : new Notification.Builder(c);
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) b.setContentIntent(PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        b.setSmallIcon(R.drawable.ic_stat).setColor(0xFFFF5A2C).setOngoing(true).setOnlyAlertOnce(!alert)
            .setVisibility(Notification.VISIBILITY_PUBLIC);

        if (queue.length() == 0) {
            b.setContentTitle("Forja").setContentText(text.optString("finished"));
        } else {
            JSONObject set = queue.optJSONObject(0);
            String phase = s.optString("phase");
            String detail = text.optString("serie") + " " + set.optInt("n") + " " + text.optString("of") + " " + set.optInt("of")
                + "  |  " + set.optString("label");
            String head = "rest".equals(phase) ? text.optString("rest") : "set".equals(phase) ? text.optString("set") : alert ? text.optString("over") : text.optString("ready");
            b.setContentTitle(set.optString("name")).setContentText(detail).setSubText(head);
            if ("rest".equals(phase) && Build.VERSION.SDK_INT >= 24) {
                b.setUsesChronometer(true).setChronometerCountDown(true).setWhen(s.optLong("end")).setShowWhen(true);
            } else if ("set".equals(phase)) {
                b.setUsesChronometer(true).setWhen(s.optLong("start")).setShowWhen(true);
            }
            if ("set".equals(phase)) {
                b.addAction(button(c, text.optString("done"), DONE));
                RemoteInput input = new RemoteInput.Builder(REPLY).setLabel(text.optString("hint")).build();
                b.addAction(new Notification.Action.Builder(null, text.optString("note"), action(c, NOTE, true)).addRemoteInput(input).build());
            } else {
                b.addAction(button(c, text.optString("go"), GO));
                if ("rest".equals(phase)) b.addAction(button(c, text.optString("more"), MORE));
            }
        }
        // El aviso de fin de descanso cambia de canal: se cancela antes para que vuelva a sonar.
        if (alert) manager(c).cancel(ID);
        try {
            manager(c).notify(ID, b.build());
        } catch (SecurityException ignored) {
            // Sin permiso de notificaciones la app sigue funcionando.
        }
    }
}
