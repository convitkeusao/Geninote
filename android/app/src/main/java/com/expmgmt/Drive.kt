package com.expmgmt

import android.accounts.Account
import android.accounts.AccountManager
import android.app.Activity
import android.content.Intent
import android.graphics.BitmapFactory
import android.os.Build
import com.facebook.react.bridge.*
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.ClearTokenRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.Scope
import com.google.android.gms.tasks.Tasks
import java.io.File
import java.io.IOException
import java.security.MessageDigest
import java.text.SimpleDateFormat
import java.util.*
import java.util.concurrent.*
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject

/**
 * Backups in the app's hidden folder on the user's Google Drive. The app may only see files it
 * made itself (scope drive.appdata). Google shows the account and consent screens; the app never
 * sees a password, and access tokens are never stored.
 *
 * Every install writes its own files, one for each day with changes, so starting afresh or using a
 * second phone never overwrites an older backup.
 */
class Drive(private val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "FinanceDrive"

  /** An expected failure; the code tells the screen what to say. */
  private class Fail(val code: String, cause: Throwable? = null) : Exception(code, cause)

  private val prefs = ctx.getSharedPreferences("drive", 0)
  private val http = OkHttpClient.Builder().callTimeout(60, TimeUnit.SECONDS).build()
  // One job at a time: a backup never runs while another is being replaced or read.
  private val worker = Executors.newSingleThreadExecutor()
  @Volatile private var waiting: CompletableFuture<Intent?>? = null

  init {
    ctx.addActivityEventListener(
        object : BaseActivityEventListener() {
          override fun onActivityResult(
              activity: Activity,
              requestCode: Int,
              resultCode: Int,
              data: Intent?,
          ) {
            // A refused consent screen also ends as cancelled, but its data says why.
            if (requestCode == CONSENT) waiting?.complete(data)
            if (requestCode == PICK)
                waiting?.complete(if (resultCode == Activity.RESULT_OK) data else null)
          }
        }
    )
  }

  /** Who is connected and when the last backup was made. */
  @ReactMethod fun state(p: Promise) = p.resolve(current())

  /** Lets the user pick a Google account and allow access. Resolves with the backups found. */
  @ReactMethod
  fun connect(p: Promise) = run(p) {
    val picked =
        ask(PICK) {
          @Suppress("DEPRECATION")
          it.startActivityForResult(
              AccountManager.newChooseAccountIntent(
                  null, null, arrayOf(GOOGLE), null, null, null, null),
              PICK,
          )
        }
    val name = picked?.getStringExtra(AccountManager.KEY_ACCOUNT_NAME) ?: throw Fail("CANCELLED")
    val found = list(name, true)
    if (name != prefs.getString("account", null))
        prefs.edit().remove("last").remove("hash").remove("name").apply()
    learnProfile(name)
    prefs.edit().putString("account", name).putBoolean("expired", false).apply()
    backups(found)
  }

  /** Forgets the account on this phone. Backups stay on Drive. */
  @ReactMethod
  fun disconnect(p: Promise) = run(p) {
    prefs.edit().remove("account").remove("name").remove("last").remove("hash").remove("expired").apply()
    null
  }

  @ReactMethod fun backups(p: Promise) = run(p) { backups(list(account(), true)) }

  @ReactMethod
  fun read(id: String, p: Promise) = run(p) {
    val url = "$FILES/".toHttpUrl().newBuilder().addPathSegment(id)
        .addQueryParameter("alt", "media").build()
    call(account(), true) { it.url(url) }
  }

  @ReactMethod
  fun remove(id: String, p: Promise) = run(p) {
    val url = "$FILES/".toHttpUrl().newBuilder().addPathSegment(id).build()
    call(account(), true) { it.url(url).delete() }
    val newest = list(account(), true).firstOrNull(::own)
    if (newest == null) prefs.edit().remove("last").apply()
    else prefs.edit().putLong("last", timeOf(newest)).apply()
    null
  }

  /**
   * Uploads the data. With auto it runs only when something changed, and never opens a screen.
   */
  @ReactMethod
  fun backup(body: String, wallets: Int, entries: Int, auto: Boolean, p: Promise) = run(p) {
    val hash = MessageDigest.getInstance("SHA-256").digest(body.toByteArray())
        .joinToString("") { "%02x".format(it) }
    // Accounts linked before the app asked for a name.
    prefs.getString("account", null)?.let { if (!prefs.contains("name")) learnProfile(it) }
    if (auto) {
      if (prefs.getString("account", null) == null ||
          prefs.getBoolean("expired", false) || hash == prefs.getString("hash", null))
          return@run current()
    }
    val name = account()
    val today = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
    val file = "chitieu-" + install() + "-$today.json"
    val mine = list(name, !auto).filter(::own)
    val old = mine.firstOrNull { it.getString("name") == file }
    val about = JSONObject().put("name", file).put(
        "appProperties",
        JSONObject().put("wallets", "$wallets").put("entries", "$entries")
            .put("device", Build.MODEL),
    )
    if (old == null) about.put("parents", org.json.JSONArray().put("appDataFolder"))
    val json = "application/json; charset=utf-8".toMediaType()
    val parts = MultipartBody.Builder().setType("multipart/related".toMediaType())
        .addPart(about.toString().toRequestBody(json))
        .addPart(body.toRequestBody(json))
        .build()
    call(name, !auto) {
      if (old == null) it.url("$UPLOAD?uploadType=multipart").post(parts)
      else it.url("$UPLOAD/${old.getString("id")}?uploadType=multipart").patch(parts)
    }
    prefs.edit().putLong("last", System.currentTimeMillis()).putString("hash", hash)
        .putBoolean("expired", false).apply()
    // The new backup is safe by now; only this install's oldest ones make room.
    for (extra in mine.filter { it !== old }.drop(KEEP - 1))
        try {
          val url = "$FILES/".toHttpUrl().newBuilder().addPathSegment(extra.getString("id")).build()
          call(name, false) { it.url(url).delete() }
        } catch (_: Exception) {}
    current()
  }

  /**
   * The person's name and picture, as Google Drive tells them, without another permission. The
   * picture is only used when none was chosen in the app. Linking goes on without them.
   */
  private fun learnProfile(account: String) {
    try {
      val user = JSONObject(call(account, false) { it.url(ABOUT) }).getJSONObject("user")
      prefs.edit().putString("name", user.optString("displayName")).apply()
      val settings = ctx.getSharedPreferences("local", 0)
      val link = user.optString("photoLink")
      if (!link.startsWith("https://") || settings.getString("cover", null) != null) return
      // Google's own link asks for a small one: "=s64".
      val request = Request.Builder().url(link.replace(Regex("=s\\d+$"), "=s512")).build()
      val bytes = http.newCall(request).execute().use {
        if (!it.isSuccessful) return
        it.body?.bytes() ?: return
      }
      val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
      if (bounds.outWidth <= 0) return
      // The same place Device.kt keeps a chosen picture.
      val covers = File(ctx.noBackupFilesDir, "covers").apply { mkdirs() }
      val file = File.createTempFile("photo", ".img", covers)
      file.writeBytes(bytes)
      settings.edit().putString("cover", file.name).apply()
    } catch (_: Exception) {}
  }

  private fun account() = prefs.getString("account", null) ?: throw Fail("AUTH")

  private fun install(): String =
      prefs.getString("install", null)
          ?: UUID.randomUUID().toString().also { prefs.edit().putString("install", it).apply() }

  private fun current(): WritableMap = Arguments.createMap().apply {
    putString("account", prefs.getString("account", null))
    putString("name", prefs.getString("name", null))
    putDouble("last", prefs.getLong("last", 0).toDouble())
    putBoolean("expired", prefs.getBoolean("expired", false))
  }

  private fun list(name: String, interactive: Boolean): List<JSONObject> {
    val url = FILES.toHttpUrl().newBuilder()
        .addQueryParameter("spaces", "appDataFolder")
        .addQueryParameter("orderBy", "modifiedTime desc")
        .addQueryParameter("pageSize", "100")
        .addQueryParameter("fields", "files(id,name,modifiedTime,appProperties)")
        .build()
    val files = JSONObject(call(name, interactive) { it.url(url) }).getJSONArray("files")
    return (0 until files.length()).map { files.getJSONObject(it) }
  }

  private fun own(file: JSONObject) = file.getString("name").startsWith("chitieu-" + install())

  private fun timeOf(file: JSONObject): Long {
    val iso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
    iso.timeZone = TimeZone.getTimeZone("UTC")
    return iso.parse(file.getString("modifiedTime"))?.time ?: 0L
  }

  private fun backups(files: List<JSONObject>): WritableArray = Arguments.createArray().apply {
    for (file in files) {
      val about = file.optJSONObject("appProperties")
      pushMap(Arguments.createMap().apply {
        putString("id", file.getString("id"))
        putDouble("time", timeOf(file).toDouble())
        putInt("wallets", about?.optInt("wallets") ?: 0)
        putInt("entries", about?.optInt("entries") ?: 0)
        putBoolean("own", own(file))
        putString("device", about?.optString("device").orEmpty())
      })
    }
  }

  /** One Drive request. A token Google no longer accepts is replaced once. */
  private fun call(
      name: String,
      interactive: Boolean,
      build: (Request.Builder) -> Request.Builder,
  ): String {
    var token = token(name, interactive)
    for (attempt in 0..1) {
      val request = build(Request.Builder()).header("Authorization", "Bearer $token").build()
      http.newCall(request).execute().use { answer ->
        val text = answer.body?.string().orEmpty()
        if (answer.isSuccessful) return text
        if (answer.code != 401 || attempt == 1)
            throw Fail(
                when {
                  answer.code == 401 -> "AUTH"
                  "accessNotConfigured" in text || "SERVICE_DISABLED" in text -> "SETUP"
                  "storageQuotaExceeded" in text -> "FULL"
                  answer.code == 404 -> "GONE"
                  else -> "DRIVE"
                },
                IOException("HTTP ${answer.code}"),
            )
      }
      Tasks.await(
          Identity.getAuthorizationClient(ctx)
              .clearToken(ClearTokenRequest.builder().setToken(token).build()))
      token = token(name, interactive)
    }
    throw Fail("AUTH")
  }

  /** A short-lived access token, asking the user for permission when interactive. */
  private fun token(name: String, interactive: Boolean): String {
    val client = Identity.getAuthorizationClient(ctx)
    val request = AuthorizationRequest.builder()
        .setRequestedScopes(listOf(Scope(SCOPE)))
        .setAccount(Account(name, GOOGLE))
        .build()
    var result = Tasks.await(client.authorize(request), 60, TimeUnit.SECONDS)
    if (result.hasResolution()) {
      if (!interactive) {
        prefs.edit().putBoolean("expired", true).apply()
        throw Fail("AUTH")
      }
      val sender = requireNotNull(result.pendingIntent).intentSender
      val answer = ask(CONSENT) {
        it.startIntentSenderForResult(sender, CONSENT, null, 0, 0, 0)
      } ?: throw Fail("CANCELLED")
      result = client.getAuthorizationResultFromIntent(answer)
    }
    if (SCOPE !in result.grantedScopes) throw Fail("DENIED")
    return result.accessToken ?: throw Fail("AUTH")
  }

  /** Opens one of Google's screens and waits for its answer; null when the user leaves it. */
  private fun ask(code: Int, open: (Activity) -> Unit): Intent? {
    val answer = CompletableFuture<Intent?>()
    waiting = answer
    UiThreadUtil.runOnUiThread {
      try {
        open(requireNotNull(ctx.currentActivity))
      } catch (e: Exception) {
        answer.completeExceptionally(e)
      }
    }
    return try {
      answer.get(10, TimeUnit.MINUTES)
    } catch (e: TimeoutException) {
      null
    } finally {
      waiting = null
    }
  }

  private fun run(p: Promise, job: () -> Any?) {
    worker.execute {
      try {
        p.resolve(job())
      } catch (e: Throwable) {
        val cause = if (e is ExecutionException) e.cause ?: e else e
        val code = when (cause) {
          is Fail -> cause.code
          is ApiException -> when {
            // Google Cloud has no client with this package name and signature.
            "UNREGISTERED_ON_API_CONSOLE" in cause.message.orEmpty() -> "SETUP"
            cause.statusCode == 10 -> "SETUP"
            cause.statusCode == 7 || cause.statusCode == 15 -> "NETWORK"
            cause.statusCode == 16 -> "CANCELLED"
            else -> "GOOGLE_${cause.statusCode}"
          }
          is IOException, is TimeoutException -> "NETWORK"
          else -> "DRIVE"
        }
        p.reject(code, cause.message ?: code, cause)
      }
    }
  }

  private companion object {
    const val PICK = 7501
    const val CONSENT = 7502
    /** Days of backups kept for this install. */
    const val KEEP = 7
    const val GOOGLE = "com.google"
    const val SCOPE = "https://www.googleapis.com/auth/drive.appdata"
    const val ABOUT =
        "https://www.googleapis.com/drive/v3/about?fields=user(displayName,photoLink)"
    const val FILES = "https://www.googleapis.com/drive/v3/files"
    const val UPLOAD = "https://www.googleapis.com/upload/drive/v3/files"
  }
}
