import Foundation
import XCTest
import Teqons

/// Prints how long loading and drawing take. Run with `swift test -c release --filter SpeedTests` for real numbers.
final class SpeedTests: XCTestCase {
    func testSpeed() {
        var t = Date()
        _ = Teqons.exists(.wallet)
        let load = Date().timeIntervalSince(t)
        var lines: [String] = [String(format: "load drawings: %.1f ms", load * 1000)]
        for (style, px) in [(TeqonStyle.line, 72), (.solid, 72), (.sticker, 144), (.aurora, 72), (.frost, 72), (.gel, 72), (.gel, 144)] {
            let names: [TeqonName] = [.bank, .heart, .home, .bell, .camera, .wallet, .account, .glasses, .api, .atm]
            t = Date()
            for n in names { _ = Teqons.cgImage(n, pixels: px, options: TeqonOptions(style: style, secondary: TeqonColor(hex: 0x3FA34D))) }
            lines.append(String(format: "%@ at %d px: %.2f ms per icon", style.rawValue, px, Date().timeIntervalSince(t) * 1000 / Double(names.count)))
        }
        print(lines.joined(separator: "\n"))
    }
}
