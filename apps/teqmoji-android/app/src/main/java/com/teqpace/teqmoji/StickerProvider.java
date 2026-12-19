package com.teqpace.teqmoji;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.res.AssetFileDescriptor;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.List;

/** What WhatsApp reads: the names and paths here are fixed by WhatsApp (github.com/WhatsApp/stickers), so don't change them. */
public final class StickerProvider extends ContentProvider {
    static final String AUTHORITY = "com.teqpace.teqmoji.stickers";

    @Override public boolean onCreate() { return true; }

    @Override public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        List<String> path = uri.getPathSegments();
        String kind = path.isEmpty() ? "" : path.get(0), id = path.size() > 1 ? path.get(1) : null;
        MatrixCursor out;
        if (kind.equals("metadata")) {
            out = new MatrixCursor(new String[] {"sticker_pack_identifier", "sticker_pack_name", "sticker_pack_publisher", "sticker_pack_icon", "android_play_store_link", "ios_app_download_link",
                "sticker_pack_publisher_email", "sticker_pack_publisher_website", "sticker_pack_privacy_policy_website", "sticker_pack_license_agreement_website", "image_data_version",
                "whatsapp_will_not_cache_stickers", "animated_sticker_pack"});
            for (Packs.Pack p : Packs.all(getContext())) if (id == null || id.equals(p.id))
                out.addRow(new Object[] {p.id, p.name, p.publisher, p.tray, "", "", "", p.website, "", p.licence, p.version, 0, p.moving ? 1 : 0});
        } else if (kind.equals("stickers") && id != null) {
            out = new MatrixCursor(new String[] {"sticker_file_name", "sticker_emoji", "sticker_accessibility_text"});
            Packs.Pack p = Packs.find(getContext(), id);
            if (p != null) for (Packs.Sticker s : p.stickers) out.addRow(new Object[] {s.file, s.emojis, s.text});
        } else throw new IllegalArgumentException("Unknown URI: " + uri);
        out.setNotificationUri(getContext().getContentResolver(), uri);
        return out;
    }

    @Override public AssetFileDescriptor openAssetFile(Uri uri, String mode) throws FileNotFoundException {
        List<String> path = uri.getPathSegments();
        if (path.size() == 3 && path.get(0).equals("stickers_asset")) {
            Packs.Pack p = Packs.find(getContext(), path.get(1));
            String file = path.get(2);
            // Only files that are in the pack's list can be opened.
            boolean known = p != null && file.equals(p.tray);
            if (p != null) for (Packs.Sticker s : p.stickers) known |= file.equals(s.file);
            if (known) try { return getContext().getAssets().openFd(p.id + "/" + file); } catch (IOException e) { throw new FileNotFoundException(e.getMessage()); }
        }
        throw new FileNotFoundException(uri.toString());
    }

    @Override public String getType(Uri uri) {
        List<String> path = uri.getPathSegments();
        String kind = path.isEmpty() ? "" : path.get(0);
        switch (kind) {
            case "metadata": return "vnd.android.cursor." + (path.size() > 1 ? "item" : "dir") + "/vnd." + AUTHORITY + ".metadata";
            case "stickers": return "vnd.android.cursor.dir/vnd." + AUTHORITY + ".stickers";
            case "stickers_asset": return uri.getLastPathSegment().endsWith(".png") ? "image/png" : "image/webp";
            default: throw new IllegalArgumentException("Unknown URI: " + uri);
        }
    }

    @Override public Uri insert(Uri uri, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
