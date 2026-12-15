package com.expmgmt

import android.app.Activity
import android.content.ContentResolver
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.provider.ContactsContract
import android.provider.MediaStore
import android.speech.RecognizerIntent
import android.util.Base64
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.InputStream
import java.io.OutputStream
import org.json.JSONArray
import org.json.JSONObject

// What "open" asks another app for. The same numbers are used in the TypeScript code.
private const val SPEECH = 1
private const val COVER = 4
private const val RECEIPT_FILE = 5
private const val RECEIPT_CAMERA = 6
private const val CONTACT = 7
/** Added to the numbers above, so that answers are not mixed up with those for other modules. */
private const val REQUEST = 7400

private const val MB = 1024 * 1024

/** Pickers, voice, receipts, the profile picture and notices of the phone. */
class Device(val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "FinanceDevice"

  private var pending: Promise? = null

  init {
    ctx.addActivityEventListener(
      object : BaseActivityEventListener() {
        override fun onActivityResult(
          activity: Activity,
          requestCode: Int,
          resultCode: Int,
          data: Intent?,
        ) {
          val mode = requestCode - REQUEST
          if (mode !in SPEECH..CONTACT) return
          val promise = pending ?: return
          pending = null
          if (resultCode != Activity.RESULT_OK || data == null) {
            promise.resolve(null)
            return
          }
          Thread {
              try {
                promise.resolve(answer(mode, data))
              } catch (e: Exception) {
                promise.reject("DOCUMENT", e)
              }
            }
            .start()
        }
      }
    )
  }

  private fun answer(mode: Int, data: Intent): String? =
    when (mode) {
      SPEECH -> data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
      COVER -> saveCover(requireNotNull(data.data))
      RECEIPT_FILE -> saveAttachment(requireNotNull(data.data))
      RECEIPT_CAMERA -> savePhoto(data)
      CONTACT -> contactName(requireNotNull(data.data))
      else -> error("Unknown request")
    }

  /** Opens another app; its answer arrives in onActivityResult. One at a time. */
  @ReactMethod
  fun open(mode: Int, p: Promise) {
    if (pending != null) {
      p.reject("BUSY", "Busy")
      return
    }
    val intent =
      when (mode) {
        SPEECH ->
          Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(
              RecognizerIntent.EXTRA_LANGUAGE_MODEL,
              RecognizerIntent.LANGUAGE_MODEL_FREE_FORM,
            )
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "vi-VN")
        COVER ->
          if (Build.VERSION.SDK_INT >= 33)
            Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*")
          else document("image/*")
        RECEIPT_CAMERA -> Intent(MediaStore.ACTION_IMAGE_CAPTURE)
        CONTACT -> Intent(Intent.ACTION_PICK, ContactsContract.Contacts.CONTENT_URI)
        else -> document("image/*")
      }
    pending = p
    try {
      requireNotNull(ctx.currentActivity).startActivityForResult(intent, REQUEST + mode)
    } catch (e: Exception) {
      pending = null
      p.reject("OPEN", e)
    }
  }

  private fun document(type: String) =
    Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type)

  /** The picker lends access to the one contact chosen, so no contacts permission is needed. */
  private fun contactName(uri: Uri): String? =
    ctx.contentResolver
      .query(uri, arrayOf(ContactsContract.Contacts.DISPLAY_NAME_PRIMARY), null, null, null)
      ?.use { if (it.moveToFirst()) it.getString(0) else null }

  private fun input(uri: Uri): InputStream =
    requireNotNull(ctx.contentResolver.openInputStream(uri))

  /** Copies everything, and fails when there is more than the limit. */
  private fun InputStream.copyAtMost(limit: Int, output: OutputStream) {
    val buffer = ByteArray(65536)
    var total = 0
    while (true) {
      val count = read(buffer)
      if (count < 0) break
      total += count
      require(total <= limit)
      output.write(buffer, 0, count)
    }
  }

  // Receipts

  private val attachments
    get() = File(ctx.noBackupFilesDir, "attachments")

  private fun savePhoto(data: Intent): String {
    @Suppress("DEPRECATION")
    val picture = data.extras?.get("data") as? Bitmap ?: error("Camera image unavailable")
    val file = File.createTempFile("camera", ".jpg", attachments.apply { mkdirs() })
    file.outputStream().use { check(picture.compress(Bitmap.CompressFormat.JPEG, 95, it)) }
    Vault.sealFile(ctx, file)
    return Uri.fromFile(file).toString()
  }

  private fun saveAttachment(uri: Uri): String {
    val mime = ctx.contentResolver.getType(uri) ?: "application/octet-stream"
    require(mime.startsWith("image/"))
    val file = File.createTempFile("receipt", ".jpg", attachments.apply { mkdirs() })
    try {
      input(uri).use { from -> file.outputStream().use { from.copyAtMost(16 * MB, it) } }
      Vault.sealFile(ctx, file)
      return Uri.fromFile(file).toString()
    } catch (e: Exception) {
      file.delete()
      throw e
    }
  }

  /** A receipt, decrypted in memory only and made small enough for the screen. */
  @ReactMethod
  fun readAttachment(uri: String, p: Promise) {
    Thread {
        try {
          val file = File(requireNotNull(Uri.parse(uri).path))
          require(file.canonicalPath.startsWith(attachments.canonicalPath + File.separator))
          val bytes = Vault.openFile(ctx, file)
          val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
          BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
          options.inSampleSize = 1
          while (maxOf(options.outWidth, options.outHeight) / options.inSampleSize > 2400)
            options.inSampleSize *= 2
          // A small picture is sent as it is, which also keeps how the camera was turned.
          val small = if (options.inSampleSize == 1) bytes else shrink(bytes, options)
          p.resolve("data:image/jpeg;base64," + Base64.encodeToString(small, Base64.NO_WRAP))
        } catch (e: Exception) {
          p.reject("ATTACHMENT", e)
        }
      }
      .start()
  }

  private fun shrink(bytes: ByteArray, options: BitmapFactory.Options): ByteArray {
    options.inJustDecodeBounds = false
    val picture = requireNotNull(BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options))
    val turn =
      when (
        ExifInterface(bytes.inputStream()).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)
      ) {
        6 -> 90f
        3 -> 180f
        8 -> 270f
        else -> 0f
      }
    val upright =
      if (turn == 0f) picture
      else
        Bitmap.createBitmap(
          picture,
          0,
          0,
          picture.width,
          picture.height,
          Matrix().apply { postRotate(turn) },
          true,
        )
    return ByteArrayOutputStream()
      .also { upright.compress(Bitmap.CompressFormat.JPEG, 90, it) }
      .toByteArray()
  }

  // Profile picture

  private val covers = File(ctx.noBackupFilesDir, "covers")
  private val settings = ctx.getSharedPreferences("local", 0)

  private fun currentCover(): File? = settings.getString("cover", null)?.let { File(covers, it) }

  @ReactMethod
  fun getCover(p: Promise) {
    p.resolve(currentCover()?.takeIf { it.isFile }?.let { Uri.fromFile(it).toString() })
  }

  @Synchronized
  private fun replaceCover(file: File?) {
    val old = currentCover()
    check(settings.edit().putString("cover", file?.name).commit())
    old?.delete()
  }

  @ReactMethod
  fun resetCover(p: Promise) {
    try {
      replaceCover(null)
      p.resolve(null)
    } catch (e: Exception) {
      p.reject("COVER", e)
    }
  }

  private fun saveCover(uri: Uri): String {
    require(uri.scheme == ContentResolver.SCHEME_CONTENT)
    covers.mkdirs()
    val file = File.createTempFile("photo", ".img", covers)
    try {
      input(uri).use { from -> file.outputStream().use { from.copyAtMost(32 * MB, it) } }
      val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      BitmapFactory.decodeFile(file.path, bounds)
      require(bounds.outWidth > 0 && bounds.outHeight > 0)
      replaceCover(file)
      return Uri.fromFile(file).toString()
    } catch (e: Exception) {
      file.delete()
      throw e
    }
  }

  // Notices

  @ReactMethod fun notifyBudget(message: String) = Reminder.show(ctx, 600, message)

  /** Replaces all debt notices with the given list of {text, time}. */
  @ReactMethod
  fun scheduleDebts(items: ReadableArray) {
    val list = JSONArray()
    for (i in 0 until items.size()) {
      val item = items.getMap(i) ?: continue
      list.put(
        JSONObject()
          .put("text", item.getString("text"))
          .put("time", item.getDouble("time").toLong())
      )
    }
    Reminder.setDebts(ctx, list)
  }

  /** Daily reminders at these minutes after midnight, and the monthly summary. */
  @ReactMethod
  fun scheduleReminders(times: ReadableArray, monthly: Boolean) =
    Reminder.setTimes(ctx, (0 until times.size()).map { times.getInt(it) }, monthly)
}
