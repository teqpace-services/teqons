package com.teqpace.teqons

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.security.MessageDigest

/** The Kotlin port must write exactly the SVG that packages/core/src/render.js writes. Plain JVM, no Android. */
class TeqonSvgTest {
    private val drawings by lazy { File("src/main/assets/teqons/icons.bin").inputStream().let(TeqonData::read) }

    // The same option sets as OPTION_SETS in build.mjs.
    private class Set(val primary: String = TeqonSvg.DEFAULT_PRIMARY, val secondary: String = TeqonSvg.DEFAULT_SECONDARY, val weight: Double = 2.0, val sharp: Boolean = false)
    private val sets = mapOf(
        "default" to Set(),
        "colours-thin-sharp" to Set("#123524", "#3FA34D", 1.5, true),
        "bold" to Set("#5B2A86", "#1E9FC2", 2.5),
    )

    private fun render(name: String, style: String, tile: Boolean, set: String): String {
        val s = sets.getValue(set)
        return TeqonSvg.render(drawings.getValue(name), style, s.primary, s.secondary, tile, s.weight, s.sharp, id = "t")
    }

    private fun fixture(name: String) = javaClass.classLoader!!.getResource("fixtures/$name")!!.readText()

    @Test fun readsEveryIcon() = assertTrue(drawings.size > 2500)

    @Test fun numbersPrintLikeJavaScript() {
        assertEquals("1.313", TeqonSvg.n(1.75 * 0.75)) // an exact tie rounds up, as toFixed does
        assertEquals("0.65", TeqonSvg.n(1.75 - 1.1))
        assertEquals("0.6499999999999999", TeqonSvg.js(1.75 - 1.1))
        assertEquals("1.2", TeqonSvg.js(1.75 - 0.55))
        assertEquals("0", TeqonSvg.n(-0.0001))
        assertEquals("-0.4", TeqonSvg.js(-0.4))
        assertEquals("2", TeqonSvg.js(2.0))
    }

    @Test fun sampleCasesMatchJavaScript() {
        var count = 0
        for (line in fixture("cases.tsv").lineSequence().filter { it.isNotEmpty() }) {
            val (name, style, tile, set, svg) = line.split('\t')
            assertEquals("$name $style tile=$tile $set", svg, render(name, style, tile == "1", set))
            count++
        }
        assertEquals(320, count)
    }

    @Test fun everyIconInEveryStyleMatchesJavaScript() {
        val failures = ArrayList<String>()
        for (line in fixture("digests.tsv").lineSequence().filter { it.isNotEmpty() }) {
            val (key, expected) = line.split('\t')
            val (set, style, tile) = key.split('/')
            val all = drawings.keys.joinToString("\n") { render(it, style, tile == "tile", set) }
            val got = MessageDigest.getInstance("SHA-256").digest(all.toByteArray()).joinToString("") { "%02x".format(it) }
            if (got != expected) failures.add(key)
        }
        assertEquals("styles whose output differs from JavaScript", emptyList<String>(), failures)
    }
}
