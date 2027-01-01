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
import kotlin.math.hypot
import kotlin.math.min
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
        const val EXTRA_X_OFFSET = "x_offset"
        private const val CHANNEL_ID = "hangify_overlay_channel"
        private const val NOTIFICATION_ID = 1001

        @Volatile
        var isRunning: Boolean = false
            private set

        @Volatile
        var latestCharmBitmap: Bitmap? = null
    }

    private var windowManager: WindowManager? = null
    private var overlayView: HangingCharmView? = null
    private var layoutParams: WindowManager.LayoutParams? = null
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

        val charmUrl = intent?.getStringExtra(EXTRA_CHARM_URL) ?: ""
        val charmName = intent?.getStringExtra(EXTRA_CHARM_NAME) ?: "Hangify Charm"
        val ropeUrl = intent?.getStringExtra(EXTRA_ROPE_URL)
            ?: "https://dainty-lightskyblue-gull-75.hostingersite.com/ropes/thread.png"
        val ropeDp = intent?.getIntExtra(EXTRA_ROPE_PX, 130) ?: 130
        val ropeWidthDp = intent?.getFloatExtra(EXTRA_ROPE_WIDTH, 8.5f) ?: 8.5f
        val charmSizePercent = intent?.getIntExtra(EXTRA_CHARM_SIZE, 145) ?: 145
        val xOffset = intent?.getIntExtra(EXTRA_X_OFFSET, 85) ?: 85

        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(NOTIFICATION_ID, buildNotification("$charmName hanging on screen"))

        val density = resources.displayMetrics.density
        if (overlayView == null) {
            windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
            val widthPx = (340 * density).toInt()
            val heightPx = (480 * density).toInt()

            val view = HangingCharmView(this, ropeDp * density, ropeWidthDp * density, charmSizePercent)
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
            overlayView?.setConfig(ropeDp * density, ropeWidthDp * density, charmSizePercent)
        }

        val cachedBmp = latestCharmBitmap
        if (cachedBmp != null) {
            overlayView?.setCharmBitmap(cachedBmp)
        } else if (charmUrl.isNotBlank()) {
            overlayView?.loadCharmFromSource(charmUrl)
        }

        if (ropeUrl != currentRopeUrl && ropeUrl.isNotBlank()) {
            currentRopeUrl = ropeUrl
            overlayView?.loadRopeFromSource(ropeUrl)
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

    private class RopeNode(var x: Float, var y: Float) {
        var prevX: Float = x
        var prevY: Float = y
    }

    private inner class HangingCharmView(
        context: Context,
        initialRopePx: Float,
        initialRopeWidthPx: Float,
        initialCharmSizePercent: Int
    ) : View(context) {
        private val handler = Handler(Looper.getMainLooper())
        private val density = resources.displayMetrics.density
        private val nodeCount = 10

        private val ropePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#C7922E")
            strokeWidth = initialRopeWidthPx.coerceAtLeast(3f)
            strokeCap = Paint.Cap.ROUND
        }
        private val shadowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(55, 0, 0, 0)
        }
        private val bitmapPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        private var ropeLength = initialRopePx
        private var ropeWidthPx = initialRopeWidthPx
        private var charmSizePercent = initialCharmSizePercent.coerceIn(50, 220)
        private var charmBitmap: Bitmap? = null
        private var ropeBitmap: Bitmap? = null

        private val nodes = MutableList(nodeCount) { RopeNode(0f, 0f) }
        private var initialized = false
        private var draggedNodeIndex = -1
        private var dragX = 0f
        private var dragY = 0f
        private var dragStartX = 0f
        private var dragStartY = 0f
        private var lastTouchX = 0f
        private var lastTouchY = 0f

        private val ticker = object : Runnable {
            override fun run() {
                stepVerletPhysics()
                invalidate()
                handler.postDelayed(this, 16L)
            }
        }

        init {
            handler.post(ticker)
        }

        private fun initNodesIfNeeded() {
            if (initialized || width <= 0) return
            val anchorX = width / 2f
            val segLen = ropeLength / (nodeCount - 1)
            for (i in 0 until nodeCount) {
                val nx = anchorX + (i * 2.2f * density) // gentle starting swing
                val ny = i * segLen
                nodes[i].x = nx
                nodes[i].y = ny
                nodes[i].prevX = nx - (i * 0.4f)
                nodes[i].prevY = ny
            }
            initialized = true
        }

        private fun stepVerletPhysics() {
            initNodesIfNeeded()
            if (!initialized) return

            val anchorX = width / 2f
            val segLen = ropeLength / (nodeCount - 1)
            val gravity = 0.72f * density
            val damping = 0.985f

            // Verlet integration
            for (i in 1 until nodeCount) {
                if (i == draggedNodeIndex) {
                    val n = nodes[i]
                    n.prevX = n.x
                    n.prevY = n.y
                    n.x = dragX.coerceIn(24f * density, width - 24f * density)
                    n.y = dragY.coerceIn(10f * density, height - 36f * density)
                    continue
                }
                val n = nodes[i]
                val vx = (n.x - n.prevX) * damping
                val vy = (n.y - n.prevY) * damping
                n.prevX = n.x
                n.prevY = n.y
                n.x += vx
                n.y += vy + gravity
            }

            // Constraint relaxation (8 iterations for crisp, zero-stretch Windows-style cord)
            for (iter in 0 until 8) {
                // Pin top anchor
                nodes[0].x = anchorX
                nodes[0].y = 0f

                if (draggedNodeIndex > 0) {
                    nodes[draggedNodeIndex].x = dragX.coerceIn(24f * density, width - 24f * density)
                    nodes[draggedNodeIndex].y = dragY.coerceIn(10f * density, height - 36f * density)
                }

                for (i in 0 until nodeCount - 1) {
                    val a = nodes[i]
                    val b = nodes[i + 1]
                    val dx = b.x - a.x
                    val dy = b.y - a.y
                    val dist = sqrt(dx * dx + dy * dy).coerceAtLeast(0.001f)
                    val diff = (dist - segLen) / dist

                    val aFixed = (i == 0 || i == draggedNodeIndex)
                    val bFixed = (i + 1 == draggedNodeIndex)

                    if (!aFixed && !bFixed) {
                        val ox = dx * 0.5f * diff
                        val oy = dy * 0.5f * diff
                        a.x += ox
                        a.y += oy
                        b.x -= ox
                        b.y -= oy
                    } else if (aFixed && !bFixed) {
                        b.x -= dx * diff
                        b.y -= dy * diff
                    } else if (!aFixed && bFixed) {
                        a.x += dx * diff
                        a.y += dy * diff
                    }
                }
            }
        }

        fun setConfig(lengthPx: Float, widthPx: Float, sizePercent: Int) {
            ropeLength = lengthPx.coerceIn(55f * density, 260f * density)
            ropeWidthPx = widthPx.coerceIn(3f * density, 18f * density)
            charmSizePercent = sizePercent.coerceIn(50, 220)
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

        override fun onDraw(canvas: Canvas) {
            super.onDraw(canvas)
            initNodesIfNeeded()
            if (!initialized) return

            val rBmp = ropeBitmap
            val drawW = ropeWidthPx.coerceAtLeast(6f * density)

            // 1. Draw curved multi-segment photographic rope
            for (i in 0 until nodeCount - 1) {
                val a = nodes[i]
                val b = nodes[i + 1]
                val dx = b.x - a.x
                val dy = b.y - a.y
                val segDist = sqrt(dx * dx + dy * dy).coerceAtLeast(1f)
                val segAngle = Math.toDegrees(atan2(dy.toDouble(), dx.toDouble())).toFloat() - 90f

                if (rBmp != null && rBmp.width > 0 && rBmp.height > 0) {
                    canvas.save()
                    canvas.translate(a.x, a.y)
                    canvas.rotate(segAngle)
                    val src = Rect(0, 0, rBmp.width, rBmp.height)
                    // +1.5px overlap keeps bent segments seamless with zero gaps
                    val dst = RectF(-drawW / 2f, -1f, drawW / 2f, segDist + 1.5f)
                    canvas.drawBitmap(rBmp, src, dst, bitmapPaint)
                    canvas.restore()
                } else {
                    canvas.drawLine(a.x, a.y, b.x, b.y, ropePaint)
                }
            }

            // 2. Draw actual charm bitmap at end of flexible Verlet rope
            val bmp = charmBitmap ?: return
            if (bmp.width <= 0 || bmp.height <= 0) return

            val tip = nodes[nodeCount - 1]
            val prev = nodes[nodeCount - 2]
            val tipAngleDeg = Math.toDegrees(atan2((tip.y - prev.y).toDouble(), (tip.x - prev.x).toDouble())).toFloat() - 90f

            val maxBox = (68f * density) * (charmSizePercent / 100f)
            val scale = min(maxBox / bmp.width.toFloat(), maxBox / bmp.height.toFloat())
            val cw = bmp.width * scale
            val ch = bmp.height * scale
            val topOffset = -ch * 0.12f

            canvas.save()
            canvas.translate(tip.x, tip.y)
            canvas.rotate(tipAngleDeg)
            canvas.drawOval(
                RectF(-cw * 0.34f, topOffset + ch * 0.88f, cw * 0.34f, topOffset + ch * 1.03f),
                shadowPaint
            )
            val dst = RectF(-cw / 2f, topOffset, cw / 2f, topOffset + ch)
            canvas.drawBitmap(bmp, null, dst, bitmapPaint)
            canvas.restore()
        }

        override fun onTouchEvent(event: MotionEvent): Boolean {
            initNodesIfNeeded()
            if (!initialized) return false

            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    // Check distance to EVERY node along the rope + charm tip so user can grab ANYWHERE!
                    var closestIdx = -1
                    var closestDist = Float.MAX_VALUE
                    val grabRadius = 56f * density

                    for (i in 1 until nodeCount) {
                        val n = nodes[i]
                        val d = hypot((event.x - n.x).toDouble(), (event.y - n.y).toDouble()).toFloat()
                        val bonus = if (i == nodeCount - 1) 24f * density else 0f // extra easy to grab charm
                        if (d <= grabRadius + bonus && d < closestDist) {
                            closestDist = d
                            closestIdx = i
                        }
                    }

                    if (closestIdx != -1) {
                        draggedNodeIndex = closestIdx
                        dragX = event.x
                        dragY = event.y
                        dragStartX = event.x
                        dragStartY = event.y
                        lastTouchX = event.x
                        lastTouchY = event.y
                        return true
                    }
                    return false
                }
                MotionEvent.ACTION_MOVE -> {
                    if (draggedNodeIndex == -1) return false
                    lastTouchX = dragX
                    lastTouchY = dragY
                    dragX = event.x
                    dragY = event.y
                    invalidate()
                    return true
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    if (draggedNodeIndex == -1) return false
                    val idx = draggedNodeIndex
                    draggedNodeIndex = -1
                    val moved = hypot((event.x - dragStartX).toDouble(), (event.y - dragStartY).toDouble()).toFloat()
                    if (moved < 18f * density) {
                        // Quick tap impulse — whips the rope & charm organically!
                        val dir = if (event.x >= nodes[nodeCount - 1].x) -1f else 1f
                        nodes[idx].prevX -= dir * 18f * density
                    } else {
                        // Preserve flick velocity from drag release
                        val vx = (dragX - lastTouchX).coerceIn(-28f * density, 28f * density)
                        val vy = (dragY - lastTouchY).coerceIn(-20f * density, 20f * density)
                        nodes[idx].prevX = nodes[idx].x - vx * 0.85f
                        nodes[idx].prevY = nodes[idx].y - vy * 0.85f
                    }
                    return true
                }
            }
            return super.onTouchEvent(event)
        }
    }
}
