package com.hangify.app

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
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.min
import kotlin.math.sin

class CharmOverlayService : Service() {

    companion object {
        const val ACTION_SHOW = "com.hangify.app.SHOW_OVERLAY"
        const val ACTION_STOP = "com.hangify.app.STOP_OVERLAY"
        const val EXTRA_CHARM_URL = "charm_url"
        const val EXTRA_CHARM_NAME = "charm_name"
        const val EXTRA_ROPE_URL = "rope_url"
        const val EXTRA_ROPE_PX = "rope_px"
        const val EXTRA_ROPE_WIDTH = "rope_width"
        const val EXTRA_X_OFFSET = "x_offset"
        private const val CHANNEL_ID = "hangify_overlay_channel"
        private const val NOTIFICATION_ID = 1001

        @Volatile
        var isRunning: Boolean = false
            private set
    }

    private var windowManager: WindowManager? = null
    private var overlayView: HangingCharmView? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var currentCharmUrl = ""
    private var currentRopeUrl = ""

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        isRunning = true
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

        val charmUrl = intent?.getStringExtra(EXTRA_CHARM_URL)
            ?: "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/evil-eye.png"
        val charmName = intent?.getStringExtra(EXTRA_CHARM_NAME) ?: "Nazar Evil Eye"
        val ropeUrl = intent?.getStringExtra(EXTRA_ROPE_URL)
            ?: "https://dainty-lightskyblue-gull-75.hostingersite.com/ropes/thread.png"
        val ropeDp = intent?.getIntExtra(EXTRA_ROPE_PX, 130) ?: 130
        val ropeWidthDp = intent?.getFloatExtra(EXTRA_ROPE_WIDTH, 7f) ?: 7f
        val xOffset = intent?.getIntExtra(EXTRA_X_OFFSET, 95) ?: 95

        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(NOTIFICATION_ID, buildNotification("$charmName hanging on screen"))

        val density = resources.displayMetrics.density
        if (overlayView == null) {
            windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
            val widthPx = (250 * density).toInt()
            val heightPx = (400 * density).toInt()

            val view = HangingCharmView(this, ropeDp * density, ropeWidthDp * density)
            val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            } else {
                @Suppress("DEPRECATION")
                WindowManager.LayoutParams.TYPE_PHONE
            }

            layoutParams = WindowManager.LayoutParams(
                widthPx,
                heightPx,
                type,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                    WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS or
                    WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
                x = (xOffset * density).toInt()
                y = 0
            }

            windowManager?.addView(view, layoutParams)
            overlayView = view
        } else {
            overlayView?.setRopeConfig(ropeDp * density, ropeWidthDp * density)
        }

        if (charmUrl != currentCharmUrl) {
            currentCharmUrl = charmUrl
            overlayView?.loadCharmBitmap(charmUrl)
        }
        if (ropeUrl != currentRopeUrl) {
            currentRopeUrl = ropeUrl
            overlayView?.loadRopeBitmap(ropeUrl)
        }
        return START_STICKY
    }

    override fun onDestroy() {
        isRunning = false
        overlayView?.stopPhysics()
        if (overlayView != null) {
            try {
                windowManager?.removeView(overlayView)
            } catch (_: Exception) {
            }
            overlayView = null
        }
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

    private inner class HangingCharmView(
        context: Context,
        initialRopePx: Float,
        initialRopeWidthPx: Float
    ) : View(context) {
        private val handler = Handler(Looper.getMainLooper())
        private val ropePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#C7922E")
            strokeWidth = initialRopeWidthPx.coerceAtLeast(3f)
            strokeCap = Paint.Cap.ROUND
        }
        private val ropeHighlightPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#F3D27A")
            strokeWidth = (initialRopeWidthPx * 0.35f).coerceAtLeast(1.5f)
            strokeCap = Paint.Cap.ROUND
        }
        private val fallbackOuter = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#0B3FBF") }
        private val fallbackWhite = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }
        private val fallbackCyan = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#55C8F5") }
        private val fallbackPupil = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.parseColor("#111714") }
        private val shadowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(60, 0, 0, 0)
        }
        private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        private var ropeLength = initialRopePx
        private var ropeWidthPx = initialRopeWidthPx
        private var angle = 0.18f
        private var angularVel = 0f
        private var isDragging = false
        private var lastTouchX = 0f
        private var lastTouchTime = 0L
        private var dragStartX = 0f
        private var dragStartY = 0f
        private var charmBitmap: Bitmap? = null
        private var ropeBitmap: Bitmap? = null
        private val density = resources.displayMetrics.density
        private val charmMaxSize = 96f * density

        private val ticker = object : Runnable {
            override fun run() {
                if (!isDragging) {
                    val gravity = 18.0f
                    val dt = 1f / 60f
                    val normL = (ropeLength / (125f * density)).coerceAtLeast(0.45f)
                    val angularAcc = -(gravity / normL) * sin(angle.toDouble()).toFloat()
                    angularVel += angularAcc * dt
                    angularVel *= 0.985f
                    angle += angularVel * dt
                }
                invalidate()
                handler.postDelayed(this, 16L)
            }
        }

        init {
            handler.post(ticker)
        }

        fun setRopeConfig(lengthPx: Float, widthPx: Float) {
            ropeLength = lengthPx.coerceIn(55f * density, 240f * density)
            ropeWidthPx = widthPx.coerceIn(3f * density, 18f * density)
            ropePaint.strokeWidth = ropeWidthPx
            ropeHighlightPaint.strokeWidth = (ropeWidthPx * 0.35f).coerceAtLeast(1.5f)
            invalidate()
        }

        fun stopPhysics() {
            handler.removeCallbacks(ticker)
        }

        private fun fetchBitmap(urlString: String, onDone: (Bitmap?) -> Unit) {
            thread {
                try {
                    val conn = URL(urlString).openConnection() as HttpURLConnection
                    conn.connectTimeout = 6000
                    conn.readTimeout = 6000
                    conn.instanceFollowRedirects = true
                    conn.connect()
                    val bmp = BitmapFactory.decodeStream(conn.inputStream)
                    conn.disconnect()
                    handler.post { onDone(bmp) }
                } catch (_: Exception) {
                    handler.post { onDone(null) }
                }
            }
        }

        fun loadCharmBitmap(urlString: String) {
            fetchBitmap(urlString) { bmp ->
                if (bmp != null) {
                    charmBitmap = bmp
                    invalidate()
                }
            }
        }

        fun loadRopeBitmap(urlString: String) {
            fetchBitmap(urlString) { bmp ->
                if (bmp != null) {
                    ropeBitmap = bmp
                    invalidate()
                }
            }
        }

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            val anchorX = width / 2f
            val anchorY = 0f
            val cx = anchorX + ropeLength * sin(angle.toDouble()).toFloat()
            val cy = anchorY + ropeLength * cos(angle.toDouble()).toFloat()
            val angleDeg = -Math.toDegrees(angle.toDouble()).toFloat()

            // 1. Draw real photographic rope texture along the swinging cord (with gold fallback)
            val rBmp = ropeBitmap
            if (rBmp != null && rBmp.width > 0 && rBmp.height > 0) {
                canvas.save()
                canvas.translate(anchorX, anchorY)
                canvas.rotate(angleDeg)
                val drawW = ropeWidthPx.coerceAtLeast(6f * density)
                val tileH = (drawW * (rBmp.height.toFloat() / rBmp.width.toFloat())).coerceAtLeast(8f * density)
                val src = Rect(0, 0, rBmp.width, rBmp.height)
                var y = 0f
                while (y < ropeLength) {
                    val segEnd = min(y + tileH, ropeLength)
                    val dst = RectF(-drawW / 2f, y, drawW / 2f, segEnd)
                    canvas.drawBitmap(rBmp, src, dst, bitmapPaint)
                    y += tileH
                }
                canvas.restore()
            } else {
                canvas.drawLine(anchorX, anchorY, cx, cy, ropePaint)
                canvas.drawLine(anchorX - 1f, anchorY, cx - 1f, cy, ropeHighlightPaint)
            }

            // 2. Draw charm with exact aspect ratio & ZERO side cropping
            val bmp = charmBitmap
            canvas.save()
            canvas.translate(cx, cy)
            canvas.rotate(angleDeg)

            if (bmp != null && bmp.width > 0 && bmp.height > 0) {
                val scale = min(charmMaxSize / bmp.width.toFloat(), charmMaxSize / bmp.height.toFloat())
                val drawW = bmp.width * scale
                val drawH = bmp.height * scale
                val topOffset = -drawH * 0.14f

                // Soft shadow under charm
                canvas.drawOval(
                    RectF(-drawW * 0.36f, topOffset + drawH * 0.88f, drawW * 0.36f, topOffset + drawH * 1.04f),
                    shadowPaint
                )

                val dst = RectF(-drawW / 2f, topOffset, drawW / 2f, topOffset + drawH)
                canvas.drawBitmap(bmp, null, dst, bitmapPaint)
            } else {
                val r = 34f * density
                canvas.drawOval(RectF(-r * 0.7f, r * 1.3f, r * 0.7f, r * 1.65f), shadowPaint)
                canvas.drawCircle(0f, r * 0.85f, r * 0.82f, fallbackOuter)
                canvas.drawCircle(0f, r * 0.85f, r * 0.50f, fallbackWhite)
                canvas.drawCircle(0f, r * 0.85f, r * 0.32f, fallbackCyan)
                canvas.drawCircle(0f, r * 0.85f, r * 0.16f, fallbackPupil)
            }
            canvas.restore()
        }

        override fun onTouchEvent(event: MotionEvent): Boolean {
            val anchorX = width / 2f
            val now = System.currentTimeMillis()
            val cx = anchorX + ropeLength * sin(angle.toDouble()).toFloat()
            val cy = ropeLength * cos(angle.toDouble()).toFloat() + (32f * density)

            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    val dist = hypot((event.x - cx).toDouble(), (event.y - cy).toDouble())
                    if (dist <= 72f * density) {
                        isDragging = true
                        dragStartX = event.x
                        dragStartY = event.y
                        lastTouchX = event.x
                        lastTouchTime = now
                        angularVel = 0f
                        return true
                    }
                    return false
                }
                MotionEvent.ACTION_MOVE -> {
                    if (!isDragging) return false
                    val dx = event.x - anchorX
                    val dy = event.y.coerceAtLeast(30f)
                    val newAngle = Math.atan2(dx.toDouble(), dy.toDouble()).toFloat().coerceIn(-1.15f, 1.15f)
                    val dt = ((now - lastTouchTime).coerceAtLeast(8L)) / 1000f
                    angularVel = ((event.x - lastTouchX) / (ropeLength * dt)).coerceIn(-6f, 6f)
                    angle = newAngle
                    lastTouchX = event.x
                    lastTouchTime = now
                    invalidate()
                    return true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (!isDragging) return false
                    isDragging = false
                    val moved = hypot((event.x - dragStartX).toDouble(), (event.y - dragStartY).toDouble())
                    if (moved < 18f && abs(angularVel) < 0.8f) {
                        val dir = if (event.x >= cx) -1f else 1f
                        angularVel = dir * 3.8f
                    }
                    return true
                }
            }
            return super.onTouchEvent(event)
        }
    }
}
