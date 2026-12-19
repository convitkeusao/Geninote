package com.expmgmt

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar
import org.json.JSONArray

/** Shows the planned notices: daily reminders, the monthly summary and debts that fall due. */
class Reminder : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    intent.getStringExtra("debt")?.let {
      show(context, intent.getIntExtra("id", DEBT), it)
      return
    }
    // Alarms are lost on restart, so the saved list is planned again.
    if (intent.action == Intent.ACTION_BOOT_COMPLETED) planDebts(context, savedDebts(context))
    // A reminder that is no longer wanted, or one from an older version, only plans the others.
    val at = intent.getIntExtra("at", -1)
    if (at == MONTHLY && monthly(context)) show(context, 20, "Cùng xem thống kê tháng này nhé!")
    else if (at in times(context))
      show(
        context,
        7,
        if (at < 720) "Bắt đầu ngày mới, xem lại ngân sách nhé!"
        else "Bạn đã ghi đủ thu chi hôm nay chưa?",
      )
    planAll(context)
  }

  companion object {
    private const val DEBT = 1000
    /** Stands for the monthly summary among the minutes of a day. */
    private const val MONTHLY = 1440

    private fun settings(ctx: Context) = ctx.getSharedPreferences("local", 0)
    private fun alarms(ctx: Context) = ctx.getSystemService(AlarmManager::class.java)

    private fun savedDebts(ctx: Context) =
      try {
        val saved = settings(ctx).getString("debts", null) ?: "[]"
        // Lists from before encryption begin with a bracket.
        JSONArray(if (saved.startsWith("[")) saved else Vault.openText(ctx, saved))
      } catch (_: Exception) {
        JSONArray()
      }

    private fun debtEvent(ctx: Context, i: Int, text: String) =
      PendingIntent.getBroadcast(
        ctx,
        DEBT + i,
        Intent(ctx, Reminder::class.java).putExtra("debt", text).putExtra("id", DEBT + i),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
      )

    /** Replaces all debt notices with a list of {text, time}. */
    fun setDebts(ctx: Context, items: JSONArray) {
      val alarm = alarms(ctx)
      for (i in 0 until savedDebts(ctx).length()) alarm.cancel(debtEvent(ctx, i, ""))
      settings(ctx).edit().putString("debts", Vault.sealText(ctx, items.toString())).apply()
      planDebts(ctx, items)
    }

    private fun planDebts(ctx: Context, items: JSONArray) {
      val alarm = alarms(ctx)
      for (i in 0 until items.length()) {
        val item = items.getJSONObject(i)
        if (item.getLong("time") > System.currentTimeMillis())
          alarm.set(
            AlarmManager.RTC_WAKEUP,
            item.getLong("time"),
            debtEvent(ctx, i, item.getString("text")),
          )
      }
    }

    // Before times could be chosen there was one switch for everything.
    private fun old(ctx: Context) = settings(ctx).getBoolean("enabled", false)

    private fun times(ctx: Context) =
      (settings(ctx).getString("times", null) ?: if (old(ctx)) "420,1260" else "")
        .split(",")
        .mapNotNull { it.toIntOrNull() }

    private fun monthly(ctx: Context) = settings(ctx).getBoolean("monthly", old(ctx))

    private fun event(ctx: Context, at: Int) =
      PendingIntent.getBroadcast(
        ctx,
        2000 + at,
        Intent(ctx, Reminder::class.java).putExtra("at", at),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
      )

    /** Daily reminders at these minutes after midnight, and the monthly summary. */
    fun setTimes(ctx: Context, times: List<Int>, monthly: Boolean) {
      cancelAll(ctx)
      settings(ctx)
        .edit()
        .remove("enabled")
        .putString("times", times.joinToString(","))
        .putBoolean("monthly", monthly)
        .apply()
      planAll(ctx)
    }

    private fun cancelAll(ctx: Context) {
      val alarm = alarms(ctx)
      for (at in times(ctx) + MONTHLY) alarm.cancel(event(ctx, at))
      // Alarms set by older versions.
      for (code in listOf(7, 21, 20))
        alarm.cancel(
          PendingIntent.getBroadcast(
            ctx,
            code,
            Intent(ctx, Reminder::class.java),
            PendingIntent.FLAG_IMMUTABLE,
          )
        )
    }

    /** Sets the next alarm of each reminder; one already set is simply set again. */
    private fun planAll(ctx: Context) {
      val alarm = alarms(ctx)
      for (at in if (monthly(ctx)) times(ctx) + MONTHLY else times(ctx)) {
        val month = at == MONTHLY
        val time =
          Calendar.getInstance().apply {
            if (month) set(Calendar.DAY_OF_MONTH, 28)
            set(Calendar.HOUR_OF_DAY, if (month) 20 else at / 60)
            set(Calendar.MINUTE, if (month) 0 else at % 60)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis())
              add(if (month) Calendar.MONTH else Calendar.DAY_OF_MONTH, 1)
          }
        alarm.set(AlarmManager.RTC_WAKEUP, time.timeInMillis, event(ctx, at))
      }
    }

    fun show(ctx: Context, id: Int, message: String) {
      val manager = ctx.getSystemService(NotificationManager::class.java)
      if (!manager.areNotificationsEnabled()) return
      if (Build.VERSION.SDK_INT >= 26)
        manager.createNotificationChannel(
          NotificationChannel("finance", "Thu chi", NotificationManager.IMPORTANCE_DEFAULT)
        )
      val builder =
        if (Build.VERSION.SDK_INT >= 26) Notification.Builder(ctx, "finance")
        else Notification.Builder(ctx)
      val tap =
        PendingIntent.getActivity(
          ctx,
          0,
          Intent(ctx, MainActivity::class.java),
          PendingIntent.FLAG_IMMUTABLE,
        )
      val notice =
        builder
          .setSmallIcon(R.drawable.ic_notice)
          .setColor(ctx.getColor(R.color.brand))
          .setContentTitle("Chi tiêu")
          .setContentText(message)
          .setContentIntent(tap)
          .setAutoCancel(true)
          .build()
      try {
        manager.notify(id, notice)
      } catch (_: SecurityException) {
        // The user took the permission back.
      }
    }
  }
}
