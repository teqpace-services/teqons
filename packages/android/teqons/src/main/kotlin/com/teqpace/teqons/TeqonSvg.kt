package com.teqpace.teqons

import java.math.BigDecimal
import java.math.MathContext
import java.math.RoundingMode
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

/**
 * A line-for-line port of packages/core/src/render.js: turns one drawing into an SVG string in any style.
 * The tests check that it gives exactly the same text as the JavaScript renderer. Change both together.
 */
object TeqonSvg {
    const val DEFAULT_PRIMARY = "#011B33" // Teqpace navy
    const val DEFAULT_SECONDARY = "#FF7A5C" // Teqpace coral
    val STYLES = listOf("line", "mono", "solid", "duo", "duo-outline", "sticker", "sticker-duo", "aurora", "frost", "gel")

    private const val W = 1.75
    private val PAL = mapOf(
        'r' to "#E23A41", 'o' to "#FF8A1F", 'y' to "#FFB81C", 'g' to "#34A866", 't' to "#1E9FC2", 'b' to "#3B7BEA",
        'v' to "#7B61E0", 'p' to "#F0588F", 'w' to "#C07A3E", 'c' to "#FFF0C7", 'k' to "#BFE0F5", 's' to "#B4C3D3",
        'h' to "#ffffff", 'd' to "#4A5F78",
    )
    private val TINTS = mapOf('p' to "#FCE1EA", 'o' to "#FFE8D1", 'y' to "#FFF3C4", 'g' to "#DDF3E6", 'k' to "#DCEEF6", 'v' to "#EDE6F7")
    private const val BLOB = "M12 -.9C18.500 -1.300 24.300 3.900 24.900 11.500C25.300 18.800 19.500 24.500 12 24.900C4.800 25.200 -.6 19.500 -.9 12.300C-1.100 4.800 4.800 -.6 12 -.9Z"
    private const val ALL = "x=\"-1\" y=\"-1\" width=\"26\" height=\"26\""
    private const val DIAGONAL = "x1=\"4\" y1=\"2\" x2=\"20\" y2=\"22\""

    private val STROKE_WIDTH = Regex("stroke-width=\"([\\d.]+)\"")
    private val DATA_SOLID = Regex("data-solid=\"\\d\"")
    private val OPACITY = Regex(" ?opacity=\"[^\"]*\"")
    private val PLAIN_PARTS = Regex("<(path|circle)(?![^>]*data-solid)[^>]*/>")

    // ---- numbers, printed the way JavaScript prints them ----
    /** `String(v)` in JavaScript. */
    fun js(v: Double): String {
        if (v == 0.0) return "0"
        if (v == floor(v) && abs(v) < 1e15) return v.toLong().toString()
        val exact = BigDecimal(v)
        for (p in 1..17) {
            val r = exact.round(MathContext(p, RoundingMode.HALF_EVEN))
            if (r.toDouble() == v) return r.stripTrailingZeros().toPlainString()
        }
        return exact.toPlainString()
    }

    /** `+v.toFixed(3)` printed. */
    fun n(v: Double): String {
        val r = BigDecimal(v).setScale(3, RoundingMode.HALF_UP)
        return if (r.signum() == 0) "0" else r.stripTrailingZeros().toPlainString()
    }

    // ---- colour ----
    private fun hexToRgb(hex: String): IntArray? {
        val s = hex.trim()
        if (!s.startsWith("#")) return null
        val h = s.substring(1)
        if ((h.length != 3 && h.length != 6) || h.any { Character.digit(it, 16) < 0 }) return null
        val full = if (h.length == 3) h.map { "$it$it" }.joinToString("") else h
        val v = full.toInt(16)
        return intArrayOf((v shr 16) and 255, (v shr 8) and 255, v and 255)
    }

    private fun jsRound(v: Double) = floor(v + 0.5)
    private fun toHex(rgb: DoubleArray) = "#" + rgb.joinToString("") {
        max(0.0, min(255.0, jsRound(it))).toInt().toString(16).padStart(2, '0')
    }

    fun mix(colour: String, other: String, t: Double): String {
        val a = hexToRgb(colour) ?: error("Teqons colours must be #rgb or #rrggbb, not $colour")
        val b = hexToRgb(other) ?: error("Teqons colours must be #rgb or #rrggbb, not $other")
        return toHex(DoubleArray(3) { a[it] + (b[it] - a[it]) * t })
    }

    private fun toHsl(c: IntArray): DoubleArray {
        val r = c[0] / 255.0
        val g = c[1] / 255.0
        val b = c[2] / 255.0
        val x = max(r, max(g, b))
        val n = min(r, min(g, b))
        val d = x - n
        val l = (x + n) / 2
        if (d == 0.0) return doubleArrayOf(0.0, 0.0, l)
        val h = if (x == r) ((g - b) / d + 6) % 6 else if (x == g) (b - r) / d + 2 else (r - g) / d + 4
        return doubleArrayOf(h * 60, d / (1 - abs(2 * l - 1)), l)
    }

    private fun fromHsl(h: Double, s: Double, l: Double): String {
        fun f(n: Double): Double {
            val k = (n + (((h % 360) + 360) % 360) / 30) % 12
            return 255 * (l - s * min(l, 1 - l) * max(-1.0, min(k - 3, min(9 - k, 1.0))))
        }
        return toHex(doubleArrayOf(f(0.0), f(8.0), f(4.0)))
    }

    private fun clamp(v: Double) = max(0.0, min(1.0, v))

    private fun tone(colour: String, base: String, shade: String, lightest: Double = 1.0, vivid: Double = 1.0): String {
        val c = hexToRgb(colour) ?: error("Teqons colours must be #rgb or #rrggbb, not $colour")
        val b = toHsl(hexToRgb(base)!!)
        val s = toHsl(hexToRgb(shade)!!)
        val h = toHsl(c)
        return fromHsl(h[0] + s[0] - b[0], clamp(h[1].pow(vivid) * (s[1] / b[1])), min(lightest, clamp(s[2] + (h[2] - b[2]) * 0.4)))
    }

    // ---- SVG pieces ----
    private class Stop(val offset: Double, val colour: String, val opacity: Double? = null)

    private fun grad(id: String, stops: List<Stop>, v: String = DIAGONAL) =
        "<linearGradient id=\"$id\" gradientUnits=\"userSpaceOnUse\" $v>" +
            stops.joinToString("") { "<stop offset=\"${js(it.offset)}\" stop-color=\"${it.colour}\"${if (it.opacity == null) "" else " stop-opacity=\"${js(it.opacity)}\""}/>" } +
            "</linearGradient>"

    private fun mask(id: String, inner: String) = "<mask id=\"$id\" maskUnits=\"userSpaceOnUse\" $ALL>$inner</mask>"
    private fun blur(id: String, s: Double) = "<filter id=\"$id\" filterUnits=\"userSpaceOnUse\" $ALL><feGaussianBlur stdDeviation=\"${js(s)}\"/></filter>"
    private fun drop(id: String, dy: Double, s: Double, c: String, a: Double) =
        "<filter id=\"$id\" filterUnits=\"userSpaceOnUse\" $ALL><feDropShadow dx=\"0\" dy=\"${js(dy)}\" stdDeviation=\"${js(s)}\" flood-color=\"$c\" flood-opacity=\"${js(a)}\"/></filter>"
    private fun paint(fill: String, m: String) = "<rect $ALL fill=\"$fill\" mask=\"url(#$m)\"/>"
    private fun esc(s: String) = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")

    /**
     * Draws [d] as an SVG string, exactly as `renderTeqon(d, options)` does in packages/core.
     * Colours must be `#rgb` or `#rrggbb`. [weight] is the line weight: 1.5 thin, 2 regular, 2.5 bold.
     */
    fun render(
        d: TeqonDrawing,
        style: String = "line",
        primary: String = DEFAULT_PRIMARY,
        secondary: String = DEFAULT_SECONDARY,
        tile: Boolean = false,
        weight: Double = 2.0,
        sharp: Boolean = false,
        id: String = "tq",
        size: String = "24",
        title: String? = null,
    ): String {
        var style = style
        var tile = tile
        if (style == "badge") { style = "line"; tile = true }
        style = when (style) { "3d", "soft3d" -> "gel"; "duotone", "puffy" -> "line"; else -> style }
        if (style !in STYLES) style = "line"

        val k = (if (weight > 0) weight else 2.0) / 2
        val ends = if (sharp) "stroke-linecap=\"square\" stroke-linejoin=\"miter\"" else "stroke-linecap=\"round\" stroke-linejoin=\"round\""
        val P = esc(primary)
        val S = esc(secondary)
        val id = esc(id)
        fun p(shade: String) = tone(P, DEFAULT_PRIMARY, shade)
        fun s(shade: String) = tone(S, DEFAULT_SECONDARY, shade, 1.0, 0.65)

        fun scaled(m: String) = if (k == 1.0) m else STROKE_WIDTH.replace(m) { "stroke-width=\"${n(it.groupValues[1].toDouble() * k)}\"" }
        fun ln(m: String, c: String, w: Double = W) =
            if (m.isEmpty()) "" else "<g fill=\"none\" stroke=\"$c\" stroke-width=\"${n(w * k)}\" $ends>${DATA_SOLID.replace(scaled(m)) { "fill=\"$c\"" }}</g>"
        val aw = d.a ?: if (d.t) d.w ?: 2.1 else W
        fun shape(c: String, w: Double) = if (d.w != null)
            "<path d=\"${d.l}\" fill=\"none\" stroke=\"$c\" stroke-width=\"${n(d.w * k + w - W)}\" $ends/>"
        else "<path d=\"${d.b}\" fill=\"$c\" stroke=\"$c\" stroke-width=\"${js(w)}\" stroke-linejoin=\"${if (sharp) "miter" else "round"}\"/>"
        val cut = d.c ?: ""
        fun body(extra: String = "") = mask(id, shape("#fff", W) + cut + extra)
        fun outer(c: String) = ln(d.o, c, aw)
        fun inner(c: String = "#fff") = if (d.m && d.i.isNotEmpty()) "<g mask=\"url(#$id)\">${ln(d.i, c)}</g>" else ln(d.i, c)
        fun stack(under: String, over: String, top: String) = if (d.k) over + under + top else under + top + over

        var defs = ""
        var art: String
        when {
            style == "line" || style == "mono" -> {
                val accent = if (style == "mono") P else S
                val cuts = d.m && cut.isNotEmpty()
                val main = "<path d=\"${d.l?.ifEmpty { null } ?: d.b}\" fill=\"none\" stroke=\"$P\" stroke-width=\"${n(W * k)}\" $ends${if (cuts) " mask=\"url(#$id)\"" else ""}/>"
                val acc = ln((d.lo ?: d.o).replace("data-solid=\"1\"", ""), accent)
                val det = ln(d.li ?: d.i, accent)
                if (cuts) defs = mask(id, "<rect $ALL fill=\"#fff\"/>${d.lc?.ifEmpty { null } ?: cut}")
                art = if (d.k) acc + main + det else main + (if (cuts && det.isNotEmpty()) "<g mask=\"url(#$id)\">$det</g>" else det) + acc
            }
            style == "solid" -> {
                defs = body(); art = stack(paint(P, id), outer(S), inner())
            }
            style == "duo" -> {
                defs = body(); art = stack(paint(tone(P, DEFAULT_PRIMARY, "#C9D3E0", 0.834), id), outer(S), inner(S))
            }
            style == "duo-outline" || style == "sticker" || style == "sticker-duo" -> {
                val xs = d.x ?: "tohk"
                val xb = xs[0]; val xa = xs[1]; val xi = xs[2]; val xt = xs[3]; val xm = xs.getOrNull(4)
                fun pick(c: Char?) = PAL[c] ?: P
                val full = style == "sticker"
                fun part(m: String, c: String, g: Double) = ln(
                    STROKE_WIDTH.replace(OPACITY.replace(m, "")) { "stroke-width=\"${n(it.groupValues[1].toDouble() + g / k)}\"" },
                    c, aw + g / k,
                )
                fun round(c: String, g: Double) = if (d.w != null)
                    "<path d=\"${d.l}\" fill=\"none\" stroke=\"$c\" stroke-width=\"${n(d.w * k + g)}\" $ends/>"
                else "<path d=\"${d.b}\" fill=\"$c\" stroke=\"$c\" stroke-width=\"${n(W + g)}\" $ends/>"
                if (style == "duo-outline") {
                    val tint = TINTS[xt] ?: "undefined"
                    val cuts = d.m && cut.isNotEmpty()
                    val solids = PLAIN_PARTS.replace(d.o, "")
                    if (cuts) defs = mask(id, "<rect $ALL fill=\"#fff\"/>${d.lc?.ifEmpty { null } ?: cut}")
                    val main = "<g${if (cuts) " mask=\"url(#$id)\"" else ""}>${if (d.b.isNotEmpty() && d.w == null) "<path d=\"${d.b}\" fill=\"$tint\"/>" else ""}" +
                        "<path d=\"${d.l?.ifEmpty { null } ?: d.b}\" fill=\"none\" stroke=\"$P\" stroke-width=\"${n(1.55 * k)}\" $ends/></g>"
                    val acc = (if (solids.contains("data-solid")) part(solids, P, 0.0) else "") +
                        part(d.o, S, -0.3).replace(" fill=\"$S\"", " fill=\"$S\" stroke=\"none\"")
                    val det = ln(d.li ?: d.i, P, 1.5)
                    art = "${if (tile) "" else "<path d=\"$BLOB\" fill=\"$tint\"/>"}<g transform=\"translate(12 12) scale(${if (tile) "1" else "0.8"}) translate(-12 -12)\">" +
                        "${stack(main, acc, if (cuts && det.isNotEmpty()) "<g mask=\"url(#$id)\">$det</g>" else det)}</g>"
                } else {
                    val line = 1.5 * k
                    val rim = line + 2.5
                    fun sil(c: String) = round(c, rim) + part(d.o, c, rim)
                    fun piece(m: String, c: String) = part(m, P, line) + part(m, c, -0.1)
                    val cutAt = if (xm != null && d.y != null) d.y else 0
                    val acc = if (full) (if (cutAt != 0) piece(d.o.substring(0, cutAt), pick(xa)) else "") + piece(d.o.substring(cutAt), pick(xm ?: xa))
                    else piece(d.o, s("#FF7A5C"))
                    defs = mask(id, round("#fff", -0.1) + "<g transform=\"translate(-1.1 -1.3)\">${round("#000", -0.1)}</g>")
                    val main = round(P, line) + round(if (full) pick(xb) else p("#DCE6F1"), -0.1) + "<g opacity=\".16\">${paint(P, id)}</g>"
                    val crack = if (cut.isNotEmpty() && d.o.isEmpty()) "<g mask=\"url(#${id}c)\">${cut.replace("#000", P)}</g>" else ""
                    if (crack.isNotEmpty()) defs += mask("${id}c", round("#fff", 0.0))
                    val det = ln(d.i, if (full) pick(xi) else P) + crack
                    art = "<g transform=\"translate(12 12) scale(${if (tile) "0.98" else "0.81"}) rotate(-5) translate(-12 -12)\"><g transform=\"translate(.7 1.1)\"><g opacity=\".18\">${sil(P)}</g></g>${sil("#fff")}${stack(main, acc, det)}</g>"
                }
            }
            style == "aurora" -> {
                val u = if (tile) "#fff" else "url(#${id}g)"
                defs = body(if (d.t && !d.g) ln(d.o, "#000", aw + (if (d.w != null) 1.5 else 0.8)) else "")
                if (!tile) defs += grad("${id}g", listOf(Stop(0.0, s("#FF6F55")), Stop(0.5, s("#8B5CF6")), Stop(1.0, s("#22B8FF"))))
                art = stack(paint(u, id), outer(u), inner(if (tile) s("#8B5CF6") else "#fff"))
            }
            style == "frost" -> {
                val deep = p("#2E5C92")
                val warm = grad("${id}b", listOf(Stop(0.0, s("#FF9A82")), Stop(1.0, s("#F5623F"))))
                if (d.t) {
                    defs = body() + mask("${id}r", "<rect $ALL fill=\"#fff\"/>${shape("#000", W - 0.55)}") + warm +
                        grad("${id}g", listOf(Stop(0.0, p("#A9C8EA"), 0.8), Stop(1.0, deep, 0.88))) + grad("${id}h", listOf(Stop(0.0, "#fff", 0.85), Stop(1.0, "#fff", 0.1)))
                    art = "<g mask=\"url(#$id)\"><rect $ALL fill=\"url(#${id}g)\"/>${paint("url(#${id}h)", "${id}r")}</g><g opacity=\".88\">${outer("url(#${id}b)")}</g>"
                } else {
                    val f = d.f ?: listOf("17.2", "7", "5.9")
                    val disc = "<circle cx=\"${f[0]}\" cy=\"${f[1]}\" r=\"${f[2]}\" fill=\"url(#${id}b)\"/>"
                    val acc = outer(deep)
                    defs = body() + mask("${id}e", shape("#fff", W) + cut + shape("#000", W - 1.1)) + warm +
                        grad("${id}g", listOf(Stop(0.0, p("#8FB4DC"), 0.62), Stop(1.0, deep, 0.78))) + grad("${id}w", listOf(Stop(0.0, "#fff", 0.9), Stop(1.0, "#fff", 0.15))) + blur("${id}s", 1.5)
                    art = "$disc${if (d.k) acc else ""}<g mask=\"url(#$id)\"><rect $ALL fill=\"${p("#EAF1F9")}\"/><g filter=\"url(#${id}s)\">$disc</g><rect $ALL fill=\"url(#${id}g)\"/></g>" +
                        "${paint("url(#${id}w)", "${id}e")}${inner()}${if (d.k) "" else acc}"
                }
            }
            d.t -> { // gel, thin sign
                val q = if (d.w != null) 1.25 else 1.0
                val shine = n(0.7 * q * k)
                defs = body() + grad("${id}g", listOf(Stop(0.0, s("#FF9E85")), Stop(0.5, s("#FF7253")), Stop(1.0, s("#D9482A")))) +
                    grad("${id}n", if (tile) listOf(Stop(0.0, p("#E3EEFA")), Stop(1.0, p("#8FB4DC"))) else listOf(Stop(0.0, p("#3F74AE")), Stop(1.0, p("#0B2C50")))) +
                    drop("${id}s", 0.7, 0.6, p("#0B1526"), 0.35) + blur("${id}b", 0.28)
                art = "<g filter=\"url(#${id}s)\">${paint("url(#${id}g)", id)}</g>" +
                    "<g mask=\"url(#$id)\"><g filter=\"url(#${id}b)\"><path d=\"${d.l}\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".75\" stroke-width=\"$shine\" $ends transform=\"translate(${n(-0.45 * q)} ${n(-0.45 * q)})\"/></g></g>" +
                    "<g filter=\"url(#${id}s)\">${ln(d.o, "url(#${id}n)", if (d.w != null) aw else 2.3)}</g>" +
                    "<g opacity=\".5\" transform=\"translate(${if (d.w != null) "-0.4" else "0"} -.5)\" filter=\"url(#${id}b)\">${ln(d.o, "#fff", 0.5 * q)}</g>"
            }
            else -> { // gel
                fun edge(c: String, w: Double, at: String) =
                    "<path d=\"${d.b}\" fill=\"none\" stroke=\"$c\" stroke-width=\"${js(w)}\" stroke-linejoin=\"round\" transform=\"translate($at)\" filter=\"url(#${id}b)\"/>"
                val acc = outer("url(#${id}n)")
                val dark = s("#86240F")
                defs = body() + grad("${id}g", listOf(Stop(0.0, s("#FFB7A3")), Stop(0.45, s("#FF7253")), Stop(1.0, s("#DB4B2B")))) +
                    grad("${id}n", if (tile) listOf(Stop(0.0, p("#E3EEFA")), Stop(1.0, p("#8FB4DC"))) else listOf(Stop(0.0, p("#5E8FC4")), Stop(1.0, p("#0B2C50")))) +
                    grad("${id}h", listOf(Stop(0.0, "#fff", 0.8), Stop(1.0, "#fff", 0.0)), "x1=\"12\" y1=\"3\" x2=\"12\" y2=\"14\"") +
                    blur("${id}b", 0.65) + drop("${id}s", 1.2, 1.0, s("#DB4B2B"), 0.38) + drop("${id}d", 0.5, 0.35, dark, 0.55) +
                    (if (cut.isNotEmpty()) mask("${id}k", "<rect $ALL fill=\"#fff\"/>$cut") else "")
                art = "${if (d.k) acc else ""}<g${if (cut.isNotEmpty()) " mask=\"url(#${id}k)\"" else ""}><g filter=\"url(#${id}s)\">${paint("url(#${id}g)", id)}</g></g>" +
                    "<g mask=\"url(#$id)\">${edge("$dark\" stroke-opacity=\".533", 2.6, "-.3 -.8")}${edge("url(#${id}h)", 2.4, ".3 .7")}</g>" +
                    "${if (d.i.isNotEmpty()) "<g filter=\"url(#${id}d)\">${inner()}</g>" else ""}${if (d.k) "" else acc}"
            }
        }

        val a11y = if (title != null) "role=\"img\"" else "aria-hidden=\"true\""
        fun svg(box: String, dd: String, inside: String) =
            "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"${esc(size)}\" height=\"${esc(size)}\" viewBox=\"$box\" $a11y>" +
                "${if (title != null) "<title>${esc(title)}</title>" else ""}${if (dd.isNotEmpty()) "<defs>$dd</defs>" else ""}$inside</svg>"
        if (!tile) return svg("-1 -1 26 26", defs, art)

        // Tile: a 32-unit canvas with the icon in the middle.
        val rx = if (sharp) 7 else 10
        val back = "<rect width=\"32\" height=\"32\" rx=\"$rx\" fill=\""
        val t = "url(#${id}t)"
        val corner = "x1=\"2\" y1=\"0\" x2=\"30\" y2=\"32\""
        val sheen = "<rect x=\".75\" y=\".75\" width=\"30.5\" height=\"14\" rx=\"${rx - 1}\" fill=\"#fff\" fill-opacity=\".1\"/>"
        val ground = when (style) {
            "aurora" -> {
                defs += grad("${id}t", listOf(Stop(0.0, s("#FF6F55")), Stop(0.5, s("#8B5CF6")), Stop(1.0, s("#22B8FF"))), corner); "$back$t\"/>$sheen"
            }
            "gel" -> {
                defs += grad("${id}t", listOf(Stop(0.0, mix(P, "#ffffff", 0.18)), Stop(1.0, mix(P, "#000000", 0.25))), corner); "$back$t\"/>$sheen"
            }
            "duo-outline", "sticker" -> "$back${TINTS[(d.x ?: "tohk")[3]]}\"/>"
            else -> "$back${mix(S, "#ffffff", 0.86)}\"/>"
        }
        return svg("0 0 32 32", defs, "$ground<g transform=\"translate(5 5) scale(.9167)\">$art</g>")
    }
}
