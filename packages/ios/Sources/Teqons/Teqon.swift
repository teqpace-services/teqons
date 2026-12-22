#if canImport(SwiftUI)
import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

/// One Teqon icon in SwiftUI.
///
/// ```swift
/// Teqon(.wallet)
/// Teqon(.wallet, style: .gel, size: 40, tile: true)
/// Teqon(.bank, color: Color(red: 0.07, green: 0.21, blue: 0.14), secondary: .green, weight: .bold)
/// Teqon("wallet")   // names as text work too
/// ```
/// The icon is decoration for screen readers unless you give it a `label`.
public struct Teqon: View {
    let name: TeqonName
    let style: TeqonStyle
    let size: CGFloat
    let color: Color
    let secondary: Color
    let tile: Bool
    let weight: TeqonWeight
    let corners: TeqonCorners
    let label: String?
    @Environment(\.displayScale) private var displayScale
    @Environment(\.colorScheme) private var colorScheme

    /// - Parameters:
    ///   - name: the icon, typed (`.wallet`) or as text (`"wallet"`). An unknown name draws nothing.
    ///   - style: one of the ten looks.
    ///   - size: the width and height in points.
    ///   - color: the main colour (default Teqpace navy). Its opacity fades the whole icon.
    ///   - secondary: the accent colour (default Teqpace coral).
    ///   - tile: put the icon on a rounded tile.
    ///   - weight: `.thin`, `.regular` or `.bold`, or any number from about 1 to 3.
    ///   - corners: round or sharp line ends.
    ///   - label: what the icon means, for VoiceOver. Leave it nil when the icon is decoration.
    public init(_ name: TeqonName, style: TeqonStyle = .line, size: CGFloat = 24, color: Color = .teqonNavy, secondary: Color = .teqonCoral,
                tile: Bool = false, weight: TeqonWeight = .regular, corners: TeqonCorners = .round, label: String? = nil) {
        self.name = name; self.style = style; self.size = size; self.color = color; self.secondary = secondary
        self.tile = tile; self.weight = weight; self.corners = corners; self.label = label
    }

    public var body: some View {
        let dark = colorScheme == .dark
        let options = TeqonOptions(style: style, primary: TeqonColor(swiftUI: color, dark: dark) ?? .navy,
                                   secondary: TeqonColor(swiftUI: secondary, dark: dark) ?? .coral,
                                   tile: tile, weight: weight, corners: corners)
        let pixels = Int((size * displayScale).rounded())
        Group {
            if let image = Teqons.cgImage(name, pixels: pixels, options: options) {
                if let label {
                    Image(image, scale: displayScale, label: Text(label)).resizable().interpolation(.high)
                } else {
                    Image(decorative: image, scale: displayScale).resizable().interpolation(.high)
                }
            } else {
                Color.clear
            }
        }
        .frame(width: size, height: size)
    }
}

public extension Color {
    /// Teqpace navy, #011B33.
    static let teqonNavy = Color(.sRGB, red: 1 / 255, green: 27 / 255, blue: 51 / 255, opacity: 1)
    /// Teqpace coral, #FF7A5C.
    static let teqonCoral = Color(.sRGB, red: 1, green: 122 / 255, blue: 92 / 255, opacity: 1)
}

extension TeqonColor {
    /// A SwiftUI colour, resolved for light or dark appearance (asset-catalogue and system colours change with it).
    init?(swiftUI color: Color, dark: Bool) {
        #if canImport(UIKit)
        self.init(UIColor(color).resolvedColor(with: UITraitCollection(userInterfaceStyle: dark ? .dark : .light)).cgColor)
        #elseif canImport(AppKit)
        var cg: CGColor?
        (NSAppearance(named: dark ? .darkAqua : .aqua) ?? NSAppearance.currentDrawing()).performAsCurrentDrawingAppearance {
            cg = NSColor(color).usingColorSpace(.sRGB)?.cgColor
        }
        guard let cg else { return nil }
        self.init(cg)
        #else
        guard let cg = color.cgColor else { return nil }
        self.init(cg)
        #endif
    }
}
#endif

#if canImport(UIKit)
import UIKit

public extension UIImage {
    /// A Teqon as a UIImage, for UIKit: `imageView.image = .teqon(.wallet, style: .gel, size: 32)`.
    /// - Parameters:
    ///   - size: width and height in points.
    ///   - scale: pixels per point; the main screen's by default.
    static func teqon(_ name: TeqonName, style: TeqonStyle = .line, size: CGFloat = 24, color: UIColor = UIColor(red: 1 / 255, green: 27 / 255, blue: 51 / 255, alpha: 1),
                      secondary: UIColor = UIColor(red: 1, green: 122 / 255, blue: 92 / 255, alpha: 1), tile: Bool = false,
                      weight: TeqonWeight = .regular, corners: TeqonCorners = .round, scale: CGFloat? = nil) -> UIImage? {
        let scale = scale ?? UITraitCollection.current.displayScale
        let options = TeqonOptions(style: style, primary: TeqonColor(color.cgColor) ?? .navy, secondary: TeqonColor(secondary.cgColor) ?? .coral,
                                   tile: tile, weight: weight, corners: corners)
        guard let image = Teqons.cgImage(name, pixels: Int((size * max(1, scale)).rounded()), options: options) else { return nil }
        return UIImage(cgImage: image, scale: max(1, scale), orientation: .up)
    }
}
#endif
