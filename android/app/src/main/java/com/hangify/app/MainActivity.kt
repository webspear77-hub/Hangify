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
import android.webkit.ValueCallback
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

    private val APP_URL = "https://hangify.co.in/?app=true"
    private val REQ_OVERLAY = 9001
    private val REQ_FILE_CHOOSER = 9002

    private lateinit var webView: WebView
    private lateinit var toggleBtn: Button
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var selectedCharmName = "Hangify Charm"
    private var selectedCharmUrl = ""
    private var selectedRopeUrl = "https://hangify.co.in/ropes/thread.png"
    private var selectedRopeLengthDp = 125
    private var selectedRopeWidthDp = 8.5f
    private var selectedCharmSizePercent = 145
    private var selectedHorizPct = 82f
    private var selectedOpacityPct = 100
    private var selectedIsElastic = false
    private var selectedSoundVolume = CharmSoundEngine.DEFAULT_VOLUME_PCT
    private var exitedViaBack = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        selectedSoundVolume = getSharedPreferences(CharmSoundEngine.PREFS_NAME, MODE_PRIVATE)
            .getInt(CharmSoundEngine.KEY_SOUND_VOLUME, CharmSoundEngine.DEFAULT_VOLUME_PCT)
            .coerceIn(0, 100)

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
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    webView: WebView?,
                    callback: ValueCallback<Array<Uri>>?,
                    params: FileChooserParams?
                ): Boolean {
                    filePathCallback?.onReceiveValue(null)
                    filePathCallback = callback
                    return try {
                        val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "image/*"
                        }
                        val chooser = Intent.createChooser(intent, "Choose charm image")
                        @Suppress("DEPRECATION")
                        startActivityForResult(chooser, REQ_FILE_CHOOSER)
                        true
                    } catch (_: Exception) {
                        filePathCallback?.onReceiveValue(null)
                        filePathCallback = null
                        false
                    }
                }
            }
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
            if (CharmOverlayService.latestCharmSlots.isEmpty()) {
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
            putExtra(CharmOverlayService.EXTRA_SOUND_VOLUME, selectedSoundVolume)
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
        if (requestCode == REQ_FILE_CHOOSER) {
            val cb = filePathCallback
            filePathCallback = null
            if (cb != null) {
                val results: Array<Uri>? = when {
                    resultCode != RESULT_OK || data == null -> null
                    data.clipData != null && data.clipData!!.itemCount > 0 -> {
                        Array(data.clipData!!.itemCount) { i -> data.clipData!!.getItemAt(i).uri }
                    }
                    else -> WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                        ?: data.data?.let { arrayOf(it) }
                }
                cb.onReceiveValue(results)
            }
            return
        }
        if (requestCode == REQ_OVERLAY && Settings.canDrawOverlays(this)) {
            startCharmOverlay()
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (exitedViaBack || !(webView.url ?: "").contains("app=true")) {
            exitedViaBack = false
            webView.clearHistory()
            webView.loadUrl(APP_URL)
        }
    }

    override fun onStart() {
        super.onStart()
        if (exitedViaBack) {
            exitedViaBack = false
            webView.clearHistory()
            webView.loadUrl(APP_URL)
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            // Ensure reopening Hangify always lands directly on the App, never stuck on the website
            exitedViaBack = true
            if (!(webView.url ?: "").contains("app=true")) {
                webView.clearHistory()
                webView.loadUrl(APP_URL)
            }
            @Suppress("DEPRECATION")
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

        private fun parseColorSafe(hex: String?, fallback: Int): Int {
            if (hex.isNullOrBlank()) return fallback
            return try {
                Color.parseColor(hex)
            } catch (_: Exception) {
                fallback
            }
        }

        private fun parseClockHand(obj: org.json.JSONObject?): CharmOverlayService.ClockHandData? {
            if (obj == null) return null
            return CharmOverlayService.ClockHandData(
                len = obj.optDouble("len", 0.5).toFloat(),
                tail = obj.optDouble("tail", 0.1).toFloat(),
                width = obj.optDouble("width", 0.04).toFloat(),
                color = parseColorSafe(obj.optString("color", "#000000"), Color.BLACK)
            )
        }

        private fun parseClockFace(obj: org.json.JSONObject?): CharmOverlayService.ClockFaceData? {
            if (obj == null) return null
            val vbW = obj.optDouble("vbWidth", 0.0).toFloat()
            val vbH = obj.optDouble("vbHeight", 0.0).toFloat()
            val r = obj.optDouble("r", 0.0).toFloat()
            if (vbW <= 0f || vbH <= 0f || r <= 0f) return null
            val hour = parseClockHand(obj.optJSONObject("hour")) ?: return null
            val minute = parseClockHand(obj.optJSONObject("minute")) ?: return null
            val second = parseClockHand(obj.optJSONObject("second"))
            val hubObj = obj.optJSONObject("hub")
            val hubR = hubObj?.optDouble("r", 0.05)?.toFloat() ?: 0.05f
            val hubColor = parseColorSafe(hubObj?.optString("color", "#000000"), Color.BLACK)
            return CharmOverlayService.ClockFaceData(
                vbWidth = vbW,
                vbHeight = vbH,
                cx = obj.optDouble("cx", (vbW / 2f).toDouble()).toFloat(),
                cy = obj.optDouble("cy", (vbH / 2f).toDouble()).toFloat(),
                r = r,
                hour = hour,
                minute = minute,
                second = second,
                hubR = hubR,
                hubColor = hubColor
            )
        }

        // Sync 1, 2, or 3 charms with exact per-charm (anchorX, anchorY, exitX, exitY) & live clockFace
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
                        val clockFace = parseClockFace(obj.optJSONObject("clockFace"))
                        slots.add(
                            CharmOverlayService.CharmSlotData(
                                name = name,
                                bitmap = bmp,
                                anchorX = anchorX,
                                anchorY = anchorY,
                                exitX = exitX,
                                exitY = exitY,
                                clockFace = clockFace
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

        @JavascriptInterface
        fun supportsLiveClock(): Boolean = true

        @JavascriptInterface
        fun setSoundVolume(volumePct: Int) {
            val clamped = volumePct.coerceIn(0, 100)
            selectedSoundVolume = clamped
            getSharedPreferences(CharmSoundEngine.PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putInt(CharmSoundEngine.KEY_SOUND_VOLUME, clamped)
                .apply()
            CharmOverlayService.activeInstance?.updateSoundVolumeDirect(clamped)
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
            selectedCharmSizePercent = charmSizePercent.coerceIn(60, 300)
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
            selectedCharmSizePercent = charmSizePercent.coerceIn(60, 300)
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
