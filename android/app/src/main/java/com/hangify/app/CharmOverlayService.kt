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
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Floating Android charm overlay using TWO tight dynamic windows (ZERO full-screen blocker):
 *
 * 1) ropeView  (FLAG_NOT_TOUCHABLE)
 *    - Dynamically sized strictly to the 22-point Cubic Bezier rope bounding box.
 *    - On Android 12+ (API 31+), capped at InputManager.maximumObscuringOpacityForTouch (<= 0.8f)
 *      so touches pass straight through even directly beneath the rope.
 *
 * 2) charmView (touchable, full alpha = 1.0f)
 *    - Dynamically sized cut-to-cut around the charm's rotated opaque pixels (alpha > 24).
 *    - Renders the charm crisp at 100% brightness with NO oval/drop shadow and NO cropping.
 *    - Zero wasted dead zone outside the charm: every other pixel on screen stays 100% clickable.
 */
class CharmOverlayService : Service() {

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
        private const val CHANNEL_ID = "hangify_overlay_channel"
        private const val NOTIFICATION_ID = 1001

        @Volatile
        var isRunning: Boolean = false
            private set

        @Volatile
        var activeInstance: CharmOverlayService? = null
            private set

        @Volatile
        var latestCharmBitmap: Bitmap? = null
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private var windowManager: WindowManager? = null
    private var ropeView: RopeCanvasView? = null
    private var ropeParams: WindowManager.LayoutParams? = null
    private var charmView: CharmCanvasView? = null
    private var charmParams: WindowManager.LayoutParams? = null
    private var engine: OverlayPhysicsEngine? = null
    private var currentRopeUrl = ""

    private var lastRopeX = Int.MIN_VALUE
    private var lastRopeY = Int.MIN_VALUE
    private var lastRopeW = Int.MIN_VALUE
    private var lastRopeH = Int.MIN_VALUE
    private var lastRopeAlpha = -1f

    private var lastCharmX = Int.MIN_VALUE
    private var lastCharmY = Int.MIN_VALUE
    private var lastCharmW = Int.MIN_VALUE
    private var lastCharmH = Int.MIN_VALUE
    private var lastCharmVisible = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        isRunning = true
        activeInstance = this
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
            ?: "https://dainty-lightskyblue-gull-75.hostingersite.com/ropes/thread.png"
        val ropeDp = intent?.getIntExtra(EXTRA_ROPE_PX, 125) ?: 125
        val ropeWidthDp = intent?.getFloatExtra(EXTRA_ROPE_WIDTH, 8.5f) ?: 8.5f
        val charmSizePercent = intent?.getIntExtra(EXTRA_CHARM_SIZE, 145) ?: 145
        val horizPct = intent?.getFloatExtra(EXTRA_HORIZ_PCT, 82f) ?: 82f
        val opacityPct = intent?.getIntExtra(EXTRA_OPACITY, 100) ?: 100
        val isElastic = intent?.getBooleanExtra(EXTRA_ELASTIC, false) ?: false

        ensureWindowsCreated(ropeDp, ropeWidthDp, charmSizePercent, horizPct, opacityPct, isElastic)

        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(NOTIFICATION_ID, buildNotification("$charmName hanging on screen"))

        updateCharmBitmapDirect(latestCharmBitmap, charmUrl)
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
        if (ropeView != null && charmView != null && engine != null) return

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

        // Window 1: Thin non-touchable rope window strictly hugging the Bezier cord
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

        // Window 2: Cut-to-cut touchable charm window (full alpha = 1.0f, ZERO shadow, ZERO dead zone!)
        // Starts hidden (0x0) until a charm bitmap is ready.
        val cv = CharmCanvasView(this, eng).apply {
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
            eng.handleTouch(event)
        }
        windowManager?.addView(cv, cp)
        charmView = cv
        charmParams = cp

        eng.start()
    }

    fun updateCharmBitmapDirect(bmp: Bitmap?, fallbackUrl: String = "") {
        mainHandler.post {
            val eng = engine ?: return@post
            if (bmp != null) {
                eng.setCharmBitmap(bmp)
            } else if (fallbackUrl.isNotBlank()) {
                eng.loadCharmFromSource(fallbackUrl)
            }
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
        val posChanged = abs(x - lastRopeX) >= 2 || abs(y - lastRopeY) >= 2
        val sizeChanged = abs(clampedW - lastRopeW) >= 2 || abs(clampedH - lastRopeH) >= 2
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

    private fun syncCharmWindow(visible: Boolean, x: Int, y: Int, w: Int, h: Int) {
        val cv = charmView ?: return
        val cp = charmParams ?: return
        val wm = windowManager ?: return

        if (!visible) {
            if (!lastCharmVisible) return
            lastCharmVisible = false
            lastCharmW = 0
            lastCharmH = 0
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
        val visChanged = !lastCharmVisible
        val posChanged = abs(x - lastCharmX) >= 2 || abs(y - lastCharmY) >= 2
        val sizeChanged = abs(clampedW - lastCharmW) >= 2 || abs(clampedH - lastCharmH) >= 2
        if (!visChanged && !posChanged && !sizeChanged) return

        lastCharmVisible = true
        lastCharmX = x
        lastCharmY = y
        lastCharmW = clampedW
        lastCharmH = clampedH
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
        engine?.stop()
        engine = null
        try {
            if (charmView != null) windowManager?.removeView(charmView)
        } catch (_: Exception) {
        }
        try {
            if (ropeView != null) windowManager?.removeView(ropeView)
        } catch (_: Exception) {
        }
        charmView = null
        ropeView = null
        charmParams = null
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

    /**
     * Exact port of Desktop RealisticHangingCharm.tsx physics:
     * - 22-point Cubic Bezier cord (zero spaghetti folding / kinking!)
     * - Smooth harmonic pendulum free-swing with soft ambient breeze
     * - Elastic rubber stretch & vertical bounce when ropeType === 'elastic'
     * - Zero shadows, exact cut-to-cut window bounds for both rope and charm!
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
        var charmSizePercent = initialCharmSizePercent.coerceIn(60, 180)
            private set
        var horizPct = initialHorizPct.coerceIn(10f, 92f)
            private set
        var opacityFraction = (initialOpacityPct.coerceIn(20, 100) / 100f)
            private set
        var isElastic = initialElastic
            private set

        var charmBitmap: Bitmap? = null
            private set
        var ropeBitmap: Bitmap? = null
            private set
        private var opaqueBounds = RectF(0f, 0f, 1f, 1f)

        // Smooth Harmonic Pendulum + Elastic Spring state
        private var angle = 0.08f
        private var angularVel = 0.9f
        private var swayX = 0f
        private var swayVelX = 0f
        private var stretch = 0f
        private var stretchVel = 0f
        private var idleTime = 0f

        private var isDragging = false
        private var dragRawX = 0f
        private var dragRawY = 0f
        private var dragStartRawX = 0f
        private var dragStartRawY = 0f
        private var dragVelX = 0f
        private var lastDragTime = 0L
        private var lastTickTime = System.nanoTime()

        var currentAttachX = 0f
            private set
        var currentAttachY = 0f
            private set
        var currentAngle = 0f
            private set
        val curveX = FloatArray(22)
        val curveY = FloatArray(22)

        private val ticker = object : Runnable {
            override fun run() {
                val nowNs = System.nanoTime()
                val dt = ((nowNs - lastTickTime) / 1_000_000_000f).coerceIn(0.008f, 0.033f)
                lastTickTime = nowNs
                stepPhysics(dt)
                syncAllWindows()
                ropeView?.invalidate()
                charmView?.invalidate()
                mainHandler.postDelayed(this, 16L)
            }
        }

        fun start() {
            lastTickTime = System.nanoTime()
            stepPhysics(0.016f)
            syncAllWindows()
            mainHandler.post(ticker)
        }

        fun stop() {
            mainHandler.removeCallbacks(ticker)
        }

        fun computeCharmBoxSize(): Float {
            return (64f * density) * (charmSizePercent / 100f)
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
            charmSizePercent = sizePercent.coerceIn(60, 180)
            horizPct = horizontalPercent.coerceIn(10f, 92f)
            opacityFraction = (opacityPct.coerceIn(20, 100) / 100f)
            isElastic = elastic
            stepPhysics(0.008f)
            syncAllWindows()
            ropeView?.invalidate()
            charmView?.invalidate()
        }

        fun setCharmBitmap(bmp: Bitmap) {
            charmBitmap = bmp
            opaqueBounds = computeOpaqueBounds(bmp)
            syncAllWindows()
            charmView?.invalidate()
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

        fun loadCharmFromSource(src: String) {
            fetchBitmap(src) { bmp ->
                if (bmp != null) {
                    setCharmBitmap(bmp)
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

        fun handleTouch(event: MotionEvent): Boolean {
            val now = System.currentTimeMillis()
            val rx = event.rawX
            val ry = event.rawY

            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    isDragging = true
                    dragRawX = rx
                    dragRawY = ry
                    dragStartRawX = rx
                    dragStartRawY = ry
                    dragVelX = 0f
                    lastDragTime = now
                    angularVel = 0f
                    stretchVel = 0f
                    return true
                }
                MotionEvent.ACTION_MOVE -> {
                    if (!isDragging) return false
                    val dtSec = ((now - lastDragTime).coerceAtLeast(8L)) / 1000f
                    dragVelX = ((rx - dragRawX) / dtSec).coerceIn(-1600f * density, 1600f * density)
                    dragRawX = rx
                    dragRawY = ry
                    lastDragTime = now
                    return true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (!isDragging) return false
                    isDragging = false
                    val moved = hypot((rx - dragStartRawX).toDouble(), (ry - dragStartRawY).toDouble()).toFloat()
                    if (moved < 16f * density) {
                        val dir = if (rx >= currentAttachX) -1f else 1f
                        angularVel += dir * 3.0f
                        if (isElastic) stretchVel += 220f * density
                    } else {
                        val effectiveLen = (ropeLength + stretch).coerceAtLeast(45f * density)
                        angularVel = ((dragVelX / effectiveLen) * 0.72f).coerceIn(-6.5f, 6.5f)
                        dragVelX = 0f
                    }
                    syncAllWindows()
                    return true
                }
            }
            return false
        }

        private fun stepPhysics(dt: Float) {
            val ax = anchorX()
            val ay = 0f
            val (screenW, screenH) = getScreenSize()
            val box = computeCharmBoxSize()

            val attachX: Float
            val attachY: Float
            val attachAngle: Float

            if (isDragging) {
                val targetX = dragRawX.coerceIn(box * 0.35f, screenW - box * 0.35f)
                val targetY = dragRawY.coerceIn(24f * density, screenH - box * 0.65f)
                val dx = targetX - ax
                val dy = (targetY - ay).coerceAtLeast(18f * density)
                val dist = hypot(dx.toDouble(), dy.toDouble()).toFloat().coerceAtLeast(0.001f)

                val maxDist = if (isElastic) ropeLength * 1.65f else ropeLength * 1.12f
                val allowedDist = if (dist > maxDist) {
                    val excess = dist - maxDist
                    maxDist + if (isElastic) excess * 0.35f else excess * 0.08f
                } else {
                    dist
                }

                attachX = ax + (dx / dist) * allowedDist
                attachY = max(24f * density, ay + (dy / dist) * allowedDist)
                stretch = (allowedDist - ropeLength).coerceAtLeast(-ropeLength * 0.35f)
                attachAngle = atan2((attachX - ax).toDouble(), max(15f, attachY - ay).toDouble()).toFloat()
                angle = attachAngle

                val targetSway = (-dragVelX * 0.032f).coerceIn(-48f * density, 48f * density)
                swayVelX += (targetSway - swayX) * 14f * dt
                swayVelX *= 0.86f.pow(dt * 60f)
                swayX += swayVelX * dt
            } else {
                idleTime += dt
                val normLen = (ropeLength / (125f * density)).coerceAtLeast(0.45f)
                val gravity = 5.4f / normLen
                val ambient = sin((idleTime * 1.25).toDouble()).toFloat() * 0.14f
                val angAcc = -gravity * sin(angle.toDouble()).toFloat() + ambient
                angularVel += angAcc * dt
                angularVel *= 0.985f.pow(dt * 60f)
                angle += angularVel * dt
                angle = angle.coerceIn(-1.25f, 1.25f)

                val springK = if (isElastic) 42f else 95f
                val springDamp = if (isElastic) 0.89f else 0.72f
                stretchVel += (-stretch * springK) * dt
                stretchVel *= springDamp.pow(dt * 60f)
                stretch += stretchVel * dt
                if (abs(stretch) < 0.25f && abs(stretchVel) < 0.5f) {
                    stretch = 0f
                    stretchVel = 0f
                }

                val targetSway = (-angularVel * ropeLength * 0.09f).coerceIn(-42f * density, 42f * density)
                swayVelX += (targetSway - swayX) * 12f * dt
                swayVelX *= 0.84f.pow(dt * 60f)
                swayX += swayVelX * dt

                val curLen = (ropeLength + stretch).coerceAtLeast(36f * density)
                attachX = ax + sin(angle.toDouble()).toFloat() * curLen
                attachY = ay + cos(angle.toDouble()).toFloat() * curLen
                attachAngle = angle
            }

            currentAttachX = attachX
            currentAttachY = attachY
            currentAngle = attachAngle

            // Build exact 22-point Cubic Bezier curve (matching Desktop RealisticHangingCharm.tsx!)
            val dirX = sin(attachAngle.toDouble()).toFloat()
            val dirY = cos(attachAngle.toDouble()).toFloat()
            val chordDist = hypot((attachX - ax).toDouble(), (attachY - ay).toDouble()).toFloat()
            val handle = max(6f * density, chordDist * 0.38f)

            val cp1X = ax + swayX * 0.85f
            val cp1Y = ay + max(8f * density, handle)
            val cp2X = attachX - dirX * handle
            val cp2Y = attachY - dirY * handle

            for (i in 0 until 22) {
                val t = i / 21f
                val u = 1f - t
                curveX[i] = u * u * u * ax + 3f * u * u * t * cp1X + 3f * u * t * t * cp2X + t * t * t * attachX
                curveY[i] = u * u * u * ay + 3f * u * u * t * cp1Y + 3f * u * t * t * cp2Y + t * t * t * attachY
            }
        }

        private fun syncAllWindows() {
            // 1. Tight rope bounding box (FLAG_NOT_TOUCHABLE + Android 12+ safe pass-through alpha)
            val drawW = (ropeWidthPx * 1.15f).coerceAtLeast(4f * density)
            val ropePad = ceil(drawW * 0.7f + 2f)
            var minRX = curveX[0]
            var maxRX = curveX[0]
            var minRY = curveY[0]
            var maxRY = curveY[0]
            for (i in 1 until 22) {
                if (curveX[i] < minRX) minRX = curveX[i]
                if (curveX[i] > maxRX) maxRX = curveX[i]
                if (curveY[i] < minRY) minRY = curveY[i]
                if (curveY[i] > maxRY) maxRY = curveY[i]
            }
            val rLeft = floor(minRX - ropePad).toInt()
            val rTop = floor(minRY - 2f).toInt()
            val rRight = ceil(maxRX + ropePad).toInt()
            val rBottom = ceil(maxRY + 4f).toInt()
            val safeRopeAlpha = min(opacityFraction, getMaxSafePassThroughAlpha())
            syncRopeWindow(rLeft, rTop, rRight - rLeft, rBottom - rTop, safeRopeAlpha)

            // 2. Exact cut-to-cut rotated bounding box of the charm's opaque pixels
            val bmp = charmBitmap
            if (bmp == null || bmp.width <= 0 || bmp.height <= 0) {
                syncCharmWindow(false, 0, 0, 0, 0)
                return
            }

            val maxBox = computeCharmBoxSize()
            val scale = min(maxBox / bmp.width.toFloat(), maxBox / bmp.height.toFloat())
            val cw = bmp.width * scale
            val ch = bmp.height * scale
            val topOffset = -ch * 0.12f

            val locL = -cw / 2f + cw * opaqueBounds.left
            val locR = -cw / 2f + cw * opaqueBounds.right
            val locT = topOffset + ch * opaqueBounds.top
            val locB = topOffset + ch * opaqueBounds.bottom

            val angleRad = -currentAngle
            val cosA = cos(angleRad.toDouble()).toFloat()
            val sinA = sin(angleRad.toDouble()).toFloat()

            val x1 = currentAttachX + locL * cosA - locT * sinA
            val y1 = currentAttachY + locL * sinA + locT * cosA
            val x2 = currentAttachX + locR * cosA - locT * sinA
            val y2 = currentAttachY + locR * sinA + locT * cosA
            val x3 = currentAttachX + locR * cosA - locB * sinA
            val y3 = currentAttachY + locR * sinA + locB * cosA
            val x4 = currentAttachX + locL * cosA - locB * sinA
            val y4 = currentAttachY + locL * sinA + locB * cosA

            val minCX = min(min(x1, x2), min(x3, x4))
            val maxCX = max(max(x1, x2), max(x3, x4))
            val minCY = min(min(y1, y2), min(y3, y4))
            val maxCY = max(max(y1, y2), max(y3, y4))

            val aaMargin = 2f
            val cLeft = floor(minCX - aaMargin).toInt()
            val cTop = floor(minCY - aaMargin).toInt()
            val cRight = ceil(maxCX + aaMargin).toInt()
            val cBottom = ceil(maxCY + aaMargin).toInt()
            syncCharmWindow(true, cLeft, cTop, cRight - cLeft, cBottom - cTop)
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

            if (rBmp != null && rBmp.width > 0 && rBmp.height > 0) {
                val src = Rect(0, 0, rBmp.width, rBmp.height)
                for (i in 0 until 21) {
                    val x1 = eng.curveX[i]
                    val y1 = eng.curveY[i]
                    val x2 = eng.curveX[i + 1]
                    val y2 = eng.curveY[i + 1]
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
                    canvas.drawLine(eng.curveX[i], eng.curveY[i], eng.curveX[i + 1], eng.curveY[i + 1], ropePaint)
                }
            }

            canvas.restore()
        }
    }

    private inner class CharmCanvasView(
        context: Context,
        private val eng: OverlayPhysicsEngine
    ) : View(context) {
        private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val bmp = eng.charmBitmap ?: return
            if (bmp.width <= 0 || bmp.height <= 0) return

            val originX = (charmParams?.x ?: 0).toFloat()
            val originY = (charmParams?.y ?: 0).toFloat()
            val maxBox = eng.computeCharmBoxSize()
            val scale = min(maxBox / bmp.width.toFloat(), maxBox / bmp.height.toFloat())
            val cw = bmp.width * scale
            val ch = bmp.height * scale
            val topOffset = -ch * 0.12f
            val angleDeg = -Math.toDegrees(eng.currentAngle.toDouble()).toFloat()

            bitmapPaint.alpha = (eng.opacityFraction * 255).toInt().coerceIn(0, 255)

            // Crisp charm drawn with ZERO drop/oval shadow
            canvas.save()
            canvas.translate(eng.currentAttachX - originX, eng.currentAttachY - originY)
            canvas.rotate(angleDeg)
            val dst = RectF(-cw / 2f, topOffset, cw / 2f, topOffset + ch)
            canvas.drawBitmap(bmp, null, dst, bitmapPaint)
            canvas.restore()
        }
    }
}
