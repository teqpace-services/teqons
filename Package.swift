// swift-tools-version:5.9
// Lets iOS and Mac apps add Teqons straight from GitHub (Swift Package Manager reads this file at the top of the repository).
// The package itself lives in packages/ios; see its README.
import PackageDescription

let package = Package(
    name: "Teqons",
    platforms: [.iOS(.v15), .macOS(.v12), .tvOS(.v15), .visionOS(.v1)],
    products: [
        .library(name: "Teqons", targets: ["Teqons"]),
    ],
    targets: [
        .target(
            name: "Teqons",
            path: "packages/ios/Sources/Teqons",
            resources: [.copy("Resources/icons.bin")]
        ),
    ]
)
