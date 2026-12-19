package com.teqpace.teqmoji;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.drawable.Drawable;
import android.os.SystemClock;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewGroup;
import android.view.animation.OvershootInterpolator;
import android.widget.ImageView;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/** Every pack on a ring around one big Teq. Tap a face or spin the ring: the pack at the top plays in the middle. */
final class Orbit extends ViewGroup {
    interface Pick { void pack(int index); }

    private final List<Node> nodes = new ArrayList<>();
    private final ImageView middle;
    private final Rings rings;
    private final Paint arc = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF box = new RectF();
    private final float u, slop;
    private final Pick pick;
    private final long born = SystemClock.uptimeMillis();
    private Packs.Pack pack;
    private ValueAnimator spin;
    private int chosen, face, done;
    private float turn, orbit, core, share, downX, downY, lastAngle; // turn: in steps, so 2 means pack 2 is at the top
    private boolean dragging;

    Orbit(Context c, List<Packs.Pack> packs, int first, Pick pick) {
        super(c);
        this.pick = pick; chosen = first; turn = first;
        u = getResources().getDisplayMetrics().density; slop = ViewConfiguration.get(c).getScaledTouchSlop();
        rings = new Rings(c);
        arc.setStyle(Paint.Style.STROKE); arc.setStrokeCap(Paint.Cap.ROUND); arc.setStrokeWidth(4 * u);
        setWillNotDraw(false); setClipChildren(false); setClipToPadding(false);
        middle = new ImageView(c);
        addView(middle);
        for (int i = 0; i < packs.size(); i++) { final int k = i; Node n = new Node(c, packs.get(i)); n.setOnClickListener(v -> go(k)); nodes.add(n); addView(n); }
        nodes.get(chosen).setSelected(true);
    }

    ImageView middle() { return middle; }

    /** The pack that plays in the middle: the moving one or its still twin. */
    void play(Packs.Pack p) { pack = p; face = 0; removeCallbacks(next); removeCallbacks(load); postDelayed(load, 90); }
    private final Runnable load = this::load;
    private final Runnable next = () -> { face++; load(); };
    private void load() {
        if (pack == null || core <= 0) return;
        removeCallbacks(next);
        Packs.Sticker s = pack.stickers.get(face % pack.stickers.size());
        Ui.show(middle, pack.id + "/" + s.file, middle.getMeasuredWidth(), () -> {
            middle.setContentDescription(s.text);
            if (Ui.lively()) { middle.setScaleX(.82f); middle.setScaleY(.82f); middle.setAlpha(.2f); middle.animate().scaleX(1).scaleY(1).alpha(1).setDuration(420).setInterpolator(new OvershootInterpolator(1.6f)).start(); }
        });
        if (Ui.lively()) postDelayed(next, 4000);
    }

    /** Which packs are in WhatsApp: a tick on the face, and a longer arc around Teq. */
    void added(boolean[] there) {
        int n = 0;
        for (int i = 0; i < there.length; i++) { if (there[i]) n++; nodes.get(i).added(there[i]); }
        if (n == done && share == n / (float) there.length) return;
        done = n;
        ValueAnimator a = ValueAnimator.ofFloat(share, n / (float) there.length).setDuration(900);
        a.addUpdateListener(v -> { share = (float) v.getAnimatedValue(); invalidate(); }); a.start();
    }

    void stop() { removeCallbacks(next); }
    void start() { if (Ui.lively() && pack != null) { removeCallbacks(next); postDelayed(next, 4000); } invalidate(); }
    @Override protected void onDetachedFromWindow() { super.onDetachedFromWindow(); removeCallbacks(next); removeCallbacks(load); if (spin != null) spin.cancel(); }

    private int at(float t) { return Math.floorMod(Math.round(t), nodes.size()); }
    private void go(int k) { int n = nodes.size(); float d = (k - turn) % n; if (d > n / 2f) d -= n; if (d < -n / 2f) d += n; settle(turn + d); }
    private void settle(float to) {
        if (spin != null) spin.cancel();
        spin = ValueAnimator.ofFloat(turn, Math.round(to)).setDuration(560);
        spin.setInterpolator(new OvershootInterpolator(.9f));
        int k = at(to); choose(k);
        spin.addUpdateListener(a -> { turn = (float) a.getAnimatedValue(); place(); });
        spin.start();
    }
    private void choose(int k) {
        if (k == chosen) return;
        nodes.get(chosen).setSelected(false); chosen = k; nodes.get(k).setSelected(true);
        performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK);
        pick.pack(k);
    }

    @Override protected void onMeasure(int w, int h) {
        int wide = MeasureSpec.getSize(w), want = Math.round(Math.min(wide, 440 * u)), high = MeasureSpec.getMode(h) == MeasureSpec.UNSPECIFIED ? want : Math.max(MeasureSpec.getSize(h), getMinimumHeight());
        float label = nodes.get(0).label(), r = 31 * u;
        orbit = Math.min((wide - 92 * u) / 2, (high - 2 * r - label - 14 * u) / 2);
        orbit = Math.min(orbit, 210 * u);
        core = Math.max(40 * u, orbit - 1.14f * (30 * u + label) - 7 * u);
        int side = Math.round(core * 1.74f);
        middle.measure(MeasureSpec.makeMeasureSpec(side, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(side, MeasureSpec.EXACTLY));
        for (Node n : nodes) n.measure(0, 0);
        setMeasuredDimension(wide, high);
    }
    private float cx() { return getWidth() / 2f; }
    private float cy() { return (getHeight() - nodes.get(0).label()) / 2f; }
    @Override protected void onLayout(boolean changed, int l, int t, int r, int b) {
        int s = middle.getMeasuredWidth(), x = Math.round(cx() - s / 2f), y = Math.round(cy() - s / 2f);
        middle.layout(x, y, x + s, y + s);
        for (Node n : nodes) n.layout(0, 0, n.getMeasuredWidth(), n.getMeasuredHeight());
        place();
        if (changed) { removeCallbacks(load); post(load); }
    }
    private void place() {
        int n = nodes.size();
        for (int i = 0; i < n; i++) {
            Node v = nodes.get(i);
            double a = (i - turn) * 2 * Math.PI / n - Math.PI / 2;
            float near = (float) Math.max(0, Math.cos(a + Math.PI / 2)); // 1 at the top
            float s = .9f + .24f * near * near * near;
            v.setPivotX(v.getMeasuredWidth() / 2f); v.setPivotY(v.middle());
            v.setScaleX(s); v.setScaleY(s);
            v.setTranslationX(cx() + orbit * (float) Math.cos(a) - v.getMeasuredWidth() / 2f);
            v.setTranslationY(cy() + orbit * (float) Math.sin(a) - v.middle());
        }
    }

    @Override protected void onDraw(Canvas c) {
        boolean lively = Ui.lively();
        rings.draw(c, cx(), cy(), orbit, core, lively ? (SystemClock.uptimeMillis() - born) / 1000f : 0, getHeight());
        float r = core + 1 * u; box.set(cx() - r, cy() - r, cx() + r, cy() + r);
        if (share > 0) { arc.setColor(Ui.colour(getContext(), R.color.accent)); c.drawArc(box, -90, 360 * share, false, arc); }
        if (lively && getWindowVisibility() == VISIBLE) postInvalidateDelayed(33);
    }

    // Spinning with a finger. Straight up and down stays with the page when the page can scroll.
    private boolean scrolls() { return getRootView() != null && getParent() instanceof View && (canUp((View) getParent())); }
    private static boolean canUp(View v) { for (; v != null; v = v.getParent() instanceof View ? (View) v.getParent() : null) if (v.canScrollVertically(1) || v.canScrollVertically(-1)) return true; return false; }
    private float angle(MotionEvent e) { return (float) (Math.atan2(e.getY() - cy(), e.getX() - cx()) / (2 * Math.PI) * nodes.size()); }
    @Override public boolean onInterceptTouchEvent(MotionEvent e) { return track(e); }
    @Override public boolean onTouchEvent(MotionEvent e) { track(e); return true; }
    private boolean track(MotionEvent e) {
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN: downX = e.getX(); downY = e.getY(); dragging = false; return false;
            case MotionEvent.ACTION_MOVE:
                float dx = Math.abs(e.getX() - downX), dy = Math.abs(e.getY() - downY);
                if (!dragging && Math.hypot(dx, dy) > slop && (dx > dy || !scrolls())) { dragging = true; lastAngle = angle(e); if (spin != null) spin.cancel(); getParent().requestDisallowInterceptTouchEvent(true); }
                if (dragging) {
                    int n = nodes.size(); float a = angle(e), d = a - lastAngle; lastAngle = a;
                    if (d > n / 2f) d -= n; if (d < -n / 2f) d += n;
                    turn -= d; place(); choose(at(turn));
                }
                return dragging;
            case MotionEvent.ACTION_UP: case MotionEvent.ACTION_CANCEL:
                boolean was = dragging; dragging = false; if (was) settle(turn); return was;
            default: return dragging;
        }
    }
    @Override public boolean shouldDelayChildPressedState() { return false; }

    /** One pack on the ring: its face, its name, and a tick when it is in WhatsApp. */
    private static final class Node extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG), t = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final String name;
        private final float u;
        private Drawable face;
        private boolean added;

        Node(Context c, Packs.Pack pack) {
            super(c);
            name = pack.title; u = getResources().getDisplayMetrics().density;
            t.setTypeface(Ui.font(c, R.font.public_sans_bold)); t.setTextSize(android.util.TypedValue.applyDimension(android.util.TypedValue.COMPLEX_UNIT_SP, 12.5f, getResources().getDisplayMetrics())); t.setTextAlign(Paint.Align.CENTER);
            setContentDescription(c.getString(R.string.node, name)); Ui.asButton(this); setClickable(true); setFocusable(true);
            Context app = c.getApplicationContext(); int s = Math.round(58 * u);
            Ui.WORK.execute(() -> { try { Drawable d = Ui.decode(app, "faces/" + pack.look() + ".webp", s); Ui.MAIN.post(() -> { face = d; invalidate(); }); } catch (IOException e) { /* the name still shows */ } });
        }
        float middle() { return 33 * u; }
        float label() { return t.getTextSize() * 1.35f; }
        void added(boolean a) { if (a == added) return; added = a; setContentDescription(getContext().getString(a ? R.string.node_added : R.string.node, name)); invalidate(); }
        @Override protected void onMeasure(int w, int h) { setMeasuredDimension(Math.round(Math.max(66 * u, t.measureText(name) + 4 * u)), Math.round(66 * u + label())); }
        @Override public void setSelected(boolean s) { super.setSelected(s); invalidate(); }
        @Override protected void onDraw(Canvas c) {
            float x = getWidth() / 2f, y = middle(); boolean on = isSelected();
            p.setStyle(Paint.Style.FILL);
            if (on) { p.setColor(Ui.colour(getContext(), R.color.glow)); c.drawCircle(x, y, 33 * u, p); }
            p.setColor(Ui.colour(getContext(), R.color.soft)); c.drawCircle(x, y, 28 * u, p);
            p.setStyle(Paint.Style.STROKE); p.setStrokeWidth((on || isFocused() ? 2.5f : 1) * u); p.setColor(Ui.colour(getContext(), on || isFocused() ? R.color.accent : R.color.line)); c.drawCircle(x, y, 28 * u, p);
            if (face != null) { int s = Math.round(23 * u); face.setBounds(Math.round(x) - s, Math.round(y) - s, Math.round(x) + s, Math.round(y) + s); face.draw(c); }
            if (added) {
                float bx = x + 21 * u, by = y + 18 * u;
                p.setStyle(Paint.Style.FILL); p.setColor(Ui.colour(getContext(), R.color.ground)); c.drawCircle(bx, by, 10.5f * u, p);
                p.setColor(Ui.colour(getContext(), R.color.button)); c.drawCircle(bx, by, 8.5f * u, p);
                p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2.2f * u); p.setStrokeCap(Paint.Cap.ROUND); p.setColor(Ui.colour(getContext(), R.color.on_button));
                c.drawLine(bx - 3.6f * u, by + .2f * u, bx - 1 * u, by + 2.9f * u, p); c.drawLine(bx - 1 * u, by + 2.9f * u, bx + 3.8f * u, by - 2.7f * u, p);
            }
            t.setColor(Ui.colour(getContext(), on ? R.color.bright : R.color.quiet));
            c.drawText(name, x, 63 * u - t.ascent(), t);
        }
    }
}
