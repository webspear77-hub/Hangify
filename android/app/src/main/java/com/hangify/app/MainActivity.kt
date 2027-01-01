package com.hangify.app

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.util.Base64
import android.view.Gravity
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONArray
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private val APP_URL = "https://dainty-lightskyblue-gull-75.hostingersite.com/?app=true"
    private val REQ_OVERLAY = 9001

    private lateinit var webView: WebView
    private lateinit var toggleBtn: Button
    private var selectedCharmName = "Hangify Charm"
    private var selectedCharmUrl = ""
    private var selectedRopeUrl = "https://dainty-lightskyblue-gull-75.hostingersite.com/ropes/thread.png"
    private var selectedRopeLengthDp = 125
    private var selectedRopeWidthDp = 8.5f
    private var selectedCharmSizePercent = 145
    private var selectedHorizPct = 82f
    private var selectedOpacityPct = 100
    private var selectedIsElastic = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#0B0D12"))
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0B0D12"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            settings.loadWithOverviewMode = true
            settings.useWideViewPort = true
            settings.mediaPlaybackRequiresUserGesture = false
            webViewClient = WebViewClient()
            webChromeClient = WebChromeClient()
            addJavascriptInterface(HangifyBridge(), "HangifyAndroid")
            loadUrl(APP_URL)
        }
        root.addView(
            webView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )

        val density = resources.displayMetrics.density
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding((8 * density).toInt(), (8 * density).toInt(), (8 * density).toInt(), (8 * density).toInt())
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#E6141822"))
                cornerRadius = 999f
                setStroke((1.5f * density).toInt(), Color.parseColor("#90B800"))
            }
        }

        toggleBtn = Button(this).apply {
            text = "Hang on Screen"
            isAllCaps = false
            textSize = 12f
            setTextColor(Color.parseColor("#0B0D12"))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#90B800"))
                cornerRadius = 999f
            }
            setPadding((20 * density).toInt(), (6 * density).toInt(), (20 * density).toInt(), (6 * density).toInt())
            setOnClickListener {
                if (CharmOverlayService.isRunning) {
                    stopCharmOverlay()
                } else {
                    ensurePermissionAndStartOverlay()
                }
            }
        }

        bar.addView(
            toggleBtn,
            LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, (38 * density).toInt())
        )

        val barParams = FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
        ).apply { bottomMargin = (18 * density).toInt() }
        root.addView(bar, barParams)

        setContentView(root)
        updateToggleLabel()
    }

    override fun onResume() {
        super.onResume()
        updateToggleLabel()
    }

    private fun updateToggleLabel() {
        runOnUiThread {
            if (CharmOverlayService.isRunning) {
                toggleBtn.text = "Hide Charm"
                (toggleBtn.background as? GradientDrawable)?.setColor(Color.parseColor("#AFE32C"))
            } else {
                toggleBtn.text = "Hang on Screen"
                (toggleBtn.background as? GradientDrawable)?.setColor(Color.parseColor("#90B800"))
            }
        }
    }

    private fun decodeAndCacheBitmap(dataUrl: String) {
        if (!dataUrl.startsWith("data:image/")) return
        val bmp = decodeBitmapSync(dataUrl)
        if (bmp != null) {
            CharmOverlayService.latestCharmBitmap = bmp
            if (CharmOverlayService.latestCharmSlots.size <= 1) {
                val slot = CharmOverlayService.CharmSlotData(selectedCharmName, bmp)
                CharmOverlayService.latestCharmSlots = listOf(slot)
                CharmOverlayService.activeInstance?.updateCharmSlotsDirect(listOf(slot))
            }
        }
    }

    private fun decodeBitmapSync(src: String): android.graphics.Bitmap? {
        return try {
            if (src.startsWith("data:image/")) {
                val comma = src.indexOf(',')
                val b64 = if (comma >= 0) src.substring(comma + 1) else src
                val bytes = Base64.decode(b64, Base64.DEFAULT)
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
            } else if (src.startsWith("http://") || src.startsWith("https://")) {
                val conn = URL(src).openConnection() as HttpURLConnection
                conn.connectTimeout = 6000
                conn.readTimeout = 6000
                conn.instanceFollowRedirects = true
                conn.connect()
                val bmp = BitmapFactory.decodeStream(conn.inputStream)
                conn.disconnect()
                bmp
            } else {
                null
            }
        } catch (_: Exception) {
            null
        }
    }

    @Volatile
    private var charmsSyncSeq = 0

    private fun ensurePermissionAndStartOverlay() {
        if (!Settings.canDrawOverlays(this)) {
            AlertDialog.Builder(this)
                .setTitle("Allow Floating Charm")
                .setMessage("To hang a swinging charm on top of your home screen and other apps, enable \"Display over other apps\" for Hangify.")
                .setPositiveButton("Allow") { _, _ ->
                    val intent = Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:$packageName")
                    )
                    startActivityForResult(intent, REQ_OVERLAY)
                }
                .setNegativeButton("Cancel", null)
                .show()
            return
        }
        startCharmOverlay()
    }

    private fun startCharmOverlay() {
        val intent = Intent(this, CharmOverlayService::class.java).apply {
            action = CharmOverlayService.ACTION_SHOW
            putExtra(CharmOverlayService.EXTRA_CHARM_NAME, selectedCharmName)
            if (!selectedCharmUrl.startsWith("data:")) {
                putExtra(CharmOverlayService.EXTRA_CHARM_URL, selectedCharmUrl)
            }
            putExtra(CharmOverlayService.EXTRA_ROPE_URL, selectedRopeUrl)
            putExtra(CharmOverlayService.EXTRA_ROPE_PX, selectedRopeLengthDp)
            putExtra(CharmOverlayService.EXTRA_ROPE_WIDTH, selectedRopeWidthDp)
            putExtra(CharmOverlayService.EXTRA_CHARM_SIZE, selectedCharmSizePercent)
            putExtra(CharmOverlayService.EXTRA_HORIZ_PCT, selectedHorizPct)
            putExtra(CharmOverlayService.EXTRA_OPACITY, selectedOpacityPct)
            putExtra(CharmOverlayService.EXTRA_ELASTIC, selectedIsElastic)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(intent)
        } else {
            startService(intent)
        }
        toggleBtn.postDelayed({ updateToggleLabel() }, 250)
    }

    private fun stopCharmOverlay() {
        val intent = Intent(this, CharmOverlayService::class.java).apply {
            action = CharmOverlayService.ACTION_STOP
        }
        startService(intent)
        toggleBtn.postDelayed({ updateToggleLabel() }, 250)
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_OVERLAY && Settings.canDrawOverlays(this)) {
            startCharmOverlay()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    inner class HangifyBridge {
        @JavascriptInterface
        fun showOverlay(charmDataOrUrl: String, charmName: String) {
            if (charmName.isNotBlank()) selectedCharmName = charmName
            decodeAndCacheBitmap(charmDataOrUrl)
            runOnUiThread {
                selectedCharmUrl = charmDataOrUrl
                ensurePermissionAndStartOverlay()
            }
        }

        // Sync 1, 2, or 3 charms with exact per-charm (anchorX, anchorY, exitX, exitY) geometry
        @JavascriptInterface
        fun updateCharmsJson(json: String) {
            val mySeq = ++charmsSyncSeq
            thread {
                try {
                    val arr = JSONArray(json)
                    val slots = ArrayList<CharmOverlayService.CharmSlotData>()
                    val count = arr.length().coerceAtMost(3)
                    for (i in 0 until count) {
                        val obj = arr.optJSONObject(i) ?: continue
                        val name = obj.optString("name", "Hangify Charm")
                        val src = obj.optString("dataUrl", "")
                        if (src.isBlank()) continue
                        val bmp = decodeBitmapSync(src) ?: continue
                        val anchorX = obj.optDouble("anchorX", 0.5).toFloat().coerceIn(0f, 1f)
                        val anchorY = obj.optDouble("anchorY", 0.05).toFloat().coerceIn(0f, 0.9f)
                        val exitX = obj.optDouble("exitX", 0.5).toFloat().coerceIn(0f, 1f)
                        val exitY = obj.optDouble("exitY", 0.99).toFloat().coerceIn(0.1f, 1f)
                        slots.add(
                            CharmOverlayService.CharmSlotData(
                                name = name,
                                bitmap = bmp,
                                anchorX = anchorX,
                                anchorY = anchorY,
                                exitX = exitX,
                                exitY = exitY
                            )
                        )
                    }
                    if (mySeq != charmsSyncSeq || slots.isEmpty()) return@thread
                    CharmOverlayService.latestCharmSlots = slots
                    CharmOverlayService.latestCharmBitmap = slots[0].bitmap
                    selectedCharmName = if (slots.size > 1) "${slots.size} charms" else slots[0].name
                    CharmOverlayService.activeInstance?.updateCharmSlotsDirect(slots)
                } catch (_: Exception) {
                }
            }
        }

        // Fast zero-latency numeric update (NO service restart, NO dropped slider frames!)
        @JavascriptInterface
        fun updateConfig(
            ropeUrl: String,
            ropeLengthDp: Int,
            ropeWidthDp: Float,
            charmSizePercent: Int,
            horizPct: Float,
            opacityPct: Int,
            isElastic: Boolean
        ) {
            if (ropeUrl.isNotBlank()) selectedRopeUrl = ropeUrl
            selectedRopeLengthDp = ropeLengthDp.coerceIn(55, 380)
            selectedRopeWidthDp = ropeWidthDp.coerceIn(3f, 24f)
            selectedCharmSizePercent = charmSizePercent.coerceIn(60, 180)
            selectedHorizPct = horizPct.coerceIn(10f, 92f)
            selectedOpacityPct = opacityPct.coerceIn(20, 100)
            selectedIsElastic = isElastic
            CharmOverlayService.activeInstance?.updateConfigDirect(
                selectedRopeUrl,
                selectedRopeLengthDp,
                selectedRopeWidthDp,
                selectedCharmSizePercent,
                selectedHorizPct,
                selectedOpacityPct,
                selectedIsElastic
            )
        }

        @JavascriptInterface
        fun updateOverlay(
            charmDataOrUrl: String,
            charmName: String,
            ropeUrl: String,
            ropeLengthDp: Int,
            ropeWidthDp: Float,
            charmSizePercent: Int
        ) {
            decodeAndCacheBitmap(charmDataOrUrl)
            if (charmDataOrUrl.isNotBlank()) selectedCharmUrl = charmDataOrUrl
            if (charmName.isNotBlank()) selectedCharmName = charmName
            if (ropeUrl.isNotBlank()) selectedRopeUrl = ropeUrl
            selectedRopeLengthDp = ropeLengthDp.coerceIn(55, 380)
            selectedRopeWidthDp = ropeWidthDp.coerceIn(3f, 24f)
            selectedCharmSizePercent = charmSizePercent.coerceIn(60, 180)
            CharmOverlayService.activeInstance?.updateConfigDirect(
                selectedRopeUrl,
                selectedRopeLengthDp,
                selectedRopeWidthDp,
                selectedCharmSizePercent,
                selectedHorizPct,
                selectedOpacityPct,
                selectedIsElastic
            )
        }

        @JavascriptInterface
        fun hideOverlay() {
            runOnUiThread { stopCharmOverlay() }
        }

        @JavascriptInterface
        fun isOverlayRunning(): Boolean = CharmOverlayService.isRunning

        @JavascriptInterface
        fun hasOverlayPermission(): Boolean = Settings.canDrawOverlays(this@MainActivity)
    }
}
