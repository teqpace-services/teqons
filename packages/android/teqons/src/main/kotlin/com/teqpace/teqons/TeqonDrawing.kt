package com.teqpace.teqons

import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.util.zip.Inflater

/**
 * One icon as drawn in packages/core: a body path, inner details, outer (accent) parts and a few hints.
 * See the top of packages/core/src/render.js for what every field means.
 */
class TeqonDrawing internal constructor(
    val b: String,
    val i: String,
    val o: String,
    val l: String?,
    val lo: String?,
    val li: String?,
    val c: String?,
    val lc: String?,
    val m: Boolean,
    val k: Boolean,
    val t: Boolean,
    val g: Boolean,
    val w: Double?,
    val a: Double?,
    /** Frost disc [x, y, r], kept as JavaScript prints the numbers. */
    val f: List<String>?,
    val x: String?,
    val y: Int?,
) {
    internal companion object {
        fun from(fields: Map<String, String>) = TeqonDrawing(
            b = fields["b"] ?: "",
            i = fields["i"] ?: "",
            o = fields["o"] ?: "",
            l = fields["l"],
            lo = fields["lo"],
            li = fields["li"],
            c = fields["c"],
            lc = fields["lc"],
            m = flag(fields["m"]),
            k = flag(fields["k"]),
            t = flag(fields["t"]),
            g = flag(fields["g"]),
            w = fields["w"]?.toDouble()?.takeIf { it != 0.0 },
            a = fields["a"]?.toDouble()?.takeIf { it != 0.0 },
            f = fields["f"]?.split(','),
            x = fields["x"]?.takeIf { it.isNotEmpty() },
            y = fields["y"]?.toDouble()?.toInt()?.takeIf { it != 0 },
        )

        private fun flag(v: String?) = v != null && v != "0" && v != "" && v != "false"
    }
}

/** All drawings, read from the compressed file that build.mjs writes. */
internal object TeqonData {
    private const val US = '\u001f'
    private const val RS = '\u001e'

    fun read(input: InputStream): Map<String, TeqonDrawing> {
        val packed = input.use { it.readBytes() }
        val inflater = Inflater(true)
        inflater.setInput(packed)
        val out = ByteArrayOutputStream(packed.size * 5)
        val buffer = ByteArray(64 * 1024)
        while (!inflater.finished()) {
            val n = inflater.inflate(buffer)
            if (n == 0 && (inflater.needsInput() || inflater.needsDictionary())) break
            out.write(buffer, 0, n)
        }
        inflater.end()
        return parse(out.toString("UTF-8"))
    }

    fun parse(text: String): Map<String, TeqonDrawing> {
        val result = LinkedHashMap<String, TeqonDrawing>(4096)
        for (line in text.split('\n')) {
            if (line.isEmpty()) continue
            val parts = line.split(US)
            val fields = HashMap<String, String>(parts.size * 2)
            for (p in 1 until parts.size) {
                val at = parts[p].indexOf(RS)
                if (at > 0) fields[parts[p].substring(0, at)] = parts[p].substring(at + 1)
            }
            result[parts[0]] = TeqonDrawing.from(fields)
        }
        return result
    }
}
