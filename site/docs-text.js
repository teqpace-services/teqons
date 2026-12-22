// The words and code on the Docs page. scripts/docs.test.mjs checks every icon name and style used here.
const STYLE_USE = [
  ['line', 'Line', 'Most screens'], ['mono', 'Mono', 'One colour. Menus, and things that are off'], ['solid', 'Solid', 'Filled. Menus, and things that are on'],
  ['duo', 'Duo', 'Calm pages and settings'], ['duo-outline', 'Duo outline', 'Lists and categories'], ['sticker', 'Sticker', 'Fun screens. Best at 40 or bigger'],
  ['sticker-duo', 'Sticker duo', 'Stickers in your own two colours'], ['aurora', 'Aurora', 'Things people should notice'], ['frost', 'Frost', 'Big icons and empty pages'], ['gel', 'Gel 3D', 'Welcome screens and big buttons'],
];
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

export const DOCS = {
  styles: STYLE_USE,
  flutter: {
    label: 'Flutter', icon: 'devices', lead: 'For Android, iPhone, web and desktop apps made with Flutter 3.27 or newer.',
    steps: [
      { title: 'Add Teqons to your app', text: 'Open a terminal in your app’s folder and run this.', code: 'flutter pub add teqons' },
      { title: 'Tell your file about it', text: 'Put this line at the very top of the Dart file where you want the icon.', code: "import 'package:teqons/teqons.dart';" },
      { title: 'Use an icon', text: 'Write it anywhere you would put a widget. If your app was already running, stop it and start it again once.', code: 'TeqIcon(Teqons.wallet)', show: [['wallet', { size: 64 }]] },
    ],
    look: (style) => (style === 'line' ? 'TeqIcon(Teqons.wallet)' : `TeqIcon(Teqons.wallet, style: TeqonStyle.${camel(style)})`),
    settings: [
      ['Size', 'size: 48', 'Normally 24'], ['Main colour', 'primary: Colors.indigo', 'Normally dark navy'], ['Second colour', 'secondary: Colors.orange', 'For the small details'],
      ['Line thickness', 'weight: 1.5', '1.5 is thin, 2 is normal, 2.5 is bold'], ['Corners', 'corners: TeqonCorners.sharp', 'Normally round'], ['Tile behind it', 'tile: true', 'A rounded square, like an app icon'],
      ['Words for screen readers', "semanticLabel: 'Wallet'", 'Read aloud to people who can’t see the icon'],
    ],
    all: "TeqIcon(\n  Teqons.wallet,\n  size: 48,\n  style: TeqonStyle.gel,\n  primary: Colors.indigo,\n  secondary: Colors.orange,\n)",
    allShow: ['wallet', { style: 'gel', size: 48, primary: '#3F51B5', secondary: '#FF9800' }],
    find: { text: 'Search on the Icons page and note the name. In your code, take out the dashes and give the next letter a capital. You can also type “Teqons.” and let your editor suggest names.', code: "// arrow-right becomes:\nTeqIcon(Teqons.arrowRight)\n\n// or use the plain name, for example from your server:\nTeqIcon('arrow-right')" },
    recipes: [
      { title: 'A button', code: "FilledButton.icon(\n  onPressed: () {},\n  icon: const TeqIcon(Teqons.wallet, primary: Colors.white, secondary: Colors.white),\n  label: const Text('Pay now'),\n)" },
      { title: 'An icon people can tap', code: "IconButton(\n  tooltip: 'Search',\n  onPressed: () {},\n  icon: const TeqIcon(Teqons.search),\n)" },
      { title: 'A bottom menu', code: "NavigationBar(\n  destinations: const [\n    NavigationDestination(\n      icon: TeqIcon(Teqons.home, style: TeqonStyle.mono),\n      selectedIcon: TeqIcon(Teqons.home, style: TeqonStyle.solid),\n      label: 'Home',\n    ),\n    NavigationDestination(\n      icon: TeqIcon(Teqons.user, style: TeqonStyle.mono),\n      selectedIcon: TeqIcon(Teqons.user, style: TeqonStyle.solid),\n      label: 'Me',\n    ),\n  ],\n)" },
      { title: 'A row in a list', code: "ListTile(\n  leading: const TeqIcon(Teqons.bell, style: TeqonStyle.gel, tile: true, size: 40),\n  title: const Text('Notifications'),\n  onTap: () {},\n)" },
    ],
    help: [
      ['It says “String can’t be assigned to IconData”', 'You wrote Icon(Teqons.wallet). Teqons have their own widget: write TeqIcon(Teqons.wallet).'],
      ['I can’t see the icon on a dark background', 'The normal main colour is dark navy. Choose a light one: primary: Colors.white.'],
      ['There is an empty space where the icon should be', 'The name is probably misspelt. A wrong name never crashes your app, it just draws nothing.'],
      ['The shadows or the frosted blur look hard-edged', 'The soft version needs Flutter 3.44 or newer. Run flutter upgrade.'],
      ['Will 2,981 icons make my app big?', 'They add about 1 MB before your app is compressed. They stay sharp at any size and work without internet.'],
    ],
    more: ['the full Flutter guide on pub.dev', 'https://pub.dev/packages/teqons'],
  },
  web: {
    label: 'Website', icon: 'globe', lead: 'For websites made with Vue, Svelte, Angular, Laravel, plain JavaScript or anything else that uses npm. Using React? Choose React above. No npm? Choose No code and download the pictures.',
    steps: [
      { title: 'Add Teqons to your project', text: 'Open a terminal in your project’s folder and run this.', code: 'npm install @teqons/core' },
      { title: 'Turn it on once', text: 'Put these two lines in your main JavaScript file, such as main.js or app.js. Every page that loads that file can now show icons.', code: "import { defineTeqonElement } from '@teqons/core';\ndefineTeqonElement();" },
      { title: 'Put an icon where you want it', text: 'Write this in your HTML. The icon’s name goes between the quotes. Always close the tag.', code: '<ti n="wallet"></ti>', show: [['wallet', { size: 64 }]] },
    ],
    look: (style) => (style === 'line' ? '<ti n="wallet"></ti>' : `<ti n="wallet" v="${style}"></ti>`),
    settings: [
      ['Size', 'sz="48"', 'Normally 24'], ['Main colour', 'p="#3f51b5"', 'Normally dark navy'], ['Second colour', 's="#ff9800"', 'For the small details'],
      ['Line thickness', 'w="thin"', 'thin, regular or bold'], ['Corners', 'c="sharp"', 'Normally round'], ['Tile behind it', 't', 'A rounded square, like an app icon. Just the letter t'],
      ['Words for screen readers', 'l="Wallet"', 'Read aloud to people who can’t see the icon'],
    ],
    all: '<ti n="wallet" v="gel" sz="48" p="#3f51b5" s="#ff9800"></ti>',
    allShow: ['wallet', { style: 'gel', size: 48, primary: '#3F51B5', secondary: '#FF9800' }],
    find: { text: 'Search on the Icons page and use the name exactly as it is written there.', code: '<ti n="arrow-right"></ti>' },
    recipes: [
      { title: 'A button', code: '<button>\n  <ti n="wallet" v="mono" p="currentColor"></ti>\n  Pay now\n</button>' },
      { title: 'With classes, the way other icon sets do it', code: '<i class="ti ti-bell"></i>\n<i class="ti ti-bell ti-gel ti-tile ti-40"></i>' },
      { title: 'Change an icon when someone taps it', code: `<ti id="like" n="heart" v="mono" sz="40"></ti>\n<script>\n  const like = document.querySelector('#like');\n  like.onclick = () => like.setAttribute('v', 'gel');\n</script>` },
      { title: 'Load only the icons you use', code: "import { renderTeqon } from '@teqons/core/render';\nimport { Wallet } from '@teqons/core/drawings';\n\ndocument.querySelector('#pay').innerHTML =\n  renderTeqon(Wallet, { variant: 'gel', size: 40 });" },
    ],
    help: [
      ['Nothing shows up', 'Check that the two lines in step 2 run on that page, that the name is spelt right, and that you closed the tag: <ti n="wallet"></ti>.'],
      ['Vue or Angular warns about the <ti> tag', 'Write it with classes: <i class="ti ti-wallet"></i>. It does the same thing, and they already know the <i> tag.'],
      ['Everything after the icon disappeared', 'The tag wasn’t closed. Write <ti n="wallet"></ti>, never <ti n="wallet" />.'],
      ['I can’t see the icon on a dark background', 'The normal main colour is dark navy. Choose a light one: p="white".'],
      ['Will it change my other icons?', 'No. It only draws into <ti> and <teq> tags, and <i> tags marked with “ti”.'],
      ['Will it make my website heavy?', 'The whole set is about 300 KB when it is sent to visitors. To send only the icons you use, follow “Load only the icons you use” above.'],
    ],
    more: ['every option, with short names too', 'https://github.com/teqpace-services/teqons#use-it'],
  },
  react: {
    label: 'React', icon: 'code', lead: 'For React, Next.js, Vite and Remix. Works with React 17 or newer.',
    steps: [
      { title: 'Add Teqons to your project', text: 'Open a terminal in your project’s folder and run this.', code: 'npm install @teqons/react' },
      { title: 'Bring in the icon you want', text: 'Put this at the top of your component’s file. Your app only carries the icons you bring in, so it stays small.', code: "import { WalletTeqon } from '@teqons/react';" },
      { title: 'Use it', text: 'Write it anywhere in your component.', code: '<WalletTeqon />', show: [['wallet', { size: 64 }]] },
    ],
    look: (style) => (style === 'line' ? '<WalletTeqon />' : `<WalletTeqon variant="${style}" />`),
    settings: [
      ['Size', 'size={48}', 'Normally 24'], ['Main colour', 'primary="#3f51b5"', 'Normally dark navy'], ['Second colour', 'secondary="#ff9800"', 'For the small details'],
      ['Line thickness', 'weight="thin"', 'thin, regular or bold'], ['Corners', 'corners="sharp"', 'Normally round'], ['Tile behind it', 'tile', 'A rounded square, like an app icon'],
      ['Words for screen readers', 'title="Wallet"', 'Read aloud to people who can’t see the icon'],
    ],
    all: '<WalletTeqon\n  variant="gel"\n  size={48}\n  primary="#3f51b5"\n  secondary="#ff9800"\n/>',
    allShow: ['wallet', { style: 'gel', size: 48, primary: '#3F51B5', secondary: '#FF9800' }],
    find: { text: 'Search on the Icons page and note the name. In your code, take out the dashes, start each word with a capital, and add Teqon at the end.', code: "// arrow-right becomes:\nimport { ArrowRightTeqon } from '@teqons/react';\n\n// or choose by name. This loads every icon:\nimport { Teqon } from '@teqons/react';\n<Teqon name=\"arrow-right\" />" },
    recipes: [
      { title: 'A button', code: "import { WalletTeqon } from '@teqons/react';\n\nexport function PayButton({ onPay }) {\n  return (\n    <button onClick={onPay}>\n      <WalletTeqon variant=\"mono\" primary=\"currentColor\" /> Pay now\n    </button>\n  );\n}" },
      { title: 'On and off', code: "import { useState } from 'react';\nimport { HeartTeqon } from '@teqons/react';\n\nexport function Like() {\n  const [on, setOn] = useState(false);\n  return (\n    <button onClick={() => setOn(!on)} aria-pressed={on} aria-label=\"Like\">\n      <HeartTeqon size={40} variant={on ? 'gel' : 'mono'} />\n    </button>\n  );\n}" },
    ],
    help: [
      ['It says the icon is not exported', 'Check the name: arrow-right becomes ArrowRightTeqon, with a capital for each word and Teqon at the end.'],
      ['I can’t see the icon on a dark background', 'The normal main colour is dark navy. Choose a light one: primary="white".'],
      ['Next.js warns that the server and browser don’t match', 'Use React 18 or newer.'],
      ['My app became big', 'Teqon and Ti load every icon. Use the single ones, such as WalletTeqon.'],
    ],
    more: ['every option, with short names too', 'https://github.com/teqpace-services/teqons#use-it'],
  },
  native: {
    label: 'React Native', icon: 'atom', lead: 'For iPhone and Android apps made with React Native or Expo.',
    soon: 'Coming soon: this package is ready but not on npm yet. The steps below will work as soon as it is.',
    steps: [
      { title: 'Add Teqons to your app', text: 'Open a terminal in your app’s folder and run this. Made with Expo? Run npm install @teqons/react-native, then npx expo install react-native-svg.', code: 'npm install @teqons/react-native react-native-svg' },
      { title: 'Bring in the icon you want', text: 'Put this at the top of your screen’s file.', code: "import { WalletTeqon } from '@teqons/react-native';" },
      { title: 'Use it', text: 'Write it anywhere you would put a view.', code: '<WalletTeqon />', show: [['wallet', { size: 64 }]] },
    ],
    look: (style) => (style === 'line' ? '<WalletTeqon />' : `<WalletTeqon variant="${style}" />`),
    settings: [
      ['Size', 'size={48}', 'Normally 24'], ['Main colour', 'primary="#3f51b5"', 'Normally dark navy. color works too'], ['Second colour', 'secondary="#ff9800"', 'For the small details'],
      ['Line thickness', 'weight="thin"', 'thin, regular or bold'], ['Corners', 'corners="sharp"', 'Normally round'], ['Tile behind it', 'tile', 'A rounded square, like an app icon'],
      ['Words for screen readers', 'title="Wallet"', 'Read aloud to people who can’t see the icon'],
    ],
    all: '<WalletTeqon\n  variant="gel"\n  size={48}\n  primary="#3f51b5"\n  secondary="#ff9800"\n/>',
    allShow: ['wallet', { style: 'gel', size: 48, primary: '#3F51B5', secondary: '#FF9800' }],
    find: { text: 'Search on the Icons page and note the name. In your code, take out the dashes, start each word with a capital, and add Teqon at the end.', code: "// arrow-right becomes:\nimport { ArrowRightTeqon } from '@teqons/react-native';\n\n// or choose by name. This loads every icon:\nimport { Teqon } from '@teqons/react-native';\n<Teqon name=\"arrow-right\" />" },
    recipes: [
      { title: 'An icon people can tap', code: "import { Pressable } from 'react-native';\nimport { HeartTeqon } from '@teqons/react-native';\n\n<Pressable onPress={like}>\n  <HeartTeqon size={32} variant={liked ? 'gel' : 'mono'} title=\"Like\" />\n</Pressable>" },
      { title: 'On a tile, in your colours', code: '<BellTeqon variant="aurora" tile size={40} primary="#123524" secondary="#3FA34D" />' },
    ],
    help: [
      ['It says the icon is not exported', 'Check the name: arrow-right becomes ArrowRightTeqon, with a capital for each word and Teqon at the end.'],
      ['Nothing shows, or it says react-native-svg is missing', 'Install it as in step 1, then stop your app and start it again. With Expo, use npx expo install react-native-svg so the version matches.'],
      ['The Gel or Frost shadows don’t show', 'They need react-native-svg 15.6 or newer. Update it.'],
      ['I can’t see the icon on a dark background', 'The normal main colour is dark navy. Choose a light one: primary="white".'],
    ],
    more: ['every option, with short names too', 'https://github.com/teqpace-services/teqons/tree/main/packages/react-native#readme'],
  },
  android: {
    label: 'Android', icon: 'mobile', lead: 'For Android apps written in Kotlin with Jetpack Compose, or with ordinary Android views. Android 5.0 or newer.',
    soon: 'Coming soon: this library is ready but not on Maven Central yet. Until it is, the guide on GitHub shows how to add it from the Teqons folder.',
    steps: [
      { title: 'Add Teqons to your app', text: 'Open build.gradle.kts in your app folder, add this line inside dependencies { … }, then press Sync Now.', code: 'implementation("com.teqpace:teqons:0.5.0")' },
      { title: 'Tell your file about it', text: 'Put this line at the top of the Kotlin file where you want the icon.', code: 'import com.teqpace.teqons.*' },
      { title: 'Use an icon', text: 'Write it anywhere in a Compose screen.', code: 'Teqon(Teqons.Wallet)', show: [['wallet', { size: 64 }]] },
    ],
    look: (style) => (style === 'line' ? 'Teqon(Teqons.Wallet)' : `Teqon(Teqons.Wallet, style = TeqonStyle.${camel('-' + style)})`),
    settings: [
      ['Size', 'size = 48.dp', 'Normally 24.dp'], ['Main colour', 'color = Color(0xFF3F51B5)', 'Normally dark navy'], ['Second colour', 'secondary = Color(0xFFFF9800)', 'For the small details'],
      ['Line thickness', 'weight = TeqonWeight.Thin', 'Thin, Regular or Bold'], ['Corners', 'corners = TeqonCorners.Sharp', 'Normally round'], ['Tile behind it', 'tile = true', 'A rounded square, like an app icon'],
      ['Words for screen readers', 'contentDescription = "Wallet"', 'Read aloud by TalkBack'],
    ],
    all: 'Teqon(\n    Teqons.Wallet,\n    size = 48.dp,\n    style = TeqonStyle.Gel,\n    color = Color(0xFF3F51B5),\n    secondary = Color(0xFFFF9800),\n)',
    allShow: ['wallet', { style: 'gel', size: 48, primary: '#3F51B5', secondary: '#FF9800' }],
    find: { text: 'Search on the Icons page and note the name. In your code, take out the dashes and start each word with a capital. You can also type “Teqons.” and let Android Studio suggest names.', code: '// arrow-right becomes:\nTeqon(Teqons.ArrowRight)\n\n// or use the plain name, for example from your server:\nTeqon("arrow-right")' },
    recipes: [
      { title: 'An icon people can tap', code: 'IconButton(onClick = { /* search */ }) {\n    Teqon(Teqons.Search, contentDescription = "Search")\n}' },
      { title: 'In an ordinary ImageView', code: 'imageView.setTeqon(\n    Teqons.Wallet,\n    TeqonOptions(style = TeqonStyle.Gel, tile = true),\n)' },
    ],
    help: [
      ['There is an empty space where the icon should be', 'The name is probably misspelt. A wrong name never crashes your app, it just draws nothing.'],
      ['I can’t see the icon on a dark background', 'The normal main colour is dark navy. Choose a light one: color = Color.White.'],
      ['Will it make my app big?', 'About 380 KB. The icons are drawn on the phone, so there are no picture files.'],
    ],
    more: ['the full Android guide', 'https://github.com/teqpace-services/teqons/tree/main/packages/android#readme'],
  },
  ios: {
    label: 'iPhone', icon: 'tablet', lead: 'For iPhone, iPad and Mac apps made with SwiftUI or UIKit. iOS 15 or macOS 12 and newer.',
    steps: [
      { title: 'Add Teqons to your app', text: 'In Xcode, choose File, then Add Package Dependencies…, paste this address in the search box, and press Add Package.', code: 'https://github.com/teqpace-services/teqons' },
      { title: 'Tell your file about it', text: 'Put this line at the top of the Swift file where you want the icon.', code: 'import Teqons' },
      { title: 'Use an icon', text: 'Write it anywhere you would put a view.', code: 'Teqon(.wallet)', show: [['wallet', { size: 64 }]] },
    ],
    look: (style) => (style === 'line' ? 'Teqon(.wallet)' : `Teqon(.wallet, style: .${camel(style)})`),
    settings: [
      ['Size', 'size: 48', 'Normally 24'], ['Main colour', 'color: .indigo', 'Normally dark navy'], ['Second colour', 'secondary: .orange', 'For the small details'],
      ['Tile behind it', 'tile: true', 'A rounded square, like an app icon'], ['Line thickness', 'weight: .thin', '.thin, .regular or .bold'], ['Corners', 'corners: .sharp', 'Normally round'],
      ['Words for screen readers', 'label: "Wallet"', 'Read aloud by VoiceOver'],
    ],
    all: 'Teqon(.wallet, style: .gel, size: 48, color: .indigo, secondary: .orange)',
    allShow: ['wallet', { style: 'gel', size: 48, primary: '#3F51B5', secondary: '#FF9800' }],
    find: { text: 'Search on the Icons page and note the name. In your code, write it after a dot, take out the dashes and give the next letter a capital. You can also type “Teqon(.” and let Xcode suggest names.', code: '// arrow-right becomes:\nTeqon(.arrowRight)\n\n// or use the plain name, for example from your server:\nTeqon("arrow-right")' },
    recipes: [
      { title: 'A button', code: 'Button {\n    pay()\n} label: {\n    Label {\n        Text("Pay now")\n    } icon: {\n        Teqon(.wallet, color: .white, secondary: .white)\n    }\n}' },
      { title: 'In UIKit', code: 'imageView.image = UIImage.teqon(.wallet, style: .gel, size: 48)' },
    ],
    help: [
      ['The settings give an error', 'They must come in the order of the table above. You can leave any of them out.'],
      ['There is an empty space where the icon should be', 'The name is probably misspelt. A wrong name never crashes your app, it just draws nothing.'],
      ['Will it make my app big?', 'About 570 KB. The icons are drawn on the phone, so there are no picture files.'],
    ],
    more: ['the full iPhone guide', 'https://github.com/teqpace-services/teqons/tree/main/packages/ios#readme'],
  },
  design: {
    label: 'No code', icon: 'palette', lead: 'For Figma, Canva, PowerPoint, Word, flyers and social posts. You only need to download a picture.',
    steps: [
      { title: 'Find your icon', text: 'Open the Icons page and search, for example “food” or “money”.', go: ['Open the Icons page', '#icons'], show: [['burger', { style: 'sticker', size: 56 }], ['money', { style: 'sticker', size: 56 }], ['airplane', { style: 'sticker', size: 56 }]] },
      { title: 'Choose how it looks', text: 'Use the bar above the icons to pick a style and your two colours. Every icon changes together, so your design matches.', show: [['burger', { style: 'line', size: 56 }], ['burger', { style: 'duo', size: 56 }], ['burger', { style: 'aurora', size: 56 }], ['burger', { style: 'gel', size: 56 }]] },
      { title: 'Download it', text: 'Click the icon. A small window opens with two buttons: PNG 512 and SVG. PNG is right for every style. SVG is best for Line and Mono: it stays sharp at any size and you can change its colours.', show: [['burger', { style: 'gel', size: 96 }]] },
      { title: 'Put it in your design', text: 'Every app takes the same file.', rows: [['Figma', 'Drag the file from your downloads onto the page. For Line and Mono you can also click Copy SVG on our site, then paste in Figma'], ['Canva', 'Open Uploads, choose Upload files, pick the file, then click it to add it'], ['Word, PowerPoint', 'Choose Insert, then Pictures, and pick the PNG']] },
    ],
    look: (style) => `Choose “${STYLE_USE.find(([s]) => s === style)[1]}” in the Style row`,
    help: [
      ['Is there a Figma or Canva plugin?', 'A Figma plugin is on its way to the Figma Community: search every icon, pick a style and colours, and drop it on your page. There is no Canva app yet, so for Canva download the icons as above.'],
      ['Can I use them in work I get paid for?', 'Yes. The icons are free for personal and paid work, and you don’t have to credit us.'],
      ['The SVG looks wrong in my design app', 'Some apps drop the glass, glow and shadows. Use the PNG for those styles.'],
      ['Can I get the chat stickers too?', 'Yes, on the Chat stickers page. They are free to send and share, but please ask before you sell them.'],
      ['The icon I need isn’t there', 'Ask us for it with “Request one” at the bottom of this page. We draw the most-wanted ones.'],
    ],
  },
};
