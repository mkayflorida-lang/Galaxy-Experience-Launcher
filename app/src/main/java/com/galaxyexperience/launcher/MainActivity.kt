package com.galaxyexperience.launcher

import android.app.role.RoleManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView

private val Night = Color(0xFF101116)
private val CardNight = Color(0xFF222630)
private val Blue = Color(0xFFB9C9FF)

data class AppEntry(val title: String, val packageName: String, val icon: android.graphics.drawable.Drawable)

class MainActivity : ComponentActivity() {
    private val roleRequest = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {}
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { GalaxyApp(onDefault = { requestDefaultLauncher() }) }
    }
    private fun requestDefaultLauncher() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val manager = getSystemService(RoleManager::class.java)
            if (manager.isRoleAvailable(RoleManager.ROLE_HOME) && !manager.isRoleHeld(RoleManager.ROLE_HOME)) {
                roleRequest.launch(manager.createRequestRoleIntent(RoleManager.ROLE_HOME))
            }
        } else startActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME))
    }
}

@Composable
private fun GalaxyApp(onDefault: () -> Unit) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var screen by remember { mutableStateOf("Home") }
    var query by remember { mutableStateOf("") }
    var showQuick by remember { mutableStateOf(false) }
    var dark by remember { mutableStateOf(true) }
    val apps = remember { discoverApps(context) }
    val background = if (dark) Night else Color(0xFFF3F4F8)
    val foreground = if (dark) Color.White else Color(0xFF171923)
    val surface = if (dark) CardNight else Color.White

    MaterialTheme(colorScheme = if (dark) darkColorScheme(primary = Blue, background = background, surface = surface)
                 else lightColorScheme(primary = Color(0xFF405B9A), background = background, surface = surface)) {
        Box(Modifier.fillMaxSize().background(background)) {
            Column(Modifier.fillMaxSize()) {
                Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Galaxy Experience", color = foreground, fontSize = 19.sp, fontWeight = FontWeight.SemiBold)
                    Row {
                        IconButton(onClick = { showQuick = true }) { Icon(Icons.Default.Tune, "Quick panel", tint = foreground) }
                        IconButton(onClick = { screen = "Settings" }) { Icon(Icons.Default.Settings, "Settings", tint = foreground) }
                    }
                }
                when (screen) {
                    "Apps" -> {
                        OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                            singleLine = true, placeholder = { Text("Search apps") }, leadingIcon = { Icon(Icons.Default.Search, null) })
                        AppGrid(apps.filter { it.title.contains(query, true) }, context, foreground, Modifier.weight(1f))
                    }
                    "Settings" -> SettingsPage(dark, { dark = it }, onDefault,
                        { context.startActivity(Intent(Settings.ACTION_SETTINGS)) }, { screen = "Home" }, foreground)
                    else -> HomePage(apps, context, foreground, surface,
                        { query = ""; screen = "Apps" }, { screen = "Settings" }, { showQuick = true })
                }
            }
            if (showQuick) QuickPanel(dark, { dark = it }, { showQuick = false },
                { showQuick = false; screen = "Settings" },
                { showQuick = false; context.startActivity(Intent(Settings.ACTION_SETTINGS)) })
        }
    }
}

@Composable
private fun HomePage(apps: List<AppEntry>, context: Context, fg: Color, tile: Color,
                     openApps: () -> Unit, openSettings: () -> Unit, openQuick: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
        Spacer(Modifier.height(25.dp))
        Text("Your day at a glance", color = fg.copy(alpha = .65f), fontSize = 14.sp)
        Text("9:41", color = fg, fontSize =  sixtySp(), fontWeight = FontWeight.Light)
        Text("Welcome home", color = fg.copy(alpha = .8f), fontSize = 16.sp)
        Spacer(Modifier.height(26.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            FeatureTile("Quick controls", Icons.Default.Tune, Modifier.weight(1f), tile, fg, openQuick)
            FeatureTile("Launcher settings", Icons.Default.Settings, Modifier.weight(1f), tile, fg, openSettings)
        }
        Spacer(Modifier.height(24.dp))
        Text("Your apps", color = fg, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
        AppGrid(apps.take(12), context, fg, Modifier.weight(1f), columns = 4)
        Row(Modifier.fillMaxWidth().padding(vertical = 12.dp).background(tile, RoundedCornerShape(30.dp)).padding(6.dp),
            horizontalArrangement = Arrangement.SpaceEvenly) {
            IconButton(onClick = openApps) { Icon(Icons.Default.Apps, "All apps", tint = fg) }
            IconButton(onClick = openQuick) { Icon(Icons.Default.Tune, "Quick panel", tint = fg) }
            IconButton(onClick = openSettings) { Icon(Icons.Default.Settings, "Settings", tint = fg) }
        }
    }
}
private fun sixtySp() = 60.sp

@Composable
private fun FeatureTile(title: String, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier,
                        color: Color, fg: Color, action: () -> Unit) {
    Column(modifier.background(color, RoundedCornerShape(23.dp)).clickable { action() }.padding(16.dp)) {
        Icon(icon, null, tint = fg, modifier = Modifier.size(25.dp))
        Spacer(Modifier.height(20.dp))
        Text(title, color = fg, fontSize = 14.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun AppGrid(apps: List<AppEntry>, context: Context, fg: Color, modifier: Modifier, columns: Int = 4) {
    LazyVerticalGrid(columns = GridCells.Fixed(columns), modifier = modifier.fillMaxWidth(),
        contentPadding = PaddingValues(vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)) {
        items(apps, key = { it.packageName }) { app ->
            Column(Modifier.fillMaxWidth().clickable {
                context.packageManager.getLaunchIntentForPackage(app.packageName)?.let(context::startActivity)
            }.padding(5.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                AndroidView(factory = { android.widget.ImageView(it).apply {
                    setImageDrawable(app.icon); scaleType = android.widget.ImageView.ScaleType.FIT_CENTER
                } }, modifier = Modifier.size(42.dp))
                Spacer(Modifier.height(6.dp))
                Text(app.title, color = fg, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}

@Composable
private fun QuickPanel(dark: Boolean, setDark: (Boolean) -> Unit, close: () -> Unit,
                       settings: () -> Unit, androidSettings: () -> Unit) {
    val bg = if (dark) Color(0xFF151820) else Color(0xFFF2F3F7)
    val fg = if (dark) Color.White else Color(0xFF171923)
    Column(Modifier.fillMaxSize().background(bg).padding(20.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("Quick panel", color = fg, fontSize = 26.sp, fontWeight = FontWeight.SemiBold)
            IconButton(onClick = close) { Icon(Icons.Default.Close, "Close", tint = fg) }
        }
        Text("Quick controls and appearance", color = fg.copy(alpha = .65f))
        Spacer(Modifier.height(24.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            QuickTile("Internet settings", Icons.Default.Wifi, Modifier.weight(1f), fg) {
                androidSettings()
            }
            QuickTile("Bluetooth settings", Icons.Default.Bluetooth, Modifier.weight(1f), fg) {
                androidSettings()
            }
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            QuickTile("Sound settings", Icons.Default.VolumeUp, Modifier.weight(1f), fg) {
                androidSettings()
            }
            QuickTile("Display settings", Icons.Default.Brightness6, Modifier.weight(1f), fg) {
                androidSettings()
            }
        }
        Spacer(Modifier.height(24.dp))
        Text("Dark mode", color = fg, fontWeight = FontWeight.Medium)
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Use dark launcher theme", color = fg, modifier = Modifier.weight(1f))
            Switch(checked = dark, onCheckedChange = setDark)
        }
        Spacer(Modifier.weight(1f))
        Button(onClick = settings, modifier = Modifier.fillMaxWidth()) { Text("Launcher settings") }
        OutlinedButton(onClick = androidSettings, modifier = Modifier.fillMaxWidth()) { Text("Open Android settings") }
    }
}

@Composable
private fun QuickTile(title: String, icon: androidx.compose.ui.graphics.vector.ImageVector,
                      modifier: Modifier, fg: Color, action: () -> Unit) {
    Row(modifier.background(if (fg == Color.White) Color(0xFF303641) else Color.White, RoundedCornerShape(20.dp))
        .clickable { action() }.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = fg)
        Spacer(Modifier.width(8.dp))
        Text(title, color = fg, fontSize = 12.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun SettingsPage(dark: Boolean, setDark: (Boolean) -> Unit, setDefault: () -> Unit,
                         systemSettings: () -> Unit, back: () -> Unit, fg: Color) {
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = back) { Icon(Icons.Default.ArrowBack, "Back", tint = fg) }
            Text("Settings", color = fg, fontSize = 27.sp, fontWeight = FontWeight.SemiBold)
        }
        Text("Personalise your launcher", color = fg.copy(alpha = .65f))
        Spacer(Modifier.height(18.dp))
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp)) {
            Column(Modifier.weight(1f)) {
                Text("Dark mode", color = fg, fontWeight = FontWeight.Medium)
                Text("Choose a darker appearance", color = fg.copy(alpha = .6f), fontSize = 12.sp)
            }
            Switch(dark, setDark)
        }
        SettingItem("Home screen", "Layout and app drawer", Icons.Default.Home, fg) {}
        SettingItem("Wallpaper and style", "Background and colours", Icons.Default.Wallpaper, fg) {}
        SettingItem("Gestures", "Launcher interaction options", Icons.Default.Gesture, fg) {}
        SettingItem("Set as default launcher", "Choose Galaxy Experience as Home", Icons.Default.Apps, fg, setDefault)
        SettingItem("Android system settings", "Open your device settings", Icons.Default.Settings, fg, systemSettings)
        Spacer(Modifier.weight(1f))
        Text("Galaxy Experience Launcher · v0.1.0", color = fg.copy(alpha = .5f), fontSize = 11.sp,
            modifier = Modifier.padding(bottom = 20.dp))
    }
}

@Composable
private fun SettingItem(title: String, subtitle: String, icon: androidx.compose.ui.graphics.vector.ImageVector,
                        fg: Color, action: () -> Unit) {
    Row(Modifier.fillMaxWidth().clickable { action() }.padding(vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = fg)
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Text(title, color = fg, fontWeight = FontWeight.Medium)
            Text(subtitle, color = fg.copy(alpha = .6f), fontSize = 12.sp)
        }
        Icon(Icons.Default.ChevronRight, null, tint = fg.copy(alpha = .55f))
    }
}

private fun discoverApps(context: Context): List<AppEntry> {
    val pm = context.packageManager
    val launchIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    return pm.queryIntentActivities(launchIntent, PackageManager.MATCH_ALL)
        .mapNotNull { info ->
            val packageName = info.activityInfo.packageName
            if (packageName == context.packageName) null
            else AppEntry(info.loadLabel(pm).toString(), packageName, info.loadIcon(pm))
        }.distinctBy { it.packageName }.sortedBy { it.title.lowercase() }
}
