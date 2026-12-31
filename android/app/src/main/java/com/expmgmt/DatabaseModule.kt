package com.expmgmt

import android.content.Context
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.facebook.react.bridge.*
import java.io.File
import java.util.concurrent.Executors

object DatabaseStore {
    private var db: SQLiteDatabase? = null

    @Synchronized
    fun open(ctx: Context): SQLiteDatabase = db ?: ctx.openOrCreateDatabase("finance.db", 0, null).apply {
        setForeignKeyConstraintsEnabled(true)
        pragma("journal_mode = WAL")
        pragma("journal_size_limit = 0")
        pragma("secure_delete = ON")
        pragma("ignore_check_constraints = ON")
    }.also { db = it }

    private fun SQLiteDatabase.pragma(rule: String) = rawQuery("PRAGMA $rule", null).use { it.moveToFirst() }

    private fun text(value: Any?) = when (value) { null -> "-"; is Long -> "n$value"; else -> "s$value" }
    private fun value(text: String): Any? = when (text[0]) {
        '-' -> null
        'n' -> text.substring(1).toLong()
        else -> text.substring(1)
    }
    private const val END = '\u0000'
    private val MOVED = byteArrayOf(0)

    fun seal(ctx: Context, row: Array<Any?>, how: String): Array<Any?> {
        val packed = row.filterIndexed { i, _ -> how[i] == 'e' }
            .joinToString("$END") { text(it).replace("$END", "") }
        val first = how.indexOf('e')
        return Array(row.size) { i ->
            when {
                how[i] == 'p' || (how[i] == 'f' && row[i] == null) -> row[i]
                how[i] == 'f' -> DataEncryption.seal(ctx, text(row[i]).toByteArray(), true)
                i == first -> DataEncryption.seal(ctx, packed.toByteArray())
                else -> MOVED
            }
        }
    }
    fun read(ctx: Context, row: Cursor): List<Any?> {
        var rest = emptyList<String>()
        return List(row.columnCount) { i ->
            when (row.getType(i)) {
                Cursor.FIELD_TYPE_NULL -> null
                Cursor.FIELD_TYPE_INTEGER -> row.getLong(i)
                Cursor.FIELD_TYPE_BLOB -> {
                    val blob = row.getBlob(i)
                    if (blob.size > 1) rest = String(DataEncryption.open(ctx, blob)).split(END)
                    value(rest.first()).also { rest = rest.drop(1) }
                }
                else -> row.getString(i)
            }
        }
    }
}

class DatabaseModule(private val ctx: ReactApplicationContext): ReactContextBaseJavaModule(ctx) {
    private val worker = Executors.newSingleThreadExecutor()
    override fun getName() = "FinanceDatabase"

    private fun values(args: ReadableArray): Array<Any?> = Array(args.size()) { i ->
        when (args.getType(i)) {
            ReadableType.Null -> null
            ReadableType.String -> args.getString(i)
            ReadableType.Number -> args.getDouble(i).toLong()
            else -> error("Unsupported SQL value")
        }
    }

    @ReactMethod
    fun run(statements: ReadableArray, promise: Promise) {
        worker.execute {
            try {
                val db = DatabaseStore.open(ctx)
                db.beginTransaction()
                try {
                    for (i in 0 until statements.size()) {
                        val statement = requireNotNull(statements.getArray(i))
                        val how = if (statement.size() > 2) statement.getString(2) else null
                        val row = values(requireNotNull(statement.getArray(1)))
                        db.execSQL(requireNotNull(statement.getString(0)), if (how == null) row else DatabaseStore.seal(ctx, row, how))
                    }
                    db.setTransactionSuccessful()
                } finally { db.endTransaction() }
                promise.resolve(null)
            } catch (e: Exception) { promise.reject("DATABASE", "Không thể lưu dữ liệu", e) }
        }
    }

    @ReactMethod
    fun query(sql: String, promise: Promise) {
        worker.execute {
            try {
                val rows = Arguments.createArray()
                DatabaseStore.open(ctx).rawQuery(sql, null).use { cursor ->
                    while (cursor.moveToNext()) {
                        val row = Arguments.createArray()
                        for (value in DatabaseStore.read(ctx, cursor)) when (value) {
                            null -> row.pushNull()
                            is Long -> row.pushDouble(value.toDouble())
                            else -> row.pushString(value as String)
                        }
                        rows.pushArray(row)
                    }
                }
                promise.resolve(rows)
            } catch (e: Exception) { promise.reject("DATABASE", "Không thể đọc dữ liệu", e) }
        }
    }

    @ReactMethod
    fun tidy(promise: Promise) {
        worker.execute {
            try {
                ctx.deleteDatabase("RKStorage")
                File(ctx.cacheDir, "statements").deleteRecursively()
                File(ctx.noBackupFilesDir, "attachments").listFiles()?.forEach {
                    if (it.name.endsWith(".part")) it.delete() else DataEncryption.sealFile(ctx, it)
                }
                DatabaseStore.open(ctx).rawQuery("PRAGMA wal_checkpoint(TRUNCATE)", null).use { it.moveToFirst() }
                promise.resolve(null)
            } catch (e: Exception) { promise.reject("DATABASE", "Không thể dọn dữ liệu cũ", e) }
        }
    }
}
