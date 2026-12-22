import CoreGraphics
import Foundation

/// Draws the SVG that `TeqonSVG` writes into a bitmap with Core Graphics, no other library.
/// It knows exactly what Teqons use: path, circle, rect, g, linear gradients, luminance masks,
/// Gaussian blur and drop shadow filters, group opacity and translate/scale/rotate transforms.
/// Masks, filters and group opacity are drawn on full-size layers and combined pixel by pixel.
final class SVGRenderer {
    private let root: SVGNode
    private var byId: [String: SVGNode] = [:]
    private var width = 0, height = 0
    private static let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!

    init(_ root: SVGNode) {
        self.root = root
        index(root)
    }

    private func index(_ n: SVGNode) {
        if let id = n.attrs["id"] { byId[id] = n }
        n.children.forEach(index)
    }

    private struct Style {
        var fill = "#000", fillOpacity: CGFloat = 1, evenOdd = false
        var stroke = "none", strokeWidth: CGFloat = 1, strokeOpacity: CGFloat = 1
        var cap = CGLineCap.butt, join = CGLineJoin.miter

        func with(_ a: [String: String]) -> Style {
            var s = self
            if let v = a["fill"] { s.fill = v }
            if let v = a["fill-opacity"].flatMap(Double.init) { s.fillOpacity = v }
            if let v = a["fill-rule"] { s.evenOdd = v == "evenodd" }
            if let v = a["stroke"] { s.stroke = v }
            if let v = a["stroke-width"].flatMap(Double.init) { s.strokeWidth = v }
            if let v = a["stroke-opacity"].flatMap(Double.init) { s.strokeOpacity = v }
            switch a["stroke-linecap"] { case "round": s.cap = .round; case "square": s.cap = .square; case "butt": s.cap = .butt; default: break }
            switch a["stroke-linejoin"] { case "round": s.join = .round; case "bevel": s.join = .bevel; case "miter": s.join = .miter; default: break }
            return s
        }
    }

    /// Renders the whole SVG at `w` × `h` pixels.
    func render(width w: Int, height h: Int) -> CGImage? {
        width = max(1, w); height = max(1, h)
        let box = svgNumbers(root.attrs["viewBox"] ?? "0 0 24 24")
        guard box.count == 4, let out = layer() else { return nil }
        // User space (y down) to the bitmap (y up).
        let base = CGAffineTransform(translationX: -box[0], y: -box[1])
            .concatenating(CGAffineTransform(scaleX: CGFloat(width) / box[2], y: CGFloat(height) / box[3]))
            .concatenating(CGAffineTransform(a: 1, b: 0, c: 0, d: -1, tx: 0, ty: CGFloat(height)))
        draw(root, out, base, Style())
        return out.makeImage()
    }

    private func layer() -> CGContext? {
        let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4, space: Self.sRGB,
                            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue)
        ctx?.interpolationQuality = .high
        return ctx
    }

    private func ref(_ v: String?) -> SVGNode? {
        guard let v, let open = v.range(of: "url(#"), let close = v.range(of: ")", range: open.upperBound..<v.endIndex) else { return nil }
        return byId[String(v[open.upperBound..<close.lowerBound])]
    }

    private var full: CGRect { CGRect(x: 0, y: 0, width: width, height: height) }

    private func draw(_ n: SVGNode, _ target: CGContext, _ parent: CGAffineTransform, _ inherited: Style) {
        switch n.tag { case "defs", "title", "desc", "linearGradient", "radialGradient", "mask", "filter", "stop", "clipPath": return; default: break }
        let st = inherited.with(n.attrs)
        let m = CGAffineTransform.svg(n.attrs["transform"]).concatenating(parent)
        let opacity = CGFloat(n.attrs["opacity"].flatMap(Double.init) ?? 1)
        let mask = ref(n.attrs["mask"]), filter = ref(n.attrs["filter"])
        if opacity >= 1 && mask == nil && filter == nil { content(n, target, m, st); return }
        guard opacity > 0, var l = layer() else { return }
        content(n, l, m, st)
        if let filter, let f = applyFilter(filter, l, m) { l = f }
        if let mask { applyMask(mask, l, m) }
        guard let img = l.makeImage() else { return }
        target.saveGState()
        target.setAlpha(opacity)
        target.draw(img, in: full)
        target.restoreGState()
    }

    private func content(_ n: SVGNode, _ target: CGContext, _ m: CGAffineTransform, _ st: Style) {
        let a = n.attrs
        func f(_ k: String) -> CGFloat { CGFloat(a[k].flatMap(Double.init) ?? 0) }
        let path: CGPath
        switch n.tag {
        case "svg", "g":
            for c in n.children { draw(c, target, m, st) }
            return
        case "path":
            guard let d = a["d"] else { return }
            path = SVGPath.parse(d)
        case "circle":
            let r = f("r")
            path = CGPath(ellipseIn: CGRect(x: f("cx") - r, y: f("cy") - r, width: 2 * r, height: 2 * r), transform: nil)
        case "rect":
            let rect = CGRect(x: f("x"), y: f("y"), width: f("width"), height: f("height"))
            var rx = a["rx"].flatMap(Double.init).map { CGFloat($0) } ?? a["ry"].flatMap(Double.init).map { CGFloat($0) } ?? 0
            var ry = a["ry"].flatMap(Double.init).map { CGFloat($0) } ?? rx
            rx = min(rx, rect.width / 2); ry = min(ry, rect.height / 2)
            path = rx > 0 || ry > 0 ? CGPath(roundedRect: rect, cornerWidth: rx, cornerHeight: ry, transform: nil) : CGPath(rect: rect, transform: nil)
        default:
            return
        }
        let rule: CGPathFillRule = st.evenOdd ? .evenOdd : .winding
        target.saveGState()
        target.concatenate(m)
        paint(st.fill, st.fillOpacity, in: target) { ctx, gradient in
            ctx.addPath(path)
            if let gradient { ctx.clip(using: rule); gradient() } else { ctx.fillPath(using: rule) }
        }
        if st.strokeWidth > 0 {
            target.setLineWidth(st.strokeWidth)
            target.setLineCap(st.cap)
            target.setLineJoin(st.join)
            target.setMiterLimit(4)
            paint(st.stroke, st.strokeOpacity, in: target) { ctx, gradient in
                ctx.addPath(path)
                if let gradient { ctx.replacePathWithStrokedPath(); ctx.clip(); gradient() } else { ctx.strokePath() }
            }
        }
        target.restoreGState()
    }

    /// Sets up a colour or a gradient and calls `draw`; for a gradient, `draw` gets a function that paints it into the clip.
    private func paint(_ value: String, _ opacity: CGFloat, in ctx: CGContext, _ draw: (CGContext, (() -> Void)?) -> Void) {
        if value == "none" || opacity <= 0 { return }
        ctx.saveGState()
        defer { ctx.restoreGState() }
        if let g = ref(value) {
            guard g.tag == "linearGradient" else { return }
            let stops = g.children.filter { $0.tag == "stop" }
            guard !stops.isEmpty else { return }
            let colors = stops.map { Self.colour($0.attrs["stop-color"] ?? "#000", CGFloat($0.attrs["stop-opacity"].flatMap(Double.init) ?? 1)) }
            let locations = stops.map { CGFloat(min(1, max(0, $0.attrs["offset"].flatMap(Double.init) ?? 0))) }
            if stops.count == 1 {
                ctx.setFillColor(colors[0]); ctx.setStrokeColor(colors[0]); ctx.setAlpha(opacity)
                draw(ctx, nil)
                return
            }
            guard let gradient = CGGradient(colorsSpace: Self.sRGB, colors: colors as CFArray, locations: locations) else { return }
            func num(_ k: String) -> CGFloat { CGFloat(g.attrs[k].flatMap(Double.init) ?? 0) }
            ctx.setAlpha(opacity)
            draw(ctx) {
                ctx.drawLinearGradient(gradient, start: CGPoint(x: num("x1"), y: num("y1")), end: CGPoint(x: num("x2"), y: num("y2")),
                                       options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
            }
        } else {
            let c = Self.colour(value, opacity)
            ctx.setFillColor(c); ctx.setStrokeColor(c)
            draw(ctx, nil)
        }
    }

    /// `#rgb` or `#rrggbb` (anything else is black) with an opacity.
    static func colour(_ v: String, _ opacity: CGFloat) -> CGColor {
        var h = v.trimmingCharacters(in: .whitespaces)
        if h.hasPrefix("#") { h.removeFirst() }
        if h.count == 3 { h = h.map { "\($0)\($0)" }.joined() }
        var rgb = h.count == 6 ? Int(h, radix: 16) ?? 0 : 0
        if v == "white" { rgb = 0xFFFFFF }
        return CGColor(colorSpace: sRGB, components: [CGFloat((rgb >> 16) & 255) / 255, CGFloat((rgb >> 8) & 255) / 255, CGFloat(rgb & 255) / 255, max(0, min(1, opacity))])!
    }

    // MARK: masks and filters, on premultiplied RGBA bytes

    private func bytes(_ ctx: CGContext) -> UnsafeMutablePointer<UInt8> { ctx.data!.assumingMemoryBound(to: UInt8.self) }

    /// Clips `ctx` to the x, y, width, height of a mask or filter, in user space `m`.
    private func clip(_ ctx: CGContext, to node: SVGNode, _ m: CGAffineTransform) {
        guard let x = node.attrs["x"].flatMap(Double.init) else { return }
        func f(_ k: String) -> CGFloat { CGFloat(node.attrs[k].flatMap(Double.init) ?? 0) }
        ctx.concatenate(m)
        ctx.clip(to: CGRect(x: CGFloat(x), y: f("y"), width: f("width"), height: f("height")))
        ctx.concatenate(m.inverted())
    }

    private func applyMask(_ mask: SVGNode, _ content: CGContext, _ m: CGAffineTransform) {
        guard let ml = layer(), let region = layer() else { return }
        region.saveGState(); clip(region, to: mask, m); region.setFillColor(gray: 1, alpha: 1); region.fill(full); region.restoreGState()
        for c in mask.children { draw(c, ml, m, Style()) }
        let mp = bytes(ml), rp = bytes(region), cp = bytes(content)
        var i = 0
        let count = width * height * 4
        while i < count {
            // luminance of the premultiplied colour = luminance × alpha
            let lum = (0.2125 * Double(mp[i]) + 0.7154 * Double(mp[i + 1]) + 0.0721 * Double(mp[i + 2])) / 255 * (Double(rp[i + 3]) / 255)
            for c in 0..<4 { cp[i + c] = UInt8(max(0, min(255, Double(cp[i + c]) * lum + 0.5))) }
            i += 4
        }
    }

    private func applyFilter(_ filter: SVGNode, _ source: CGContext, _ m: CGAffineTransform) -> CGContext? {
        var current = source
        for fe in filter.children {
            func num(_ k: String, _ d: Double) -> Double { fe.attrs[k].flatMap(Double.init) ?? d }
            switch fe.tag {
            case "feGaussianBlur":
                blur(bytes(current), num("stdDeviation", 0) * Double(m.svgScale))
            case "feDropShadow":
                guard let shadow = layer(), let out = layer() else { continue }
                let flood = Self.colour(fe.attrs["flood-color"] ?? "#000", CGFloat(num("flood-opacity", 1))).components ?? [0, 0, 0, 1]
                let fa = Double(flood[3]), fr = Double(flood[0]) * 255 * fa, fg = Double(flood[1]) * 255 * fa, fb = Double(flood[2]) * 255 * fa
                let px = bytes(current), sh = bytes(shadow)
                var i = 0
                while i < width * height * 4 {
                    let a = Double(px[i + 3]) / 255
                    sh[i] = UInt8(fr * a + 0.5); sh[i + 1] = UInt8(fg * a + 0.5); sh[i + 2] = UInt8(fb * a + 0.5); sh[i + 3] = UInt8(255 * fa * a + 0.5)
                    i += 4
                }
                blur(sh, num("stdDeviation", 0) * Double(m.svgScale))
                let offset = CGSize(width: num("dx", 2), height: num("dy", 2)).applying(m)
                if let s = shadow.makeImage(), let c = current.makeImage() {
                    out.draw(s, in: full.offsetBy(dx: offset.width, dy: offset.height))
                    out.draw(c, in: full)
                }
                current = out
            default:
                continue
            }
        }
        guard filter.attrs["x"] != nil, let clipped = layer(), let img = current.makeImage() else { return current }
        clipped.saveGState(); clip(clipped, to: filter, m); clipped.draw(img, in: full); clipped.restoreGState()
        return clipped
    }

    /// Gaussian blur of premultiplied RGBA, in place, transparent outside. As the SVG filter spec suggests (and browsers
    /// and rsvg do): a sampled kernel below a deviation of 2 pixels, three box blurs from 2 up.
    private func blur(_ px: UnsafeMutablePointer<UInt8>, _ sigma: Double) {
        guard sigma >= 0.05 else { return }
        let w = width, h = height
        var passes: [(size: Int, offset: Int)] = []
        var kernel: [Double] = []
        var r = 0
        if sigma < 2 {
            r = max(1, Int((sigma * 3).rounded(.up)))
            kernel = (0...(2 * r)).map { exp(-Double(($0 - r) * ($0 - r)) / (2 * sigma * sigma)) }
            let sum = kernel.reduce(0, +)
            kernel = kernel.map { $0 / sum }
        } else {
            let d = Int(sigma * 3 * (2 * Double.pi).squareRoot() / 4 + 0.5)
            passes = d % 2 == 1 ? [(d, d / 2), (d, d / 2), (d, d / 2)] : [(d, d / 2), (d, d / 2 - 1), (d + 1, d / 2)]
        }
        var line = [Double](repeating: 0, count: max(w, h)), next = line, prefix = [Double](repeating: 0, count: max(w, h) + 1)
        func run(_ n: Int, _ at: (Int) -> Int) {
            for c in 0..<4 {
                for i in 0..<n { line[i] = Double(px[at(i) + c]) }
                if passes.isEmpty {
                    for i in 0..<n {
                        var acc = 0.0
                        for k in -r...r { let j = i + k; if j >= 0 && j < n { acc += line[j] * kernel[k + r] } }
                        next[i] = acc
                    }
                    swap(&line, &next)
                } else {
                    for (size, offset) in passes {
                        prefix[0] = 0
                        for i in 0..<n { prefix[i + 1] = prefix[i] + line[i] }
                        for i in 0..<n {
                            let a = min(n, max(0, i - offset)), b = min(n, max(0, i - offset + size))
                            next[i] = (prefix[b] - prefix[a]) / Double(size)
                        }
                        swap(&line, &next)
                    }
                }
                for i in 0..<n { px[at(i) + c] = UInt8(max(0, min(255, line[i] + 0.5))) }
            }
        }
        for y in 0..<h { run(w) { (y * w + $0) * 4 } }
        for x in 0..<w { run(h) { ($0 * w + x) * 4 } }
        // keep colour ≤ alpha after rounding
        var i = 0
        while i < w * h * 4 {
            let a = px[i + 3]
            for c in 0..<3 where px[i + c] > a { px[i + c] = a }
            i += 4
        }
    }
}
