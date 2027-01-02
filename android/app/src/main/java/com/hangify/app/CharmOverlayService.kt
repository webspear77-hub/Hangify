package com.hangify.app

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.RectF
import android.hardware.input.InputManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.util.Base64
import android.view.Choreographer
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import java.net.HttpURLConnection
import java.net.URL
import java.util.Calendar
import kotlin.concurrent.thread
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Floating Android multi-charm overlay (1, 2, or 3 stacked charms on linked cords):
 *
 * - Window 0: ropeView (FLAG_NOT_TOUCHABLE)
 *   Strictly hugs all active 22-point Cubic Bezier cords (top rope + connecting cords between charms).
 *   On Android 12+ (API 31+), capped at InputManager.maximumObscuringOpacityForTouch (<= 0.8f)
 *   so touches pass straight through even directly beneath the cords.
 *   Cord ends tuck smoothly behind each charm's Z-layer for 0.00px gap at every angle and drag speed.
 *
 * - Windows 1..3: charmViews[0..2] (touchable, full alpha = 1.0f, ZERO shadow)
 *   Each hugs strictly its charm's rotated opaque pixels (alpha > 24) using exact per-charm
 *   (anchorX, anchorY, exitX, exitY) ratios from charmAnchors.ts.
 *
 * - Physics driven by Choreographer VSync (matches 60/90/120Hz displays with zero beat-jitter)
 *   with smoothed drag target + low-pass filtered & decaying velocity (zero rope shaking).
 */
class CharmOverlayService : Service() {

    data class ClockHandData(
        val len: Float,
        val tail: Float,
        val width: Float,
        val color: Int = Color.BLACK
    )

    data class ClockFaceData(
        val vbWidth: Float,
        val vbHeight: Float,
        val cx: Float,
        val cy: Float,
        val r: Float,
        val hour: ClockHandData,
        val minute: ClockHandData,
        val second: ClockHandData? = null,
        val hubR: Float = 0.05f,
        val hubColor: Int = Color.BLACK
    )

    data class CharmSlotData(
        val name: String,
        val bitmap: Bitmap,
        val anchorX: Float = 0.5f,
        val anchorY: Float = 0.05f,
        val exitX: Float = 0.5f,
        val exitY: Float = 0.99f,
        val clockFace: ClockFaceData? = null
    )

    companion object {
        const val ACTION_SHOW = "com.hangify.app.SHOW_OVERLAY"
        const val ACTION_STOP = "com.hangify.app.STOP_OVERLAY"
        const val EXTRA_CHARM_NAME = "charm_name"
        const val EXTRA_CHARM_URL = "charm_url"
        const val EXTRA_ROPE_URL = "rope_url"
        const val EXTRA_ROPE_PX = "rope_px"
        const val EXTRA_ROPE_WIDTH = "rope_width"
        const val EXTRA_CHARM_SIZE = "charm_size"
        const val EXTRA_HORIZ_PCT = "horiz_pct"
        const val EXTRA_OPACITY = "opacity"
        const val EXTRA_ELASTIC = "elastic"
        const val EXTRA_SOUND_VOLUME = "sound_volume"
        private const val CHANNEL_ID = "hangify_overlay_channel"
        private const val NOTIFICATION_ID = 1001
        private const val MAX_SLOTS = 3

        @Volatile
        var isRunning: Boolean = false
            private set

        @Volatile
        var activeInstance: CharmOverlayService? = null
            private set

        @Volatile
        var latestCharmBitmap: Bitmap? = null

        @Volatile
        var latestCharmSlots: List<CharmSlotData> = emptyList()
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private var windowManager: WindowManager? = null
    private var ropeView: RopeCanvasView? = null
    private var ropeParams: WindowManager.LayoutParams? = null
    private val charmViews = arrayOfNulls<CharmCanvasView>(MAX_SLOTS)
    private val charmParams = arrayOfNulls<WindowManager.LayoutParams>(MAX_SLOTS)
    private var engine: OverlayPhysicsEngine? = null
    private var soundEngine: CharmSoundEngine? = null
    private var currentRopeUrl = ""

    private var lastRopeX = Int.MIN_VALUE
    private var lastRopeY = Int.MIN_VALUE
    private var lastRopeW = Int.MIN_VALUE
    private var lastRopeH = Int.MIN_VALUE
    private var lastRopeAlpha = -1f

    private val lastCharmX = IntArray(MAX_SLOTS) { Int.MIN_VALUE }
    private val lastCharmY = IntArray(MAX_SLOTS) { Int.MIN_VALUE }
    private val lastCharmW = IntArray(MAX_SLOTS) { Int.MIN_VALUE }
    private val lastCharmH = IntArray(MAX_SLOTS) { Int.MIN_VALUE }
    private val lastCharmVisible = BooleanArray(MAX_SLOTS) { false }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        isRunning = true
        activeInstance = this
        soundEngine = CharmSoundEngine(this)
        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildNotification("Hangify Charm Active"))
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }

        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return START_NOT_STICKY
        }

        val charmUrl = intent?.getStringExtra(EXTRA_CHARM_URL) ?: ""
        val charmName = intent?.getStringExtra(EXTRA_CHARM_NAME) ?: "Hangify Charm"
        val ropeUrl = intent?.getStringExtra(EXTRA_ROPE_URL)
            ?: "https://hangify.co.in/ropes/thread.png"
        val ropeDp = intent?.getIntExtra(EXTRA_ROPE_PX, 125) ?: 125
        val ropeWidthDp = intent?.getFloatExtra(EXTRA_ROPE_WIDTH, 8.5f) ?: 8.5f
        val charmSizePercent = intent?.getIntExtra(EXTRA_CHARM_SIZE, 145) ?: 145
        val horizPct = intent?.getFloatExtra(EXTRA_HORIZ_PCT, 82f) ?: 82f
        val opacityPct = intent?.getIntExtra(EXTRA_OPACITY, 100) ?: 100
        val isElastic = intent?.getBooleanExtra(EXTRA_ELASTIC, false) ?: false
        if (intent != null && intent.hasExtra(EXTRA_SOUND_VOLUME)) {
            val volPct = intent.getIntExtra(EXTRA_SOUND_VOLUME, CharmSoundEngine.DEFAULT_VOLUME_PCT)
            soundEngine?.setVolumePercent(volPct)
        }

        ensureWindowsCreated(ropeDp, ropeWidthDp, charmSizePercent, horizPct, opacityPct, isElastic)

        val slots = latestCharmSlots
        val label = if (slots.size > 1) {
            "${slots.size} charms hanging on screen"
        } else {
            "${slots.firstOrNull()?.name ?: charmName} hanging on screen"
        }
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(NOTIFICATION_ID, buildNotification(label))

        if (slots.isNotEmpty()) {
            updateCharmSlotsDirect(slots)
        } else {
            updateCharmBitmapDirect(latestCharmBitmap, charmUrl, charmName)
        }
        updateConfigDirect(ropeUrl, ropeDp, ropeWidthDp, charmSizePercent, horizPct, opacityPct, isElastic)

        return START_STICKY
    }

    private fun getMaxSafePassThroughAlpha(): Float {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val im = getSystemService(Context.INPUT_SERVICE) as? InputManager
            (im?.maximumObscuringOpacityForTouch ?: 0.8f).coerceIn(0.1f, 0.8f)
        } else {
            1.0f
        }
    }

    private fun getScreenSize(): Pair<Float, Float> {
        val wm = windowManager
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && wm != null) {
            val b = wm.currentWindowMetrics.bounds
            Pair(b.width().toFloat().coerceAtLeast(1f), b.height().toFloat().coerceAtLeast(1f))
        } else {
            val dm = resources.displayMetrics
            Pair(dm.widthPixels.toFloat().coerceAtLeast(1f), dm.heightPixels.toFloat().coerceAtLeast(1f))
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun ensureWindowsCreated(
        ropeDp: Int,
        ropeWidthDp: Float,
        charmSizePercent: Int,
        horizPct: Float,
        opacityPct: Int,
        isElastic: Boolean
    ) {
        if (ropeView != null && engine != null && charmViews[0] != null) return

        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        val density = resources.displayMetrics.density
        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val eng = OverlayPhysicsEngine(
            ropeDp * density,
            ropeWidthDp * density,
            charmSizePercent,
            horizPct,
            opacityPct,
            isElastic
        )
        engine = eng

        // Window 0: Non-touchable rope window strictly hugging all active Bezier cords
        val rv = RopeCanvasView(this, eng)
        val rp = WindowManager.LayoutParams(
            1,
            1,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 0
            y = 0
            alpha = min(eng.opacityFraction, getMaxSafePassThroughAlpha())
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }
        windowManager?.addView(rv, rp)
        ropeView = rv
        ropeParams = rp

        // Windows 1..3: Cut-to-cut touchable charm windows layered cleanly ABOVE the cords
        for (i in 0 until MAX_SLOTS) {
            val slotIndex = i
            val cv = CharmCanvasView(this, eng, slotIndex).apply {
                visibility = View.GONE
            }
            val cp = WindowManager.LayoutParams(
                0,
                0,
                overlayType,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                    WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.START
                x = 0
                y = 0
                alpha = 1.0f
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    layoutInDisplayCutoutMode =
                        WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                }
            }
            cv.setOnTouchListener { _, event ->
                eng.handleTouch(event, slotIndex)
            }
            windowManager?.addView(cv, cp)
            charmViews[i] = cv
            charmParams[i] = cp
        }

        eng.start()
    }

    fun updateCharmSlotsDirect(slots: List<CharmSlotData>) {
        val clamped = slots.take(MAX_SLOTS)
        if (clamped.isEmpty()) return
        mainHandler.post {
            val eng = engine ?: return@post
            eng.setSlots(clamped)
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val label = if (clamped.size > 1) {
                "${clamped.size} charms hanging on screen"
            } else {
                "${clamped[0].name} hanging on screen"
            }
            nm.notify(NOTIFICATION_ID, buildNotification(label))
        }
    }

    fun updateCharmBitmapDirect(bmp: Bitmap?, fallbackUrl: String = "", name: String = "Hangify Charm") {
        mainHandler.post {
            val eng = engine ?: return@post
            if (bmp != null) {
                eng.setSlots(listOf(CharmSlotData(name, bmp)))
            } else if (fallbackUrl.isNotBlank()) {
                eng.loadSingleCharmFromSource(fallbackUrl, name)
            }
        }
    }

    fun updateSoundVolumeDirect(volumePct: Int) {
        mainHandler.post {
            soundEngine?.setVolumePercent(volumePct)
        }
    }

    fun updateConfigDirect(
        ropeUrl: String,
        ropeDp: Int,
        ropeWidthDp: Float,
        charmSizePercent: Int,
        horizPct: Float,
        opacityPct: Int,
        isElastic: Boolean
    ) {
        mainHandler.post {
            val eng = engine ?: return@post
            val density = resources.displayMetrics.density
            eng.setConfig(
                ropeDp * density,
                ropeWidthDp * density,
                charmSizePercent,
                horizPct,
                opacityPct,
                isElastic
            )
            if (ropeUrl.isNotBlank() && ropeUrl != currentRopeUrl) {
                currentRopeUrl = ropeUrl
                eng.loadRopeFromSource(ropeUrl)
            }
        }
    }

    private fun syncRopeWindow(x: Int, y: Int, w: Int, h: Int, safeAlpha: Float) {
        val rv = ropeView ?: return
        val rp = ropeParams ?: return
        val wm = windowManager ?: return
        val clampedW = w.coerceAtLeast(1)
        val clampedH = h.coerceAtLeast(1)
        val posChanged = abs(x - lastRopeX) >= 1 || abs(y - lastRopeY) >= 1
        val sizeChanged = abs(clampedW - lastRopeW) >= 1 || abs(clampedH - lastRopeH) >= 1
        val alphaChanged = abs(safeAlpha - lastRopeAlpha) >= 0.01f
        if (!posChanged && !sizeChanged && !alphaChanged) return

        lastRopeX = x
        lastRopeY = y
        lastRopeW = clampedW
        lastRopeH = clampedH
        lastRopeAlpha = safeAlpha
        rp.x = x
        rp.y = y
        rp.width = clampedW
        rp.height = clampedH
        rp.alpha = safeAlpha
        try {
            wm.updateViewLayout(rv, rp)
        } catch (_: Exception) {
        }
    }

    private fun syncCharmWindow(slotIndex: Int, visible: Boolean, x: Int, y: Int, w: Int, h: Int) {
        val cv = charmViews[slotIndex] ?: return
        val cp = charmParams[slotIndex] ?: return
        val wm = windowManager ?: return

        if (!visible) {
            if (!lastCharmVisible[slotIndex]) return
            lastCharmVisible[slotIndex] = false
            lastCharmW[slotIndex] = 0
            lastCharmH[slotIndex] = 0
            cv.visibility = View.GONE
            cp.width = 0
            cp.height = 0
            try {
                wm.updateViewLayout(cv, cp)
            } catch (_: Exception) {
            }
            return
        }

        val clampedW = w.coerceAtLeast(1)
        val clampedH = h.coerceAtLeast(1)
        val visChanged = !lastCharmVisible[slotIndex]
        val posChanged = abs(x - lastCharmX[slotIndex]) >= 1 || abs(y - lastCharmY[slotIndex]) >= 1
        val sizeChanged = abs(clampedW - lastCharmW[slotIndex]) >= 1 || abs(clampedH - lastCharmH[slotIndex]) >= 1
        if (!visChanged && !posChanged && !sizeChanged) return

        lastCharmVisible[slotIndex] = true
        lastCharmX[slotIndex] = x
        lastCharmY[slotIndex] = y
        lastCharmW[slotIndex] = clampedW
        lastCharmH[slotIndex] = clampedH
        cp.x = x
        cp.y = y
        cp.width = clampedW
        cp.height = clampedH
        if (visChanged) {
            cv.visibility = View.VISIBLE
        }
        try {
            wm.updateViewLayout(cv, cp)
        } catch (_: Exception) {
        }
    }

    override fun onDestroy() {
        isRunning = false
        activeInstance = null
        soundEngine?.release()
        soundEngine = null
        engine?.stop()
        engine = null
        for (i in 0 until MAX_SLOTS) {
            try {
                if (charmViews[i] != null) windowManager?.removeView(charmViews[i])
            } catch (_: Exception) {
            }
            charmViews[i] = null
            charmParams[i] = null
        }
        try {
            if (ropeView != null) windowManager?.removeView(ropeView)
        } catch (_: Exception) {
        }
        ropeView = null
        ropeParams = null
        super.onDestroy()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Hangify Floating Charm",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Keeps your hanging charm floating over apps"
                setShowBadge(false)
            }
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(text: String): Notification {
        val openIntent = Intent(this, MainActivity::class.java)
        val openPending = PendingIntent.getActivity(
            this, 0, openIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val stopIntent = Intent(this, CharmOverlayService::class.java).apply {
            action = ACTION_STOP
        }
        val stopPending = PendingIntent.getService(
            this, 1, stopIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_hangify)
            .setContentTitle("Hangify")
            .setContentText(text)
            .setContentIntent(openPending)
            .setOngoing(true)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Hide", stopPending)
            .build()
    }

    private inner class SlotRuntimeState {
        var angle = 0f
        var angularVel = 0f
        var swayX = 0f
        var swayVelX = 0f
        var attachX = 0f
        var attachY = 0f
        var drawW = 0f
        var drawH = 0f
    }

    /**
     * Exact VSync-locked port of Desktop RealisticHangingCharm.tsx multi-charm physics:
     * - 1, 2, or 3 charms stacked using per-charm (anchorX, anchorY, exitX, exitY)
     * - Coupled harmonic double/triple pendulum with gentle sway (zero jitter/shaking!)
     * - Cord ends tucked cleanly behind each charm so there is 0.00px gap at every joint
     * - Zero shadows, exact cut-to-cut window bounds for every active charm
     */
    private inner class OverlayPhysicsEngine(
        initialRopePx: Float,
        initialRopeWidthPx: Float,
        initialCharmSizePercent: Int,
        initialHorizPct: Float,
        initialOpacityPct: Int,
        initialElastic: Boolean
    ) {
        private val density = resources.displayMetrics.density

        var ropeLength = initialRopePx.coerceIn(55f * density, 380f * density)
            private set
        var ropeWidthPx = initialRopeWidthPx.coerceIn(3f * density, 24f * density)
            private set
        var charmSizePercent = initialCharmSizePercent.coerceIn(60, 300)
            private set
        var horizPct = initialHorizPct.coerceIn(10f, 92f)
            private set
        var opacityFraction = (initialOpacityPct.coerceIn(20, 100) / 100f)
            private set
        var isElastic = initialElastic
            private set

        var slots: List<CharmSlotData> = emptyList()
            private set
        var ropeBitmap: Bitmap? = null
            private set
        private val opaqueBounds = Array(MAX_SLOTS) { RectF(0f, 0f, 1f, 1f) }
        val states = Array(MAX_SLOTS) { SlotRuntimeState() }

        val curvesX = Array(MAX_SLOTS) { FloatArray(22) }
        val curvesY = Array(MAX_SLOTS) { FloatArray(22) }
        var activeCordCount = 0
            private set

        private var stretch = 0f
        private var stretchVel = 0f
        private var idleTime = 0f
        private var prevDiff01 = 0f
        private var prevDiff12 = 0f

        private var isDragging = false
        private var draggedIndex = 0
        private var dragRawX = 0f
        private var dragRawY = 0f
        private var smoothDragX = 0f
        private var smoothDragY = 0f
        private var dragStartRawX = 0f
        private var dragStartRawY = 0f
        private var dragVelX = 0f
        private var lastDragTimeMs = 0L
        private var running = false
        private var lastFrameNs = 0L

        private val choreographer = Choreographer.getInstance()
        private val frameCallback = object : Choreographer.FrameCallback {
            override fun doFrame(frameTimeNanos: Long) {
                if (!running) return
                val dt = if (lastFrameNs == 0L) {
                    0.016f
                } else {
                    ((frameTimeNanos - lastFrameNs) / 1_000_000_000f).coerceIn(0.004f, 0.033f)
                }
                lastFrameNs = frameTimeNanos
                stepPhysics(dt)
                syncAllWindows()
                ropeView?.invalidate()
                for (i in 0 until slots.size) {
                    charmViews[i]?.invalidate()
                }
                choreographer.postFrameCallback(this)
            }
        }

        init {
            states[0].angle = 0.06f
            states[0].angularVel = 0.55f
        }

        fun start() {
            if (running) return
            running = true
            lastFrameNs = 0L
            stepPhysics(0.016f)
            syncAllWindows()
            choreographer.postFrameCallback(frameCallback)
        }

        fun stop() {
            running = false
            choreographer.removeFrameCallback(frameCallback)
        }

        private fun computeCharmDims(bmp: Bitmap): Pair<Float, Float> {
            val (_, screenH) = getScreenSize()
            val maxFrac = when (slots.size) {
                3 -> 0.25f
                2 -> 0.34f
                else -> 0.50f // Full slider = exact half of mobile screen height!
            }
            val maxTargetBox = screenH * maxFrac
            val base100 = 76f * density
            val baseBox = if (charmSizePercent <= 145) {
                base100 * (charmSizePercent / 100f)
            } else {
                val mid = base100 * 1.45f
                val frac = ((charmSizePercent - 145f) / (300f - 145f)).coerceIn(0f, 1f)
                mid + (max(mid, maxTargetBox) - mid) * frac
            }
            val bw = bmp.width.toFloat().coerceAtLeast(1f)
            val bh = bmp.height.toFloat().coerceAtLeast(1f)
            val scale = min(baseBox / bw, baseBox / bh)
            return Pair(bw * scale, bh * scale)
        }

        private fun anchorX(): Float {
            val (screenW, _) = getScreenSize()
            return screenW * (horizPct / 100f)
        }

        fun setConfig(
            lengthPx: Float,
            widthPx: Float,
            sizePercent: Int,
            horizontalPercent: Float,
            opacityPct: Int,
            elastic: Boolean
        ) {
            ropeLength = lengthPx.coerceIn(55f * density, 380f * density)
            ropeWidthPx = widthPx.coerceIn(3f * density, 24f * density)
            charmSizePercent = sizePercent.coerceIn(60, 300)
            horizPct = horizontalPercent.coerceIn(10f, 92f)
            opacityFraction = (opacityPct.coerceIn(20, 100) / 100f)
            isElastic = elastic
            stepPhysics(0.008f)
            syncAllWindows()
            ropeView?.invalidate()
            for (i in 0 until slots.size) {
                charmViews[i]?.invalidate()
            }
        }

        fun setSlots(newSlots: List<CharmSlotData>) {
            val clamped = newSlots.take(MAX_SLOTS)
            val prevCount = slots.size
            slots = clamped
            for (i in clamped.indices) {
                opaqueBounds[i] = computeOpaqueBounds(clamped[i].bitmap)
                if (i >= prevCount && i > 0) {
                    states[i].angle = states[i - 1].angle
                    states[i].angularVel = states[i - 1].angularVel * 0.6f
                    states[i].swayX = 0f
                    states[i].swayVelX = 0f
                }
            }
            if (draggedIndex >= clamped.size) {
                isDragging = false
                draggedIndex = 0
            }
            stepPhysics(0.008f)
            syncAllWindows()
            ropeView?.invalidate()
            for (i in 0 until MAX_SLOTS) {
                charmViews[i]?.invalidate()
            }
        }

        private fun computeOpaqueBounds(bmp: Bitmap): RectF {
            val bw = bmp.width
            val bh = bmp.height
            if (bw <= 0 || bh <= 0 || !bmp.hasAlpha()) return RectF(0f, 0f, 1f, 1f)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && bmp.config == Bitmap.Config.HARDWARE) {
                return RectF(0f, 0f, 1f, 1f)
            }
            val row = IntArray(bw)
            val stepY = max(1, bh / 160)
            val stepX = max(1, bw / 160)
            var minX = bw
            var minY = bh
            var maxX = -1
            var maxY = -1
            var y = 0
            while (y < bh) {
                bmp.getPixels(row, 0, bw, 0, y, bw, 1)
                var x = 0
                while (x < bw) {
                    val a = (row[x] ushr 24) and 0xFF
                    if (a > 24) {
                        if (x < minX) minX = x
                        if (x > maxX) maxX = x
                        if (y < minY) minY = y
                        if (y > maxY) maxY = y
                    }
                    x += stepX
                }
                y += stepY
            }
            if (maxX < minX || maxY < minY) return RectF(0f, 0f, 1f, 1f)
            val padX = stepX + 1
            val padY = stepY + 1
            return RectF(
                ((minX - padX).coerceAtLeast(0)) / bw.toFloat(),
                ((minY - padY).coerceAtLeast(0)) / bh.toFloat(),
                ((maxX + padX).coerceAtMost(bw)) / bw.toFloat(),
                ((maxY + padY).coerceAtMost(bh)) / bh.toFloat()
            )
        }

        private fun fetchBitmap(src: String, onDone: (Bitmap?) -> Unit) {
            thread {
                try {
                    val bmp = if (src.startsWith("data:image/")) {
                        val comma = src.indexOf(',')
                        val b64 = if (comma >= 0) src.substring(comma + 1) else src
                        val bytes = Base64.decode(b64, Base64.DEFAULT)
                        BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                    } else {
                        val conn = URL(src).openConnection() as HttpURLConnection
                        conn.connectTimeout = 6000
                        conn.readTimeout = 6000
                        conn.instanceFollowRedirects = true
                        conn.connect()
                        val decoded = BitmapFactory.decodeStream(conn.inputStream)
                        conn.disconnect()
                        decoded
                    }
                    mainHandler.post { onDone(bmp) }
                } catch (_: Exception) {
                    mainHandler.post { onDone(null) }
                }
            }
        }

        fun loadSingleCharmFromSource(src: String, name: String) {
            fetchBitmap(src) { bmp ->
                if (bmp != null && slots.isEmpty()) {
                    setSlots(listOf(CharmSlotData(name, bmp)))
                }
            }
        }

        fun loadRopeFromSource(src: String) {
            fetchBitmap(src) { bmp ->
                if (bmp != null) {
                    ropeBitmap = bmp
                    ropeView?.invalidate()
                }
            }
        }

        fun handleTouch(event: MotionEvent, slotIndex: Int): Boolean {
            if (slotIndex >= slots.size) return false
            val now = System.currentTimeMillis()
            val rx = event.rawX
            val ry = event.rawY

            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    isDragging = true
                    draggedIndex = slotIndex
                    dragRawX = rx
                    dragRawY = ry
                    smoothDragX = rx
                    smoothDragY = ry
                    dragStartRawX = rx
                    dragStartRawY = ry
                    dragVelX = 0f
                    lastDragTimeMs = now
                    for (i in states.indices) {
                        states[i].angularVel = 0f
                    }
                    stretchVel = 0f
                    soundEngine?.playTap(slots[slotIndex].name)
                    return true
                }
                MotionEvent.ACTION_MOVE -> {
                    if (!isDragging || draggedIndex != slotIndex) return false
                    val dxMove = rx - dragRawX
                    val dtSec = ((now - lastDragTimeMs).coerceAtLeast(8L)) / 1000f
                    dragRawX = rx
                    dragRawY = ry
                    lastDragTimeMs = now

                    // Ignore sub-pixel digitizer jitter and smooth velocity to prevent rope shaking
                    val rawVel = if (abs(dxMove) < 1.2f * density) {
                        0f
                    } else {
                        (dxMove / dtSec).coerceIn(-550f * density, 550f * density)
                    }
                    dragVelX = dragVelX * 0.72f + rawVel * 0.28f
                    return true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (!isDragging || draggedIndex != slotIndex) return false
                    isDragging = false
                    val moved = hypot((rx - dragStartRawX).toDouble(), (ry - dragStartRawY).toDouble()).toFloat()
                    if (moved < 14f * density) {
                        val st = states[slotIndex]
                        val dir = if (rx >= st.attachX) -1f else 1f
                        st.angularVel += dir * 2.4f
                        if (isElastic) stretchVel += 180f * density
                    } else {
                        val effectiveLen = (ropeLength + stretch).coerceAtLeast(50f * density)
                        val relVel = if (now - lastDragTimeMs > 60L) {
                            0f
                        } else {
                            ((dragVelX / effectiveLen) * 0.65f).coerceIn(-5.2f, 5.2f)
                        }
                        states[0].angularVel = relVel
                        if (slots.size >= 2) states[1].angularVel = relVel * 1.12f
                        if (slots.size >= 3) states[2].angularVel = relVel * 1.24f
                        if (now - lastDragTimeMs <= 120L) {
                            soundEngine?.playThrow(slots[slotIndex].name, abs(dragVelX))
                        }
                        dragVelX = 0f
                    }
                    syncAllWindows()
                    return true
                }
            }
            return false
        }

        private fun buildBezierCurve(
            idx: Int,
            x1: Float,
            y1: Float,
            x2: Float,
            y2: Float,
            angleStart: Float,
            angleEnd: Float,
            sway: Float
        ) {
            val dist = hypot((x2 - x1).toDouble(), (y2 - y1).toDouble()).toFloat()
            val handle = max(5f * density, dist * 0.36f)
            val cp1X = x1 + sin(angleStart.toDouble()).toFloat() * (handle * 0.45f) + sway * 0.85f
            val cp1Y = y1 + cos(angleStart.toDouble()).toFloat() * max(6f * density, handle)
            val cp2X = x2 - sin(angleEnd.toDouble()).toFloat() * handle
            val cp2Y = y2 - cos(angleEnd.toDouble()).toFloat() * handle

            val xs = curvesX[idx]
            val ys = curvesY[idx]
            for (i in 0 until 22) {
                val t = i / 21f
                val u = 1f - t
                xs[i] = u * u * u * x1 + 3f * u * u * t * cp1X + 3f * u * t * t * cp2X + t * t * t * x2
                ys[i] = u * u * u * y1 + 3f * u * u * t * cp1Y + 3f * u * t * t * cp2Y + t * t * t * y2
            }
        }

        private fun stepPhysics(dt: Float) {
            val ax = anchorX()
            val ay = 0f
            val (screenW, screenH) = getScreenSize()
            val count = slots.size

            // Precompute current rendered dimensions of every active charm
            for (i in 0 until count) {
                val (dw, dh) = computeCharmDims(slots[i].bitmap)
                states[i].drawW = dw
                states[i].drawH = dh
            }

            // Primary length keeps stacked 2–3 charms cleanly visible inside the phone screen
            val primaryLen = if (count <= 1) ropeLength else min(ropeLength, 175f * density)
            val segLen = (ropeLength * 0.24f).coerceIn(26f * density, 52f * density)
            val s0 = states[0]

            if (isDragging) {
                // Smooth finger tracking eliminates touch digitizer jitter
                val follow = 1f - exp((-28f * dt).toDouble()).toFloat()
                smoothDragX += (dragRawX - smoothDragX) * follow
                smoothDragY += (dragRawY - smoothDragY) * follow

                // Decay dragVelX when finger pauses so rope never stays frozen in a wobble
                val idleMs = System.currentTimeMillis() - lastDragTimeMs
                dragVelX *= if (idleMs > 45L) 0.55f else 0.80f.pow(dt * 60f)

                val padX = (if (count > 0) s0.drawW * 0.35f else 24f * density)
                val targetX = smoothDragX.coerceIn(padX, screenW - padX)
                val targetY = smoothDragY.coerceIn(22f * density, screenH - 48f * density)
                val dx = targetX - ax
                val dy = (targetY - ay).coerceAtLeast(18f * density)
                val dist = hypot(dx.toDouble(), dy.toDouble()).toFloat().coerceAtLeast(0.001f)

                val allowedDist: Float
                if (draggedIndex == 1 && count >= 2) {
                    val total12 = primaryLen + segLen + s0.drawH * 0.72f
                    val ratio1 = min(0.65f, primaryLen / total12)
                    allowedDist = min(dist * ratio1, primaryLen * (if (isElastic) 1.38f else 1.06f))
                } else if (draggedIndex == 2 && count >= 3) {
                    val total123 = primaryLen + segLen * 2f + s0.drawH * 0.72f + states[1].drawH * 0.72f
                    val ratio1 = min(0.42f, primaryLen / total123)
                    allowedDist = min(dist * ratio1, primaryLen * (if (isElastic) 1.38f else 1.06f))
                } else {
                    val maxDist = if (isElastic) primaryLen * 1.62f else primaryLen * 1.12f
                    allowedDist = if (dist > maxDist) {
                        val excess = dist - maxDist
                        maxDist + if (isElastic) excess * 0.34f else excess * 0.08f
                    } else {
                        dist
                    }
                }

                s0.attachX = ax + (dx / dist) * allowedDist
                s0.attachY = max(22f * density, ay + (dy / dist) * allowedDist)
                stretch = (allowedDist - primaryLen).coerceAtLeast(-primaryLen * 0.32f)
                s0.angle = atan2((s0.attachX - ax).toDouble(), max(15f, s0.attachY - ay).toDouble()).toFloat()

                // Gentle silky bow (capped tightly to ±16dp -> ZERO shaking!)
                val targetSway = (dx * 0.06f - dragVelX * 0.016f).coerceIn(-16f * density, 16f * density)
                s0.swayVelX += (targetSway - s0.swayX) * 14f * dt
                s0.swayVelX *= 0.78f.pow(dt * 60f)
                s0.swayX += s0.swayVelX * dt
                s0.swayX = s0.swayX.coerceIn(-16f * density, 16f * density)

                // Followers orient smoothly toward the dragged charm
                if (count >= 2) {
                    val d0 = slots[0]
                    val dx0 = (d0.exitX - d0.anchorX) * s0.drawW
                    val dy0 = (d0.exitY - d0.anchorY) * s0.drawH
                    val c0 = cos(s0.angle.toDouble()).toFloat()
                    val sn0 = sin(s0.angle.toDouble()).toFloat()
                    val exit0X = s0.attachX + (sn0 * dy0 + c0 * dx0)
                    val exit0Y = s0.attachY + (c0 * dy0 - sn0 * dx0)

                    val s1 = states[1]
                    if (draggedIndex == 1 || draggedIndex == 2) {
                        val a1 = atan2((targetX - exit0X).toDouble(), max(10f, targetY - exit0Y).toDouble()).toFloat()
                        s1.angle = a1.coerceIn(-1.35f, 1.35f)
                    } else {
                        val targetA1 = s0.angle * 0.88f
                        s1.angle += (targetA1 - s1.angle) * min(1f, 14f * dt)
                    }
                    s1.swayX *= 0.84f.pow(dt * 60f)
                    s1.swayVelX = 0f

                    if (count >= 3) {
                        val d1 = slots[1]
                        val a1 = s1.angle
                        val at1X = exit0X + sin(a1.toDouble()).toFloat() * segLen
                        val at1Y = exit0Y + cos(a1.toDouble()).toFloat() * segLen
                        val dx1 = (d1.exitX - d1.anchorX) * s1.drawW
                        val dy1 = (d1.exitY - d1.anchorY) * s1.drawH
                        val c1 = cos(a1.toDouble()).toFloat()
                        val sn1 = sin(a1.toDouble()).toFloat()
                        val exit1X = at1X + (sn1 * dy1 + c1 * dx1)
                        val exit1Y = at1Y + (c1 * dy1 - sn1 * dx1)

                        val s2 = states[2]
                        if (draggedIndex == 2) {
                            val a2 = atan2((targetX - exit1X).toDouble(), max(10f, targetY - exit1Y).toDouble()).toFloat()
                            s2.angle = a2.coerceIn(-1.4f, 1.4f)
                        } else {
                            val targetA2 = s1.angle * 0.9f
                            s2.angle += (targetA2 - s2.angle) * min(1f, 14f * dt)
                        }
                        s2.swayX *= 0.84f.pow(dt * 60f)
                        s2.swayVelX = 0f
                    }
                }
            } else {
                // Smooth coupled multi-charm harmonic pendulum (exact match to RealisticHangingCharm.tsx)
                idleTime += dt
                val gravity = 5.2f
                val coupling = 16.0f
                val ambient = if (abs(s0.angle) < 0.07f && abs(s0.angularVel) < 0.07f) {
                    sin((idleTime * 0.85).toDouble()).toFloat() * 0.025f
                } else 0f

                val diff01 = if (count >= 2) (states[1].angle - s0.angle) else 0f
                val acc0 = -gravity * sin(s0.angle.toDouble()).toFloat() + diff01 * coupling * 0.28f + ambient
                s0.angularVel = ((s0.angularVel + acc0 * dt) * 0.985f.pow(dt * 60f)).coerceIn(-9f, 9f)
                s0.angle = (s0.angle + s0.angularVel * dt).coerceIn(-0.98f, 0.98f)

                val springK = if (isElastic) 42f else 95f
                val springDamp = if (isElastic) 0.89f else 0.72f
                stretchVel += (-stretch * springK) * dt
                stretchVel *= springDamp.pow(dt * 60f)
                stretch += stretchVel * dt
                if (abs(stretch) < 0.2f && abs(stretchVel) < 0.4f) {
                    stretch = 0f
                    stretchVel = 0f
                }

                val targetSway0 = (-s0.angularVel * 4.5f * density).coerceIn(-14f * density, 14f * density)
                s0.swayVelX += (targetSway0 - s0.swayX) * 14f * dt
                s0.swayVelX *= 0.84f.pow(dt * 60f)
                s0.swayX = (s0.swayX + s0.swayVelX * dt).coerceIn(-14f * density, 14f * density)

                val curLen = (primaryLen + stretch).coerceAtLeast(36f * density)
                s0.attachX = ax + sin(s0.angle.toDouble()).toFloat() * curLen
                s0.attachY = ay + cos(s0.angle.toDouble()).toFloat() * curLen

                if (count >= 2) {
                    val s1 = states[1]
                    val diff10 = s0.angle - s1.angle
                    val diff12 = if (count >= 3) (states[2].angle - s1.angle) else 0f
                    val acc1 = -gravity * sin(s1.angle.toDouble()).toFloat() + (diff10 + diff12 * 0.4f) * coupling
                    s1.angularVel = ((s1.angularVel + acc1 * dt) * 0.965f.pow(dt * 60f)).coerceIn(-9f, 9f)
                    s1.angle = (s1.angle + s1.angularVel * dt).coerceIn(-1.05f, 1.05f)

                    if ((prevDiff01 > 0f && diff10 <= 0f) || (prevDiff01 < 0f && diff10 >= 0f)) {
                        val relSpeed = abs(s1.angularVel - s0.angularVel) * 350f
                        soundEngine?.playCollision(slots[0].name, slots[1].name, relSpeed)
                    }
                    prevDiff01 = diff10

                    val targetSway1 = (-(s1.angularVel - s0.angularVel) * 3.5f * density - s1.angularVel * 2.0f * density)
                        .coerceIn(-10f * density, 10f * density)
                    s1.swayVelX += (targetSway1 - s1.swayX) * 14f * dt
                    s1.swayVelX *= 0.84f.pow(dt * 60f)
                    s1.swayX = (s1.swayX + s1.swayVelX * dt).coerceIn(-10f * density, 10f * density)
                }

                if (count >= 3) {
                    val s1 = states[1]
                    val s2 = states[2]
                    val diff21 = s1.angle - s2.angle
                    val acc2 = -gravity * sin(s2.angle.toDouble()).toFloat() + diff21 * coupling
                    s2.angularVel = ((s2.angularVel + acc2 * dt) * 0.96f.pow(dt * 60f)).coerceIn(-9f, 9f)
                    s2.angle = (s2.angle + s2.angularVel * dt).coerceIn(-1.12f, 1.12f)

                    if ((prevDiff12 > 0f && diff21 <= 0f) || (prevDiff12 < 0f && diff21 >= 0f)) {
                        val relSpeed = abs(s2.angularVel - s1.angularVel) * 350f
                        soundEngine?.playCollision(slots[1].name, slots[2].name, relSpeed)
                    }
                    prevDiff12 = diff21

                    val targetSway2 = (-(s2.angularVel - s1.angularVel) * 3.5f * density - s2.angularVel * 2f * density)
                        .coerceIn(-9f * density, 9f * density)
                    s2.swayVelX += (targetSway2 - s2.swayX) * 14f * dt
                    s2.swayVelX *= 0.84f.pow(dt * 60f)
                    s2.swayX = (s2.swayX + s2.swayVelX * dt).coerceIn(-9f * density, 9f * density)
                }
            }

            // Build primary top rope with small overlap tucked behind Charm 0 (0.00px gap!)
            val topTuck0 = if (count > 0) min(5f * density, s0.drawH * 0.08f) else 0f
            val end0X = s0.attachX + sin(s0.angle.toDouble()).toFloat() * topTuck0
            val end0Y = s0.attachY + cos(s0.angle.toDouble()).toFloat() * topTuck0
            buildBezierCurve(0, ax, ay, end0X, end0Y, 0f, s0.angle, s0.swayX)
            activeCordCount = 1

            // Build connecting cords and exact attach coordinates for Charm 2 and Charm 3
            if (count >= 2) {
                val d0 = slots[0]
                val d1 = slots[1]
                val s1 = states[1]
                val dx0 = (d0.exitX - d0.anchorX) * s0.drawW
                val dy0 = (d0.exitY - d0.anchorY) * s0.drawH
                val c0 = cos(s0.angle.toDouble()).toFloat()
                val sn0 = sin(s0.angle.toDouble()).toFloat()
                val conn0X = s0.attachX + (sn0 * dy0 + c0 * dx0)
                val conn0Y = s0.attachY + (c0 * dy0 - sn0 * dx0)

                s1.attachX = conn0X + sin(s1.angle.toDouble()).toFloat() * segLen
                s1.attachY = conn0Y + cos(s1.angle.toDouble()).toFloat() * segLen

                val tuckOut0 = min(5f * density, s0.drawH * 0.08f)
                val tuckIn1 = min(5f * density, s1.drawH * 0.08f)
                buildBezierCurve(
                    1,
                    conn0X - sn0 * tuckOut0,
                    conn0Y - c0 * tuckOut0,
                    s1.attachX + sin(s1.angle.toDouble()).toFloat() * tuckIn1,
                    s1.attachY + cos(s1.angle.toDouble()).toFloat() * tuckIn1,
                    s0.angle,
                    s1.angle,
                    s1.swayX
                )
                activeCordCount = 2

                if (count >= 3) {
                    val d2 = slots[2]
                    val s2 = states[2]
                    val dx1 = (d1.exitX - d1.anchorX) * s1.drawW
                    val dy1 = (d1.exitY - d1.anchorY) * s1.drawH
                    val c1 = cos(s1.angle.toDouble()).toFloat()
                    val sn1 = sin(s1.angle.toDouble()).toFloat()
                    val conn1X = s1.attachX + (sn1 * dy1 + c1 * dx1)
                    val conn1Y = s1.attachY + (c1 * dy1 - sn1 * dx1)

                    s2.attachX = conn1X + sin(s2.angle.toDouble()).toFloat() * segLen
                    s2.attachY = conn1Y + cos(s2.angle.toDouble()).toFloat() * segLen

                    val tuckOut1 = min(5f * density, s1.drawH * 0.08f)
                    val tuckIn2 = min(5f * density, s2.drawH * 0.08f)
                    buildBezierCurve(
                        2,
                        conn1X - sn1 * tuckOut1,
                        conn1Y - c1 * tuckOut1,
                        s2.attachX + sin(s2.angle.toDouble()).toFloat() * tuckIn2,
                        s2.attachY + cos(s2.angle.toDouble()).toFloat() * tuckIn2,
                        s1.angle,
                        s2.angle,
                        s2.swayX
                    )
                    activeCordCount = 3
                }
            }
        }

        private fun syncAllWindows() {
            // 1. Tight bounding box around all active cords (FLAG_NOT_TOUCHABLE + Android 12+ safe alpha)
            val drawW = (ropeWidthPx * 1.15f).coerceAtLeast(4f * density)
            val ropePad = ceil(drawW * 0.7f + 2f)
            var minRX = curvesX[0][0]
            var maxRX = curvesX[0][0]
            var minRY = curvesY[0][0]
            var maxRY = curvesY[0][0]
            val cords = activeCordCount.coerceAtLeast(1)
            for (c in 0 until cords) {
                val xs = curvesX[c]
                val ys = curvesY[c]
                for (i in 0 until 22) {
                    if (xs[i] < minRX) minRX = xs[i]
                    if (xs[i] > maxRX) maxRX = xs[i]
                    if (ys[i] < minRY) minRY = ys[i]
                    if (ys[i] > maxRY) maxRY = ys[i]
                }
            }
            val safeRopeAlpha = min(opacityFraction, getMaxSafePassThroughAlpha())
            syncRopeWindow(
                floor(minRX - ropePad).toInt(),
                floor(minRY - 2f).toInt(),
                ceil(maxRX + ropePad).toInt() - floor(minRX - ropePad).toInt(),
                ceil(maxRY + 4f).toInt() - floor(minRY - 2f).toInt(),
                safeRopeAlpha
            )

            // 2. Cut-to-cut rotated bounding box for each active charm window (0..2)
            for (i in 0 until MAX_SLOTS) {
                if (i >= slots.size) {
                    syncCharmWindow(i, false, 0, 0, 0, 0)
                    continue
                }
                val slot = slots[i]
                val st = states[i]
                val ob = opaqueBounds[i]
                val cw = st.drawW
                val ch = st.drawH
                if (cw <= 0f || ch <= 0f) {
                    syncCharmWindow(i, false, 0, 0, 0, 0)
                    continue
                }

                val locL = -cw * slot.anchorX + cw * ob.left
                val locR = -cw * slot.anchorX + cw * ob.right
                val locT = -ch * slot.anchorY + ch * ob.top
                val locB = -ch * slot.anchorY + ch * ob.bottom

                val angleRad = -st.angle
                val cosA = cos(angleRad.toDouble()).toFloat()
                val sinA = sin(angleRad.toDouble()).toFloat()

                val x1 = st.attachX + locL * cosA - locT * sinA
                val y1 = st.attachY + locL * sinA + locT * cosA
                val x2 = st.attachX + locR * cosA - locT * sinA
                val y2 = st.attachY + locR * sinA + locT * cosA
                val x3 = st.attachX + locR * cosA - locB * sinA
                val y3 = st.attachY + locR * sinA + locB * cosA
                val x4 = st.attachX + locL * cosA - locB * sinA
                val y4 = st.attachY + locL * sinA + locB * cosA

                val minCX = min(min(x1, x2), min(x3, x4))
                val maxCX = max(max(x1, x2), max(x3, x4))
                val minCY = min(min(y1, y2), min(y3, y4))
                val maxCY = max(max(y1, y2), max(y3, y4))

                val aa = 2f
                val cLeft = floor(minCX - aa).toInt()
                val cTop = floor(minCY - aa).toInt()
                val cRight = ceil(maxCX + aa).toInt()
                val cBottom = ceil(maxCY + aa).toInt()
                syncCharmWindow(i, true, cLeft, cTop, cRight - cLeft, cBottom - cTop)
            }
        }
    }

    private inner class RopeCanvasView(
        context: Context,
        private val eng: OverlayPhysicsEngine
    ) : View(context) {
        private val density = resources.displayMetrics.density
        private val ropePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#C7922E")
            strokeCap = Paint.Cap.ROUND
        }
        private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val originX = (ropeParams?.x ?: 0).toFloat()
            val originY = (ropeParams?.y ?: 0).toFloat()
            val rBmp = eng.ropeBitmap
            val drawW = (eng.ropeWidthPx * 1.15f).coerceAtLeast(4f * density)

            canvas.save()
            canvas.translate(-originX, -originY)

            val cords = eng.activeCordCount.coerceAtLeast(1)
            for (c in 0 until cords) {
                val xs = eng.curvesX[c]
                val ys = eng.curvesY[c]
                if (rBmp != null && rBmp.width > 0 && rBmp.height > 0) {
                    val src = Rect(0, 0, rBmp.width, rBmp.height)
                    for (i in 0 until 21) {
                        val x1 = xs[i]
                        val y1 = ys[i]
                        val x2 = xs[i + 1]
                        val y2 = ys[i + 1]
                        val dx = x2 - x1
                        val dy = y2 - y1
                        val segLen = sqrt(dx * dx + dy * dy).coerceAtLeast(0.5f)
                        val segAngleDeg = Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat() - 90f

                        canvas.save()
                        canvas.translate(x1, y1)
                        canvas.rotate(segAngleDeg)
                        val dst = RectF(-drawW / 2f, -1f, drawW / 2f, segLen + 1.5f)
                        canvas.drawBitmap(rBmp, src, dst, bitmapPaint)
                        canvas.restore()
                    }
                } else {
                    ropePaint.strokeWidth = eng.ropeWidthPx
                    for (i in 0 until 21) {
                        canvas.drawLine(xs[i], ys[i], xs[i + 1], ys[i + 1], ropePaint)
                    }
                }
            }

            canvas.restore()
        }
    }

    private inner class CharmCanvasView(
        context: Context,
        private val eng: OverlayPhysicsEngine,
        private val slotIndex: Int
    ) : View(context) {
        private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
        private val clockPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            strokeCap = Paint.Cap.ROUND
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            if (slotIndex >= eng.slots.size) return
            val slot = eng.slots[slotIndex]
            val bmp = slot.bitmap
            if (bmp.width <= 0 || bmp.height <= 0) return

            val st = eng.states[slotIndex]
            val originX = (charmParams[slotIndex]?.x ?: 0).toFloat()
            val originY = (charmParams[slotIndex]?.y ?: 0).toFloat()
            val cw = st.drawW
            val ch = st.drawH
            if (cw <= 0f || ch <= 0f) return

            val left = -cw * slot.anchorX
            val top = -ch * slot.anchorY
            val angleDeg = -Math.toDegrees(st.angle.toDouble()).toFloat()
            val alphaInt = (eng.opacityFraction * 255).toInt().coerceIn(0, 255)
            bitmapPaint.alpha = alphaInt

            // Crisp charm rendered at its exact anchor point with ZERO shadow
            canvas.save()
            canvas.translate(st.attachX - originX, st.attachY - originY)
            canvas.rotate(angleDeg)
            canvas.drawBitmap(bmp, null, RectF(left, top, left + cw, top + ch), bitmapPaint)

            // Live real-time watch hands read from the device clock on every frame
            val cf = slot.clockFace
            if (cf != null && cf.vbWidth > 0f && cf.vbHeight > 0f) {
                val cal = Calendar.getInstance()
                val seconds = cal.get(Calendar.SECOND).toFloat()
                val minutes = cal.get(Calendar.MINUTE).toFloat() + seconds / 60f
                val hours = (cal.get(Calendar.HOUR) % 12).toFloat() + minutes / 60f

                val scaleX = cw / cf.vbWidth
                val scaleY = ch / cf.vbHeight
                val rPx = cf.r * min(scaleX, scaleY)
                val cxPx = left + cf.cx * scaleX
                val cyPx = top + cf.cy * scaleY

                fun drawHand(hand: ClockHandData, deg: Float) {
                    canvas.save()
                    canvas.translate(cxPx, cyPx)
                    canvas.rotate(deg)
                    clockPaint.style = Paint.Style.STROKE
                    clockPaint.strokeCap = Paint.Cap.ROUND
                    clockPaint.color = hand.color
                    clockPaint.alpha = alphaInt
                    clockPaint.strokeWidth = (hand.width * rPx).coerceAtLeast(1.2f)
                    canvas.drawLine(0f, hand.tail * rPx, 0f, -hand.len * rPx, clockPaint)
                    canvas.restore()
                }

                drawHand(cf.hour, hours * 30f)
                drawHand(cf.minute, minutes * 6f)
                cf.second?.let { drawHand(it, seconds * 6f) }

                clockPaint.style = Paint.Style.FILL
                clockPaint.color = cf.hubColor
                clockPaint.alpha = alphaInt
                canvas.drawCircle(cxPx, cyPx, (cf.hubR * rPx).coerceAtLeast(2f), clockPaint)
            }

            canvas.restore()
        }
    }
}
