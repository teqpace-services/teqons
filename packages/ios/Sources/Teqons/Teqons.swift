import CoreGraphics
import Foundation

/// The ten looks an icon can have.
public enum TeqonStyle: String, CaseIterable, Hashable, Sendable {
    /// Two-colour outline (the default).
    case line
    /// One-colour outline.
    case mono
    /// Filled, with a coloured accent.
    case solid
    /// Soft tinted body with a coloured accent.
    case duo
    /// Thin lines and one accent on a soft coloured shape.
    case duoOutline = "duo-outline"
    /// Full-colour sticker. Only the outline follows your main colour. Best from 40 points up.
    case sticker
    /// The sticker in your own two colours.
    case stickerDuo = "sticker-duo"
    /// Filled with a three-colour gradient made from your second colour.
    case aurora
    /// Frosted glass over a coloured disc.
    case frost
    /// Glossy 3D.
    case gel
}

/// How the ends and corners of the lines look.
public enum TeqonCorners: String, Hashable, Sendable { case round, sharp }

/// Line weight. Any number from about 1 to 3 works; `.thin`, `.regular` and `.bold` are the three the web uses.
public struct TeqonWeight: Hashable, Sendable, ExpressibleByFloatLiteral, ExpressibleByIntegerLiteral {
    public var value: Double
    public init(_ value: Double) { self.value = value }
    public init(floatLiteral value: Double) { self.value = value }
    public init(integerLiteral value: Int) { self.value = Double(value) }
    public static let thin = TeqonWeight(1.5)
    public static let regular = TeqonWeight(2)
    public static let bold = TeqonWeight(2.5)
}

/// A colour as red, green, blue and alpha from 0 to 1, in sRGB.
public struct TeqonColor: Hashable, Sendable {
    public var red: Double, green: Double, blue: Double, alpha: Double
    public init(red: Double, green: Double, blue: Double, alpha: Double = 1) {
        self.red = red; self.green = green; self.blue = blue; self.alpha = alpha
    }
    /// `0x011B33` → Teqpace navy.
    public init(hex: UInt32, alpha: Double = 1) {
        self.init(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255, alpha: alpha)
    }
    /// Any Core Graphics colour, turned into sRGB.
    public init?(_ color: CGColor) {
        guard let srgb = CGColorSpace(name: CGColorSpace.sRGB),
              let c = color.converted(to: srgb, intent: .defaultIntent, options: nil), let p = c.components, p.count >= 3 else { return nil }
        self.init(red: Double(p[0]), green: Double(p[1]), blue: Double(p[2]), alpha: Double(c.alpha))
    }
    /// Teqpace navy, #011B33: the default main colour.
    public static let navy = TeqonColor(hex: 0x011B33)
    /// Teqpace coral, #FF7A5C: the default second colour.
    public static let coral = TeqonColor(hex: 0xFF7A5C)

    /// `#RRGGBB`, without the alpha.
    public var hex: String {
        func c(_ v: Double) -> Int { Int((max(0, min(1, v)) * 255).rounded()) }
        return String(format: "#%02X%02X%02X", c(red), c(green), c(blue))
    }
}

/// Everything about how one icon is drawn, apart from its size.
public struct TeqonOptions: Hashable, Sendable {
    public var style: TeqonStyle
    /// Main colour. Its alpha fades the whole icon.
    public var primary: TeqonColor
    /// Second (accent) colour. Its alpha is not used.
    public var secondary: TeqonColor
    public var tile: Bool
    public var weight: TeqonWeight
    public var corners: TeqonCorners

    public init(style: TeqonStyle = .line, primary: TeqonColor = .navy, secondary: TeqonColor = .coral,
                tile: Bool = false, weight: TeqonWeight = .regular, corners: TeqonCorners = .round) {
        self.style = style; self.primary = primary; self.secondary = secondary
        self.tile = tile; self.weight = weight; self.corners = corners
    }
}

/// Draws Teqons without SwiftUI: SVG text, Core Graphics images, and the list of names.
/// The drawings load once, the first time any icon is drawn (about 250 KB).
public enum Teqons {
    /// Loads the drawings now, so the first icon on screen does not wait for them (about 50 ms).
    /// Optional; you can call it from a background task at start-up.
    public static func preload() { _ = TeqonData.drawings.count }

    /// Every icon name, in alphabetical order.
    public static var names: [TeqonName] { TeqonData.names.map { TeqonName(rawValue: $0) } }

    /// True when `name` is a Teqon.
    public static func exists(_ name: TeqonName) -> Bool { TeqonData.drawings[name.rawValue] != nil }

    /// The drawing behind an icon.
    public static func drawing(_ name: TeqonName) -> TeqonDrawing? { TeqonData.drawings[name.rawValue] }

    /// The icon as SVG text, the same as `renderTeqon` in @teqons/core gives. Nil when there is no such icon.
    public static func svg(_ name: TeqonName, options: TeqonOptions = TeqonOptions(), size: Int = 24, title: String? = nil) -> String? {
        guard let d = TeqonData.drawings[name.rawValue] else { return nil }
        return TeqonSVG.render(d, style: options.style.rawValue, primary: options.primary.hex, secondary: options.secondary.hex,
                               tile: options.tile, weight: options.weight.value, sharp: options.corners == .sharp, id: "t",
                               size: String(size), title: title)
    }

    private final class Box { let image: CGImage; init(_ image: CGImage) { self.image = image } }
    private static let cache: NSCache<NSString, Box> = {
        let c = NSCache<NSString, Box>()
        c.totalCostLimit = 16 * 1024 * 1024
        return c
    }()

    /// The icon as a `pixels` × `pixels` image. Results are cached. Nil when there is no such icon.
    public static func cgImage(_ name: TeqonName, pixels: Int, options: TeqonOptions = TeqonOptions()) -> CGImage? {
        let size = max(1, min(2048, pixels))
        let key = "\(name.rawValue)|\(size)|\(options.style.rawValue)|\(options.primary.hex)|\(options.primary.alpha)|\(options.secondary.hex)|\(options.tile)|\(options.weight.value)|\(options.corners.rawValue)" as NSString
        if let hit = cache.object(forKey: key) { return hit.image }
        guard let svg = svg(name, options: options), var image = render(svg: svg, pixels: size) else { return nil }
        if options.primary.alpha < 1, let faded = fade(image, CGFloat(options.primary.alpha)) { image = faded }
        cache.setObject(Box(image), forKey: key, cost: size * size * 4)
        return image
    }

    /// Draws any SVG that `TeqonSVG` wrote.
    public static func render(svg: String, pixels: Int) -> CGImage? {
        SVGRenderer(SVGParser.parse(svg)).render(width: pixels, height: pixels)
    }

    private static func fade(_ image: CGImage, _ alpha: CGFloat) -> CGImage? {
        guard let ctx = CGContext(data: nil, width: image.width, height: image.height, bitsPerComponent: 8, bytesPerRow: image.width * 4,
                                  space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue) else { return nil }
        ctx.setAlpha(alpha)
        ctx.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
        return ctx.makeImage()
    }
}
