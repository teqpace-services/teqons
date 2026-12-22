plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    `maven-publish`
    signing
}

group = "com.teqpace"
version = "0.5.0"

android {
    namespace = "com.teqpace.teqons"
    compileSdk = 36
    defaultConfig {
        minSdk = 21
        consumerProguardFiles("consumer-rules.pro")
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    // The drawings are already compressed.
    androidResources { noCompress += "bin" }
    testOptions { unitTests { isIncludeAndroidResources = true } }
    publishing { singleVariant("release") { withSourcesJar() } }
}

kotlin { jvmToolchain(17) }

dependencies {
    val bom = platform("androidx.compose:compose-bom:2025.06.00")
    implementation(bom)
    api("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.14.1")
    testImplementation("androidx.test:core:1.6.1")
    testImplementation(bom)
    testImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}

// Maven Central asks for a javadoc file with every release. Ours holds the guide.
val guideJar by tasks.registering(Jar::class) {
    archiveClassifier.set("javadoc")
    from("../README.md")
}

publishing {
    // ../publish.sh collects the finished files from this folder.
    repositories { maven { name = "bundle"; url = uri(layout.buildDirectory.dir("central")) } }
    publications {
        register<MavenPublication>("release") {
            groupId = "com.teqpace"
            artifactId = "teqons"
            afterEvaluate { from(components["release"]) }
            artifact(guideJar)
            pom {
                name.set("Teqons")
                description.set("2,981 open-source icons by Teqpace in 10 styles, for Jetpack Compose and Android views.")
                url.set("https://teqons.teqpace.com")
                licenses { license { name.set("MIT"); url.set("https://opensource.org/licenses/MIT") } }
                developers { developer { id.set("teqpace"); name.set("Teqpace"); organization.set("Teqpace Services Ltd."); organizationUrl.set("https://teqpace.com") } }
                scm {
                    url.set("https://github.com/teqpace-services/teqons")
                    connection.set("scm:git:https://github.com/teqpace-services/teqons.git")
                    developerConnection.set("scm:git:ssh://git@github.com/teqpace-services/teqons.git")
                }
            }
        }
    }
}

// Signed with the key already on this computer. Everyday builds and tests skip it.
signing {
    isRequired = providers.gradleProperty("sign").isPresent
    if (isRequired) { useGpgCmd(); sign(publishing.publications["release"]) }
}
