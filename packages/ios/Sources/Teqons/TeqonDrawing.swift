import Foundation

/// The name of one Teqon. Use the typed names (`.wallet`, `.bank`) or any name as text (`"wallet"`).
public struct TeqonName: RawRepresentable, Hashable, Sendable, ExpressibleByStringLiteral, CustomStringConvertible {
    public let rawValue: String
    public init(rawValue: String) { self.rawValue = rawValue }
    public init(_ rawValue: String) { self.rawValue = rawValue }
    public init(stringLiteral value: String) { self.rawValue = value }
    public var description: String { rawValue }
}

/// One icon as drawn in packages/core: a body path, inner details, outer (accent) parts and a few hints.
/// See the top of packages/core/src/render.js for what every field means.
public struct TeqonDrawing: Sendable {
    let b: String, i: String, o: String
    let l: String?, lo: String?, li: String?, c: String?, lc: String?
    let m: Bool, k: Bool, t: Bool, g: Bool
    let w: Double?, a: Double?
    /// Frost disc [x, y, r], kept as JavaScript prints the numbers.
    let f: [String]?
    let x: String?
    let y: Int?

    init(_ fields: [String: String]) {
        func flag(_ v: String?) -> Bool { v != nil && v != "0" && v != "" && v != "false" }
        func number(_ v: String?) -> Double? { v.flatMap(Double.init).flatMap { $0 == 0 ? nil : $0 } }
        b = fields["b"] ?? ""; i = fields["i"] ?? ""; o = fields["o"] ?? ""
        l = fields["l"]; lo = fields["lo"]; li = fields["li"]; c = fields["c"]; lc = fields["lc"]
        m = flag(fields["m"]); k = flag(fields["k"]); t = flag(fields["t"]); g = flag(fields["g"])
        w = number(fields["w"]); a = number(fields["a"])
        f = fields["f"].map { $0.split(separator: ",").map(String.init) }
        x = fields["x"].flatMap { $0.isEmpty ? nil : $0 }
        y = number(fields["y"]).map { Int($0) }
    }
}

/// All drawings, read from the compressed file that build.mjs writes.
enum TeqonData {
    static let drawings: [String: TeqonDrawing] = load()
    static let names: [String] = drawings.keys.sorted()

    static func load() -> [String: TeqonDrawing] {
        guard let url = Bundle.module.url(forResource: "icons", withExtension: "bin"),
              let packed = try? Data(contentsOf: url) else { return [:] }
        return read(packed)
    }

    static func read(_ packed: Data) -> [String: TeqonDrawing] {
        // Apple's "zlib" is raw DEFLATE, which is what build.mjs writes.
        guard let raw = try? (packed as NSData).decompressed(using: .zlib) as Data,
              let text = String(data: raw, encoding: .utf8) else { return [:] }
        return parse(text)
    }

    static func parse(_ text: String) -> [String: TeqonDrawing] {
        var result: [String: TeqonDrawing] = [:]
        result.reserveCapacity(4096)
        for line in text.split(separator: "\n", omittingEmptySubsequences: true) {
            let parts = line.split(separator: "\u{1F}", omittingEmptySubsequences: false)
            var fields: [String: String] = [:]
            for p in parts.dropFirst() {
                guard let at = p.firstIndex(of: "\u{1E}") else { continue }
                fields[String(p[p.startIndex..<at])] = String(p[p.index(after: at)...])
            }
            result[String(parts[0])] = TeqonDrawing(fields)
        }
        return result
    }
}
