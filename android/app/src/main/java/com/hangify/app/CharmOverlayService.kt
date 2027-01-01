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
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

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
    private var drawView: HangingCharmCanvasView? = null
    private var hitView: View? = null
    private var hitParams: WindowManager.LayoutParams? = null
    private var currentRopeUrl = ""
    private var lastHitX = Int.MIN_VALUE
    private var lastHitY = Int.MIN_VALUE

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

    @SuppressLint("ClickableViewAccessibility")
    private fun ensureWindowsCreated(
        ropeDp: Int,
        ropeWidthDp: Float,
        charmSizePercent: Int,
        horizPct: Float,
        opacityPct: Int,
        isElastic: Boolean
    ) {
        if (drawView != null && hitView != null) return

        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        val density = resources.displayMetrics.density
        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        // Window 1: Full-screen non-touchable draw surface -> ZERO cropping EVER, 100% pass-through touches!
        val dv = HangingCharmCanvasView(
            this,
            ropeDp * density,
            ropeWidthDp * density,
            charmSizePercent,
            horizPct,
            opacityPct,
            isElastic
        )
        val drawParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }
        windowManager?.addView(dv, drawParams)
        drawView = dv

        // Window 2: Compact touch handle centered strictly on the charm -> never blocks sliders or apps!
        val handleSize = (88 * density).toInt()
        val hv = View(this)
        val hp = WindowManager.LayoutParams(
            handleSize,
            handleSize,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = (resources.displayMetrics.widthPixels * (horizPct / 100f) - handleSize / 2f).toInt()
            y = (ropeDp * density).toInt()
        }

        hv.setOnTouchListener { _, event ->
            dv.handleExternalTouch(event)
        }

        windowManager?.addView(hv, hp)
        hitView = hv
        hitParams = hp
    }

    fun updateCharmBitmapDirect(bmp: Bitmap?, fallbackUrl: String = "") {
        mainHandler.post {
            val dv = drawView ?: return@post
            if (bmp != null) {
                dv.setCharmBitmap(bmp)
            } else if (fallbackUrl.isNotBlank()) {
                dv.loadCharmFromSource(fallbackUrl)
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
            val dv = drawView ?: return@post
            val density = resources.displayMetrics.density
            dv.setConfig(
                ropeDp * density,
                ropeWidthDp * density,
                charmSizePercent,
                horizPct,
                opacityPct,
                isElastic
            )
            if (ropeUrl.isNotBlank() && ropeUrl != currentRopeUrl) {
                currentRopeUrl = ropeUrl
                dv.loadRopeFromSource(ropeUrl)
            }
        }
    }

    private fun moveHitHandleTo(centerX: Float, centerY: Float) {
        val hv = hitView ?: return
        val hp = hitParams ?: return
        val wm = windowManager ?: return
        val targetX = (centerX - hp.width / 2f).toInt()
        val targetY = (centerY - hp.height / 2f).toInt()
        if (abs(targetX - lastHitX) < 3 && abs(targetY - lastHitY) < 3) return
        lastHitX = targetX
        lastHitY = targetY
        hp.x = targetX
        hp.y = targetY
        try {
            wm.updateViewLayout(hv, hp)
        } catch (_: Exception) {
        }
    }

    override fun onDestroy() {
        isRunning = false
        activeInstance = null
        drawView?.stopPhysics()
        try {
            if (hitView != null) windowManager?.removeView(hitView)
        } catch (_: Exception) {
        }
        try {
            if (drawView != null) windowManager?.removeView(drawView)
        } catch (_: Exception) {
        }
        hitView = null
        drawView = null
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
     * - Full-screen coordinate space -> ZERO cropping anywhere on screen!
     */
    private inner class HangingCharmCanvasView(
        context: Context,
        initialRopePx: Float,
        initialRopeWidthPx: Float,
        initialCharmSizePercent: Int,
        initialHorizPct: Float,
        initialOpacityPct: Int,
        initialElastic: Boolean
    ) : View(context) {
        private val handler = Handler(Looper.getMainLooper())
        private val density = resources.displayMetrics.density
        private val ropePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#C7922E")
            strokeWidth = initialRopeWidthPx.coerceAtLeast(3f)
            strokeCap = Paint.Cap.ROUND
        }
        private val shadowPaint = Paint(Paint.ANTI_ALIAS_FLAG)
        private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        private var ropeLength = initialRopePx.coerceIn(55f * density, 380f * density)
        private var ropeWidthPx = initialRopeWidthPx.coerceIn(3f * density, 24f * density)
        private var charmSizePercent = initialCharmSizePercent.coerceIn(60, 180)
        private var horizPct = initialHorizPct.coerceIn(10f, 92f)
        private var opacityAlpha = ((initialOpacityPct.coerceIn(20, 100) / 100f) * 255).toInt()
        private var isElastic = initialElastic

        private var charmBitmap: Bitmap? = null
        private var ropeBitmap: Bitmap? = null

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

        private var currentAttachX = 0f
        private var currentAttachY = 0f
        private var currentAngle = 0f
        private val curveX = FloatArray(22)
        private val curveY = FloatArray(22)
        private var frameCounter = 0

        private val ticker = object : Runnable {
            override fun run() {
                val nowNs = System.nanoTime()
                val dt = ((nowNs - lastTickTime) / 1_000_000_000f).coerceIn(0.008f, 0.033f)
                lastTickTime = nowNs
                stepPhysics(dt)
                invalidate()
                // Keep touch handle smoothly synced to charm center (without choking WindowManager)
                frameCounter++
                if (!isDragging && (frameCounter % 2 == 0)) {
                    val boxH = computeCharmBoxSize()
                    moveHitHandleTo(currentAttachX, currentAttachY + boxH * 0.42f)
                }
                handler.postDelayed(this, 16L)
            }
        }

        init {
            handler.post(ticker)
        }

        private fun computeCharmBoxSize(): Float {
            return (64f * density) * (charmSizePercent / 100f)
        }

        private fun anchorX(): Float {
            val w = if (width > 0) width.toFloat() else resources.displayMetrics.widthPixels.toFloat()
            return w * (horizPct / 100f)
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
            opacityAlpha = ((opacityPct.coerceIn(20, 100) / 100f) * 255).toInt()
            isElastic = elastic
            ropePaint.strokeWidth = ropeWidthPx
            invalidate()
        }

        fun setCharmBitmap(bmp: Bitmap) {
            charmBitmap = bmp
            invalidate()
        }

        fun stopPhysics() {
            handler.removeCallbacks(ticker)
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
                    handler.post { onDone(bmp) }
                } catch (_: Exception) {
                    handler.post { onDone(null) }
                }
            }
        }

        fun loadCharmFromSource(src: String) {
            fetchBitmap(src) { bmp ->
                if (bmp != null) {
                    charmBitmap = bmp
                    invalidate()
                }
            }
        }

        fun loadRopeFromSource(src: String) {
            fetchBitmap(src) { bmp ->
                if (bmp != null) {
                    ropeBitmap = bmp
                    invalidate()
                }
            }
        }

        fun handleExternalTouch(event: MotionEvent): Boolean {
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
                        // Crisp tap-to-swing whip impulse
                        val dir = if (rx >= currentAttachX) -1f else 1f
                        angularVel += dir * 3.0f
                        if (isElastic) stretchVel += 220f * density
                    } else {
                        val effectiveLen = (ropeLength + stretch).coerceAtLeast(45f * density)
                        angularVel = ((dragVelX / effectiveLen) * 0.72f).coerceIn(-6.5f, 6.5f)
                        dragVelX = 0f
                    }
                    val boxH = computeCharmBoxSize()
                    moveHitHandleTo(currentAttachX, currentAttachY + boxH * 0.42f)
                    return true
                }
            }
            return false
        }

        private fun stepPhysics(dt: Float) {
            val ax = anchorX()
            val ay = 0f
            val screenW = if (width > 0) width.toFloat() else resources.displayMetrics.widthPixels.toFloat()
            val screenH = if (height > 0) height.toFloat() else resources.displayMetrics.heightPixels.toFloat()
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

                // Subtle lateral bowing from drag velocity (identical to Windows desktop!)
                val targetSway = (-dragVelX * 0.032f).coerceIn(-48f * density, 48f * density)
                swayVelX += (targetSway - swayX) * 14f * dt
                swayVelX *= 0.86f.pow(dt * 60f)
                swayX += swayVelX * dt
            } else {
                // Smooth Harmonic Pendulum (exact match to RealisticHangingCharm.tsx)
                idleTime += dt
                val normLen = (ropeLength / (125f * density)).coerceAtLeast(0.45f)
                val gravity = 5.4f / normLen
                val ambient = sin((idleTime * 1.25).toDouble()).toFloat() * 0.14f
                val angAcc = -gravity * sin(angle.toDouble()).toFloat() + ambient
                angularVel += angAcc * dt
                angularVel *= 0.985f.pow(dt * 60f)
                angle += angularVel * dt
                angle = angle.coerceIn(-1.25f, 1.25f)

                // Elastic vertical spring return (bouncy when Elastic, crisp tight when Standard!)
                val springK = if (isElastic) 42f else 95f
                val springDamp = if (isElastic) 0.89f else 0.72f
                stretchVel += (-stretch * springK) * dt
                stretchVel *= springDamp.pow(dt * 60f)
                stretch += stretchVel * dt
                if (abs(stretch) < 0.25f && abs(stretchVel) < 0.5f) {
                    stretch = 0f
                    stretchVel = 0f
                }

                // Subtle whip lag along the rope during free swing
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

            // Build exact 22-point Cubic Bezier curve (matching RealisticHangingCharm.tsx lines 1681–1699!)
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

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val rBmp = ropeBitmap
            val drawW = (ropeWidthPx * 1.15f).coerceAtLeast(4f * density)
            bitmapPaint.alpha = opacityAlpha
            ropePaint.alpha = opacityAlpha
            shadowPaint.color = Color.argb((opacityAlpha * 0.22f).toInt(), 0, 0, 0)

            // 1. Draw silky-smooth 22-point Cubic Bezier photographic rope
            if (rBmp != null && rBmp.width > 0 && rBmp.height > 0) {
                val src = Rect(0, 0, rBmp.width, rBmp.height)
                for (i in 0 until 21) {
                    val x1 = curveX[i]
                    val y1 = curveY[i]
                    val x2 = curveX[i + 1]
                    val y2 = curveY[i + 1]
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
                for (i in 0 until 21) {
                    canvas.drawLine(curveX[i], curveY[i], curveX[i + 1], curveY[i + 1], ropePaint)
                }
            }

            // 2. Draw crisp actual charm bitmap (never cropped!)
            val bmp = charmBitmap ?: return
            if (bmp.width <= 0 || bmp.height <= 0) return

            val maxBox = computeCharmBoxSize()
            val scale = min(maxBox / bmp.width.toFloat(), maxBox / bmp.height.toFloat())
            val cw = bmp.width * scale
            val ch = bmp.height * scale
            val topOffset = -ch * 0.12f
            val angleDeg = -Math.toDegrees(currentAngle.toDouble()).toFloat()

            canvas.save()
            canvas.translate(currentAttachX, currentAttachY)
            canvas.rotate(angleDeg)
            canvas.drawOval(
                RectF(-cw * 0.34f, topOffset + ch * 0.88f, cw * 0.34f, topOffset + ch * 1.03f),
                shadowPaint
            )
            val dst = RectF(-cw / 2f, topOffset, cw / 2f, topOffset + ch)
            canvas.drawBitmap(bmp, null, dst, bitmapPaint)
            canvas.restore()
        }
    }
}
