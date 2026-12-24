package com.expmgmt

import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.provider.ContactsContract
import android.util.Base64
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream
import java.io.File

// What "open" asks another app for. The same numbers are used in the TypeScript code.
private const val CONTACT = 7
/** Added to the numbers above, so that answers are not mixed up with those for other modules. */
private const val REQUEST = 7400

/** The contact picker, and receipts from when photos could be added. */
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
          if (mode != CONTACT) return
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
        CONTACT -> Intent(Intent.ACTION_PICK, ContactsContract.Contacts.CONTENT_URI)
        else -> error("Unknown request")
      }
    pending = p
    try {
      requireNotNull(ctx.currentActivity).startActivityForResult(intent, REQUEST + mode)
    } catch (e: Exception) {
      pending = null
      p.reject("OPEN", e)
    }
  }

  /** The picker lends access to the one contact chosen, so no contacts permission is needed. */
  private fun contactName(uri: Uri): String? =
    ctx.contentResolver
      .query(uri, arrayOf(ContactsContract.Contacts.DISPLAY_NAME_PRIMARY), null, null, null)
      ?.use { if (it.moveToFirst()) it.getString(0) else null }

  // Receipts

  private val attachments
    get() = File(ctx.noBackupFilesDir, "attachments")

  /** The file of a receipt; nothing outside their folder is ever touched. */
  private fun attachment(uri: String): File {
    val file = File(requireNotNull(Uri.parse(uri).path))
    require(file.canonicalPath.startsWith(attachments.canonicalPath + File.separator))
    return file
  }

  /** For a deleted entry. One that is already gone is fine. */
  @ReactMethod
  fun deleteAttachment(uri: String) {
    try {
      attachment(uri).delete()
    } catch (_: Exception) {}
  }

  /** A receipt, decrypted in memory only and made small enough for the screen. */
  @ReactMethod
  fun readAttachment(uri: String, p: Promise) {
    Thread {
        try {
          val bytes = Vault.openFile(ctx, attachment(uri))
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
}
