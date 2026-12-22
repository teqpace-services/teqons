package com.teqpace.teqons

import android.content.Context
import android.graphics.Bitmap
import android.util.LruCache

/** The ten looks an icon can have. */
enum class TeqonStyle(val id: String) {
    /** Two-colour outline (the default). */
    Line("line"),
    /** One-colour outline. */
    Mono("mono"),
    /** Filled, with a coloured accent. */
    Solid("solid"),
    /** Soft tinted body with a coloured accent. */
    Duo("duo"),
    /** Thin lines and one accent on a soft coloured shape. */
    DuoOutline("duo-outline"),
    /** Full-colour sticker. Only the outline follows your main colour. Best from 40 dp up. */
    Sticker("sticker"),
    /** The sticker in your own two colours. */
    StickerDuo("sticker-duo"),
    /** Filled with a three-colour gradient made from your second colour. */
    Aurora("aurora"),
    /** Frosted glass over a coloured disc. */
    Frost("frost"),
    /** Glossy 3D. */
    Gel("gel"),
}

/** How the ends and corners of the lines look. */
enum class TeqonCorners { Round, Sharp }

/** Line weights. Any number from about 1 to 3 works; these are the three the web uses. */
object TeqonWeight {
    const val Thin = 1.5f
    const val Regular = 2f
    const val Bold = 2.5f
}

/** Everything about how one icon is drawn, apart from its size. */
data class TeqonOptions(
    val style: TeqonStyle = TeqonStyle.Line,
    /** Main colour as 0xAARRGGBB. Its alpha fades the whole icon. Default: Teqpace navy #011B33. */
    val primary: Int = 0xFF011B33.toInt(),
    /** Second (accent) colour as 0xAARRGGBB; its alpha is not used. Default: Teqpace coral #FF7A5C. */
    val secondary: Int = 0xFFFF7A5C.toInt(),
    val tile: Boolean = false,
    val weight: Float = TeqonWeight.Regular,
    val corners: TeqonCorners = TeqonCorners.Round,
)

/**
 * Draws Teqons without Compose: SVG text, bitmaps, and the list of names.
 * The drawings load once, the first time any icon is drawn (about 250 KB, a few tens of milliseconds).
 */
object TeqonRenderer {
    @Volatile private var drawings: Map<String, TeqonDrawing>? = null
    private val bitmaps = object : LruCache<String, Bitmap>(8 * 1024 * 1024) {
        override fun sizeOf(key: String, value: Bitmap) = value.byteCount
    }

    /** All drawings by name. */
    fun drawings(context: Context): Map<String, TeqonDrawing> = drawings ?: synchronized(this) {
        drawings ?: context.applicationContext.assets.open("teqons/icons.bin").use { TeqonData.read(it) }.also { drawings = it }
    }

    /**
     * Loads the drawings now, so the first icon on screen does not wait for them (about 50 ms on a phone).
     * Call it from a background thread at start-up if you like; it is optional.
     */
    fun preload(context: Context) { drawings(context) }

    /** Every icon name, in alphabetical order. */
    fun names(context: Context): List<String> = drawings(context).keys.toList()

    /** True when [name] is a Teqon. */
    fun exists(context: Context, name: String) = drawings(context).containsKey(name)

    internal fun hex(argb: Int) = String.format(java.util.Locale.ROOT, "#%06X", argb and 0xFFFFFF)

    /** The icon as SVG text, the same as `renderTeqon` in @teqons/core gives. Null when there is no such icon. */
    fun svg(context: Context, name: String, options: TeqonOptions = TeqonOptions(), size: Int = 24, title: String? = null): String? {
        val d = drawings(context)[name] ?: return null
        return svg(d, options, size, title)
    }

    internal fun svg(d: TeqonDrawing, options: TeqonOptions, size: Int = 24, title: String? = null) = TeqonSvg.render(
        d, style = options.style.id, primary = hex(options.primary), secondary = hex(options.secondary), tile = options.tile,
        weight = options.weight.toDouble(), sharp = options.corners == TeqonCorners.Sharp, id = "t", size = size.toString(), title = title,
    )

    /**
     * The icon as a [sizePx] × [sizePx] bitmap. Results are cached, so do not change the bitmap you get.
     * Null when there is no icon with this name.
     */
    fun bitmap(context: Context, name: String, sizePx: Int, options: TeqonOptions = TeqonOptions()): Bitmap? {
        val size = sizePx.coerceIn(1, 2048)
        val key = "$name|$size|$options"
        bitmaps.get(key)?.let { return it }
        val d = drawings(context)[name] ?: return null
        val bmp = render(svg(d, options), size)
        val alpha = options.primary ushr 24
        val result = if (alpha == 255) bmp else fade(bmp, alpha)
        bitmaps.put(key, result)
        return result
    }

    /** Draws any SVG that [TeqonSvg] wrote. */
    fun render(svg: String, sizePx: Int): Bitmap = SvgRenderer(SvgParser.parse(svg)).render(sizePx, sizePx)

    private fun fade(b: Bitmap, alpha: Int): Bitmap {
        val out = Bitmap.createBitmap(b.width, b.height, Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(out).drawBitmap(b, 0f, 0f, android.graphics.Paint().apply { this.alpha = alpha })
        return out
    }
}
