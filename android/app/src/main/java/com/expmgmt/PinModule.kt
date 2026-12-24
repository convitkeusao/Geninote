package com.expmgmt

import android.app.Activity
import android.app.ActivityManager
import android.app.KeyguardManager
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import android.provider.Settings
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.view.WindowManager
import com.facebook.react.bridge.*
import java.security.KeyStore
import java.security.MessageDigest
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.SecretKey

private const val FREE_ATTEMPTS = 5
private const val CREDENTIAL_REQUEST = 7410

class PinModule(private val ctx: ReactApplicationContext): ReactContextBaseJavaModule(ctx) {
    private val prefs = ctx.getSharedPreferences("app_lock", 0)
    // Apart from the lock, whose values are all cleared together.
    private val look = ctx.getSharedPreferences("look", 0)
    private val alias = "finance.pin.v1"
    private val keyguard get() = ctx.getSystemService(KeyguardManager::class.java)
    private var recovering: Promise? = null
    override fun getName() = "FinanceLock"

    init {
        ctx.addActivityEventListener(object: BaseActivityEventListener() {
            override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
                if (requestCode != CREDENTIAL_REQUEST) return
                val promise = recovering ?: return
                recovering = null
                // The lock is removed only here, after Android has verified the owner.
                if (resultCode == Activity.RESULT_OK) {
                    if (clearLock()) { hidePreview(); promise.resolve("open"); ReminderWidget.refresh(ctx) }
                    else promise.reject("LOCK", "Không thể truy cập khóa của thiết bị")
                } else promise.resolve("cancel")
            }
        })
    }

    @Synchronized
    private fun clearLock() = prefs.edit().clear().commit()

    /** While there is a PIN, the list of recent apps shows no picture of the amounts. */
    private fun hidePreview() = UiThreadUtil.runOnUiThread {
        val activity = ctx.currentActivity ?: return@runOnUiThread
        val locked = prefs.contains("tag")
        if (Build.VERSION.SDK_INT >= 33) activity.setRecentsScreenshotEnabled(!locked)
        else if (locked) activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        else activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }

    private fun digest(pin: String, create: Boolean): ByteArray {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        val key = store.getKey(alias, null) as? SecretKey ?: run {
            check(create)
            KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256, "AndroidKeyStore").apply {
                init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_SIGN).build())
            }.generateKey()
        }
        return Mac.getInstance("HmacSHA256").apply { init(key) }.doFinal(pin.toByteArray())
    }

    private fun bootCount() = Settings.Global.getInt(ctx.contentResolver, Settings.Global.BOOT_COUNT, 0)

    // Counts time since boot, so changing the phone's clock does not shorten the wait.
    // That counter restarts with the phone, so after a reboot the wait starts over.
    @Synchronized
    private fun waitMs(): Long {
        val delay = prefs.getLong("delay", 0)
        if (delay == 0L) return 0
        val now = SystemClock.elapsedRealtime()
        if (prefs.getInt("boot", -1) != bootCount()) {
            check(prefs.edit().putInt("boot", bootCount()).putLong("from", now).commit())
            return delay
        }
        val left = prefs.getLong("from", now) + delay - now
        if (left > 0) return left
        check(prefs.edit().remove("delay").remove("from").remove("boot").commit())
        return 0
    }

    @ReactMethod
    @Synchronized
    fun action(mode: String, pin: String, promise: Promise) {
        try {
            val saved = prefs.getString("tag", null)
            val result = when {
                mode == "status" -> if (saved != null) "locked" else "open"
                !pin.matches(Regex("[0-9]{4}")) -> error("Invalid input")
                mode == "create" && saved == null -> {
                    val tag = Base64.encodeToString(digest(pin,true),Base64.NO_WRAP)
                    check(prefs.edit().putString("tag",tag).commit())
                    "enabled"
                }
                saved != null && mode in listOf("locked","disable") -> {
                    when {
                        waitMs() > 0 -> "wait"
                        !MessageDigest.isEqual(Base64.decode(saved,Base64.NO_WRAP),digest(pin,false)) -> {
                            val failures = prefs.getInt("attempts",0) + 1
                            val delay = if (failures < FREE_ATTEMPTS) 0L else 30000L shl minOf(5, failures-FREE_ATTEMPTS)
                            val edit = prefs.edit().putInt("attempts",failures).remove("until")
                            if (delay > 0) edit.putLong("delay",delay).putLong("from",SystemClock.elapsedRealtime()).putInt("boot",bootCount())
                            check(edit.commit())
                            if(delay > 0) "wait" else "wrong"
                        }
                        mode == "disable" -> { check(clearLock()); "open" }
                        else -> {
                            check(prefs.edit().clear().putString("tag",saved).commit())
                            "enabled"
                        }
                    }
                }
                else -> error("Invalid transition")
            }
            promise.resolve(result)
            hidePreview()
            if (mode == "create" || mode == "disable") ReminderWidget.refresh(ctx)
        } catch(e: Exception) { promise.reject("LOCK","Không thể truy cập khóa của thiết bị") }
    }

    /**
     * The chosen theme, so the PIN screen can use it while the data is still encrypted.
     * Read at once, or the screen would first show in the wrong colours.
     */
    @ReactMethod(isBlockingSynchronousMethod = true)
    fun theme(): String = look.getString("theme", null) ?: "system"

    @ReactMethod
    fun keepTheme(value: String) { look.edit().putString("theme", value).apply() }

    /** Milliseconds the window has been open; the splash picture has shown for as long. */
    @ReactMethod(isBlockingSynchronousMethod = true)
    fun openFor(): Double = (SystemClock.elapsedRealtime() - MainActivity.opened).toDouble()

    /** The first screen is there: the splash picture behind the app gives way to a plain colour. */
    @ReactMethod
    fun started() = UiThreadUtil.runOnUiThread {
        ctx.currentActivity?.window?.setBackgroundDrawableResource(R.color.app_background)
    }

    /** Milliseconds still to wait, and wrong tries left before the next wait. */
    @ReactMethod
    fun state(promise: Promise) {
        try {
            val map = Arguments.createMap()
            map.putDouble("wait", waitMs().toDouble())
            map.putInt("left", maxOf(0, FREE_ATTEMPTS - prefs.getInt("attempts", 0)))
            promise.resolve(map)
        } catch(e: Exception) { promise.reject("LOCK","Không thể truy cập khóa của thiết bị") }
    }

    /** Forgotten PIN: "open" once the phone's own lock is passed, "cancel", or "none" without one. */
    @ReactMethod
    fun recover(promise: Promise) {
        if (recovering != null) { promise.resolve("cancel"); return }
        try {
            @Suppress("DEPRECATION")
            val intent = if (keyguard.isDeviceSecure) keyguard.createConfirmDeviceCredentialIntent(
                "Quên mã PIN",
                "Mở khóa điện thoại để đặt mã PIN mới. Dữ liệu được giữ nguyên."
            ) else null
            if (intent == null) { promise.resolve("none"); return }
            recovering = promise
            requireNotNull(ctx.currentActivity).startActivityForResult(intent, CREDENTIAL_REQUEST)
        } catch(e: Exception) {
            recovering = null
            promise.reject("LOCK","Không thể mở xác minh của điện thoại")
        }
    }

    /** Last resort when the phone has no lock to verify with: erases the app's data and closes it. */
    @ReactMethod
    fun wipe(promise: Promise) {
        if (keyguard.isDeviceSecure) { promise.reject("LOCK","Hãy xác minh bằng khóa màn hình"); return }
        if (!ctx.getSystemService(ActivityManager::class.java).clearApplicationUserData())
            promise.reject("LOCK","Không thể xóa dữ liệu")
    }
}
