package com.teqpace.teqmoji;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** One screen: the ring of packs, the pack you picked, and one button to add it. */
public final class MainActivity extends Activity {
    private final List<Packs.Pack> packs = new ArrayList<>(); // the moving ones; each has a still twin
    private boolean moving = true;
    private int chosen;
    private Orbit orbit;
    private TextView head, name, about, see, add;
    private TextView[] kinds;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b != null) { moving = b.getBoolean("moving", true); chosen = b.getInt("chosen", 0); }
        for (Packs.Pack p : Packs.all(this)) if (p.moving) packs.add(p);
        Configuration cfg = getResources().getConfiguration();
        boolean side = cfg.screenWidthDp > cfg.screenHeightDp && cfg.screenWidthDp >= 560;
        int gap = Ui.dp(this, 20);

        LinearLayout top = column(), low = column();
        top.setPadding(gap, 0, gap, 0); low.setPadding(gap, 0, gap, 0);
        LinearLayout brand = new LinearLayout(this);
        brand.setGravity(Gravity.CENTER_VERTICAL);
        ImageView mark = new ImageView(this);
        mark.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        Ui.show(mark, "faces/every-day.webp", Ui.dp(this, 34));
        brand.addView(mark, new LinearLayout.LayoutParams(Ui.dp(this, 34), Ui.dp(this, 34)));
        TextView app = Ui.text(this, getString(R.string.app_name), 17, R.color.bright, R.font.public_sans_bold);
        app.setPadding(Ui.dp(this, 10), 0, 0, 0); brand.addView(app);
        top.addView(brand);
        head = Ui.text(this, "", 30, R.color.bright, R.font.bricolage); head.setPadding(0, Ui.dp(this, 14), 0, 0);
        top.addView(head);
        TextView spin = Ui.text(this, getString(R.string.spin), 16, R.color.body, R.font.public_sans); spin.setPadding(0, Ui.dp(this, 2), 0, Ui.dp(this, 6));
        top.addView(spin);

        orbit = new Orbit(this, packs, chosen, k -> { chosen = k; fill(); });
        orbit.setMinimumHeight(Ui.dp(this, side ? 240 : 340));
        orbit.middle().setOnClickListener(v -> see()); Ui.asButton(orbit.middle());

        name = Ui.text(this, "", 26, R.color.bright, R.font.bricolage);
        about = Ui.text(this, "", 16, R.color.body, R.font.public_sans); about.setPadding(0, Ui.dp(this, 2), 0, Ui.dp(this, 14)); about.setMinLines(side ? 1 : 2);
        low.addView(name); low.addView(about);
        LinearLayout pick = new LinearLayout(this);
        kinds = new TextView[] {Ui.button(this), Ui.button(this)};
        for (int i = 0; i < 2; i++) {
            final boolean m = i == 0;
            kinds[i].setText(m ? R.string.moving : R.string.still);
            kinds[i].setOnClickListener(v -> { if (moving != m) { moving = m; fill(); } });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2); lp.setMarginEnd(Ui.dp(this, 8)); pick.addView(kinds[i], lp);
        }
        pick.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1));
        see = Ui.button(this); see.setTextColor(Ui.colour(this, R.color.accent)); see.setBackground(Ui.tap(this, 0, 24)); see.setPadding(Ui.dp(this, 10), 0, Ui.dp(this, 10), 0);
        see.setOnClickListener(v -> see());
        pick.addView(see);
        low.addView(pick);
        add = Ui.button(this); add.setMinHeight(Ui.dp(this, 56)); add.setTextSize(17);
        LinearLayout.LayoutParams ap = new LinearLayout.LayoutParams(-1, -2); ap.topMargin = Ui.dp(this, 14); ap.bottomMargin = Ui.dp(this, 14);
        low.addView(add, ap);
        low.addView(Ui.text(this, getString(R.string.footer), 12, R.color.quiet, R.font.public_sans));
        low.setClipToPadding(false); low.setClipChildren(false);

        LinearLayout page = column();
        ViewGroup root;
        if (side) {
            page.setGravity(Gravity.CENTER_VERTICAL); page.addView(top); low.setPadding(gap, gap, gap, 0); page.addView(low);
            ScrollView scroll = new ScrollView(this); scroll.setFillViewport(true); scroll.addView(page);
            LinearLayout two = new LinearLayout(this); two.setClipChildren(false); two.setClipToPadding(false);
            two.addView(orbit, new LinearLayout.LayoutParams(0, -1, 1)); two.addView(scroll, new LinearLayout.LayoutParams(0, -1, 1));
            root = two;
        } else {
            page.addView(orbit, new LinearLayout.LayoutParams(-1, 0, 1)); page.addView(low);
            page.addView(top, 0); orbit.setZ(-1); // its rings run behind the words
            ScrollView scroll = new ScrollView(this); scroll.setFillViewport(true); scroll.setVerticalScrollBarEnabled(false); scroll.addView(page);
            root = scroll;
        }
        Ui.fit(root, 0, Ui.dp(this, 12), Ui.dp(this, 10));
        setContentView(root);
        fill();
    }

    private LinearLayout column() { LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setClipChildren(false); return l; }
    private Packs.Pack pack() { return Packs.twin(this, packs.get(chosen), moving); }
    private void see() { startActivity(new Intent(this, PackActivity.class).putExtra("id", pack().id)); }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putBoolean("moving", moving); b.putInt("chosen", chosen); }
    @Override protected void onResume() { super.onResume(); look(); orbit.start(); }
    @Override protected void onPause() { super.onPause(); orbit.stop(); }
    @Override protected void onActivityResult(int q, int r, Intent d) { super.onActivityResult(q, r, d); WhatsApp.result(this, q, r, d); }

    private void fill() {
        Packs.Pack p = pack();
        name.setText(p.title); about.setText(p.about); see.setText(getString(R.string.see, p.stickers.size()));
        for (int i = 0; i < 2; i++) {
            boolean on = (i == 0) == moving;
            kinds[i].setBackground(Ui.tap(this, Ui.colour(this, on ? R.color.bright : R.color.soft), 24));
            kinds[i].setTextColor(Ui.colour(this, on ? R.color.ground : R.color.bright)); kinds[i].setSelected(on);
        }
        orbit.play(p);
        Ui.addButton(this, add, p, where == null ? new WhatsApp.Where() : where[chosen][moving ? 0 : 1]);
    }

    private WhatsApp.Where[][] where; // [pack][moving, still]

    /** Asks WhatsApp what it has, off the main thread. */
    private void look() {
        Ui.WORK.execute(() -> {
            WhatsApp.Where[][] w = new WhatsApp.Where[packs.size()][2];
            for (int i = 0; i < w.length; i++) for (int k = 0; k < 2; k++) w[i][k] = WhatsApp.where(this, Packs.twin(this, packs.get(i), k == 0).id);
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                where = w;
                boolean[] there = new boolean[w.length]; int n = 0, moods = 0;
                for (int i = 0; i < w.length; i++) { there[i] = w[i][0].somewhere || w[i][1].somewhere; if (there[i]) n++; moods += packs.get(i).stickers.size(); }
                head.setText(n == 0 ? getString(R.string.head_none, moods) : n == w.length ? getString(R.string.head_all) : getResources().getQuantityString(R.plurals.head_some, n, n));
                orbit.added(there);
                Ui.addButton(this, add, pack(), w[chosen][moving ? 0 : 1]);
            });
        });
    }
}
