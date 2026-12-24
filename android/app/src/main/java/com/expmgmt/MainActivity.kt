package com.expmgmt

import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  /**
   * Android fades its splash screen out, over the same picture behind the app: the logo would
   * go and come back. Taken away at once, the change is not seen.
   */
  override fun onCreate(savedInstanceState: Bundle?) {
    opened = SystemClock.elapsedRealtime()
    super.onCreate(savedInstanceState)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
        splashScreen.setOnExitAnimationListener { it.remove() }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "ExpMgmt"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  /** Back on the first page leaves the app but keeps it in memory, as Android's own apps do. */
  override fun invokeDefaultOnBackPressed() {
    moveTaskToBack(true)
  }

  companion object {
    /** When the window was made, for PinModule.openFor(). */
    var opened = 0L
  }
}
