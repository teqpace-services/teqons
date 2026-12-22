import Foundation

/// A line-for-line port of packages/core/src/render.js: turns one drawing into an SVG string in any style.
/// The tests check that it gives exactly the same text as the JavaScript renderer. Change both together.
public enum TeqonSVG {
    public static let defaultPrimary = "#011B33"   // Teqpace navy
    public static let defaultSecondary = "#FF7A5C" // Teqpace coral
    public static let styles = ["line", "mono", "solid", "duo", "duo-outline", "sticker", "sticker-duo", "aurora", "frost", "gel"]

    private static let W = 1.75
    private static let PAL: [Character: String] = [
        "r": "#E23A41", "o": "#FF8A1F", "y": "#FFB81C", "g": "#34A866", "t": "#1E9FC2", "b": "#3B7BEA", "v": "#7B61E0",
        "p": "#F0588F", "w": "#C07A3E", "c": "#FFF0C7", "k": "#BFE0F5", "s": "#B4C3D3", "h": "#ffffff", "d": "#4A5F78",
    ]
    private static let TINTS: [Character: String] = ["p": "#FCE1EA", "o": "#FFE8D1", "y": "#FFF3C4", "g": "#DDF3E6", "k": "#DCEEF6", "v": "#EDE6F7"]
    private static let BLOB = "M12 -.9C18.500 -1.300 24.300 3.900 24.900 11.500C25.300 18.800 19.500 24.500 12 24.900C4.800 25.200 -.6 19.500 -.9 12.300C-1.100 4.800 4.800 -.6 12 -.9Z"
    private static let ALL = #"x="-1" y="-1" width="26" height="26""#
    private static let DIAGONAL = #"x1="4" y1="2" x2="20" y2="22""#

    private static let strokeWidth = try! NSRegularExpression(pattern: #"stroke-width="([\d.]+)""#)
    private static let dataSolid = try! NSRegularExpression(pattern: #"data-solid="\d""#)
    private static let opacityAttr = try! NSRegularExpression(pattern: #" ?opacity="[^"]*""#)
    private static let plainParts = try! NSRegularExpression(pattern: #"<(path|circle)(?![^>]*data-solid)[^>]*/>"#)

    private static func replace(_ re: NSRegularExpression, _ s: String, _ with: (String) -> String) -> String {
        let ns = s as NSString
        var out = ""
        var last = 0
        for match in re.matches(in: s, range: NSRange(location: 0, length: ns.length)) {
            out += ns.substring(with: NSRange(location: last, length: match.range.location - last))
            out += with(match.numberOfRanges > 1 && match.range(at: 1).location != NSNotFound ? ns.substring(with: match.range(at: 1)) : "")
            last = match.range.location + match.range.length
        }
        return out + ns.substring(from: last)
    }

    // MARK: numbers, printed the way JavaScript prints them

    /// `String(v)` in JavaScript.
    static func js(_ v: Double) -> String {
        if v == 0 { return "0" }
        if v == v.rounded(), abs(v) < 1e15 { return String(Int64(v)) }
        return "\(v)" // Swift prints the shortest text that reads back as the same number, as JavaScript does
    }

    /// `+v.toFixed(3)` printed. Rounds the exact binary value half up, as toFixed does.
    static func n(_ v: Double) -> String {
        let exact = String(format: "%.60f", abs(v)) // Apple's printf prints the exact decimal value
        let parts = exact.split(separator: ".")
        let whole = Int(parts[0]) ?? 0
        let frac = Array(parts.count > 1 ? parts[1] : "")
        let three = Int(String(frac.prefix(3))) ?? 0
        let up = frac.count > 3 && frac[3] >= "5"
        let total = whole * 1000 + three + (up ? 1 : 0)
        if total == 0 { return "0" }
        var s = String(total / 1000)
        var f = String(total % 1000)
        f = String(repeating: "0", count: 3 - f.count) + f
        while f.hasSuffix("0") { f.removeLast() }
        if !f.isEmpty { s += "." + f }
        return v < 0 ? "-" + s : s
    }

    // MARK: colour

    private static func hexToRgb(_ hex: String) -> [Int]? {
        let s = hex.trimmingCharacters(in: .whitespaces)
        guard s.hasPrefix("#") else { return nil }
        var h = String(s.dropFirst())
        guard h.count == 3 || h.count == 6, h.allSatisfy({ $0.isHexDigit }) else { return nil }
        if h.count == 3 { h = h.map { "\($0)\($0)" }.joined() }
        guard let v = Int(h, radix: 16) else { return nil }
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
    }

    private static func toHex(_ rgb: [Double]) -> String {
        "#" + rgb.map { v -> String in
            let r = Int(max(0, min(255, (v + 0.5).rounded(.down)))) // Math.round
            let s = String(r, radix: 16)
            return s.count == 1 ? "0" + s : s
        }.joined()
    }

    static func mix(_ colour: String, _ other: String, _ t: Double) -> String {
        guard let a = hexToRgb(colour), let b = hexToRgb(other) else { return colour }
        return toHex((0..<3).map { Double(a[$0]) + Double(b[$0] - a[$0]) * t })
    }

    private static func toHsl(_ c: [Int]) -> [Double] {
        let r = Double(c[0]) / 255, g = Double(c[1]) / 255, b = Double(c[2]) / 255
        let x = max(r, g, b), n = min(r, g, b), d = x - n, l = (x + n) / 2
        if d == 0 { return [0, 0, l] }
        let h = x == r ? ((g - b) / d + 6).truncatingRemainder(dividingBy: 6) : x == g ? (b - r) / d + 2 : (r - g) / d + 4
        return [h * 60, d / (1 - abs(2 * l - 1)), l]
    }

    private static func fromHsl(_ h: Double, _ s: Double, _ l: Double) -> String {
        func f(_ n: Double) -> Double {
            let k = (n + ((h.truncatingRemainder(dividingBy: 360) + 360).truncatingRemainder(dividingBy: 360)) / 30).truncatingRemainder(dividingBy: 12)
            return 255 * (l - s * min(l, 1 - l) * max(-1, min(k - 3, 9 - k, 1)))
        }
        return toHex([f(0), f(8), f(4)])
    }

    private static func clamp(_ v: Double) -> Double { max(0, min(1, v)) }

    private static func tone(_ colour: String, _ base: String, _ shade: String, _ lightest: Double = 1, _ vivid: Double = 1) -> String {
        guard let c = hexToRgb(colour) else { return colour }
        let b = toHsl(hexToRgb(base)!), s = toHsl(hexToRgb(shade)!), h = toHsl(c)
        return fromHsl(h[0] + s[0] - b[0], clamp(pow(h[1], vivid) * (s[1] / b[1])), min(lightest, clamp(s[2] + (h[2] - b[2]) * 0.4)))
    }

    // MARK: SVG pieces

    private typealias Stop = (offset: Double, colour: String, opacity: Double?)

    private static func grad(_ id: String, _ stops: [Stop], _ v: String = DIAGONAL) -> String {
        "<linearGradient id=\"\(id)\" gradientUnits=\"userSpaceOnUse\" \(v)>" +
            stops.map { "<stop offset=\"\(js($0.offset))\" stop-color=\"\($0.colour)\"\($0.opacity.map { " stop-opacity=\"\(js($0))\"" } ?? "")/>" }.joined() +
            "</linearGradient>"
    }
    private static func mask(_ id: String, _ inner: String) -> String { "<mask id=\"\(id)\" maskUnits=\"userSpaceOnUse\" \(ALL)>\(inner)</mask>" }
    private static func blur(_ id: String, _ s: Double) -> String {
        "<filter id=\"\(id)\" filterUnits=\"userSpaceOnUse\" \(ALL)><feGaussianBlur stdDeviation=\"\(js(s))\"/></filter>"
    }
    private static func drop(_ id: String, _ dy: Double, _ s: Double, _ c: String, _ a: Double) -> String {
        "<filter id=\"\(id)\" filterUnits=\"userSpaceOnUse\" \(ALL)><feDropShadow dx=\"0\" dy=\"\(js(dy))\" stdDeviation=\"\(js(s))\" flood-color=\"\(c)\" flood-opacity=\"\(js(a))\"/></filter>"
    }
    private static func paint(_ fill: String, _ m: String) -> String { "<rect \(ALL) fill=\"\(fill)\" mask=\"url(#\(m))\"/>" }
    private static func esc(_ s: String) -> String {
        s.replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "<", with: "&lt;")
            .replacingOccurrences(of: ">", with: "&gt;").replacingOccurrences(of: "\"", with: "&quot;")
    }

    /// Draws `d` as an SVG string, exactly as `renderTeqon(d, options)` does in packages/core.
    /// Colours must be `#rgb` or `#rrggbb`. `weight` is the line weight: 1.5 thin, 2 regular, 2.5 bold.
    public static func render(_ d: TeqonDrawing, style styleIn: String = "line", primary: String = defaultPrimary, secondary: String = defaultSecondary,
                              tile tileIn: Bool = false, weight: Double = 2, sharp: Bool = false, id idIn: String = "tq",
                              size: String = "24", title: String? = nil) -> String {
        var style = styleIn, tile = tileIn
        if style == "badge" { style = "line"; tile = true }
        switch style { case "3d", "soft3d": style = "gel"; case "duotone", "puffy": style = "line"; default: break }
        if !styles.contains(style) { style = "line" }

        let k = (weight > 0 ? weight : 2) / 2
        let ends = sharp ? #"stroke-linecap="square" stroke-linejoin="miter""# : #"stroke-linecap="round" stroke-linejoin="round""#
        let P = esc(primary), S = esc(secondary), id = esc(idIn)
        func p(_ shade: String) -> String { tone(P, defaultPrimary, shade) }
        func s(_ shade: String) -> String { tone(S, defaultSecondary, shade, 1, 0.65) }

        func scaled(_ m: String) -> String { k == 1 ? m : replace(strokeWidth, m) { "stroke-width=\"\(n((Double($0) ?? 0) * k))\"" } }
        func ln(_ m: String, _ c: String, _ w: Double = W) -> String {
            m.isEmpty ? "" : "<g fill=\"none\" stroke=\"\(c)\" stroke-width=\"\(n(w * k))\" \(ends)>\(replace(dataSolid, scaled(m)) { _ in "fill=\"\(c)\"" })</g>"
        }
        let aw = d.a ?? (d.t ? d.w ?? 2.1 : W)
        let dl = d.l ?? "undefined"
        func shape(_ c: String, _ w: Double) -> String {
            if let dw = d.w { return "<path d=\"\(dl)\" fill=\"none\" stroke=\"\(c)\" stroke-width=\"\(n(dw * k + w - W))\" \(ends)/>" }
            return "<path d=\"\(d.b)\" fill=\"\(c)\" stroke=\"\(c)\" stroke-width=\"\(js(w))\" stroke-linejoin=\"\(sharp ? "miter" : "round")\"/>"
        }
        let cut = d.c ?? ""
        func body(_ extra: String = "") -> String { mask(id, shape("#fff", W) + cut + extra) }
        func outer(_ c: String) -> String { ln(d.o, c, aw) }
        func inner(_ c: String = "#fff") -> String { d.m && !d.i.isEmpty ? "<g mask=\"url(#\(id))\">\(ln(d.i, c))</g>" : ln(d.i, c) }
        func stack(_ under: String, _ over: String, _ top: String) -> String { d.k ? over + under + top : under + top + over }
        let lOrB = (d.l?.isEmpty == false) ? d.l! : d.b
        let lcOrCut = (d.lc?.isEmpty == false) ? d.lc! : cut

        var defs = "", art = ""
        switch style {
        case "line", "mono":
            let accent = style == "mono" ? P : S, cuts = d.m && !cut.isEmpty
            let main = "<path d=\"\(lOrB)\" fill=\"none\" stroke=\"\(P)\" stroke-width=\"\(n(W * k))\" \(ends)\(cuts ? " mask=\"url(#\(id))\"" : "")/>"
            let acc = ln((d.lo ?? d.o).replacingOccurrences(of: "data-solid=\"1\"", with: ""), accent), det = ln(d.li ?? d.i, accent)
            if cuts { defs = mask(id, "<rect \(ALL) fill=\"#fff\"/>\(lcOrCut)") }
            art = d.k ? acc + main + det : main + (cuts && !det.isEmpty ? "<g mask=\"url(#\(id))\">\(det)</g>" : det) + acc
        case "solid":
            defs = body(); art = stack(paint(P, id), outer(S), inner())
        case "duo":
            defs = body(); art = stack(paint(tone(P, defaultPrimary, "#C9D3E0", 0.834), id), outer(S), inner(S))
        case "duo-outline", "sticker", "sticker-duo":
            let xs = Array(d.x ?? "tohk")
            let xb = xs[0], xa = xs[1], xi = xs[2], xt = xs[3], xm: Character? = xs.count > 4 ? xs[4] : nil
            func pick(_ c: Character?) -> String { c.flatMap { PAL[$0] } ?? P }
            let full = style == "sticker"
            func part(_ m: String, _ c: String, _ g: Double) -> String {
                ln(replace(strokeWidth, replace(opacityAttr, m) { _ in "" }) { "stroke-width=\"\(n((Double($0) ?? 0) + g / k))\"" }, c, aw + g / k)
            }
            func round(_ c: String, _ g: Double) -> String {
                if let dw = d.w { return "<path d=\"\(dl)\" fill=\"none\" stroke=\"\(c)\" stroke-width=\"\(n(dw * k + g))\" \(ends)/>" }
                return "<path d=\"\(d.b)\" fill=\"\(c)\" stroke=\"\(c)\" stroke-width=\"\(n(W + g))\" \(ends)/>"
            }
            if style == "duo-outline" {
                // Thin lines on a soft shape. Filled accents get an outline, accent lines stay plain.
                let tint = TINTS[xt] ?? "undefined", cuts = d.m && !cut.isEmpty
                let solids = replace(plainParts, d.o) { _ in "" }
                if cuts { defs = mask(id, "<rect \(ALL) fill=\"#fff\"/>\(lcOrCut)") }
                let main = "<g\(cuts ? " mask=\"url(#\(id))\"" : "")>\(!d.b.isEmpty && d.w == nil ? "<path d=\"\(d.b)\" fill=\"\(tint)\"/>" : "")" +
                    "<path d=\"\(lOrB)\" fill=\"none\" stroke=\"\(P)\" stroke-width=\"\(n(1.55 * k))\" \(ends)/></g>"
                let acc = (solids.contains("data-solid") ? part(solids, P, 0) : "") +
                    part(d.o, S, -0.3).replacingOccurrences(of: " fill=\"\(S)\"", with: " fill=\"\(S)\" stroke=\"none\"")
                let det = ln(d.li ?? d.i, P, 1.5)
                art = "\(tile ? "" : "<path d=\"\(BLOB)\" fill=\"\(tint)\"/>")<g transform=\"translate(12 12) scale(\(tile ? "1" : "0.8")) translate(-12 -12)\">" +
                    "\(stack(main, acc, cuts && !det.isEmpty ? "<g mask=\"url(#\(id))\">\(det)</g>" : det))</g>"
            } else {
                // Every part is a wide stroke in the outline colour with its own colour on top.
                let line = 1.5 * k, rim = line + 2.5
                func sil(_ c: String) -> String { round(c, rim) + part(d.o, c, rim) }
                func piece(_ m: String, _ c: String) -> String { part(m, P, line) + part(m, c, -0.1) }
                let cutAt = xm != nil && d.y != nil ? d.y! : 0
                let o = Array(d.o.utf16)
                func slice(_ from: Int, _ to: Int) -> String { String(decoding: o[min(from, o.count)..<min(to, o.count)], as: UTF16.self) }
                let acc = full
                    ? (cutAt != 0 ? piece(slice(0, cutAt), pick(xa)) : "") + piece(slice(cutAt, o.count), pick(xm ?? xa))
                    : piece(d.o, s("#FF7A5C"))
                defs = mask(id, round("#fff", -0.1) + "<g transform=\"translate(-1.1 -1.3)\">\(round("#000", -0.1))</g>")
                let main = round(P, line) + round(full ? pick(xb) : p("#DCE6F1"), -0.1) + "<g opacity=\".16\">\(paint(P, id))</g>"
                // A cut with no accent in it (a crack, a hole) is drawn dark.
                let crack = !cut.isEmpty && d.o.isEmpty ? "<g mask=\"url(#\(id)c)\">\(cut.replacingOccurrences(of: "#000", with: P))</g>" : ""
                if !crack.isEmpty { defs += mask("\(id)c", round("#fff", 0)) }
                let det = ln(d.i, full ? pick(xi) : P) + crack
                art = "<g transform=\"translate(12 12) scale(\(tile ? "0.98" : "0.81")) rotate(-5) translate(-12 -12)\"><g transform=\"translate(.7 1.1)\"><g opacity=\".18\">\(sil(P))</g></g>\(sil("#fff"))\(stack(main, acc, det))</g>"
            }
        case "aurora":
            let u = tile ? "#fff" : "url(#\(id)g)"
            defs = body(d.t && !d.g ? ln(d.o, "#000", aw + (d.w != nil ? 1.5 : 0.8)) : "")
            if !tile { defs += grad("\(id)g", [(0, s("#FF6F55"), nil), (0.5, s("#8B5CF6"), nil), (1, s("#22B8FF"), nil)]) }
            art = stack(paint(u, id), outer(u), inner(tile ? s("#8B5CF6") : "#fff"))
        case "frost":
            let deep = p("#2E5C92"), warm = grad("\(id)b", [(0, s("#FF9A82"), nil), (1, s("#F5623F"), nil)])
            if d.t {
                defs = body() + mask("\(id)r", "<rect \(ALL) fill=\"#fff\"/>\(shape("#000", W - 0.55))") + warm +
                    grad("\(id)g", [(0, p("#A9C8EA"), 0.8), (1, deep, 0.88)]) + grad("\(id)h", [(0, "#fff", 0.85), (1, "#fff", 0.1)])
                art = "<g mask=\"url(#\(id))\"><rect \(ALL) fill=\"url(#\(id)g)\"/>\(paint("url(#\(id)h)", "\(id)r"))</g><g opacity=\".88\">\(outer("url(#\(id)b)"))</g>"
            } else {
                let f = d.f ?? ["17.2", "7", "5.9"]
                let disc = "<circle cx=\"\(f[0])\" cy=\"\(f[1])\" r=\"\(f[2])\" fill=\"url(#\(id)b)\"/>", acc = outer(deep)
                defs = body() + mask("\(id)e", shape("#fff", W) + cut + shape("#000", W - 1.1)) + warm +
                    grad("\(id)g", [(0, p("#8FB4DC"), 0.62), (1, deep, 0.78)]) + grad("\(id)w", [(0, "#fff", 0.9), (1, "#fff", 0.15)]) + blur("\(id)s", 1.5)
                art = "\(disc)\(d.k ? acc : "")<g mask=\"url(#\(id))\"><rect \(ALL) fill=\"\(p("#EAF1F9"))\"/><g filter=\"url(#\(id)s)\">\(disc)</g><rect \(ALL) fill=\"url(#\(id)g)\"/></g>" +
                    "\(paint("url(#\(id)w)", "\(id)e"))\(inner())\(d.k ? "" : acc)"
            }
        case _ where d.t: // gel, thin sign
            let q = d.w != nil ? 1.25 : 1, shine = n(0.7 * q * k)
            defs = body() + grad("\(id)g", [(0, s("#FF9E85"), nil), (0.5, s("#FF7253"), nil), (1, s("#D9482A"), nil)]) +
                grad("\(id)n", tile ? [(0, p("#E3EEFA"), nil), (1, p("#8FB4DC"), nil)] : [(0, p("#3F74AE"), nil), (1, p("#0B2C50"), nil)]) +
                drop("\(id)s", 0.7, 0.6, p("#0B1526"), 0.35) + blur("\(id)b", 0.28)
            art = "<g filter=\"url(#\(id)s)\">\(paint("url(#\(id)g)", id))</g>" +
                "<g mask=\"url(#\(id))\"><g filter=\"url(#\(id)b)\"><path d=\"\(dl)\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".75\" stroke-width=\"\(shine)\" \(ends) transform=\"translate(\(n(-0.45 * q)) \(n(-0.45 * q)))\"/></g></g>" +
                "<g filter=\"url(#\(id)s)\">\(ln(d.o, "url(#\(id)n)", d.w != nil ? aw : 2.3))</g>" +
                "<g opacity=\".5\" transform=\"translate(\(d.w != nil ? "-0.4" : "0") -.5)\" filter=\"url(#\(id)b)\">\(ln(d.o, "#fff", 0.5 * q))</g>"
        default: // gel
            func edge(_ c: String, _ w: Double, _ at: String) -> String {
                "<path d=\"\(d.b)\" fill=\"none\" stroke=\"\(c)\" stroke-width=\"\(js(w))\" stroke-linejoin=\"round\" transform=\"translate(\(at))\" filter=\"url(#\(id)b)\"/>"
            }
            let acc = outer("url(#\(id)n)"), dark = s("#86240F")
            defs = body() + grad("\(id)g", [(0, s("#FFB7A3"), nil), (0.45, s("#FF7253"), nil), (1, s("#DB4B2B"), nil)]) +
                grad("\(id)n", tile ? [(0, p("#E3EEFA"), nil), (1, p("#8FB4DC"), nil)] : [(0, p("#5E8FC4"), nil), (1, p("#0B2C50"), nil)]) +
                grad("\(id)h", [(0, "#fff", 0.8), (1, "#fff", 0)], #"x1="12" y1="3" x2="12" y2="14""#) +
                blur("\(id)b", 0.65) + drop("\(id)s", 1.2, 1, s("#DB4B2B"), 0.38) + drop("\(id)d", 0.5, 0.35, dark, 0.55) +
                (cut.isEmpty ? "" : mask("\(id)k", "<rect \(ALL) fill=\"#fff\"/>\(cut)"))
            art = "\(d.k ? acc : "")<g\(cut.isEmpty ? "" : " mask=\"url(#\(id)k)\"")><g filter=\"url(#\(id)s)\">\(paint("url(#\(id)g)", id))</g></g>" +
                "<g mask=\"url(#\(id))\">\(edge("\(dark)\" stroke-opacity=\".533", 2.6, "-.3 -.8"))\(edge("url(#\(id)h)", 2.4, ".3 .7"))</g>" +
                "\(d.i.isEmpty ? "" : "<g filter=\"url(#\(id)d)\">\(inner())</g>")\(d.k ? "" : acc)"
        }

        let a11y = title != nil ? #"role="img""# : #"aria-hidden="true""#
        func svg(_ box: String, _ dd: String, _ inside: String) -> String {
            "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"\(esc(size))\" height=\"\(esc(size))\" viewBox=\"\(box)\" \(a11y)>" +
                "\(title.map { "<title>\(esc($0))</title>" } ?? "")\(dd.isEmpty ? "" : "<defs>\(dd)</defs>")\(inside)</svg>"
        }
        if !tile { return svg("-1 -1 26 26", defs, art) }

        // Tile: a 32-unit canvas with the icon in the middle.
        let rx = sharp ? 7 : 10, back = "<rect width=\"32\" height=\"32\" rx=\"\(rx)\" fill=\"", t = "url(#\(id)t)"
        let corner = #"x1="2" y1="0" x2="30" y2="32""#
        let sheen = "<rect x=\".75\" y=\".75\" width=\"30.5\" height=\"14\" rx=\"\(rx - 1)\" fill=\"#fff\" fill-opacity=\".1\"/>"
        let ground: String
        switch style {
        case "aurora":
            defs += grad("\(id)t", [(0, s("#FF6F55"), nil), (0.5, s("#8B5CF6"), nil), (1, s("#22B8FF"), nil)], corner); ground = "\(back)\(t)\"/>\(sheen)"
        case "gel":
            defs += grad("\(id)t", [(0, mix(P, "#ffffff", 0.18), nil), (1, mix(P, "#000000", 0.25), nil)], corner); ground = "\(back)\(t)\"/>\(sheen)"
        case "duo-outline", "sticker":
            ground = "\(back)\(TINTS[Array(d.x ?? "tohk")[3]] ?? "undefined")\"/>"
        default:
            ground = "\(back)\(mix(S, "#ffffff", 0.86))\"/>"
        }
        return svg("0 0 32 32", defs, "\(ground)<g transform=\"translate(5 5) scale(.9167)\">\(art)</g>")
    }
}
