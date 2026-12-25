package com.expmgmt

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.util.Base64
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream
import java.io.File

class AttachmentModule(val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "FinanceDevice"

  private val attachments
    get() = File(ctx.noBackupFilesDir, "attachments")

  private fun attachment(uri: String): File {
    val file = File(requireNotNull(Uri.parse(uri).path))
    require(file.canonicalPath.startsWith(attachments.canonicalPath + File.separator))
    return file
  }

  @ReactMethod
  fun deleteAttachment(uri: String) {
    try {
      attachment(uri).delete()
    } catch (_: Exception) {}
  }

  @ReactMethod
  fun readAttachment(uri: String, p: Promise) {
    Thread {
        try {
          val bytes = DataEncryption.openFile(ctx, attachment(uri))
          val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
          BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
          options.inSampleSize = 1
          while (maxOf(options.outWidth, options.outHeight) / options.inSampleSize > 2400)
            options.inSampleSize *= 2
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
