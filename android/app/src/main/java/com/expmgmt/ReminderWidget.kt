package com.expmgmt

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Today's and this month's spending, with a button that opens the expense form. */
class ReminderWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val pending = goAsync()
    Thread {
      refresh(context)
      pending.finish()
    }.start()
  }

  companion object {
    /** Called after every save and whenever the PIN is turned on or off. */
    fun refresh(context: Context) {
      try {
        val manager = AppWidgetManager.getInstance(context) ?: return
        val ids = manager.getAppWidgetIds(ComponentName(context, ReminderWidget::class.java))
        if (ids.isNotEmpty()) draw(context, manager, ids)
      } catch (_: Exception) {
        // A widget that cannot be redrawn must never make saving fail.
      }
    }

    private fun draw(context: Context, manager: AppWidgetManager, ids: IntArray) {
      val views = RemoteViews(context.packageName, R.layout.reminder_widget)
      // Anyone can see the home screen, so a PIN hides the amounts here too.
      val locked = context.getSharedPreferences("app_lock", 0).contains("tag")
      val spent = if (locked) null else spending(context)
      views.setTextViewText(R.id.widget_today, spent?.let { money(it.first) } ?: "••••••")
      views.setTextViewText(
        R.id.widget_month,
        spent?.let { "Tháng này " + money(it.second) } ?: "Mở app để xem",
      )
      views.setOnClickPendingIntent(R.id.widget_root, open(context, 1, Intent(context, MainActivity::class.java)))
      views.setOnClickPendingIntent(
        R.id.widget_add,
        open(
          context,
          2,
          Intent(Intent.ACTION_VIEW, Uri.parse("chitieu://ghi-chi"), context, MainActivity::class.java),
        ),
      )
      for (id in ids) manager.updateAppWidget(id, views)
    }

    private fun open(context: Context, code: Int, intent: Intent) = PendingIntent.getActivity(
      context,
      code,
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

    private fun money(value: Long) =
      value.toString().replace(Regex("\\B(?=(\\d{3})+(?!\\d))"), ".") + " đ"

    /** Spent today and this month, or null when the data cannot be read. */
    private fun spending(context: Context): Pair<Long, Long>? {
      val file = context.getDatabasePath("finance.db")
      if (!file.exists()) return Pair(0L, 0L)
      val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
      return try {
        // The values are encrypted, so SQLite cannot add them up itself.
        Store.open(context).rawQuery("SELECT kind, amount, date FROM entries", null).use { row ->
          var day = 0L
          var month = 0L
          while (row.moveToNext()) {
            val (kind, amount, date) = Store.read(context, row)
            if (kind != "expense" || (date as String).take(7) != today.take(7)) continue
            amount as Long
            month += amount
            if (date == today) day += amount
          }
          Pair(day, month)
        }
      } catch (_: Exception) {
        null
      }
    }
  }
}
