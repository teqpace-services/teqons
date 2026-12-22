package com.teqpace.teqons.example

import android.content.Context
import android.widget.ImageView
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Button
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.teqpace.teqons.Teqon
import com.teqpace.teqons.TeqonDrawable
import com.teqpace.teqons.TeqonOptions
import com.teqpace.teqons.TeqonRenderer
import com.teqpace.teqons.TeqonStyle
import com.teqpace.teqons.Teqons
import com.teqpace.teqons.setTeqon

/** The examples from the README, so the build checks that they still compile. */
@Composable
fun ReadmeExamples() {
    Column {
        Teqon(Teqons.Wallet)
        Teqon(Teqons.Wallet, size = 48.dp, style = TeqonStyle.Gel, color = Color(0xFF3949AB), secondary = Color(0xFFFF9800))
        Teqon("arrow-right")
        Button(onClick = { }) {
            Teqon(Teqons.Wallet, color = Color.White, secondary = Color.White, size = 18.dp)
            Spacer(Modifier.width(8.dp))
            Text("Pay now")
        }
        IconButton(onClick = { }) {
            Teqon(Teqons.Search, contentDescription = "Search")
        }
        NavigationBar {
            NavigationBarItem(selected = true, onClick = { }, icon = { Teqon(Teqons.Home, style = TeqonStyle.Solid) }, label = { Text("Home") })
            NavigationBarItem(selected = false, onClick = { }, icon = { Teqon(Teqons.Wallet) }, label = { Text("Wallet") })
        }
    }
}

@Suppress("unused")
fun readmeViews(context: Context, imageView: ImageView) {
    imageView.setTeqon(Teqons.Wallet, TeqonOptions(style = TeqonStyle.Gel, tile = true))
    val icon = TeqonDrawable(context, Teqons.Wallet, TeqonOptions(style = TeqonStyle.Solid))
    val bitmap = TeqonRenderer.bitmap(context, Teqons.Wallet, sizePx = 96)
    val svg = TeqonRenderer.svg(context, Teqons.Wallet, TeqonOptions(style = TeqonStyle.Aurora))
    TeqonRenderer.preload(context)
    println(listOf(icon, bitmap, svg))
}
