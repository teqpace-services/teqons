import CoreGraphics
import Foundation

/// One element of the small SVG that `TeqonSVG` writes.
final class SVGNode {
    let tag: String
    let attrs: [String: String]
    var children: [SVGNode] = []
    init(tag: String, attrs: [String: String]) { self.tag = tag; self.attrs = attrs }
}

/// Reads the SVG that `TeqonSVG` writes: well-formed tags, double-quoted attributes, no CDATA.
enum SVGParser {
    static func parse(_ text: String) -> SVGNode {
        let s = Array(text.utf8)
        var stack: [SVGNode] = []
        var root: SVGNode?
        var i = 0
        func str(_ a: Int, _ b: Int) -> String { String(decoding: s[a..<b], as: UTF8.self) }
        func isSpace(_ c: UInt8) -> Bool { c == 32 || c == 9 || c == 10 || c == 13 }
        func find(_ c: UInt8, from: Int) -> Int { var j = from; while j < s.count && s[j] != c { j += 1 }; return j }
        func add(_ node: SVGNode) { if let parent = stack.last { parent.children.append(node) } else if root == nil { root = node } }
        while i < s.count {
            let lt = find(UInt8(ascii: "<"), from: i)
            if lt >= s.count { break }
            let next = lt + 1 < s.count ? s[lt + 1] : 0
            if next == UInt8(ascii: "/") {
                let node = stack.removeLast()
                add(node)
                i = find(UInt8(ascii: ">"), from: lt) + 1
                continue
            }
            if next == UInt8(ascii: "!") || next == UInt8(ascii: "?") { i = find(UInt8(ascii: ">"), from: lt) + 1; continue }
            var j = lt + 1
            while j < s.count && !isSpace(s[j]) && s[j] != UInt8(ascii: ">") && s[j] != UInt8(ascii: "/") { j += 1 }
            let tag = str(lt + 1, j)
            var attrs: [String: String] = [:]
            while j < s.count {
                while j < s.count && isSpace(s[j]) { j += 1 }
                if s[j] == UInt8(ascii: "/") || s[j] == UInt8(ascii: ">") { break }
                let eq = find(UInt8(ascii: "="), from: j)
                let name = str(j, eq).trimmingCharacters(in: .whitespaces)
                let quote = s[eq + 1]
                let end = find(quote, from: eq + 2)
                attrs[name] = unescape(str(eq + 2, end))
                j = end + 1
            }
            let node = SVGNode(tag: tag, attrs: attrs)
            if j < s.count && s[j] == UInt8(ascii: "/") {
                add(node)
                i = find(UInt8(ascii: ">"), from: j) + 1
            } else {
                stack.append(node)
                i = j + 1
            }
        }
        return root ?? SVGNode(tag: "svg", attrs: [:])
    }

    private static func unescape(_ s: String) -> String {
        guard s.contains("&") else { return s }
        return s.replacingOccurrences(of: "&quot;", with: "\"").replacingOccurrences(of: "&lt;", with: "<")
            .replacingOccurrences(of: "&gt;", with: ">").replacingOccurrences(of: "&#39;", with: "'").replacingOccurrences(of: "&amp;", with: "&")
    }
}

extension CGAffineTransform {
    /// translate, scale, rotate, matrix, skewX and skewY, as in SVG's transform attribute.
    static func svg(_ s: String?) -> CGAffineTransform {
        guard let s, !s.isEmpty else { return .identity }
        var m = CGAffineTransform.identity
        var rest = Substring(s)
        while let open = rest.firstIndex(of: "("), let close = rest[open...].firstIndex(of: ")") {
            let name = rest[rest.startIndex..<open].trimmingCharacters(in: CharacterSet.whitespaces.union(CharacterSet(charactersIn: ",")))
            let v = svgNumbers(String(rest[rest.index(after: open)..<close])).map { CGFloat($0) }
            var t = CGAffineTransform.identity
            switch name {
            case "translate": t = CGAffineTransform(translationX: v.first ?? 0, y: v.count > 1 ? v[1] : 0)
            case "scale": t = CGAffineTransform(scaleX: v[0], y: v.count > 1 ? v[1] : v[0])
            case "rotate":
                let r = v[0] * .pi / 180
                t = CGAffineTransform(rotationAngle: r)
                if v.count >= 3 { t = CGAffineTransform(translationX: -v[1], y: -v[2]).concatenating(t).concatenating(CGAffineTransform(translationX: v[1], y: v[2])) }
            case "matrix": if v.count == 6 { t = CGAffineTransform(a: v[0], b: v[1], c: v[2], d: v[3], tx: v[4], ty: v[5]) }
            case "skewX": t = CGAffineTransform(a: 1, b: 0, c: tan(v[0] * .pi / 180), d: 1, tx: 0, ty: 0)
            case "skewY": t = CGAffineTransform(a: 1, b: tan(v[0] * .pi / 180), c: 0, d: 1, tx: 0, ty: 0)
            default: break
            }
            // SVG lists outer transforms first: a point goes through the last one first.
            m = t.concatenating(m)
            rest = rest[rest.index(after: close)...]
        }
        return m
    }

    /// How much lengths grow, on average.
    var svgScale: CGFloat { sqrt(abs(a * d - b * c)) }
}

/// The numbers in a piece of SVG text.
func svgNumbers(_ s: String) -> [Double] {
    var out: [Double] = []
    var p = SVGPathReader(Array(s.utf8))
    while let v = p.nextNumber() { out.append(v) }
    return out
}

/// Reads numbers and flags from SVG path data.
struct SVGPathReader {
    let s: [UInt8]
    var i = 0
    init(_ s: [UInt8]) { self.s = s }

    mutating func skip() { while i < s.count, s[i] == 32 || s[i] == 44 || s[i] == 9 || s[i] == 10 || s[i] == 13 { i += 1 } }
    var atEnd: Bool { mutating get { skip(); return i >= s.count } }
    mutating func peekIsNumber() -> Bool {
        skip()
        guard i < s.count else { return false }
        let c = s[i]
        return (c >= 48 && c <= 57) || c == 45 || c == 43 || c == 46
    }
    mutating func nextNumber() -> Double? {
        skip()
        // skip anything that cannot start a number (letters in transform lists and the like)
        while i < s.count, !peekIsNumber() { i += 1; skip() }
        guard i < s.count else { return nil }
        let start = i
        if s[i] == 45 || s[i] == 43 { i += 1 }
        var dot = false
        while i < s.count, (s[i] >= 48 && s[i] <= 57) || (s[i] == 46 && !dot) { if s[i] == 46 { dot = true }; i += 1 }
        if i < s.count, s[i] == 101 || s[i] == 69, i + 1 < s.count, (s[i + 1] >= 48 && s[i + 1] <= 57) || s[i + 1] == 45 || s[i + 1] == 43 {
            i += 1
            if s[i] == 45 || s[i] == 43 { i += 1 }
            while i < s.count, s[i] >= 48 && s[i] <= 57 { i += 1 }
        }
        return Double(String(decoding: s[start..<i], as: UTF8.self))
    }
    mutating func number() -> Double { nextNumber() ?? 0 }
    mutating func flag() -> Bool { skip(); guard i < s.count else { return false }; let v = s[i] == 49; i += 1; return v }
}

/// SVG path data as a CGPath. Arcs become cubic curves.
enum SVGPath {
    static func parse(_ d: String) -> CGPath {
        let path = CGMutablePath()
        var r = SVGPathReader(Array(d.utf8))
        var cmd: UInt8 = 0
        var cx = 0.0, cy = 0.0, sx = 0.0, sy = 0.0, lcx = 0.0, lcy = 0.0
        var last: UInt8 = 0
        func pt(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: x, y: y) }
        while !r.atEnd {
            let c = r.s[r.i]
            if (c >= 65 && c <= 90) || (c >= 97 && c <= 122) { cmd = c; r.i += 1 } else if cmd == 0 { break }
            let rel = cmd >= 97
            let ox = rel ? cx : 0, oy = rel ? cy : 0
            let upper = rel ? cmd - 32 : cmd
            switch upper {
            case UInt8(ascii: "M"):
                cx = r.number() + ox; cy = r.number() + oy; sx = cx; sy = cy
                path.move(to: pt(cx, cy))
                cmd = rel ? UInt8(ascii: "l") : UInt8(ascii: "L")
                last = upper
                continue
            case UInt8(ascii: "L"): cx = r.number() + ox; cy = r.number() + oy; path.addLine(to: pt(cx, cy))
            case UInt8(ascii: "H"): cx = r.number() + ox; path.addLine(to: pt(cx, cy))
            case UInt8(ascii: "V"): cy = r.number() + oy; path.addLine(to: pt(cx, cy))
            case UInt8(ascii: "C"), UInt8(ascii: "S"):
                var x1: Double, y1: Double
                if upper == UInt8(ascii: "C") { x1 = r.number() + ox; y1 = r.number() + oy } else {
                    x1 = last == UInt8(ascii: "C") ? 2 * cx - lcx : cx; y1 = last == UInt8(ascii: "C") ? 2 * cy - lcy : cy
                }
                let x2 = r.number() + ox, y2 = r.number() + oy
                cx = r.number() + ox; cy = r.number() + oy
                path.addCurve(to: pt(cx, cy), control1: pt(x1, y1), control2: pt(x2, y2))
                lcx = x2; lcy = y2; last = UInt8(ascii: "C")
                continue
            case UInt8(ascii: "Q"), UInt8(ascii: "T"):
                var qx: Double, qy: Double
                if upper == UInt8(ascii: "Q") { qx = r.number() + ox; qy = r.number() + oy } else {
                    qx = last == UInt8(ascii: "Q") ? 2 * cx - lcx : cx; qy = last == UInt8(ascii: "Q") ? 2 * cy - lcy : cy
                }
                cx = r.number() + ox; cy = r.number() + oy
                path.addQuadCurve(to: pt(cx, cy), control: pt(qx, qy))
                lcx = qx; lcy = qy; last = UInt8(ascii: "Q")
                continue
            case UInt8(ascii: "A"):
                let rx = r.number(), ry = r.number(), rot = r.number()
                let large = r.flag(), sweep = r.flag()
                let x = r.number() + ox, y = r.number() + oy
                arc(path, cx, cy, rx, ry, rot, large, sweep, x, y)
                cx = x; cy = y
            case UInt8(ascii: "Z"):
                path.closeSubpath(); cx = sx; cy = sy
            default:
                return path
            }
            last = upper
        }
        return path
    }

    /// SVG arc (endpoint form) as cubic curves, after the SVG spec's appendix on arcs.
    private static func arc(_ path: CGMutablePath, _ x1: Double, _ y1: Double, _ rxIn: Double, _ ryIn: Double, _ angle: Double,
                            _ large: Bool, _ sweep: Bool, _ x2: Double, _ y2: Double) {
        if x1 == x2 && y1 == y2 { return }
        var rx = abs(rxIn), ry = abs(ryIn)
        if rx == 0 || ry == 0 { path.addLine(to: CGPoint(x: x2, y: y2)); return }
        let phi = angle * .pi / 180, cosP = cos(phi), sinP = sin(phi)
        let dx = (x1 - x2) / 2, dy = (y1 - y2) / 2
        let x1p = cosP * dx + sinP * dy, y1p = -sinP * dx + cosP * dy
        let lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
        if lambda > 1 { rx *= sqrt(lambda); ry *= sqrt(lambda) }
        let num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
        let den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
        var coef = sqrt(max(0, num / den))
        if large == sweep { coef = -coef }
        let cxp = coef * rx * y1p / ry, cyp = -coef * ry * x1p / rx
        let cx = cosP * cxp - sinP * cyp + (x1 + x2) / 2, cy = sinP * cxp + cosP * cyp + (y1 + y2) / 2
        func ang(_ ux: Double, _ uy: Double, _ vx: Double, _ vy: Double) -> Double { atan2(ux * vy - uy * vx, ux * vx + uy * vy) }
        let t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
        var dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
        if !sweep && dt > 0 { dt -= 2 * .pi } else if sweep && dt < 0 { dt += 2 * .pi }
        let parts = max(1, Int((abs(dt) / (.pi / 2)).rounded(.up)))
        let step = dt / Double(parts), kappa = 4.0 / 3 * tan(step / 4)
        func p(_ ex: Double, _ ey: Double) -> CGPoint { CGPoint(x: cx + rx * ex * cosP - ry * ey * sinP, y: cy + rx * ex * sinP + ry * ey * cosP) }
        var t = t1
        for i in 0..<parts {
            let c1 = cos(t), s1 = sin(t), c2 = cos(t + step), s2 = sin(t + step)
            let end = i == parts - 1 ? CGPoint(x: x2, y: y2) : p(c2, s2)
            path.addCurve(to: end, control1: p(c1 - kappa * s1, s1 + kappa * c1), control2: p(c2 + kappa * s2, s2 - kappa * c2))
            t += step
        }
    }
}
