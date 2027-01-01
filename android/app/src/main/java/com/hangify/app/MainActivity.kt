package com.hangify.app

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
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
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private val APP_URL = "https://dainty-lightskyblue-gull-75.hostingersite.com/?app=true"
    private val REQ_OVERLAY = 9001

    private lateinit var webView: WebView
    private lateinit var toggleBtn: Button
    private var selectedCharmName = "Nazar Evil Eye"
    private var selectedCharmUrl = "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/evil-eye.png"

    private val builtInCharms = listOf(
        "Nazar Evil Eye" to "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/evil-eye.png",
        "Hamsa Hand" to "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/hamsa.png",
        "Spider-Man" to "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/spider-man.png",
        "Hulk Fist" to "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/hulk-fist.png",
        "Nimbu-Mirchi" to "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/nimbu-mirchi.png",
        "Ghanta Bell" to "https://dainty-lightskyblue-gull-75.hostingersite.com/charms/ghanta.png"
    )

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

        // Bottom floating native bar to Hang / Switch Charm over other Android apps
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

        val pickBtn = Button(this).apply {
            text = "Charm"
            isAllCaps = false
            textSize = 12f
            setTextColor(Color.parseColor("#EDEFF5"))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#232A3B"))
                cornerRadius = 999f
            }
            setPadding((14 * density).toInt(), (6 * density).toInt(), (14 * density).toInt(), (6 * density).toInt())
            setOnClickListener { showCharmPicker() }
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
            setPadding((16 * density).toInt(), (6 * density).toInt(), (16 * density).toInt(), (6 * density).toInt())
            setOnClickListener {
                if (CharmOverlayService.isRunning) {
                    stopCharmOverlay()
                } else {
                    ensurePermissionAndStartOverlay()
                }
            }
        }

        val spacer = LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            (38 * density).toInt()
        ).apply { marginEnd = (6 * density).toInt() }
        bar.addView(pickBtn, spacer)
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

    private fun showCharmPicker() {
        val names = builtInCharms.map { it.first }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("Choose Floating Charm")
            .setItems(names) { _, which ->
                val (name, url) = builtInCharms[which]
                selectedCharmName = name
                selectedCharmUrl = url
                Toast.makeText(this, "Selected: $name", Toast.LENGTH_SHORT).show()
                if (CharmOverlayService.isRunning) {
                    startCharmOverlay(url, name)
                } else {
                    ensurePermissionAndStartOverlay()
                }
            }
            .show()
    }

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
        startCharmOverlay(selectedCharmUrl, selectedCharmName)
    }

    private fun startCharmOverlay(charmUrl: String, charmName: String) {
        val intent = Intent(this, CharmOverlayService::class.java).apply {
            action = CharmOverlayService.ACTION_SHOW
            putExtra(CharmOverlayService.EXTRA_CHARM_URL, charmUrl)
            putExtra(CharmOverlayService.EXTRA_CHARM_NAME, charmName)
            putExtra(CharmOverlayService.EXTRA_ROPE_PX, 130)
            putExtra(CharmOverlayService.EXTRA_X_OFFSET, 110)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(intent)
        } else {
            startService(intent)
        }
        Toast.makeText(this, "$charmName is hanging over your screen!", Toast.LENGTH_SHORT).show()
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
            startCharmOverlay(selectedCharmUrl, selectedCharmName)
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
        fun showOverlay(charmUrl: String, charmName: String) {
            runOnUiThread {
                selectedCharmUrl = charmUrl
                selectedCharmName = charmName
                ensurePermissionAndStartOverlay()
            }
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
