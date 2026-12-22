package com.teqpace.teqons

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tan

/** One element of the small SVG that [TeqonSvg] writes. */
internal class SvgNode(val tag: String, val attrs: Map<String, String>, val children: List<SvgNode>)

/** Reads the SVG that [TeqonSvg] writes: well-formed tags, double-quoted attributes, no CDATA. */
internal object SvgParser {
    fun parse(text: String): SvgNode {
        val stack = ArrayList<Pair<String, Pair<HashMap<String, String>, ArrayList<SvgNode>>>>()
        var root: SvgNode? = null
        var i = 0
        val top = ArrayList<SvgNode>()
        while (i < text.length) {
            val lt = text.indexOf('<', i)
            if (lt < 0) break
            if (text.startsWith("</", lt)) {
                val gt = text.indexOf('>', lt)
                val (tag, rest) = stack.removeAt(stack.size - 1)
                val node = SvgNode(tag, rest.first, rest.second)
                if (stack.isEmpty()) { top.add(node); root = root ?: node } else stack.last().second.second.add(node)
                i = gt + 1
                continue
            }
            if (text.startsWith("<!--", lt)) { i = text.indexOf("-->", lt) + 3; continue }
            if (text.startsWith("<?", lt) || text.startsWith("<!", lt)) { i = text.indexOf('>', lt) + 1; continue }
            var j = lt + 1
            while (j < text.length && !text[j].isWhitespace() && text[j] != '>' && text[j] != '/') j++
            val tag = text.substring(lt + 1, j)
            val attrs = HashMap<String, String>()
            while (true) {
                while (j < text.length && text[j].isWhitespace()) j++
                if (text[j] == '/' || text[j] == '>') break
                val eq = text.indexOf('=', j)
                val name = text.substring(j, eq).trim()
                val quote = text[eq + 1]
                val end = text.indexOf(quote, eq + 2)
                attrs[name] = unescape(text.substring(eq + 2, end))
                j = end + 1
            }
            if (text[j] == '/') {
                val node = SvgNode(tag, attrs, emptyList())
                if (stack.isEmpty()) { top.add(node); root = root ?: node } else stack.last().second.second.add(node)
                i = text.indexOf('>', j) + 1
            } else {
                stack.add(tag to (attrs to ArrayList()))
                i = j + 1
            }
        }
        return root ?: SvgNode("svg", emptyMap(), top)
    }

    private fun unescape(s: String) = if ('&' !in s) s else
        s.replace("&quot;", "\"").replace("&lt;", "<").replace("&gt;", ">").replace("&#39;", "'").replace("&amp;", "&")
}

/** A 2D affine transform [a c e; b d f], as in SVG's matrix(a b c d e f). */
internal data class Affine(val a: Double = 1.0, val b: Double = 0.0, val c: Double = 0.0, val d: Double = 1.0, val e: Double = 0.0, val f: Double = 0.0) {
    /** This transform, then [o] inside it (o is applied to points first). */
    fun then(o: Affine) = Affine(
        a * o.a + c * o.b, b * o.a + d * o.b,
        a * o.c + c * o.d, b * o.c + d * o.d,
        a * o.e + c * o.f + e, b * o.e + d * o.f + f,
    )
    /** How much lengths grow, on average. */
    val scale get() = sqrt(abs(a * d - b * c))
    fun mapVector(x: Double, y: Double) = Pair(a * x + c * y, b * x + d * y)

    companion object {
        private val CALL = Regex("(\\w+)\\s*\\(([^)]*)\\)")
        fun parse(s: String?): Affine {
            if (s.isNullOrBlank()) return Affine()
            var m = Affine()
            for (call in CALL.findAll(s)) {
                val v = numbers(call.groupValues[2])
                val t = when (call.groupValues[1]) {
                    "translate" -> Affine(e = v.getOrElse(0) { 0.0 }, f = v.getOrElse(1) { 0.0 })
                    "scale" -> Affine(a = v[0], d = v.getOrElse(1) { v[0] })
                    "rotate" -> {
                        val r = v[0] * PI / 180
                        val rot = Affine(cos(r), sin(r), -sin(r), cos(r))
                        if (v.size >= 3) Affine(e = v[1], f = v[2]).then(rot).then(Affine(e = -v[1], f = -v[2])) else rot
                    }
                    "matrix" -> Affine(v[0], v[1], v[2], v[3], v[4], v[5])
                    "skewX" -> Affine(c = tan(v[0] * PI / 180))
                    "skewY" -> Affine(b = tan(v[0] * PI / 180))
                    else -> Affine()
                }
                m = m.then(t)
            }
            return m
        }

        private val NUMBER = Regex("[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?")
        fun numbers(s: String) = NUMBER.findAll(s).map { it.value.toDouble() }.toList()
    }
}

/** Path data turned into absolute moves, lines, cubic curves and closes (arcs and quadratics become cubics). */
internal sealed class Seg {
    class Move(val x: Double, val y: Double) : Seg()
    class Line(val x: Double, val y: Double) : Seg()
    class Cubic(val x1: Double, val y1: Double, val x2: Double, val y2: Double, val x: Double, val y: Double) : Seg()
    object Close : Seg()
}

internal object PathData {
    fun parse(d: String): List<Seg> {
        val out = ArrayList<Seg>()
        var i = 0
        val n = d.length
        var cmd = ' '
        var cx = 0.0; var cy = 0.0 // current point
        var sx = 0.0; var sy = 0.0 // subpath start
        var lcx = 0.0; var lcy = 0.0 // last control point, for S and T
        var lastCmd = ' '

        fun skip() { while (i < n && (d[i].isWhitespace() || d[i] == ',')) i++ }
        fun number(): Double {
            skip()
            val start = i
            if (i < n && (d[i] == '-' || d[i] == '+')) i++
            var dot = false
            while (i < n && (d[i].isDigit() || (d[i] == '.' && !dot))) { if (d[i] == '.') dot = true; i++ }
            if (i < n && (d[i] == 'e' || d[i] == 'E') && i + 1 < n && (d[i + 1].isDigit() || d[i + 1] == '-' || d[i + 1] == '+')) {
                i++; if (d[i] == '-' || d[i] == '+') i++
                while (i < n && d[i].isDigit()) i++
            }
            return d.substring(start, i).toDouble()
        }
        fun flag(): Boolean { skip(); val v = d[i] == '1'; i++; return v }
        fun hasNumber(): Boolean { skip(); return i < n && (d[i].isDigit() || d[i] == '-' || d[i] == '+' || d[i] == '.') }

        while (true) {
            skip()
            if (i >= n) break
            if (d[i].isLetter()) { cmd = d[i]; i++ } else if (cmd == ' ') break
            val rel = cmd.isLowerCase()
            val ox = if (rel) cx else 0.0
            val oy = if (rel) cy else 0.0
            when (cmd.uppercaseChar()) {
                'M' -> {
                    cx = number() + ox; cy = number() + oy; sx = cx; sy = cy
                    out.add(Seg.Move(cx, cy))
                    cmd = if (rel) 'l' else 'L' // further pairs are lines
                    lastCmd = 'M'; lcx = cx; lcy = cy
                    continue
                }
                'L' -> { cx = number() + ox; cy = number() + oy; out.add(Seg.Line(cx, cy)) }
                'H' -> { cx = number() + ox; out.add(Seg.Line(cx, cy)) }
                'V' -> { cy = number() + oy; out.add(Seg.Line(cx, cy)) }
                'C' -> {
                    val x1 = number() + ox; val y1 = number() + oy; val x2 = number() + ox; val y2 = number() + oy
                    cx = number() + ox; cy = number() + oy
                    out.add(Seg.Cubic(x1, y1, x2, y2, cx, cy)); lcx = x2; lcy = y2; lastCmd = 'C'; continue
                }
                'S' -> {
                    val x1 = if (lastCmd == 'C') 2 * cx - lcx else cx
                    val y1 = if (lastCmd == 'C') 2 * cy - lcy else cy
                    val x2 = number() + ox; val y2 = number() + oy
                    cx = number() + ox; cy = number() + oy
                    out.add(Seg.Cubic(x1, y1, x2, y2, cx, cy)); lcx = x2; lcy = y2; lastCmd = 'C'; continue
                }
                'Q' -> {
                    val qx = number() + ox; val qy = number() + oy
                    val x = number() + ox; val y = number() + oy
                    out.add(quad(cx, cy, qx, qy, x, y)); cx = x; cy = y; lcx = qx; lcy = qy; lastCmd = 'Q'; continue
                }
                'T' -> {
                    val qx = if (lastCmd == 'Q') 2 * cx - lcx else cx
                    val qy = if (lastCmd == 'Q') 2 * cy - lcy else cy
                    val x = number() + ox; val y = number() + oy
                    out.add(quad(cx, cy, qx, qy, x, y)); cx = x; cy = y; lcx = qx; lcy = qy; lastCmd = 'Q'; continue
                }
                'A' -> {
                    val rx = number(); val ry = number(); val rot = number()
                    val large = flag(); val sweep = flag()
                    val x = number() + ox; val y = number() + oy
                    arc(out, cx, cy, rx, ry, rot, large, sweep, x, y)
                    cx = x; cy = y
                }
                'Z' -> { out.add(Seg.Close); cx = sx; cy = sy }
                else -> break
            }
            lastCmd = cmd.uppercaseChar()
            if (cmd.uppercaseChar() == 'Z') continue
            // implicit repeats are handled by the loop: a number with no letter keeps the command
            if (!hasNumber()) continue
        }
        return out
    }

    private fun quad(x0: Double, y0: Double, qx: Double, qy: Double, x: Double, y: Double) =
        Seg.Cubic(x0 + 2.0 / 3 * (qx - x0), y0 + 2.0 / 3 * (qy - y0), x + 2.0 / 3 * (qx - x), y + 2.0 / 3 * (qy - y), x, y)

    /** SVG arc (endpoint form) as cubic curves, after the SVG spec's appendix on arcs. */
    private fun arc(out: MutableList<Seg>, x1: Double, y1: Double, rxIn: Double, ryIn: Double, angle: Double, large: Boolean, sweep: Boolean, x2: Double, y2: Double) {
        if (x1 == x2 && y1 == y2) return
        var rx = abs(rxIn); var ry = abs(ryIn)
        if (rx == 0.0 || ry == 0.0) { out.add(Seg.Line(x2, y2)); return }
        val phi = angle * PI / 180
        val cosP = cos(phi); val sinP = sin(phi)
        val dx = (x1 - x2) / 2; val dy = (y1 - y2) / 2
        val x1p = cosP * dx + sinP * dy
        val y1p = -sinP * dx + cosP * dy
        val lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
        if (lambda > 1) { val s = sqrt(lambda); rx *= s; ry *= s }
        val num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
        val den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
        var coef = sqrt(maxOf(0.0, num / den))
        if (large == sweep) coef = -coef
        val cxp = coef * rx * y1p / ry
        val cyp = -coef * ry * x1p / rx
        val cx = cosP * cxp - sinP * cyp + (x1 + x2) / 2
        val cy = sinP * cxp + cosP * cyp + (y1 + y2) / 2
        fun ang(ux: Double, uy: Double, vx: Double, vy: Double): Double = atan2(ux * vy - uy * vx, ux * vx + uy * vy)
        val t1 = ang(1.0, 0.0, (x1p - cxp) / rx, (y1p - cyp) / ry)
        var dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
        if (!sweep && dt > 0) dt -= 2 * PI else if (sweep && dt < 0) dt += 2 * PI
        val parts = ceil(abs(dt) / (PI / 2)).toInt().coerceAtLeast(1)
        val step = dt / parts
        val kappa = 4.0 / 3 * tan(step / 4)
        var t = t1
        for (p in 0 until parts) {
            val c1 = cos(t); val s1 = sin(t); val c2 = cos(t + step); val s2 = sin(t + step)
            fun px(ex: Double, ey: Double) = cx + rx * ex * cosP - ry * ey * sinP
            fun py(ex: Double, ey: Double) = cy + rx * ex * sinP + ry * ey * cosP
            val e1x = c1 - kappa * s1; val e1y = s1 + kappa * c1
            val e2x = c2 + kappa * s2; val e2y = s2 - kappa * c2
            val endX = if (p == parts - 1) x2 else px(c2, s2)
            val endY = if (p == parts - 1) y2 else py(c2, s2)
            out.add(Seg.Cubic(px(e1x, e1y), py(e1x, e1y), px(e2x, e2y), py(e2x, e2y), endX, endY))
            t += step
        }
    }
}
