package com.teqpace.teqmoji;

import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.OvershootInterpolator;
import android.widget.AbsListView;
import android.widget.BaseAdapter;
import android.widget.FrameLayout;
import android.widget.GridView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Every sticker in one pack. Tap one to see it big. */
public final class PackActivity extends Activity {
    private Packs.Pack pack;
    private TextView add;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        pack = Packs.find(this, getIntent().getStringExtra("id"));
        if (pack == null) { finish(); return; }
        int gap = Ui.dp(this, 8), side = Ui.dp(this, 20);
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL); page.setClipToPadding(false);
        LinearLayout head = new LinearLayout(this);
        head.setGravity(Gravity.CENTER_VERTICAL); head.setPadding(0, 0, 0, gap);
        View back = new Back(this);
        back.setOnClickListener(v -> finish());
        head.addView(back, new LinearLayout.LayoutParams(Ui.dp(this, 48), Ui.dp(this, 48)));
        LinearLayout words = new LinearLayout(this);
        words.setOrientation(LinearLayout.VERTICAL); words.setPadding(Ui.dp(this, 14), 0, 0, 0);
        words.addView(Ui.text(this, pack.title, 28, R.color.bright, R.font.bricolage));
        int n = pack.stickers.size();
        words.addView(Ui.text(this, getResources().getQuantityString(pack.moving ? R.plurals.count_moving : R.plurals.count_still, n, n), 15, R.color.body, R.font.public_sans));
        head.addView(words, new LinearLayout.LayoutParams(0, -2, 1));
        page.addView(head);

        GridView grid = new GridView(this);
        grid.setHorizontalSpacing(gap); grid.setVerticalSpacing(Ui.dp(this, 12));
        grid.setSelector(android.R.color.transparent); grid.setClipToPadding(false); grid.setPadding(0, side, 0, side); grid.setVerticalScrollBarEnabled(false);
        grid.setVerticalFadingEdgeEnabled(true); grid.setFadingEdgeLength(Ui.dp(this, 28));
        int wide = Ui.dp(this, getResources().getConfiguration().screenWidthDp) - 2 * side, cols = Math.max(3, wide / Ui.dp(this, 150)), size = (wide - gap * (cols - 1)) / cols;
        grid.setNumColumns(cols);
        grid.setAdapter(new BaseAdapter() {
            @Override public int getCount() { return n; }
            @Override public Object getItem(int i) { return pack.stickers.get(i); }
            @Override public long getItemId(int i) { return i; }
            @Override public View getView(int i, View old, ViewGroup parent) {
                ImageView v = (ImageView) old;
                if (v == null) { v = new ImageView(PackActivity.this); v.setLayoutParams(new AbsListView.LayoutParams(size, size)); Ui.press(v); Ui.asButton(v); }
                v.setContentDescription(pack.stickers.get(i).text);
                v.setOnClickListener(w -> big(i));
                Ui.show(v, pack.id + "/" + pack.stickers.get(i).file, size);
                return v;
            }
        });
        page.addView(grid, new LinearLayout.LayoutParams(-1, 0, 1));
        add = Ui.button(this); add.setMinHeight(Ui.dp(this, 56)); add.setTextSize(17);
        LinearLayout.LayoutParams ap = new LinearLayout.LayoutParams(-1, -2); ap.topMargin = gap;
        page.addView(add, ap);
        Ui.fit(page, side, Ui.dp(this, 12), Ui.dp(this, 14));
        FrameLayout root = new FrameLayout(this);
        root.addView(new Sky(this, .5f, .04f, .62f, 0)); root.addView(page);
        setContentView(root);
        Ui.addButton(this, add, pack, new WhatsApp.Where());
    }

    /** One sticker, big, inside the rings. Tap anywhere to close. */
    private void big(int i) {
        Dialog d = new Dialog(this, R.style.Spot);
        FrameLayout f = new FrameLayout(this);
        f.addView(new Sky(this, .5f, .5f, .47f, .42f));
        int s = Math.round(Math.min(getResources().getDisplayMetrics().widthPixels, getResources().getDisplayMetrics().heightPixels) * .74f);
        ImageView v = new ImageView(this);
        v.setContentDescription(pack.stickers.get(i).text);
        f.addView(v, new FrameLayout.LayoutParams(s, s, Gravity.CENTER));
        v.setScaleX(.5f); v.setScaleY(.5f);
        Ui.show(v, pack.id + "/" + pack.stickers.get(i).file, s);
        v.animate().scaleX(1).scaleY(1).setDuration(380).setInterpolator(new OvershootInterpolator(1.4f)).start();
        TextView close = Ui.button(this); close.setText(R.string.close); close.setBackground(Ui.tap(this, Ui.colour(this, R.color.soft), 28));
        FrameLayout.LayoutParams cp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL); cp.bottomMargin = Ui.dp(this, 24);
        f.addView(close, cp);
        close.setOnClickListener(w -> d.dismiss()); f.setOnClickListener(w -> d.dismiss());
        f.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        Ui.fit(f, 0, 0, 0); f.setClipToPadding(false);
        d.setContentView(f); d.show();
    }

    @Override protected void onResume() {
        super.onResume();
        if (pack == null) return;
        Ui.WORK.execute(() -> { WhatsApp.Where w = WhatsApp.where(this, pack.id); runOnUiThread(() -> { if (!isDestroyed()) Ui.addButton(this, add, pack, w); }); });
    }
    @Override protected void onActivityResult(int q, int r, Intent d) { super.onActivityResult(q, r, d); WhatsApp.result(this, q, r, d); }

    /** The rings as a still background: middle at (x, y), both as a share of the screen, ring size as a share of the width. */
    private static final class Sky extends View {
        private final Rings rings; private final float x, y, size, core; private final long born = SystemClock.uptimeMillis();
        Sky(Context c, float x, float y, float size, float core) { super(c); rings = new Rings(c); this.x = x; this.y = y; this.size = size; this.core = core; }
        @Override protected void onDraw(Canvas c) {
            float w = Math.min(getWidth(), getHeight());
            rings.draw(c, getWidth() * x, getHeight() * y, w * size, w * core, Ui.lively() ? (SystemClock.uptimeMillis() - born) / 1000f : 0, getHeight());
            if (Ui.lively() && getWindowVisibility() == VISIBLE) postInvalidateDelayed(33);
        }
    }

    private static final class Back extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); private final Path path = new Path();
        Back(Context c) { super(c); p.setStyle(Paint.Style.STROKE); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeJoin(Paint.Join.ROUND); p.setStrokeWidth(Ui.dp(c, 2.4f)); p.setColor(Ui.colour(c, R.color.bright)); setBackground(Ui.tap(c, Ui.colour(c, R.color.soft), 24)); setContentDescription(c.getString(R.string.back)); Ui.asButton(this); Ui.press(this); }
        @Override protected void onDraw(Canvas c) {
            float x = getWidth() / 2f, y = getHeight() / 2f, s = getWidth() / 8f; if (getLayoutDirection() == LAYOUT_DIRECTION_RTL) c.scale(-1, 1, x, y);
            path.rewind(); path.moveTo(x + s * .5f, y - s); path.lineTo(x - s * .5f, y); path.lineTo(x + s * .5f, y + s); c.drawPath(path, p);
        }
    }
}
