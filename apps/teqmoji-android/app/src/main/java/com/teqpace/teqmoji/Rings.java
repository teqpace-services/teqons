package com.teqpace.teqmoji;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.DashPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.Shader;

/** The sky behind everything: wide circles, a glow, and small lights that travel along them. */
final class Rings {
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG), line = new Paint(Paint.ANTI_ALIAS_FLAG), glow = new Paint(Paint.ANTI_ALIAS_FLAG), dot = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final int ground, soft, accent, halo;
    private final float u;
    private float gx, gy, gr, high;

    Rings(Context c) {
        ground = Ui.colour(c, R.color.ground); soft = Ui.colour(c, R.color.soft); accent = Ui.colour(c, R.color.accent); halo = Ui.colour(c, R.color.glow);
        u = c.getResources().getDisplayMetrics().density;
        line.setStyle(Paint.Style.STROKE); line.setStrokeCap(Paint.Cap.ROUND);
        line.setColor(Ui.colour(c, R.color.line));
    }

    private static int blend(int a, int b, float t) {
        int out = 0xFF;
        for (int s = 16; s >= 0; s -= 8) out = out << 8 | Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t);
        return out;
    }

    private void disc(Canvas c, float x, float y, float r, float tone) { fill.setColor(blend(ground, soft, tone)); c.drawCircle(x, y, r, fill); line.setPathEffect(null); line.setStrokeWidth(u); c.drawCircle(x, y, r, line); }

    /** [orbit]: where the packs sit. [time]: seconds, for the lights. Lines and lights fade out past [height], where words are. */
    void draw(Canvas c, float x, float y, float orbit, float core, float time, float height) {
        if (high != height) { high = height; int k = line.getColor() | 0xFF000000, none = k & 0xFFFFFF; float e = 26 * u / height; line.setShader(new LinearGradient(0, 0, 0, height, new int[] {none, k, k, none}, new float[] {0, e, 1 - e, 1}, Shader.TileMode.CLAMP)); line.setAlpha(89); }
        disc(c, x, y, orbit * 1.95f, .16f); disc(c, x, y, orbit * 1.45f, .34f);
        fill.setColor(blend(ground, soft, .52f)); c.drawCircle(x, y, orbit, fill);
        if (gx != x || gy != y || gr != orbit) { gx = x; gy = y; gr = orbit; glow.setShader(new RadialGradient(x, y, orbit, new int[] {halo, halo, halo & 0xFFFFFF}, new float[] {0, .35f, 1}, Shader.TileMode.CLAMP)); }
        c.drawCircle(x, y, orbit, glow);
        // the dotted path, always flowing
        line.setStrokeWidth(2.4f * u); line.setPathEffect(new DashPathEffect(new float[] {.1f, 9 * u}, -time * 7 * u)); line.setAlpha(150);
        c.drawCircle(x, y, orbit, line); line.setAlpha(89);
        light(c, x, y, orbit * 1.45f, time * 9 + 200, 4.5f); light(c, x, y, orbit * 1.45f, time * 9 + 20, 3); light(c, x, y, orbit * 1.95f, -time * 6 + 305, 4);
        if (core > 0) { fill.setColor(blend(ground, soft, .9f)); c.drawCircle(x, y, core, fill); }
    }

    private void light(Canvas c, float x, float y, float r, float deg, float size) {
        float a = (float) Math.toRadians(deg), px = x + r * (float) Math.cos(a), py = y + r * (float) Math.sin(a);
        float f = Math.max(0, Math.min(1, Math.min(py, high - py) / (26 * u)));
        if (f == 0) return;
        dot.setColor(accent); dot.setAlpha(Math.round(34 * f)); c.drawCircle(px, py, size * 2.6f * u, dot); dot.setAlpha(Math.round(60 * f)); c.drawCircle(px, py, size * 1.7f * u, dot); dot.setAlpha(Math.round(255 * f)); c.drawCircle(px, py, size * u, dot);
    }
}
