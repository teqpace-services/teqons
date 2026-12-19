package com.teqpace.teqmoji;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The sticker packs in assets/contents.json. Each pack's files sit in assets/(pack id)/. */
final class Packs {
    static final class Sticker { String file, emojis, text; }
    static final class Pack {
        String id, name, title, about, publisher, tray, version, website, licence;
        boolean moving;
        final List<Sticker> stickers = new ArrayList<>();
        /** The pack's plain name, the same for its moving and still twins. */
        String look() { return id.replace("teqmoji-", "").replace("-animated", ""); }
    }

    private static List<Pack> all;

    static synchronized List<Pack> all(Context c) {
        if (all == null) {
            try { all = read(c); } catch (IOException | JSONException e) { throw new IllegalStateException("contents.json can't be read", e); }
        }
        return all;
    }

    static Pack find(Context c, String id) {
        for (Pack p : all(c)) if (p.id.equals(id)) return p;
        return null;
    }

    /** The moving or still twin of a pack. */
    static Pack twin(Context c, Pack p, boolean moving) { return find(c, "teqmoji-" + p.look() + (moving ? "-animated" : "")); }

    static byte[] bytes(Context c, String path) throws IOException {
        try (InputStream in = c.getAssets().open(path)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toByteArray();
        }
    }

    private static List<Pack> read(Context c) throws IOException, JSONException {
        JSONArray packs = new JSONObject(new String(bytes(c, "contents.json"), StandardCharsets.UTF_8)).getJSONArray("sticker_packs");
        List<Pack> out = new ArrayList<>();
        for (int i = 0; i < packs.length(); i++) {
            JSONObject o = packs.getJSONObject(i);
            Pack p = new Pack();
            p.id = o.getString("identifier"); p.name = o.getString("name"); p.title = o.getString("title"); p.about = o.getString("about");
            p.publisher = o.getString("publisher"); p.tray = o.getString("tray_image_file"); p.version = o.getString("image_data_version");
            p.website = o.optString("publisher_website"); p.licence = o.optString("license_agreement_website"); p.moving = o.optBoolean("animated_sticker_pack");
            JSONArray list = o.getJSONArray("stickers");
            for (int j = 0; j < list.length(); j++) {
                JSONObject q = list.getJSONObject(j);
                Sticker s = new Sticker();
                s.file = q.getString("image_file"); s.text = q.getString("accessibility_text"); s.emojis = q.getJSONArray("emojis").join(",").replace("\"", "");
                p.stickers.add(s);
            }
            out.add(p);
        }
        return out;
    }

    private Packs() {}
}
