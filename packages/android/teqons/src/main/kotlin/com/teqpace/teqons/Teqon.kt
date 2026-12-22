package com.teqpace.teqons

import android.content.Context
import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.drawable.Drawable
import android.widget.ImageView
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

/** The Teqpace colours the icons are tuned in. */
object TeqonDefaults {
    /** Teqpace navy, #011B33. */
    val Primary = Color(0xFF011B33)

    /** Teqpace coral, #FF7A5C. */
    val Secondary = Color(0xFFFF7A5C)
}

/**
 * One Teqon icon.
 *
 * ```
 * Teqon(Teqons.Wallet)
 * Teqon("wallet", style = TeqonStyle.Gel, tile = true, size = 40.dp)
 * Teqon(Teqons.Bank, color = Color(0xFF123524), secondary = Color(0xFF3FA34D), weight = TeqonWeight.Bold)
 * ```
 *
 * @param name the icon, from [Teqons] or as text ("wallet"). An unknown name draws nothing.
 * @param style one of the ten looks.
 * @param size the width and height.
 * @param color the main colour. Its alpha fades the whole icon.
 * @param secondary the accent colour.
 * @param tile put the icon on a rounded tile.
 * @param weight line weight: [TeqonWeight.Thin], [TeqonWeight.Regular] or [TeqonWeight.Bold].
 * @param corners round or sharp line ends.
 * @param contentDescription what the icon means, for screen readers. Leave it null when the icon is decoration.
 */
@Composable
fun Teqon(
    name: String,
    modifier: Modifier = Modifier,
    style: TeqonStyle = TeqonStyle.Line,
    size: Dp = 24.dp,
    color: Color = TeqonDefaults.Primary,
    secondary: Color = TeqonDefaults.Secondary,
    tile: Boolean = false,
    weight: Float = TeqonWeight.Regular,
    corners: TeqonCorners = TeqonCorners.Round,
    contentDescription: String? = null,
) {
    val context = LocalContext.current
    val px = with(LocalDensity.current) { size.toPx() }.roundToInt().coerceAtLeast(1)
    val options = TeqonOptions(style, color.toArgb(), secondary.toArgb(), tile, weight, corners)
    val image = remember(name, px, options) { TeqonRenderer.bitmap(context, name, px, options)?.asImageBitmap() }
    if (image == null) {
        Spacer(modifier.size(size))
        return
    }
    Image(
        bitmap = image,
        contentDescription = null,
        modifier = modifier
            .size(size)
            .then(if (contentDescription != null) Modifier.semantics { this.contentDescription = contentDescription; role = Role.Image } else Modifier),
        contentScale = ContentScale.FillBounds,
        filterQuality = FilterQuality.Medium,
    )
}

/**
 * A Teqon as a [Drawable], for plain Android views (ImageView, TextView compound drawables, menus…).
 * It draws itself sharp at whatever size it is given; [sizePx] is only its natural size.
 */
class TeqonDrawable(
    private val context: Context,
    val name: String,
    val options: TeqonOptions = TeqonOptions(),
    private val sizePx: Int = (24 * context.resources.displayMetrics.density).roundToInt(),
) : Drawable() {
    private val paint = Paint(Paint.FILTER_BITMAP_FLAG)

    override fun draw(canvas: Canvas) {
        val b = bounds
        if (b.isEmpty) return
        val bmp = TeqonRenderer.bitmap(context, name, minOf(b.width(), b.height()), options) ?: return
        val side = minOf(b.width(), b.height())
        val left = b.left + (b.width() - side) / 2
        val top = b.top + (b.height() - side) / 2
        canvas.drawBitmap(bmp, null, Rect(left, top, left + side, top + side), paint)
    }

    override fun getIntrinsicWidth() = sizePx
    override fun getIntrinsicHeight() = sizePx
    override fun setAlpha(alpha: Int) { paint.alpha = alpha; invalidateSelf() }
    override fun setColorFilter(colorFilter: ColorFilter?) { paint.colorFilter = colorFilter; invalidateSelf() }
    @Deprecated("Deprecated in Java", ReplaceWith("PixelFormat.TRANSLUCENT", "android.graphics.PixelFormat"))
    override fun getOpacity() = PixelFormat.TRANSLUCENT
}

/** Shows a Teqon in this ImageView: `imageView.setTeqon(Teqons.Wallet, TeqonOptions(style = TeqonStyle.Gel))`. */
fun ImageView.setTeqon(name: String, options: TeqonOptions = TeqonOptions()) {
    setImageDrawable(TeqonDrawable(context, name, options))
}
