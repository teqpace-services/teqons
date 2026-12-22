// swift-tools-version:5.9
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
            resources: [.copy("Resources/icons.bin")]
        ),
        .testTarget(
            name: "TeqonsTests",
            dependencies: ["Teqons"],
            resources: [.copy("Fixtures")]
        ),
    ]
)
