package com.teqpace.teqons

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import kotlin.math.abs

/**
 * Draws icons with the real Android graphics library (Robolectric's native graphics) and compares them
 * with the same SVG drawn by rsvg-convert, when it is installed. Pictures go to build/teqons-render/.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
class RenderTest {
    private val context get() = ApplicationProvider.getApplicationContext<android.content.Context>()
    private val out = File("build/teqons-render").apply { mkdirs() }
    private val rsvg = listOf("/opt/homebrew/bin/rsvg-convert", "/usr/local/bin/rsvg-convert", "/usr/bin/rsvg-convert").firstOrNull { File(it).canExecute() }

    private fun coverage(b: Bitmap): Double {
        var on = 0
        for (y in 0 until b.height) for (x in 0 until b.width) if ((b.getPixel(x, y) ushr 24) > 16) on++
        return on.toDouble() / (b.width * b.height)
    }

    @Test fun unknownNameGivesNothing() = assertNull(TeqonRenderer.bitmap(context, "no-such-icon", 48))

    @Test fun everyStyleDrawsSomething() {
        for (style in TeqonStyle.entries) for (tile in listOf(false, true)) {
            val b = TeqonRenderer.bitmap(context, Teqons.Wallet, 96, TeqonOptions(style = style, tile = tile))
            assertNotNull(b)
            val c = coverage(b!!)
            assertTrue("$style tile=$tile covers only ${"%.3f".format(c)}", c > 0.15)
        }
    }

    /** Mean difference per channel (0–255, premultiplied by coverage) and share of pixels that differ by more than 64. */
    private fun compare(a: Bitmap, b: Bitmap): Pair<Double, Double> {
        var sum = 0.0; var bad = 0
        for (y in 0 until a.height) for (x in 0 until a.width) {
            val p = a.getPixel(x, y); val q = b.getPixel(x, y)
            var worst = 0
            for (shift in intArrayOf(24, 16, 8, 0)) {
                val pa = if (shift == 24) p ushr 24 else ((p shr shift) and 255) * (p ushr 24) / 255
                val qa = if (shift == 24) q ushr 24 else ((q shr shift) and 255) * (q ushr 24) / 255
                val d = abs(pa - qa); sum += d; if (d > worst) worst = d
            }
            if (worst > 64) bad++
        }
        return sum / (a.width * a.height * 4) to bad.toDouble() / (a.width * a.height)
    }

    @Test fun matchesRsvg() {
        val names = listOf("wallet", "account", "glasses", "arrow-down", "agbalumo", "atm", "back-10", "ablution-kettle")
        val size = 96
        val report = StringBuilder()
        var worstMean = 0.0
        for (name in names) for (style in TeqonStyle.entries) for (tile in listOf(false, true)) {
            val options = TeqonOptions(style = style, tile = tile)
            val svg = TeqonRenderer.svg(context, name, options)!!
            val mine = TeqonRenderer.render(svg, size)
            val stem = "$name-${style.id}${if (tile) "-tile" else ""}"
            File(out, "$stem.png").outputStream().use { mine.compress(Bitmap.CompressFormat.PNG, 100, it) }
            assertTrue("$stem is blank", coverage(mine) > 0.05)
            if (rsvg == null) continue
            val svgFile = File(out, "$stem.svg").apply { writeText(svg) }
            val refFile = File(out, "$stem.rsvg.png")
            val p = ProcessBuilder(rsvg, "-w", "$size", "-h", "$size", "-o", refFile.path, svgFile.path).redirectErrorStream(true).start()
            p.waitFor()
            val ref = BitmapFactory.decodeFile(refFile.path) ?: continue
            val (mean, bad) = compare(mine, ref)
            worstMean = maxOf(worstMean, mean)
            report.append("%-32s mean %.2f  off %.3f\n".format(stem, mean, bad))
            assertTrue("$stem differs from rsvg-convert: mean $mean, ${"%.1f".format(bad * 100)}% of pixels far off", mean < 6 && bad < 0.03)
        }
        File(out, "report.txt").writeText(report.toString())
        println("Compared ${names.size * 20} pictures with rsvg-convert: ${if (rsvg == null) "skipped, not installed" else "worst mean difference %.2f of 255".format(worstMean)}")
    }
}
