package com.teqpace.teqons.example

import android.os.Bundle
import android.widget.ImageView
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.teqpace.teqons.Teqon
import com.teqpace.teqons.TeqonOptions
import com.teqpace.teqons.TeqonStyle
import com.teqpace.teqons.TeqonWeight
import com.teqpace.teqons.Teqons
import com.teqpace.teqons.setTeqon

/** Every style of a few icons, plain and on a tile, plus one in a plain Android ImageView. */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val icons = listOf(Teqons.Wallet, Teqons.Bank, Teqons.Heart, Teqons.Account)
        setContent {
            MaterialTheme {
                Column(Modifier.systemBarsPadding().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    for (style in TeqonStyle.entries) {
                        Text(style.name)
                        // Plain on one line, on a tile on the next, so the row fits narrow phones.
                        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                            for (name in icons) Teqon(name, style = style, size = 40.dp)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                            for (name in icons) Teqon(name, style = style, size = 40.dp, tile = true)
                        }
                    }
                    Text("Your own colours, bold")
                    Teqon(Teqons.Bank, color = Color(0xFF123524), secondary = Color(0xFF3FA34D), weight = TeqonWeight.Bold, size = 48.dp)
                    Text("The README examples")
                    ReadmeExamples()
                    Text("In a plain ImageView")
                    AndroidView(
                        factory = { ImageView(it).apply { setTeqon(Teqons.Wallet, TeqonOptions(style = TeqonStyle.Gel, tile = true)) } },
                        modifier = Modifier.size(64.dp),
                    )
                }
            }
        }
    }
}
