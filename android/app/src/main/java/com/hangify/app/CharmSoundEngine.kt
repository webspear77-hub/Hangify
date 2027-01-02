package com.hangify.app

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import java.util.concurrent.atomic.AtomicInteger
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Native Kotlin port of src/utils/audioService.ts (SoundSynthesizer, SoundPolicy, getCharmSound).
 * Plays instant zero-asset material sounds on touch, flick/throw, and multi-charm collisions
 * even when the user is on the Android home screen or inside another app.
 */
class CharmSoundEngine(context: Context) {

    enum class CharmSound(val rank: Int) {
        BELL(4),
        GLASS(3),
        METAL(2),
        WOOD(1),
        SOFT(0)
    }

    private data class Partial(val ratio: Double, val amplitude: Double, val decay: Double)
    private data class Voice(
        val fundamental: Double,
        val partials: List<Partial>,
        val duration: Double,
        val attack: Double
    )

    companion object {
        const val PREFS_NAME = "hangify_prefs"
        const val KEY_SOUND_VOLUME = "sound_volume_pct"
        const val DEFAULT_VOLUME_PCT = 85

        private const val SAMPLE_RATE = 44100
        private const val RELEASE = 0.12
        private const val COOLDOWN_MS = 120L
        private const val COLLISION_COOLDOWN_MS = 320L
        private const val THROW_THRESHOLD = 120f
        private const val THROW_FULL_SPEED = 1400f
        private const val COLLISION_THRESHOLD = 450f
        private const val COLLISION_FULL_SPEED = 2400f
        private const val MAX_CONCURRENT_TRACKS = 4

        private val BELL = Voice(
            1046.0,
            listOf(
                Partial(1.00, 1.00, 1.30),
                Partial(2.00, 0.55, 0.90),
                Partial(2.41, 0.40, 0.70),
                Partial(3.00, 0.30, 0.50),
                Partial(4.52, 0.18, 0.35),
                Partial(5.19, 0.10, 0.25)
            ),
            1.5,
            0.003
        )
        private val GLASS = Voice(
            2600.0,
            listOf(
                Partial(1.00, 1.0, 0.28),
                Partial(1.90, 0.5, 0.20),
                Partial(2.75, 0.3, 0.14)
            ),
            0.35,
            0.001
        )
        private val METAL = Voice(
            1800.0,
            listOf(
                Partial(1.00, 1.00, 0.45),
                Partial(1.56, 0.60, 0.32),
                Partial(2.31, 0.35, 0.22),
                Partial(3.10, 0.20, 0.15)
            ),
            0.55,
            0.001
        )
        private val WOOD = Voice(
            190.0,
            listOf(
                Partial(1.0, 1.0, 0.03),
                Partial(1.7, 0.4, 0.02)
            ),
            0.07,
            0.0005
        )
        private val SOFT = Voice(
            160.0,
            listOf(Partial(1.0, 1.0, 0.045)),
            0.09,
            0.002
        )

        fun getCharmSound(charmIdOrName: String): CharmSound {
            val clean = charmIdOrName.lowercase().replace(Regex("[^a-z0-9]"), "")
            if (clean.contains("ghanta") || clean.contains("templebell") ||
                clean.contains("bell") || clean.contains("mani")
            ) {
                return CharmSound.BELL
            }
            if (clean.contains("evileye") || clean.contains("glass") ||
                clean.contains("crystal") || clean.contains("nazar")
            ) {
                return CharmSound.GLASS
            }
            if (clean.contains("hulk") || clean.contains("ironman") ||
                clean.contains("captain") || clean.contains("shield") ||
                clean.contains("batman") || clean.contains("metal") ||
                clean.contains("brass") || clean.contains("copper") ||
                clean.contains("gold") || clean.contains("silver") ||
                clean.contains("coin") || clean.contains("om") ||
                clean.contains("vel") || clean.contains("shazam") ||
                clean.contains("levi") || clean.contains("watch") ||
                clean.contains("clock") || clean.contains("zodiac") ||
                clean.contains("aries") || clean.contains("taurus") ||
                clean.contains("gemini") || clean.contains("cancer") ||
                clean.contains("leo") || clean.contains("virgo") ||
                clean.contains("libra") || clean.contains("scorpio") ||
                clean.contains("sagittarius") || clean.contains("capricorn") ||
                clean.contains("aquarius") || clean.contains("pisces")
            ) {
                return CharmSound.METAL
            }
            if (clean.contains("drishti") || clean.contains("wood") ||
                clean.contains("daruma") || clean.contains("karuppu") ||
                clean.contains("mask") || clean.contains("dreamcatcher") ||
                clean.contains("himmeli")
            ) {
                return CharmSound.WOOD
            }
            return CharmSound.SOFT
        }

        private fun renderVoice(voice: Voice): DoubleArray {
            val count = (voice.duration * SAMPLE_RATE).toInt()
            val release = min(RELEASE, voice.duration * 0.3)
            val output = DoubleArray(count)
            for (i in 0 until count) {
                val time = i.toDouble() / SAMPLE_RATE
                val attack = if (voice.attack > 0.0) min(1.0, time / voice.attack) else 1.0
                val fade = min(1.0, (voice.duration - time) / release)
                val envelope = attack * max(0.0, fade)
                var value = 0.0
                for (p in voice.partials) {
                    val amp = p.amplitude * exp(-time / p.decay)
                    value += amp * sin(2.0 * PI * voice.fundamental * p.ratio * time)
                }
                output[i] = value * envelope
            }
            return output
        }

        private fun noiseBurst(duration: Double, decay: Double, smoothing: Double, gain: Double): DoubleArray {
            val count = (duration * SAMPLE_RATE).toInt()
            val output = DoubleArray(count)
            var state = 0x9e3779b9L
            var filtered = 0.0
            for (i in 0 until count) {
                state = (state * 1664525L + 1013904223L) and 0xFFFFFFFFL
                val white = (state.toDouble() / 4294967295.0) * 2.0 - 1.0
                filtered += smoothing * (white - filtered)
                val time = i.toDouble() / SAMPLE_RATE
                output[i] = filtered * exp(-time / decay) * gain
            }
            return output
        }

        private fun mix(first: DoubleArray, second: DoubleArray): DoubleArray {
            val len = max(first.size, second.size)
            val out = DoubleArray(len)
            for (i in 0 until len) {
                val a = if (i < first.size) first[i] else 0.0
                val b = if (i < second.size) second[i] else 0.0
                out[i] = a + b
            }
            return out
        }

        private fun toNormalizedPcm16(samples: DoubleArray, peak: Double): ShortArray {
            var loudest = 0.0
            for (s in samples) {
                val a = abs(s)
                if (a > loudest) loudest = a
            }
            val scale = if (loudest > 0.0) peak / loudest else 0.0
            val pcm = ShortArray(samples.size)
            for (i in samples.indices) {
                val clamped = (samples[i] * scale).coerceIn(-1.0, 1.0)
                pcm[i] = (clamped * 32767.0).roundToInt().toShort()
            }
            return pcm
        }

        private fun buildPcm(sound: CharmSound): ShortArray {
            return when (sound) {
                CharmSound.BELL -> toNormalizedPcm16(renderVoice(BELL), 0.85)
                CharmSound.GLASS -> toNormalizedPcm16(renderVoice(GLASS), 0.72)
                CharmSound.METAL -> toNormalizedPcm16(renderVoice(METAL), 0.78)
                CharmSound.WOOD -> toNormalizedPcm16(
                    mix(noiseBurst(0.07, 0.012, 0.25, 0.7), renderVoice(WOOD)),
                    0.82
                )
                CharmSound.SOFT -> toNormalizedPcm16(
                    mix(renderVoice(SOFT), noiseBurst(0.09, 0.006, 0.08, 0.15)),
                    0.62
                )
            }
        }
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private val pcmCache = HashMap<CharmSound, ShortArray>()
    private val activeTracks = HashSet<AudioTrack>()
    private val activeCount = AtomicInteger(0)
    private val audioAttrs = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
    private val audioFormat = AudioFormat.Builder()
        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
        .setSampleRate(SAMPLE_RATE)
        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
        .build()

    @Volatile
    private var volumeFraction: Float = run {
        val pct = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getInt(KEY_SOUND_VOLUME, DEFAULT_VOLUME_PCT)
        (pct.coerceIn(0, 100) / 100f)
    }

    @Volatile
    private var lastPlayMs = 0L

    @Volatile
    private var lastCollisionMs = 0L

    @Volatile
    private var released = false

    fun setVolumePercent(pct: Int) {
        volumeFraction = (pct.coerceIn(0, 100) / 100f)
    }

    fun playTap(charmName: String) {
        play(getCharmSound(charmName), 0.90f, isCollision = false)
    }

    fun playThrow(charmName: String, speedPxPerSec: Float) {
        if (speedPxPerSec <= THROW_THRESHOLD) return
        val intensity = (((speedPxPerSec - THROW_THRESHOLD) / THROW_FULL_SPEED) * 0.65f + 0.35f)
            .coerceIn(0.35f, 1.0f)
        play(getCharmSound(charmName), intensity, isCollision = false)
    }

    fun playCollision(firstName: String, secondName: String, speedPxPerSec: Float) {
        if (speedPxPerSec <= COLLISION_THRESHOLD) return
        val s1 = getCharmSound(firstName)
        val s2 = getCharmSound(secondName)
        val carrier = if (s1.rank >= s2.rank) s1 else s2
        val intensity = ((((speedPxPerSec - COLLISION_THRESHOLD) / COLLISION_FULL_SPEED)
            .coerceIn(0.22f, 1.0f)) * 0.72f)
        play(carrier, intensity, isCollision = true)
    }

    private fun play(sound: CharmSound, intensity: Float, isCollision: Boolean) {
        if (released) return
        val vol = (volumeFraction * intensity).coerceIn(0f, 1f)
        if (vol <= 0.005f) return

        val now = SystemClock.uptimeMillis()
        if (isCollision) {
            if (now - lastCollisionMs < COLLISION_COOLDOWN_MS) return
            lastCollisionMs = now
        }
        if (now - lastPlayMs < COOLDOWN_MS) return
        if (activeCount.get() >= MAX_CONCURRENT_TRACKS) return
        lastPlayMs = now

        val pcm = synchronized(pcmCache) {
            pcmCache.getOrPut(sound) { buildPcm(sound) }
        }
        val durationMs = (pcm.size * 1000L / SAMPLE_RATE) + 120L

        try {
            val track = AudioTrack.Builder()
                .setAudioAttributes(audioAttrs)
                .setAudioFormat(audioFormat)
                .setBufferSizeInBytes(pcm.size * 2)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .build()

            track.write(pcm, 0, pcm.size)
            track.setVolume(vol)
            synchronized(activeTracks) {
                activeTracks.add(track)
            }
            activeCount.incrementAndGet()
            track.play()

            mainHandler.postDelayed({
                releaseTrack(track)
            }, durationMs)
        } catch (_: Exception) {
        }
    }

    private fun releaseTrack(track: AudioTrack) {
        val removed = synchronized(activeTracks) { activeTracks.remove(track) }
        if (!removed) return
        activeCount.decrementAndGet()
        try {
            track.stop()
        } catch (_: Exception) {
        }
        try {
            track.release()
        } catch (_: Exception) {
        }
    }

    fun release() {
        released = true
        val copy = synchronized(activeTracks) {
            val list = activeTracks.toList()
            activeTracks.clear()
            list
        }
        activeCount.set(0)
        for (track in copy) {
            try {
                track.stop()
            } catch (_: Exception) {
            }
            try {
                track.release()
            } catch (_: Exception) {
            }
        }
    }
}
