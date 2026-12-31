package com.expmgmt

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.*
import java.util.concurrent.Executors
import org.json.JSONArray
import org.json.JSONObject

object Notices {
  private const val CHANNEL = "debts"
  private const val ID = 1
  private const val DEBT = "debt"
  @Volatile private var opened: String? = null

  fun remember(intent: Intent) {
    if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY == 0)
      intent.getStringExtra(DEBT)?.let { opened = it }
  }

  @Synchronized fun takeOpened(): String? = opened.also { opened = null }

  private fun manager(ctx: Context) = ctx.getSystemService(NotificationManager::class.java)

  private fun read(ctx: Context): List<JSONObject> {
    val sealed = ctx.getSharedPreferences("notices", 0).getString("list", null) ?: return emptyList()
    val list = JSONArray(DataEncryption.openText(ctx, sealed))
    return List(list.length()) { list.getJSONObject(it) }
  }

  private fun write(ctx: Context, list: List<JSONObject>) {
    val sealed = DataEncryption.sealText(ctx, JSONArray(list).toString())
    check(ctx.getSharedPreferences("notices", 0).edit().putString("list", sealed).commit())
  }

  @Synchronized
  fun replace(ctx: Context, text: String, keep: Set<String>) {
    val list = JSONArray(text)
    val items = List(list.length()) { list.getJSONObject(it) }
    write(ctx, items)
    schedule(ctx, items)
    for (shown in manager(ctx).activeNotifications) {
      val key = shown.tag ?: continue
      if (key !in keep) manager(ctx).cancel(key, shown.id)
    }
  }

  @Synchronized
  fun deliver(ctx: Context) {
    val (due, later) = read(ctx).partition { it.getLong("at") <= System.currentTimeMillis() }
    if (due.isNotEmpty()) {
      write(ctx, later)
      due
        .groupBy { it.getString("key") }
        .values
        .forEach { show(ctx, it.maxByOrNull { item -> item.getLong("at") }!!) }
    }
    schedule(ctx, later)
  }

  private fun schedule(ctx: Context, items: List<JSONObject>) {
    val alarms = ctx.getSystemService(AlarmManager::class.java)
    val wake =
      PendingIntent.getBroadcast(
        ctx,
        0,
        Intent(ctx, NoticeReceiver::class.java),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    val next = items.minOfOrNull { it.getLong("at") }
    if (next == null) alarms.cancel(wake)
    else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, wake)
  }

  private fun builder(ctx: Context): Notification.Builder {
    @Suppress("DEPRECATION")
    val made =
      if (Build.VERSION.SDK_INT >= 26) {
        manager(ctx)
          .createNotificationChannel(
            NotificationChannel(
              CHANNEL,
              "Nhắc trả nợ, thu nợ",
              NotificationManager.IMPORTANCE_HIGH,
            )
          )
        Notification.Builder(ctx, CHANNEL)
      } else Notification.Builder(ctx).setPriority(Notification.PRIORITY_HIGH)
    return made.setSmallIcon(R.drawable.ic_notice).setColor(0xFF0B57D0.toInt())
  }

  private fun show(ctx: Context, item: JSONObject) {
    val key = item.getString("key")
    val open =
      PendingIntent.getActivity(
        ctx,
        key.hashCode(),
        Intent(ctx, MainActivity::class.java)
          .putExtra(DEBT, key)
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    val hidden = builder(ctx).setContentTitle("Có khoản nợ cần kiểm tra").build()
    val text = item.getString("text")
    val notice =
      builder(ctx)
        .setContentTitle(item.getString("title"))
        .setContentText(text)
        .setStyle(Notification.BigTextStyle().bigText(text))
        .setCategory(Notification.CATEGORY_REMINDER)
        .setVisibility(Notification.VISIBILITY_PRIVATE)
        .setPublicVersion(hidden)
        .setContentIntent(open)
        .setAutoCancel(true)
        .build()
    manager(ctx).notify(key, ID, notice)
  }
}

class NoticeReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent) {
    val done = goAsync()
    Thread {
        try {
          Notices.deliver(ctx.applicationContext)
        } catch (_: Exception) {} finally {
          done.finish()
        }
      }
      .start()
  }
}

class NoticeModule(private val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  private val worker = Executors.newSingleThreadExecutor()

  override fun getName() = "FinanceNotice"

  @ReactMethod
  fun sync(list: String, keep: ReadableArray, p: Promise) {
    val keys = keep.toArrayList().map { it.toString() }.toSet()
    worker.execute {
      try {
        Notices.replace(ctx.applicationContext, list, keys)
        p.resolve(null)
      } catch (e: Exception) {
        p.reject("NOTICE", e)
      }
    }
  }

  @ReactMethod
  fun allowed(p: Promise) {
    p.resolve(ctx.getSystemService(NotificationManager::class.java).areNotificationsEnabled())
  }

  @ReactMethod fun opened(p: Promise) = p.resolve(Notices.takeOpened())

  @ReactMethod
  fun openSettings() {
    val intent =
      if (Build.VERSION.SDK_INT >= 26)
        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
          .putExtra(Settings.EXTRA_APP_PACKAGE, ctx.packageName)
      else
        Intent(
          Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
          Uri.fromParts("package", ctx.packageName, null),
        )
    try {
      ctx.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (_: Exception) {}
  }
}
