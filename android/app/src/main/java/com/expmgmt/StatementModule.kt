package com.expmgmt

import android.content.ClipData
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.text.TextPaint
import android.text.TextUtils
import androidx.core.content.FileProvider
import com.facebook.react.bridge.*
import java.io.File
import org.json.JSONArray
import org.json.JSONObject

class StatementModule(val ctx: ReactApplicationContext) : ReactContextBaseJavaModule(ctx) {
  override fun getName() = "FinanceStatement"

  private val plain = Typeface.create("sans-serif", Typeface.NORMAL)
  private val medium = Typeface.create("sans-serif-medium", Typeface.NORMAL)

  @ReactMethod
  fun share(name: String, pages: String, p: Promise) {
    Thread {
        try {
          val folder = File(ctx.cacheDir, "statements")
          folder.deleteRecursively()
          check(folder.mkdirs())
          val file = File(folder, name.replace(Regex("[^A-Za-z0-9._-]"), "_"))
          write(JSONArray(pages), file)
          val uri = FileProvider.getUriForFile(ctx, ctx.packageName + ".statements", file)
          val send =
            Intent(Intent.ACTION_SEND).apply {
              type = "application/pdf"
              putExtra(Intent.EXTRA_STREAM, uri)
              clipData = ClipData.newRawUri(file.name, uri)
              addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
          UiThreadUtil.runOnUiThread {
            try {
              requireNotNull(ctx.currentActivity).startActivity(Intent.createChooser(send, null))
              p.resolve(null)
            } catch (e: Exception) {
              p.reject("STATEMENT", e)
            }
          }
        } catch (e: Exception) {
          p.reject("STATEMENT", e)
        }
      }
      .start()
  }

  private fun write(pages: JSONArray, file: File) {
    val pdf = PdfDocument()
    try {
      for (i in 0 until pages.length()) {
        val page = pdf.startPage(PdfDocument.PageInfo.Builder(595, 842, i + 1).create())
        draw(page.canvas, pages.getJSONArray(i))
        pdf.finishPage(page)
      }
      file.outputStream().use { pdf.writeTo(it) }
    } finally {
      pdf.close()
    }
  }

  private fun JSONObject.at(key: String) = getDouble(key).toFloat()

  private fun draw(canvas: Canvas, marks: JSONArray) {
    for (i in 0 until marks.length()) {
      val m = marks.getJSONObject(i)
      val x = m.at("x")
      val y = m.at("y")
      val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor(m.getString("color")) }
      when (m.getString("kind")) {
        "text" -> {
          paint.textSize = m.at("size")
          paint.typeface = if (m.getBoolean("bold")) medium else plain
          paint.textAlign =
            when (m.getString("align")) {
              "right" -> Paint.Align.RIGHT
              "center" -> Paint.Align.CENTER
              else -> Paint.Align.LEFT
            }
          val short = TextUtils.ellipsize(m.getString("text"), paint, m.at("width"), TextUtils.TruncateAt.END)
          canvas.drawText(short.toString(), x, y, paint)
        }
        "line" -> {
          paint.strokeWidth = m.at("thick")
          paint.strokeCap = if (m.getBoolean("round")) Paint.Cap.ROUND else Paint.Cap.BUTT
          canvas.drawLine(x, y, m.at("x2"), m.at("y2"), paint)
        }
        "box" -> {
          val radius = m.at("radius")
          canvas.drawRoundRect(x, y, x + m.at("width"), y + m.at("height"), radius, radius, paint)
        }
      }
    }
  }
}
