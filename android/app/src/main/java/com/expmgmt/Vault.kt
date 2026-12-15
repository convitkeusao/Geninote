package com.expmgmt

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.io.File
import java.security.KeyStore
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * Encrypts what the app keeps on the phone, with AES-256-GCM.
 *
 * The data key is random. It is saved only after being encrypted by a second key that never
 * leaves the Android Keystore, so files copied off the phone cannot be read.
 */
object Vault {
    private const val ALIAS = "finance.data.v1"
    private const val IV = 12
    private const val TAG = 16
    /** The first bytes of an encrypted file. */
    private val MAGIC = "CTV1".toByteArray()

    private class Keys(val data: SecretKey, val mac: SecretKey)
    private var keys: Keys? = null
    private val random = SecureRandom()
    // Kept, because looking one up takes longer than encrypting a row.
    private val ciphers = object : ThreadLocal<Cipher>() {
        override fun initialValue(): Cipher = Cipher.getInstance("AES/GCM/NoPadding")
    }

    @Synchronized
    private fun keys(ctx: Context): Keys = keys ?: run {
        val prefs = ctx.getSharedPreferences("vault", 0)
        val saved = prefs.getString("key", null)
        val raw = if (saved != null) decrypt(master(false), Base64.decode(saved, Base64.NO_WRAP))
        else ByteArray(64).also {
            random.nextBytes(it)
            // The Keystore picks the IV itself for its own keys.
            val cipher = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, master(true)) }
            val sealed = Base64.encodeToString(cipher.iv + cipher.doFinal(it), Base64.NO_WRAP)
            check(prefs.edit().putString("key", sealed).commit())
        }
        Keys(SecretKeySpec(raw, 0, 32, "AES"), SecretKeySpec(raw, 32, 32, "HmacSHA256"))
    }.also { keys = it }

    private fun master(create: Boolean): SecretKey {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        return store.getKey(ALIAS, null) as? SecretKey ?: run {
            check(create) { "Missing key" }
            val use = KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply {
                init(
                    KeyGenParameterSpec.Builder(ALIAS, use)
                        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                        .setKeySize(256)
                        .build()
                )
            }.generateKey()
        }
    }

    private fun decrypt(
        key: SecretKey,
        sealed: ByteArray,
        from: Int = 0,
        // A cipher used with a Keystore key belongs to the Keystore, so that one is its own.
        cipher: Cipher = Cipher.getInstance("AES/GCM/NoPadding"),
    ): ByteArray =
        cipher.run {
            init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(TAG * 8, sealed, from, IV))
            doFinal(sealed, from + IV, sealed.size - from - IV)
        }

    /**
     * With "fixed" the same text always gives the same result, so that ids can still be looked
     * up and refer to each other. Everything else differs each time.
     */
    fun seal(ctx: Context, plain: ByteArray, fixed: Boolean = false): ByteArray {
        val keys = keys(ctx)
        val iv = if (fixed) Mac.getInstance("HmacSHA256").run { init(keys.mac); doFinal(plain) }.copyOf(IV)
        else ByteArray(IV).also(random::nextBytes)
        return ciphers.get()!!.run {
            init(Cipher.ENCRYPT_MODE, keys.data, GCMParameterSpec(TAG * 8, iv))
            iv + doFinal(plain)
        }
    }
    fun open(ctx: Context, sealed: ByteArray, from: Int = 0) =
        decrypt(keys(ctx).data, sealed, from, ciphers.get()!!)

    fun sealText(ctx: Context, text: String): String =
        Base64.encodeToString(seal(ctx, text.toByteArray()), Base64.NO_WRAP)
    fun openText(ctx: Context, sealed: String) =
        String(open(ctx, Base64.decode(sealed, Base64.NO_WRAP)))

    private fun sealed(file: File) = file.inputStream().use { input ->
        val start = ByteArray(MAGIC.size)
        input.read(start) == start.size && start.contentEquals(MAGIC)
    }
    /** Encrypts a file where it is. The new file replaces the old one only once it is complete. */
    fun sealFile(ctx: Context, file: File) {
        if (sealed(file)) return
        val part = File(file.path + ".part")
        part.outputStream().use {
            it.write(MAGIC)
            it.write(seal(ctx, file.readBytes()))
            it.fd.sync()
        }
        check(part.renameTo(file))
    }
    fun openFile(ctx: Context, file: File): ByteArray =
        if (sealed(file)) open(ctx, file.readBytes(), MAGIC.size) else file.readBytes()
}
