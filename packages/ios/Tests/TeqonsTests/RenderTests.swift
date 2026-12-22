import CoreGraphics
import Foundation
import ImageIO
import XCTest
@testable import Teqons

/// Draws icons with Core Graphics and compares them with the same SVG drawn by rsvg-convert, when it is installed.
/// Pictures go to .build/teqons-render/.
final class RenderTests: XCTestCase {
    let out: URL = {
        let u = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../.build/teqons-render").standardized
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        return u
    }()
    let rsvg = ["/opt/homebrew/bin/rsvg-convert", "/usr/local/bin/rsvg-convert", "/usr/bin/rsvg-convert"].first { FileManager.default.isExecutableFile(atPath: $0) }

    /// Premultiplied RGBA bytes of an image.
    func rgba(_ image: CGImage) -> [UInt8] {
        var px = [UInt8](repeating: 0, count: image.width * image.height * 4)
        px.withUnsafeMutableBytes { buf in
            let ctx = CGContext(data: buf.baseAddress, width: image.width, height: image.height, bitsPerComponent: 8, bytesPerRow: image.width * 4,
                                space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue)!
            ctx.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
        }
        return px
    }

    func coverage(_ image: CGImage) -> Double {
        let px = rgba(image)
        var on = 0
        for i in stride(from: 3, to: px.count, by: 4) where px[i] > 16 { on += 1 }
        return Double(on) / Double(image.width * image.height)
    }

    func save(_ image: CGImage, _ url: URL) {
        guard let dest = CGImageDestinationCreateWithURL(url as CFURL, "public.png" as CFString, 1, nil) else { return }
        CGImageDestinationAddImage(dest, image, nil)
        CGImageDestinationFinalize(dest)
    }

    func load(_ url: URL) -> CGImage? {
        guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
        return CGImageSourceCreateImageAtIndex(src, 0, nil)
    }

    func testUnknownNameGivesNothing() {
        XCTAssertNil(Teqons.cgImage("no-such-icon", pixels: 48))
    }

    func testEveryStyleDrawsSomething() throws {
        for style in TeqonStyle.allCases {
            for tile in [false, true] {
                let image = try XCTUnwrap(Teqons.cgImage(.wallet, pixels: 96, options: TeqonOptions(style: style, tile: tile)))
                XCTAssertEqual(image.width, 96)
                XCTAssertGreaterThan(coverage(image), 0.15, "\(style) tile=\(tile)")
            }
        }
    }

    func testFadesWithTheMainColoursAlpha() throws {
        let solid = try XCTUnwrap(Teqons.cgImage(.wallet, pixels: 48, options: TeqonOptions(style: .solid)))
        let faded = try XCTUnwrap(Teqons.cgImage(.wallet, pixels: 48, options: TeqonOptions(style: .solid, primary: TeqonColor(hex: 0x011B33, alpha: 0.5))))
        XCTAssertGreaterThan(rgba(solid).enumerated().filter { $0.offset % 4 == 3 }.map { Int($0.element) }.reduce(0, +),
                             rgba(faded).enumerated().filter { $0.offset % 4 == 3 }.map { Int($0.element) }.reduce(0, +) + 1000)
    }

    func testMatchesRsvg() throws {
        let names = ["wallet", "account", "glasses", "arrow-down", "agbalumo", "atm", "back-10", "ablution-kettle"]
        let size = 96
        var report = "", worst = 0.0
        for name in names {
            for style in TeqonStyle.allCases {
                for tile in [false, true] {
                    let svg = try XCTUnwrap(Teqons.svg(TeqonName(name), options: TeqonOptions(style: style, tile: tile)))
                    let mine = try XCTUnwrap(Teqons.render(svg: svg, pixels: size))
                    let stem = "\(name)-\(style.rawValue)\(tile ? "-tile" : "")"
                    save(mine, out.appendingPathComponent("\(stem).png"))
                    XCTAssertGreaterThan(coverage(mine), 0.05, "\(stem) is blank")
                    guard let rsvg else { continue }
                    let svgURL = out.appendingPathComponent("\(stem).svg"), refURL = out.appendingPathComponent("\(stem).rsvg.png")
                    try svg.write(to: svgURL, atomically: true, encoding: .utf8)
                    let p = Process()
                    p.executableURL = URL(fileURLWithPath: rsvg)
                    p.arguments = ["-w", "\(size)", "-h", "\(size)", "-o", refURL.path, svgURL.path]
                    try p.run(); p.waitUntilExit()
                    guard let ref = load(refURL) else { continue }
                    let a = rgba(mine), b = rgba(ref)
                    var sum = 0.0, bad = 0
                    for i in stride(from: 0, to: a.count, by: 4) {
                        var far = 0
                        for c in 0..<4 { let d = abs(Int(a[i + c]) - Int(b[i + c])); sum += Double(d); far = max(far, d) }
                        if far > 64 { bad += 1 }
                    }
                    let mean = sum / Double(a.count), off = Double(bad) / Double(size * size)
                    worst = max(worst, mean)
                    report += String(format: "%-32@ mean %.2f  off %.3f\n", stem as NSString, mean, off)
                    XCTAssertTrue(mean < 6 && off < 0.03, "\(stem) differs from rsvg-convert: mean \(mean), \(off * 100)% of pixels far off")
                }
            }
        }
        try report.write(to: out.appendingPathComponent("report.txt"), atomically: true, encoding: .utf8)
        print("Compared \(names.count * 20) pictures with rsvg-convert: " + (rsvg == nil ? "skipped, not installed" : String(format: "worst mean difference %.2f of 255", worst)))
    }
}
