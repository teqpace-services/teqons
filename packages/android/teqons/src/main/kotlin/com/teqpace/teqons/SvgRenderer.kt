package com.teqpace.teqons

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import java.nio.ByteBuffer
import kotlin.math.PI
import kotlin.math.ceil
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

/**
 * Draws the SVG that [TeqonSvg] writes into a bitmap with android.graphics, no other library.
 * It knows exactly what Teqons use: path, circle, rect, g, linear gradients, luminance masks,
 * Gaussian blur and drop shadow filters, group opacity and translate/scale/rotate transforms.
 * Masks, filters and group opacity are drawn on full-size layers and combined pixel by pixel.
 */
internal class SvgRenderer(private val root: SvgNode) {
    private val byId = HashMap<String, SvgNode>()
    private var width = 0
    private var height = 0

    init { index(root) }

    private fun index(n: SvgNode) {
        n.attrs["id"]?.let { byId[it] = n }
        n.children.forEach(::index)
    }

    private class Style(
        val fill: String = "#000",
        val fillOpacity: Float = 1f,
        val evenOdd: Boolean = false,
        val stroke: String = "none",
        val strokeWidth: Float = 1f,
        val strokeOpacity: Float = 1f,
        val cap: Paint.Cap = Paint.Cap.BUTT,
        val join: Paint.Join = Paint.Join.MITER,
    ) {
        fun with(a: Map<String, String>): Style {
            if (a.isEmpty()) return this
            return Style(
                fill = a["fill"] ?: fill,
                fillOpacity = a["fill-opacity"]?.toFloat() ?: fillOpacity,
                evenOdd = a["fill-rule"]?.let { it == "evenodd" } ?: evenOdd,
                stroke = a["stroke"] ?: stroke,
                strokeWidth = a["stroke-width"]?.toFloat() ?: strokeWidth,
                strokeOpacity = a["stroke-opacity"]?.toFloat() ?: strokeOpacity,
                cap = when (a["stroke-linecap"]) { "round" -> Paint.Cap.ROUND; "square" -> Paint.Cap.SQUARE; "butt" -> Paint.Cap.BUTT; else -> cap },
                join = when (a["stroke-linejoin"]) { "round" -> Paint.Join.ROUND; "bevel" -> Paint.Join.BEVEL; "miter" -> Paint.Join.MITER; else -> join },
            )
        }
    }

    /** Renders the whole SVG at [w] × [h] pixels. */
    fun render(w: Int, h: Int): Bitmap {
        width = w; height = h
        val box = Affine.numbers(root.attrs["viewBox"] ?: "0 0 24 24")
        val base = Affine(a = w / box[2], d = h / box[3]).then(Affine(e = -box[0], f = -box[1]))
        val out = layer()
        draw(root, out, base, Style())
        return out
    }

    private fun layer(): Bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)

    private fun ref(v: String?): SvgNode? = v?.let { Regex("url\\(#([^)]+)\\)").find(it)?.groupValues?.get(1) }?.let { byId[it] }

    private fun Affine.toMatrix() = Matrix().apply { setValues(floatArrayOf(a.toFloat(), c.toFloat(), e.toFloat(), b.toFloat(), d.toFloat(), f.toFloat(), 0f, 0f, 1f)) }

    private fun draw(n: SvgNode, target: Bitmap, parent: Affine, inherited: Style) {
        when (n.tag) { "defs", "title", "desc", "linearGradient", "radialGradient", "mask", "filter", "stop", "clipPath" -> return }
        val st = inherited.with(n.attrs)
        val m = parent.then(Affine.parse(n.attrs["transform"]))
        val opacity = n.attrs["opacity"]?.toFloat() ?: 1f
        val mask = ref(n.attrs["mask"])
        val filter = ref(n.attrs["filter"])
        if (opacity >= 1f && mask == null && filter == null) { content(n, target, m, st); return }
        if (opacity <= 0f) return
        var l = layer()
        content(n, l, m, st)
        if (filter != null) l = applyFilter(filter, l, m)
        if (mask != null) applyMask(mask, l, m)
        Canvas(target).drawBitmap(l, 0f, 0f, Paint(Paint.FILTER_BITMAP_FLAG).apply { alpha = (opacity * 255).roundToInt() })
    }

    private fun content(n: SvgNode, target: Bitmap, m: Affine, st: Style) {
        val a = n.attrs
        val path = when (n.tag) {
            "svg", "g" -> { n.children.forEach { draw(it, target, m, st) }; return }
            "path" -> toPath(PathData.parse(a["d"] ?: return))
            "circle" -> Path().apply { addCircle(f(a["cx"]), f(a["cy"]), f(a["r"]), Path.Direction.CW) }
            "rect" -> {
                val x = f(a["x"]); val y = f(a["y"]); val w = f(a["width"]); val h = f(a["height"])
                val rx = a["rx"]?.toFloat() ?: a["ry"]?.toFloat() ?: 0f
                val ry = a["ry"]?.toFloat() ?: rx
                Path().apply { if (rx > 0 || ry > 0) addRoundRect(RectF(x, y, x + w, y + h), rx, ry, Path.Direction.CW) else addRect(x, y, x + w, y + h, Path.Direction.CW) }
            }
            else -> return
        }
        path.fillType = if (st.evenOdd) Path.FillType.EVEN_ODD else Path.FillType.WINDING
        val canvas = Canvas(target)
        canvas.concat(m.toMatrix())
        paintFor(st.fill, st.fillOpacity)?.let { p -> p.style = Paint.Style.FILL; canvas.drawPath(path, p) }
        if (st.strokeWidth > 0) paintFor(st.stroke, st.strokeOpacity)?.let { p ->
            p.style = Paint.Style.STROKE
            p.strokeWidth = st.strokeWidth
            p.strokeCap = st.cap
            p.strokeJoin = st.join
            p.strokeMiter = 4f
            canvas.drawPath(path, p)
        }
    }

    private fun f(v: String?) = v?.toFloat() ?: 0f

    private fun toPath(segs: List<Seg>) = Path().apply {
        for (s in segs) when (s) {
            is Seg.Move -> moveTo(s.x.toFloat(), s.y.toFloat())
            is Seg.Line -> lineTo(s.x.toFloat(), s.y.toFloat())
            is Seg.Cubic -> cubicTo(s.x1.toFloat(), s.y1.toFloat(), s.x2.toFloat(), s.y2.toFloat(), s.x.toFloat(), s.y.toFloat())
            Seg.Close -> close()
        }
    }

    private fun paintFor(value: String, opacity: Float): Paint? {
        if (value == "none" || opacity <= 0f) return null
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        val g = ref(value)
        if (g != null) {
            if (g.tag != "linearGradient") return null
            val stops = g.children.filter { it.tag == "stop" }
            if (stops.isEmpty()) return null
            val colors = IntArray(stops.size) { colour(stops[it].attrs["stop-color"] ?: "#000", stops[it].attrs["stop-opacity"]?.toFloat() ?: 1f) }
            val offsets = FloatArray(stops.size) { stops[it].attrs["offset"]?.toFloat()?.coerceIn(0f, 1f) ?: 0f }
            val ga = g.attrs
            p.shader = if (stops.size == 1) null else LinearGradient(f(ga["x1"]), f(ga["y1"]), f(ga["x2"]), f(ga["y2"]), colors, offsets, Shader.TileMode.CLAMP)
            if (stops.size == 1) p.color = colors[0]
            p.alpha = (p.alpha * opacity).roundToInt()
        } else {
            p.color = colour(value, opacity)
        }
        return p
    }

    // ---- masks and filters, on raw premultiplied RGBA bytes ----
    private fun pixels(b: Bitmap): ByteArray = ByteArray(b.byteCount).also { b.copyPixelsToBuffer(ByteBuffer.wrap(it)) }
    private fun store(b: Bitmap, px: ByteArray) = b.copyPixelsFromBuffer(ByteBuffer.wrap(px))

    /** The rectangle x, y, width, height of a mask or filter, drawn in [m], as a clip on [canvas]. */
    private fun clipTo(canvas: Canvas, node: SvgNode, m: Affine) {
        val x = node.attrs["x"]?.toFloat() ?: return
        canvas.concat(m.toMatrix())
        canvas.clipRect(x, f(node.attrs["y"]), x + f(node.attrs["width"]), f(node.attrs["y"]) + f(node.attrs["height"]))
        canvas.setMatrix(null)
    }

    private fun applyMask(mask: SvgNode, content: Bitmap, m: Affine) {
        val ml = layer()
        val region = layer()
        Canvas(region).apply { clipTo(this, mask, m); drawColor(android.graphics.Color.WHITE) }
        mask.children.forEach { draw(it, ml, m, Style()) }
        val mp = pixels(ml); val rp = pixels(region); val cp = pixels(content)
        var i = 0
        while (i < cp.size) {
            // luminance of the premultiplied colour = luminance × alpha
            val lum = (0.2125 * (mp[i].toInt() and 255) + 0.7154 * (mp[i + 1].toInt() and 255) + 0.0721 * (mp[i + 2].toInt() and 255)) / 255.0 *
                ((rp[i + 3].toInt() and 255) / 255.0)
            for (c in 0..3) cp[i + c] = ((cp[i + c].toInt() and 255) * lum + 0.5).toInt().coerceIn(0, 255).toByte()
            i += 4
        }
        store(content, cp)
    }

    private fun applyFilter(filter: SvgNode, source: Bitmap, m: Affine): Bitmap {
        var current = source
        for (fe in filter.children) {
            when (fe.tag) {
                "feGaussianBlur" -> {
                    val px = pixels(current)
                    blur(px, (fe.attrs["stdDeviation"]?.toDouble() ?: 0.0) * m.scale)
                    current = layer().also { store(it, px) }
                }
                "feDropShadow" -> {
                    val px = pixels(current)
                    val flood = colour(fe.attrs["flood-color"] ?: "#000", fe.attrs["flood-opacity"]?.toFloat() ?: 1f)
                    val fa = (flood ushr 24) / 255.0
                    val fr = ((flood shr 16) and 255) * fa; val fg = ((flood shr 8) and 255) * fa; val fb = (flood and 255) * fa
                    val sh = ByteArray(px.size)
                    var i = 0
                    while (i < px.size) {
                        val a = (px[i + 3].toInt() and 255) / 255.0
                        sh[i] = (fr * a + 0.5).toInt().toByte(); sh[i + 1] = (fg * a + 0.5).toInt().toByte()
                        sh[i + 2] = (fb * a + 0.5).toInt().toByte(); sh[i + 3] = (255 * fa * a + 0.5).toInt().toByte()
                        i += 4
                    }
                    blur(sh, (fe.attrs["stdDeviation"]?.toDouble() ?: 0.0) * m.scale)
                    val shadow = layer().also { store(it, sh) }
                    val (ox, oy) = m.mapVector(fe.attrs["dx"]?.toDouble() ?: 2.0, fe.attrs["dy"]?.toDouble() ?: 2.0)
                    val out = layer()
                    Canvas(out).apply {
                        drawBitmap(shadow, ox.toFloat(), oy.toFloat(), Paint(Paint.FILTER_BITMAP_FLAG))
                        drawBitmap(current, 0f, 0f, null)
                    }
                    current = out
                }
            }
        }
        if (filter.attrs["x"] == null) return current
        val clipped = layer()
        Canvas(clipped).apply { clipTo(this, filter, m); drawBitmap(current, 0f, 0f, null) }
        return clipped
    }

    /**
     * Gaussian blur of premultiplied RGBA, in place, transparent outside. As the SVG filter spec suggests (and browsers
     * and rsvg do): a sampled kernel below a deviation of 2 pixels, three box blurs from 2 up.
     */
    private fun blur(px: ByteArray, sigma: Double) {
        if (sigma < 0.05) return
        val w = width; val h = height
        var kernel = DoubleArray(0)
        var r = 0
        val passes: List<Pair<Int, Int>>
        if (sigma < 2) {
            r = ceil(sigma * 3).toInt().coerceAtLeast(1)
            kernel = DoubleArray(2 * r + 1) { exp(-((it - r) * (it - r)) / (2 * sigma * sigma)) }
            val sum = kernel.sum()
            for (i in kernel.indices) kernel[i] /= sum
            passes = emptyList()
        } else {
            val d = (sigma * 3 * sqrt(2 * PI) / 4 + 0.5).toInt()
            passes = if (d % 2 == 1) listOf(d to d / 2, d to d / 2, d to d / 2) else listOf(d to d / 2, d to d / 2 - 1, d + 1 to d / 2)
        }
        var line = DoubleArray(max(w, h)); var next = DoubleArray(max(w, h)); val prefix = DoubleArray(max(w, h) + 1)
        fun run(n: Int, at: (Int) -> Int) {
            for (c in 0..3) {
                for (i in 0 until n) line[i] = (px[at(i) + c].toInt() and 255).toDouble()
                if (passes.isEmpty()) {
                    for (i in 0 until n) {
                        var acc = 0.0
                        for (k in -r..r) { val j = i + k; if (j in 0 until n) acc += line[j] * kernel[k + r] }
                        next[i] = acc
                    }
                    val t = line; line = next; next = t
                } else for ((size, offset) in passes) {
                    for (i in 0 until n) prefix[i + 1] = prefix[i] + line[i]
                    for (i in 0 until n) {
                        val a = (i - offset).coerceIn(0, n); val b = (i - offset + size).coerceIn(0, n)
                        next[i] = (prefix[b] - prefix[a]) / size
                    }
                    val t = line; line = next; next = t
                }
                for (i in 0 until n) px[at(i) + c] = (line[i] + 0.5).toInt().coerceIn(0, 255).toByte()
            }
        }
        for (y in 0 until h) run(w) { (y * w + it) * 4 }
        for (x in 0 until w) run(h) { (it * w + x) * 4 }
        // keep colour ≤ alpha after rounding
        var i = 0
        while (i < px.size) {
            val a = px[i + 3].toInt() and 255
            for (c in 0..2) if ((px[i + c].toInt() and 255) > a) px[i + c] = a.toByte()
            i += 4
        }
    }

    companion object {
        /** `#rgb` or `#rrggbb` (anything else is black) with an opacity, as an ARGB int. */
        fun colour(v: String, opacity: Float): Int {
            var h = v.trim().removePrefix("#")
            if (h.length == 3) h = h.map { "$it$it" }.joinToString("")
            val rgb = if (h.length == 6) h.toLongOrNull(16)?.toInt() ?: 0 else when (v) { "white" -> 0xFFFFFF; else -> 0 }
            val a = (max(0f, min(1f, opacity)) * 255).roundToInt()
            return (a shl 24) or (rgb and 0xFFFFFF)
        }
    }
}
