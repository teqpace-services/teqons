import CryptoKit
import XCTest
@testable import Teqons

/// The Swift port must write exactly the SVG that packages/core/src/render.js writes.
final class TeqonSVGTests: XCTestCase {
    // The same option sets as OPTION_SETS in build.mjs.
    struct OptionSet { var primary = TeqonSVG.defaultPrimary, secondary = TeqonSVG.defaultSecondary, weight = 2.0, sharp = false }
    let sets: [String: OptionSet] = [
        "default": OptionSet(),
        "colours-thin-sharp": OptionSet(primary: "#123524", secondary: "#3FA34D", weight: 1.5, sharp: true),
        "bold": OptionSet(primary: "#5B2A86", secondary: "#1E9FC2", weight: 2.5),
    ]

    func render(_ name: String, _ style: String, _ tile: Bool, _ set: String) -> String {
        let s = sets[set]!
        return TeqonSVG.render(TeqonData.drawings[name]!, style: style, primary: s.primary, secondary: s.secondary, tile: tile,
                               weight: s.weight, sharp: s.sharp, id: "t")
    }

    func fixture(_ name: String) throws -> String {
        let url = try XCTUnwrap(Bundle.module.url(forResource: name, withExtension: "tsv", subdirectory: "Fixtures"))
        return try String(contentsOf: url, encoding: .utf8)
    }

    func testReadsEveryIcon() {
        XCTAssertGreaterThan(TeqonData.drawings.count, 2500)
        XCTAssertEqual(Teqons.names.first, "abacus")
        XCTAssertTrue(Teqons.exists(.wallet))
        XCTAssertFalse(Teqons.exists("no-such-icon"))
    }

    func testNumbersPrintLikeJavaScript() {
        XCTAssertEqual(TeqonSVG.n(1.75 * 0.75), "1.313") // an exact tie rounds up, as toFixed does
        XCTAssertEqual(TeqonSVG.n(1.75 - 1.1), "0.65")
        XCTAssertEqual(TeqonSVG.js(1.75 - 1.1), "0.6499999999999999")
        XCTAssertEqual(TeqonSVG.js(1.75 - 0.55), "1.2")
        XCTAssertEqual(TeqonSVG.n(-0.0001), "0")
        XCTAssertEqual(TeqonSVG.n(-0.45 * 1.25), "-0.563")
        XCTAssertEqual(TeqonSVG.js(-0.4), "-0.4")
        XCTAssertEqual(TeqonSVG.js(2), "2")
    }

    func testSampleCasesMatchJavaScript() throws {
        var count = 0
        for line in try fixture("cases").split(separator: "\n") {
            let f = line.split(separator: "\t", omittingEmptySubsequences: false).map(String.init)
            XCTAssertEqual(render(f[0], f[1], f[2] == "1", f[3]), f[4], "\(f[0]) \(f[1]) tile=\(f[2]) \(f[3])")
            count += 1
        }
        XCTAssertEqual(count, 320)
    }

    func testEveryIconInEveryStyleMatchesJavaScript() throws {
        let names = TeqonData.drawings.keys.sorted { a, b in a.utf16.lexicographicallyPrecedes(b.utf16) }
        let order = try fixture("cases") // only to be sure the fixtures are there
        XCTAssertFalse(order.isEmpty)
        var failures: [String] = []
        for line in try fixture("digests").split(separator: "\n") {
            let f = line.split(separator: "\t").map(String.init)
            let key = f[0].split(separator: "/").map(String.init)
            let all = names.map { render($0, key[1], key[2] == "tile", key[0]) }.joined(separator: "\n")
            let got = SHA256.hash(data: Data(all.utf8)).map { String(format: "%02x", $0) }.joined()
            if got != f[1] { failures.append(f[0]) }
        }
        XCTAssertEqual(failures, [], "styles whose output differs from JavaScript")
    }
}
