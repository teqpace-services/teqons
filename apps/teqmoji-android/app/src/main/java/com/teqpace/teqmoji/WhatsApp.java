package com.teqpace.teqmoji;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import java.util.ArrayList;
import java.util.List;

/** Talks to WhatsApp and WhatsApp Business: is a pack already there, and please add this one. */
final class WhatsApp {
    static final int ADD = 200;
    private static final String[] APPS = {"com.whatsapp", "com.whatsapp.w4b"}, NAMES = {"WhatsApp", "WhatsApp Business"};

    private static List<Integer> installed(Context c) {
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < APPS.length; i++) try { if (c.getPackageManager().getApplicationInfo(APPS[i], 0).enabled) out.add(i); } catch (PackageManager.NameNotFoundException e) { /* not on this phone */ }
        return out;
    }

    private static boolean has(Context c, String app, String id) {
        Uri uri = new Uri.Builder().scheme("content").authority(app + ".provider.sticker_whitelist_check").appendPath("is_whitelisted")
            .appendQueryParameter("authority", StickerProvider.AUTHORITY).appendQueryParameter("identifier", id).build();
        try (Cursor q = c.getContentResolver().query(uri, null, null, null, null)) {
            return q != null && q.moveToFirst() && q.getInt(q.getColumnIndexOrThrow("result")) == 1;
        } catch (RuntimeException e) { return false; } // an old WhatsApp without this check
    }

    /** Where a pack is: [somewhere] when one WhatsApp has it, [missing] names those on this phone that don't. */
    static final class Where { boolean somewhere; final List<String> missing = new ArrayList<>(); }

    static Where where(Context c, String id) {
        Where w = new Where();
        for (int i : installed(c)) if (has(c, APPS[i], id)) w.somewhere = true; else w.missing.add(NAMES[i]);
        return w;
    }

    static void add(Activity a, Packs.Pack p) {
        List<Integer> todo = new ArrayList<>();
        List<Integer> here = installed(a);
        for (int i : here) if (!has(a, APPS[i], p.id)) todo.add(i);
        if (here.isEmpty()) {
            new AlertDialog.Builder(a).setTitle(R.string.none_title).setMessage(R.string.none_text).setNegativeButton(android.R.string.cancel, null)
                .setPositiveButton(R.string.none_get, (d, w) -> store(a)).show();
        } else if (todo.size() == 1) send(a, p, APPS[todo.get(0)]);
        else if (todo.size() > 1) new AlertDialog.Builder(a).setTitle(R.string.choose).setItems(NAMES, (d, w) -> send(a, p, APPS[w])).show();
    }

    private static void send(Activity a, Packs.Pack p, String app) {
        Intent i = new Intent("com.whatsapp.intent.action.ENABLE_STICKER_PACK").setPackage(app)
            .putExtra("sticker_pack_id", p.id).putExtra("sticker_pack_authority", StickerProvider.AUTHORITY).putExtra("sticker_pack_name", p.name);
        try { a.startActivityForResult(i, ADD); } catch (ActivityNotFoundException | SecurityException e) { failed(a, null); }
    }

    /** WhatsApp sends a reason when a pack breaks its rules. Plain "cancel" needs no message. */
    static void result(Activity a, int request, int result, Intent data) {
        String why = data == null ? null : data.getStringExtra("validation_error");
        if (request == ADD && result == Activity.RESULT_CANCELED && why != null) failed(a, why);
    }

    private static void failed(Activity a, String why) {
        new AlertDialog.Builder(a).setTitle(R.string.fail_title).setMessage(a.getString(R.string.fail_text) + (why == null ? "" : "\n\n" + why)).setPositiveButton(android.R.string.ok, null).show();
    }

    private static void store(Activity a) {
        try { a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.whatsapp"))); } catch (ActivityNotFoundException e) { /* no browser or store */ }
    }

    private WhatsApp() {}
}
