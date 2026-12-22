package com.teqpace.teqons

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.foundation.layout.Row
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The Compose function and the Drawable, drawn for real with Robolectric's native graphics. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class ViewsTest {
    @get:Rule val compose = createComposeRule()

    /** Lays out the Compose function (pictures of its output are checked in RenderTest). */
    @Test fun composeLaysOutTheIcon() {
        compose.setContent {
            Row {
                Teqon(Teqons.Wallet, Modifier.testTag("gel"), style = TeqonStyle.Gel, size = 48.dp, tile = true, contentDescription = "Wallet")
                Teqon("bank", Modifier.testTag("bank"), size = 40.dp, color = Color(0xFF123524), secondary = Color(0xFF3FA34D), weight = TeqonWeight.Bold)
                Teqon("no-such-icon", Modifier.testTag("none"), size = 32.dp)
            }
        }
        compose.onNodeWithContentDescription("Wallet").assertExists()
        compose.onNodeWithTag("gel").assertWidthIsEqualTo(48.dp).assertHeightIsEqualTo(48.dp)
        compose.onNodeWithTag("bank").assertWidthIsEqualTo(40.dp)
        compose.onNodeWithTag("none").assertWidthIsEqualTo(32.dp) // an unknown name keeps its space, empty
    }

    @Test fun drawableDrawsTheIcon() {
        val context = ApplicationProvider.getApplicationContext<android.content.Context>()
        val d = TeqonDrawable(context, Teqons.Wallet, TeqonOptions(style = TeqonStyle.Solid))
        val b = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888)
        d.setBounds(0, 0, 64, 64)
        d.draw(Canvas(b))
        var n = 0
        for (y in 0 until 64) for (x in 0 until 64) if ((b.getPixel(x, y) ushr 24) > 16) n++
        assertTrue("ink $n", n > 64 * 64 / 4)
    }
}
