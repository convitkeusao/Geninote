package com.expmgmt

import android.content.Context
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import com.facebook.react.bridge.*
import java.io.File
import java.util.concurrent.Executors

/** The one open connection, shared by the app and the home-screen widget. */
object Store {
    private var db: SQLiteDatabase? = null

    @Synchronized
    fun open(ctx: Context): SQLiteDatabase = db ?: ctx.openOrCreateDatabase("finance.db", 0, null).apply {
        setForeignKeyConstraintsEnabled(true)
        // A save adds to the log instead of rewriting pages of the database twice.
        pragma("journal_mode = WAL")
        // The log gives its space back after it has been copied into the database.
        pragma("journal_size_limit = 0")
        // Old values are overwritten with zeros, not only marked as free.
        pragma("secure_delete = ON")
        // The CHECK rules see encrypted values, so the rules are kept by validate() in domain.ts.
        pragma("ignore_check_constraints = ON")
    }.also { db = it }

    private fun SQLiteDatabase.pragma(rule: String) = rawQuery("PRAGMA $rule", null).use { it.moveToFirst() }

    // The letter in front keeps what a value was.
    private fun text(value: Any?) = when (value) { null -> "-"; is Long -> "n$value"; else -> "s$value" }
    private fun value(text: String): Any? = when (text[0]) {
        '-' -> null
        'n' -> text.substring(1).toLong()
        else -> text.substring(1)
    }
    private const val END = '\u0000'
    /** Stands where a value belongs that is kept with the first one of its row. */
    private val MOVED = byteArrayOf(0)

    /**
     * Encrypts a row. "how" has a letter for each value: "p" plain, "f" encrypted the same way
     * each time, "e" encrypted. The "e" values of a row are encrypted together and kept in the
     * first of their columns, which is several times faster and smaller than one by one.
     */
    fun seal(ctx: Context, row: Array<Any?>, how: String): Array<Any?> {
        val packed = row.filterIndexed { i, _ -> how[i] == 'e' }
            .joinToString("$END") { text(it).replace("$END", "") }
        val first = how.indexOf('e')
        return Array(row.size) { i ->
            when {
                how[i] == 'p' || (how[i] == 'f' && row[i] == null) -> row[i]
                how[i] == 'f' -> Vault.seal(ctx, text(row[i]).toByteArray(), true)
                i == first -> Vault.seal(ctx, packed.toByteArray())
                else -> MOVED
            }
        }
    }
    /**
     * The values of the current row. Encrypted columns must be asked for in the order of the
     * table, beginning with the first. Values from before encryption are returned as they are.
     */
    fun read(ctx: Context, row: Cursor): List<Any?> {
        var rest = emptyList<String>()
        return List(row.columnCount) { i ->
            when (row.getType(i)) {
                Cursor.FIELD_TYPE_NULL -> null
                Cursor.FIELD_TYPE_INTEGER -> row.getLong(i)
                Cursor.FIELD_TYPE_BLOB -> {
                    val blob = row.getBlob(i)
                    if (blob.size > 1) rest = String(Vault.open(ctx, blob)).split(END)
                    value(rest.first()).also { rest = rest.drop(1) }
                }
                else -> row.getString(i)
            }
        }
    }
}

/** Thin SQLite access. The schema and every statement live in src/database/database.ts. */
class Database(private val ctx: ReactApplicationContext): ReactContextBaseJavaModule(ctx) {
    // One thread keeps statements in the order the app sent them.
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

    /** Runs [[sql, args, how?], ...] as one transaction: either all of it is saved or none. */
    @ReactMethod
    fun run(statements: ReadableArray, promise: Promise) {
        worker.execute {
            try {
                val db = Store.open(ctx)
                db.beginTransaction()
                try {
                    for (i in 0 until statements.size()) {
                        val statement = requireNotNull(statements.getArray(i))
                        val how = if (statement.size() > 2) statement.getString(2) else null
                        val row = values(requireNotNull(statement.getArray(1)))
                        db.execSQL(requireNotNull(statement.getString(0)), if (how == null) row else Store.seal(ctx, row, how))
                    }
                    db.setTransactionSuccessful()
                } finally { db.endTransaction() }
                promise.resolve(null)
                ReminderWidget.refresh(ctx)
            } catch (e: Exception) { promise.reject("DATABASE", "Không thể lưu dữ liệu", e) }
        }
    }

    /** Rows as plain lists, in the order of the columns asked for. */
    @ReactMethod
    fun query(sql: String, promise: Promise) {
        worker.execute {
            try {
                val rows = Arguments.createArray()
                Store.open(ctx).rawQuery(sql, null).use { cursor ->
                    while (cursor.moveToNext()) {
                        val row = Arguments.createArray()
                        for (value in Store.read(ctx, cursor)) when (value) {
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

    /**
     * Clears what older versions left readable: the first storage, copied into the database
     * long ago, and receipts saved before encryption. Called once the data has been read.
     */
    @ReactMethod
    fun tidy(promise: Promise) {
        worker.execute {
            try {
                ctx.deleteDatabase("RKStorage")
                File(ctx.noBackupFilesDir, "attachments").listFiles()?.forEach {
                    if (it.name.endsWith(".part")) it.delete() else Vault.sealFile(ctx, it)
                }
                // Readable pages stay in the main file until the log is copied over them.
                Store.open(ctx).rawQuery("PRAGMA wal_checkpoint(TRUNCATE)", null).use { it.moveToFirst() }
                promise.resolve(null)
            } catch (e: Exception) { promise.reject("DATABASE", "Không thể dọn dữ liệu cũ", e) }
        }
    }
}
