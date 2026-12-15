package com.forja.gym;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;

/** Widget de la pantalla de inicio con la rutina que toca. */
public class TodayWidget extends AppWidgetProvider {
    static void save(Context c, String title, String lines, String color) {
        c.getSharedPreferences("forja_widget", Context.MODE_PRIVATE).edit()
            .putString("title", title).putString("lines", lines).putString("color", color).apply();
        AppWidgetManager manager = AppWidgetManager.getInstance(c);
        draw(c, manager, manager.getAppWidgetIds(new ComponentName(c, TodayWidget.class)));
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager manager, int[] ids) {
        draw(c, manager, ids);
    }

    private static void draw(Context c, AppWidgetManager manager, int[] ids) {
        SharedPreferences p = c.getSharedPreferences("forja_widget", Context.MODE_PRIVATE);
        RemoteViews views = new RemoteViews(c.getPackageName(), R.layout.widget_today);
        views.setTextViewText(R.id.widget_title, p.getString("title", "Forja"));
        views.setTextViewText(R.id.widget_lines, p.getString("lines", ""));
        try {
            views.setTextColor(R.id.widget_title, Color.parseColor(p.getString("color", "#FF5A2C")));
        } catch (IllegalArgumentException ignored) {
            // Se queda el color del diseno.
        }
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) views.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(c, 3, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        for (int id : ids) manager.updateAppWidget(id, views);
    }
}
