#if canImport(SwiftUI)
import SwiftUI
import XCTest
import Teqons

/// Draws the SwiftUI view itself (ImageRenderer needs macOS 13 or iOS 16; the library works from iOS 15).
final class ViewTests: XCTestCase {
    @MainActor
    func testViewDrawsTheIcon() throws {
        guard #available(macOS 13, iOS 16, *) else { throw XCTSkip("ImageRenderer needs macOS 13") }
        let renderer = ImageRenderer(content: HStack(spacing: 0) {
            Teqon(.wallet, style: .gel, size: 48, tile: true)
            Teqon("bank", size: 48, color: .green, secondary: .orange, weight: .bold)
            Teqon("no-such-icon", size: 48)
        })
        renderer.scale = 2
        let image = try XCTUnwrap(renderer.cgImage)
        XCTAssertEqual(image.width, 288)
        XCTAssertEqual(image.height, 96)
        // The first two thirds have ink, the last (unknown name) is empty.
        let ctx = CGContext(data: nil, width: 288, height: 96, bitsPerComponent: 8, bytesPerRow: 288 * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue)!
        ctx.draw(image, in: CGRect(x: 0, y: 0, width: 288, height: 96))
        let px = ctx.data!.assumingMemoryBound(to: UInt8.self)
        func ink(_ x0: Int, _ x1: Int) -> Int {
            var n = 0
            for y in 0..<96 { for x in x0..<x1 where px[(y * 288 + x) * 4 + 3] > 16 { n += 1 } }
            return n
        }
        XCTAssertGreaterThan(ink(0, 96), 96 * 96 / 2)
        XCTAssertGreaterThan(ink(96, 192), 96 * 96 / 10)
        XCTAssertEqual(ink(192, 288), 0)
    }
}
#endif
