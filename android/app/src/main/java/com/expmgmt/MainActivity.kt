package com.expmgmt

import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    opened = SystemClock.elapsedRealtime()
    super.onCreate(savedInstanceState)
    if (savedInstanceState == null) Notices.remember(intent)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
        splashScreen.setOnExitAnimationListener { it.remove() }
  }

  override fun onNewIntent(intent: Intent) {
    Notices.remember(intent)
    super.onNewIntent(intent)
  }

  override fun getMainComponentName(): String = "ExpMgmt"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun invokeDefaultOnBackPressed() {
    moveTaskToBack(true)
  }

  companion object {
    var opened = 0L
  }
}
