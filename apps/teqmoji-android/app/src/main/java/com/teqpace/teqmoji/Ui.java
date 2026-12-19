package com.teqpace.teqmoji;

import android.animation.ObjectAnimator;
import android.animation.PropertyValuesHolder;
import android.animation.StateListAnimator;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.ImageDecoder;
import android.graphics.Typeface;
import android.graphics.drawable.AnimatedImageDrawable;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.ImageView;
import android.widget.TextView;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Small view helpers shared by the screens. */
final class Ui {
    static final ExecutorService WORK = Executors.newFixedThreadPool(3);
    static final Handler MAIN = new Handler(Looper.getMainLooper());

    static int dp(Context c, float v) { return Math.round(v * c.getResources().getDisplayMetrics().density); }
    static int colour(Context c, int id) { return c.getColor(id); }
    /** False when the person has turned animations off on the phone. */
    static boolean lively() { return Build.VERSION.SDK_INT < 26 || ValueAnimator.areAnimatorsEnabled(); }

    static Typeface font(Context c, int id) {
        if (Build.VERSION.SDK_INT >= 26) return c.getResources().getFont(id);
        return id == R.font.public_sans ? Typeface.SANS_SERIF : Typeface.DEFAULT_BOLD;
    }

    static Drawable round(Context c, int colour, float r) { GradientDrawable d = new GradientDrawable(); d.setColor(colour); d.setCornerRadius(dp(c, r)); return d; }
    static Drawable tap(Context c, int colour, float r) { return new RippleDrawable(ColorStateList.valueOf(colour(c, R.color.accent) & 0xFFFFFF | 0x2E000000), round(c, colour, r), round(c, 0xFFFFFFFF, r)); }

    static TextView text(Context c, CharSequence s, float sp, int colour, int font) {
        TextView t = new TextView(c);
        t.setText(s); t.setTextColor(colour(c, colour)); t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp); t.setTypeface(font(c, font));
        if (font == R.font.bricolage) { t.setLetterSpacing(-.015f); t.setLineSpacing(0, .95f); if (Build.VERSION.SDK_INT >= 28) t.setAccessibilityHeading(true); }
        return t;
    }

    static void asButton(View v) {
        v.setAccessibilityDelegate(new View.AccessibilityDelegate() {
            @Override public void onInitializeAccessibilityNodeInfo(View w, android.view.accessibility.AccessibilityNodeInfo i) { super.onInitializeAccessibilityNodeInfo(w, i); i.setClassName("android.widget.Button"); }
        });
    }

    static TextView button(Context c) {
        TextView t = text(c, "", 16, R.color.bright, R.font.public_sans_bold);
        t.setGravity(Gravity.CENTER); t.setMinHeight(dp(c, 48)); t.setPadding(dp(c, 18), dp(c, 8), dp(c, 18), dp(c, 8));
        asButton(t); press(t);
        return t;
    }

    /** A pressed button gives a little. */
    static void press(View v) {
        StateListAnimator s = new StateListAnimator();
        s.addState(new int[] {android.R.attr.state_pressed}, scale(v, .96f, 90)); s.addState(new int[0], scale(v, 1, 180));
        v.setStateListAnimator(s);
    }
    private static ObjectAnimator scale(View v, float to, int ms) { return ObjectAnimator.ofPropertyValuesHolder(v, PropertyValuesHolder.ofFloat(View.SCALE_X, to), PropertyValuesHolder.ofFloat(View.SCALE_Y, to)).setDuration(ms); }

    /** The one button that matters: add the pack, add it to the other WhatsApp, or show that it is there. */
    static void addButton(Activity a, TextView b, Packs.Pack p, WhatsApp.Where w) {
        List<String> left = w.missing;
        boolean there = w.somewhere && left.isEmpty(), part = w.somewhere && !there;
        b.setText(there ? a.getString(R.string.added) : part ? a.getString(R.string.add_more, left.get(0)) : a.getString(R.string.add));
        b.setTextColor(colour(a, there ? R.color.done : part ? R.color.bright : R.color.on_button));
        b.setBackground(there ? round(a, colour(a, R.color.done_fill), 28) : tap(a, colour(a, part ? R.color.soft : R.color.button), 28));
        b.setElevation(there || part ? 0 : dp(a, 10));
        if (Build.VERSION.SDK_INT >= 28) { b.setOutlineSpotShadowColor(colour(a, R.color.button)); b.setOutlineAmbientShadowColor(colour(a, R.color.button)); }
        b.setOnClickListener(there ? null : v -> WhatsApp.add(a, p));
        b.setClickable(!there);
    }

    /** Keeps content clear of the status bar, the camera cut-out and the navigation bar. */
    static void fit(View v, int side, int top, int bottom) {
        v.setOnApplyWindowInsetsListener((w, in) -> {
            int l, t, r, b;
            if (Build.VERSION.SDK_INT >= 30) { android.graphics.Insets q = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()); l = q.left; t = q.top; r = q.right; b = q.bottom; }
            else { l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop(); r = in.getSystemWindowInsetRight(); b = in.getSystemWindowInsetBottom(); }
            w.setPadding(l + side, t + top, r + side, b + bottom);
            return in;
        });
    }

    static Drawable decode(Context c, String path, int size) throws IOException {
        byte[] b = Packs.bytes(c, path);
        if (Build.VERSION.SDK_INT >= 28) return ImageDecoder.decodeDrawable(ImageDecoder.createSource(ByteBuffer.wrap(b)), (dec, info, src) -> dec.setTargetSize(size, size));
        Bitmap m = BitmapFactory.decodeByteArray(b, 0, b.length);
        return new BitmapDrawable(c.getResources(), Bitmap.createScaledBitmap(m, size, size, true));
    }

    static void show(ImageView v, String path, int size) { show(v, path, size, null); }

    /** Loads a sticker off the main thread. Moving ones play on Android 9 and newer, and show their first frame before that. */
    static void show(ImageView v, String path, int size, Runnable then) {
        if (path.equals(v.getTag()) || size <= 0) return;
        v.setTag(path); if (then == null) v.setImageDrawable(null);
        Context c = v.getContext().getApplicationContext();
        WORK.execute(() -> {
            Drawable d;
            try { d = decode(c, path, size); } catch (IOException e) { return; }
            MAIN.post(() -> {
                if (!path.equals(v.getTag())) return; // the view shows another sticker by now
                v.setImageDrawable(d);
                if (Build.VERSION.SDK_INT >= 28 && d instanceof AnimatedImageDrawable && lively()) ((AnimatedImageDrawable) d).start();
                if (then != null) then.run();
            });
        });
    }

    private Ui() {}
}
