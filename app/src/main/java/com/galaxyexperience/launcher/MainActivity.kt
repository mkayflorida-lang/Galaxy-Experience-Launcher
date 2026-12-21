package com.galaxyexperience.launcher

import android.app.role.RoleManager
import android.appwidget.AppWidgetHost
import android.appwidget.AppWidgetHostView
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import org.json.JSONArray
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val Night = Color(0xFF0C0F16)
private val CardNight = Color(0xFF202633)
private val Accent = Color(0xFFB9C9FF)
private const val PREFS = "galaxy_launcher_preferences"

object NotificationHub {
    private val _items = MutableStateFlow<List<StatusBarNotification>>(emptyList())
    val items = _items.asStateFlow()
    fun publish(items: Array<StatusBarNotification>) { _items.value = items.toList() }
    fun add(item: StatusBarNotification) { _items.value = (_items.value.filterNot { it.key == item.key } + item).takeLast(60) }
    fun remove(item: StatusBarNotification) { _items.value = _items.value.filterNot { it.key == item.key } }
}

class GalaxyNotificationListener : NotificationListenerService() {
    override fun onListenerConnected() { NotificationHub.publish(activeNotifications ?: emptyArray()) }
    override fun onNotificationPosted(sbn: StatusBarNotification) { NotificationHub.add(sbn) }
    override fun onNotificationRemoved(sbn: StatusBarNotification) { NotificationHub.remove(sbn) }
}

data class AppEntry(val title: String, val packageName: String, val icon: android.graphics.drawable.Drawable)

class MainActivity : ComponentActivity() {
    private lateinit var appWidgetHost: AppWidgetHost
    private val widgetViews = mutableListOf<AppWidgetHostView>()
    private val widgetPicker = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        if (result.resultCode == RESULT_OK) {
            val id = result.data?.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, -1) ?: -1
            if (id != -1) {
                val manager = AppWidgetManager.getInstance(this)
                val info = manager.getAppWidgetInfo(id)
                if (info != null) {
                    widgetViews.add(appWidgetHost.createView(this, id, info).apply { setAppWidget(id, info) })
                    getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString("widget_ids", widgetViews.mapNotNull { it.appWidgetId.takeIf { idValue -> idValue >= 0 } }.joinToString(",")).apply()
                    recreate()
                }
            }
        }
    }
    private val roleRequest = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {}
    private val wallpaperPicker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
            getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString("wallpaper_uri", uri.toString()).apply()
            recreate()
        }
    }
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        appWidgetHost = AppWidgetHost(this, 2048)
        val savedIds = getSharedPreferences(PREFS, MODE_PRIVATE).getString("widget_ids", "").orEmpty()
        savedIds.split(",").filter { it.isNotBlank() }.mapNotNull { it.toIntOrNull() }.forEach { id ->
            val info = AppWidgetManager.getInstance(this).getAppWidgetInfo(id)
            if (info != null) widgetViews.add(appWidgetHost.createView(this, id, info).apply { setAppWidget(id, info) })
        }
        setContent {
            GalaxyApp(
                onDefault = { requestDefaultLauncher() },
                onWallpaper = { wallpaperPicker.launch(arrayOf("image/*")) },
                onAddWidget = { launchWidgetPicker() },
                widgetViews = widgetViews
            )
        }
    }
    override fun onStart() { super.onStart(); appWidgetHost.startListening() }
    override fun onStop() { appWidgetHost.stopListening(); super.onStop() }
    private fun launchWidgetPicker() {
        val id = appWidgetHost.allocateAppWidgetId()
        val intent = Intent(AppWidgetManager.ACTION_APPWIDGET_PICK).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
        widgetPicker.launch(intent)
    }
    private fun requestDefaultLauncher() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val manager = getSystemService(RoleManager::class.java)
            if (manager.isRoleAvailable(RoleManager.ROLE_HOME) && !manager.isRoleHeld(RoleManager.ROLE_HOME)) {
                roleRequest.launch(manager.createRequestRoleIntent(RoleManager.ROLE_HOME))
            } else startActivity(Intent(Settings.ACTION_HOME_SETTINGS))
        } else startActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME))
    }
}

@Composable
private fun GalaxyApp(onDefault: () -> Unit, onWallpaper: () -> Unit, onAddWidget: () -> Unit, widgetViews: List<AppWidgetHostView>) {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences(PREFS, Context.MODE_PRIVATE) }
    var page by remember { mutableStateOf("Home") }
    var query by remember { mutableStateOf("") }
    var quick by remember { mutableStateOf(false) }
    var dark by remember { mutableStateOf(prefs.getBoolean("dark", true)) }
    var columns by remember { mutableIntStateOf(prefs.getInt("columns", 4)) }
    var favourites by remember { mutableStateOf(prefs.getString("favourites", "").orEmpty().split("|").filter { it.isNotBlank() }.toSet()) }
    var folders by remember { mutableStateOf(readFolders(prefs)) }
    var folderName by remember { mutableStateOf("") }
    var showFolderDialog by remember { mutableStateOf(false) }
    var showManageFolder by remember { mutableStateOf(false) }
    var activeFolder by remember { mutableStateOf<String?>(null) }
    val apps = remember { discoverApps(context) }
    val wallpaper = prefs.getString("wallpaper_uri", null)?.let(Uri::parse)
    val bg = if (dark) Night else Color(0xFFF1F3F8)
    val fg = if (dark) Color.White else Color(0xFF171923)
    val surface = if (dark) CardNight else Color.White

    fun toggleFavourite(pkg: String) {
        favourites = if (pkg in favourites) favourites - pkg else favourites + pkg
        prefs.edit().putString("favourites", favourites.joinToString("|")).apply()
    }
    fun saveFolders() {
        val array = JSONArray()
        folders.forEach { (name, members) ->
            array.put(org.json.JSONObject().put("name", name).put("packages", JSONArray(members)))
        }
        prefs.edit().putString("folders", array.toString()).apply()
    }
    MaterialTheme(colorScheme = if (dark) darkColorScheme(primary = Accent, background = bg, surface = surface)
        else lightColorScheme(primary = Color(0xFF405B9A), background = bg, surface = surface)) {
        Box(Modifier.fillMaxSize().background(bg).pointerInput(page, quick) {
            var distance = 0f
            detectVerticalDragGestures(
                onVerticalDrag = { _, delta -> distance += delta },
                onDragEnd = {
                    if (page == "Home" && distance > 65f) quick = true
                    if (page == "Home" && distance < -65f) { page = "Apps"; activeFolder = null }
                    distance = 0f
                }
            )
        }) {
            Column(Modifier.fillMaxSize()) {
                Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Galaxy Experience", color = fg, fontSize = 19.sp, fontWeight = FontWeight.SemiBold)
                    Row {
                        IconButton(onClick = { quick = true }) { Icon(Icons.Default.Tune, "Quick panel", tint = fg) }
                        IconButton(onClick = { page = "Settings" }) { Icon(Icons.Default.Settings, "Settings", tint = fg) }
                    }
                }
                AnimatedContent(targetState = page, label = "launcher-pages") { current ->
                    when (current) {
                        "Apps" -> Column(Modifier.fillMaxSize()) {
                            OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                                singleLine = true, placeholder = { Text("Search apps") },
                                leadingIcon = { Icon(Icons.Default.Search, null) })
                            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text("Long-press an app to pin or unpin it.", color = fg.copy(alpha = .6f), fontSize = 11.sp, modifier = Modifier.weight(1f))
                                TextButton(onClick = { folderName = ""; showFolderDialog = true }) { Text("New folder") }
                            }
                            if (activeFolder != null) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    IconButton(onClick = { activeFolder = null }) { Icon(Icons.Default.ArrowBack, "Back", tint = fg) }
                                    Text(activeFolder.orEmpty(), color = fg, fontWeight = FontWeight.SemiBold)
                                }
                                TextButton(onClick = { showManageFolder = true }) { Text("Manage apps in folder") }
                                AppGrid(apps.filter { it.packageName in folders[activeFolder].orEmpty() }, context, fg,
                                    Modifier.weight(1f), columns, ::toggleFavourite)
                            } else {
                                if (folders.isNotEmpty()) {
                                    Text("Folders", color = fg, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 18.dp, top = 8.dp))
                                    Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        folders.keys.forEach { name ->
                                            AssistChip(onClick = { activeFolder = name }, label = { Text(name) }, leadingIcon = { Icon(Icons.Default.Folder, null) })
                                        }
                                    }
                                }
                                AppGrid(apps.filter { it.title.contains(query, true) }, context, fg, Modifier.weight(1f), columns, ::toggleFavourite)
                            }
                        }
                        "Notifications" -> NotificationPage({ page = "Home" }, fg)
                        "Settings" -> SettingsPage(
                            dark, { dark = it; prefs.edit().putBoolean("dark", it).apply() },
                            columns, { columns = it; prefs.edit().putInt("columns", it).apply() },
                            onDefault, onWallpaper, onAddWidget,
                            { context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) },
                            { page = "Home" }, fg
                        )
                        else -> HomePage(
                            apps, favourites, folders, context, fg, surface, wallpaper, widgetViews, onAddWidget,
                            { page = "Apps"; query = ""; activeFolder = null },
                            { page = "Settings" }, { quick = true }, ::toggleFavourite,
                            { activeFolder = it; page = "Apps" }, { page = "Notifications" }
                        )
                    }
                }
            }
            AnimatedVisibility(quick, enter = slideInVertically { it } + fadeIn(), exit = slideOutVertically { it } + fadeOut()) {
                QuickPanel(dark, { dark = it; prefs.edit().putBoolean("dark", it).apply() },
                    { quick = false }, { quick = false; page = "Settings" },
                    { quick = false; context.startActivity(Intent(Settings.ACTION_SETTINGS)) })
            }
            if (showManageFolder && activeFolder != null) {
                AlertDialog(
                    onDismissRequest = { showManageFolder = false },
                    title = { Text("Apps in folder") },
                    text = {
                        Column(Modifier.heightIn(max = 440.dp)) {
                            apps.forEach { app ->
                                Row(Modifier.fillMaxWidth().clickable {
                                    val current = folders[activeFolder].orEmpty()
                                    folders = folders + (activeFolder!! to if (app.packageName in current) current - app.packageName else current + app.packageName)
                                    saveFolders()
                                }.padding(vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Checkbox(checked = app.packageName in folders[activeFolder].orEmpty(), onCheckedChange = { checked ->
                                        val current = folders[activeFolder].orEmpty()
                                        folders = folders + (activeFolder!! to if (checked) current + app.packageName else current - app.packageName)
                                        saveFolders()
                                    })
                                    Text(app.title, color = fg)
                                }
                            }
                        }
                    },
                    confirmButton = { TextButton(onClick = { showManageFolder = false }) { Text("Done") } }
                )
            }
            if (showFolderDialog) {
                AlertDialog(
                    onDismissRequest = { showFolderDialog = false },
                    title = { Text("Create folder") },
                    text = { OutlinedTextField(folderName, { folderName = it }, singleLine = true, label = { Text("Folder name") }) },
                    confirmButton = {
                        TextButton(onClick = {
                            val name = folderName.trim()
                            if (name.isNotEmpty() && name !in folders) {
                                folders = folders + (name to emptySet())
                                saveFolders()
                                activeFolder = name
                                page = "Apps"
                            }
                            showFolderDialog = false
                        }) { Text("Create") }
                    },
                    dismissButton = { TextButton(onClick = { showFolderDialog = false }) { Text("Cancel") } }
                )
            }
        }
    }
}

@Composable
private fun HomePage(
    apps: List<AppEntry>, favourites: Set<String>, folders: Map<String, Set<String>>,
    context: Context, fg: Color, tile: Color, wallpaper: Uri?, widgetViews: List<AppWidgetHostView>, onAddWidget: () -> Unit,
    openApps: () -> Unit, openSettings: () -> Unit, openQuick: () -> Unit,
    toggleFavourite: (String) -> Unit, openFolder: (String) -> Unit, openNotifications: () -> Unit
) {
    val pinned = apps.filter { it.packageName in favourites }
    Box(Modifier.fillMaxSize()) {
        if (wallpaper != null) {
            AndroidView(factory = { android.widget.ImageView(it).apply {
                scaleType = android.widget.ImageView.ScaleType.CENTER_CROP
                try { setImageURI(wallpaper) } catch (_: Exception) { }
            } }, modifier = Modifier.fillMaxSize())
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = .38f)))
        }
        Column(Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
            Spacer(Modifier.height(24.dp))
            Text(SimpleDateFormat("EEEE, d MMMM", Locale.getDefault()).format(Date()), color = fg.copy(alpha = .75f), fontSize = 14.sp)
            Text(SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date()), color = fg, fontSize = 58.sp, fontWeight = FontWeight.Light)
            Text("Your Galaxy Experience", color = fg.copy(alpha = .85f), fontSize = 15.sp)
            if (widgetViews.isNotEmpty()) {
                Text("Widgets", color = fg, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 16.dp, bottom = 8.dp))
                widgetViews.forEach { widget ->
                    AndroidView(factory = { widget }, modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp))
                }
            }
            Spacer(Modifier.height(22.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                FeatureTile("Quick panel", Icons.Default.Tune, Modifier.weight(1f), tile, fg, openQuick)
                FeatureTile("Personalise", Icons.Default.Palette, Modifier.weight(1f), tile, fg, openSettings)
            }
            Spacer(Modifier.height(20.dp))
            Text("Favourites", color = fg, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
            if (pinned.isEmpty()) {
                Text("Open All apps and long-press an app to pin it here.", color = fg.copy(alpha = .65f), fontSize = 12.sp,
                    modifier = Modifier.padding(vertical = 14.dp))
            } else AppGrid(pinned.take(12), context, fg, Modifier.weight(1f), 4, toggleFavourite)
            if (folders.isNotEmpty()) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    folders.keys.take(4).forEach { name ->
                        AssistChip(onClick = { openFolder(name) }, label = { Text(name) }, leadingIcon = { Icon(Icons.Default.Folder, null) })
                    }
                }
            }
            Row(Modifier.fillMaxWidth().padding(vertical = 12.dp).background(tile.copy(alpha = .94f), RoundedCornerShape(30.dp)).padding(6.dp),
                horizontalArrangement = Arrangement.SpaceEvenly) {
                IconButton(onClick = openApps) { Icon(Icons.Default.Apps, "All apps", tint = fg) }
                IconButton(onClick = openQuick) { Icon(Icons.Default.Tune, "Quick panel", tint = fg) }
                IconButton(onClick = openNotifications) { Icon(Icons.Default.Notifications, "Notifications", tint = fg) }
                IconButton(onClick = onAddWidget) { Icon(Icons.Default.Widgets, "Add widget", tint = fg) }
                IconButton(onClick = openSettings) { Icon(Icons.Default.Settings, "Settings", tint = fg) }
            }
        }
    }
}

@Composable
private fun FeatureTile(title: String, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier,
                        color: Color, fg: Color, action: () -> Unit) {
    Column(modifier.background(color.copy(alpha = .94f), RoundedCornerShape(23.dp)).clickable { action() }.padding(16.dp)) {
        Icon(icon, null, tint = fg, modifier = Modifier.size(25.dp))
        Spacer(Modifier.height(18.dp))
        Text(title, color = fg, fontSize = 14.sp, fontWeight = FontWeight.Medium)
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun AppGrid(apps: List<AppEntry>, context: Context, fg: Color, modifier: Modifier,
                    columns: Int = 4, onLongPress: (String) -> Unit = {}) {
    LazyVerticalGrid(columns = GridCells.Fixed(columns), modifier = modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        items(apps, key = { it.packageName }) { app ->
            Column(Modifier.fillMaxWidth().combinedClickable(
                onClick = { context.packageManager.getLaunchIntentForPackage(app.packageName)?.let(context::startActivity) },
                onLongClick = { onLongPress(app.packageName) }
            ).padding(5.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                AndroidView(factory = { android.widget.ImageView(it).apply {
                    setImageDrawable(app.icon); scaleType = android.widget.ImageView.ScaleType.FIT_CENTER
                } }, modifier = Modifier.size(44.dp))
                Spacer(Modifier.height(6.dp))
                Text(app.title, color = fg, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}


@Composable
private fun NotificationPage(back: () -> Unit, fg: Color) {
    val notifications by NotificationHub.items.collectAsState()
    Column(Modifier.fillMaxSize().padding(horizontal = 18.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = back) { Icon(Icons.Default.ArrowBack, "Back", tint = fg) }
            Text("Notifications", color = fg, fontSize = 25.sp, fontWeight = FontWeight.SemiBold)
        }
        if (notifications.isEmpty()) {
            Text("No notifications available. Enable Galaxy Experience under Android notification access settings to display notifications here.",
                color = fg.copy(alpha = .7f), modifier = Modifier.padding(16.dp))
        } else {
            androidx.compose.foundation.lazy.LazyColumn(contentPadding = PaddingValues(bottom = 24.dp)) {
                items(notifications, key = { it.key }) { item ->
                    val extras = item.notification.extras
                    val title = extras.getCharSequence(android.app.Notification.EXTRA_TITLE)?.toString().orEmpty()
                    val body = extras.getCharSequence(android.app.Notification.EXTRA_TEXT)?.toString().orEmpty()
                    Card(Modifier.fillMaxWidth().padding(vertical = 5.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                        Column(Modifier.padding(14.dp)) {
                            Text(title.ifBlank { item.packageName }, color = fg, fontWeight = FontWeight.SemiBold)
                            if (body.isNotBlank()) Text(body, color = fg.copy(alpha = .75f), fontSize = 13.sp)
                            Text(item.packageName, color = fg.copy(alpha = .5f), fontSize = 10.sp)
                        }
                    }
                }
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
        Text("Swipe down on Home to open this panel", color = fg.copy(alpha = .65f))
        Spacer(Modifier.height(24.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            QuickTile("Wi-Fi", Icons.Default.Wifi, Modifier.weight(1f), fg, androidSettings)
            QuickTile("Bluetooth", Icons.Default.Bluetooth, Modifier.weight(1f), fg, androidSettings)
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            QuickTile("Sound", Icons.Default.VolumeUp, Modifier.weight(1f), fg, androidSettings)
            QuickTile("Display", Icons.Default.Brightness6, Modifier.weight(1f), fg, androidSettings)
        }
        Spacer(Modifier.height(24.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Dark mode", color = fg, fontWeight = FontWeight.Medium)
                Text("Launcher appearance", color = fg.copy(alpha = .6f), fontSize = 12.sp)
            }
            Switch(checked = dark, onCheckedChange = setDark)
        }
        Spacer(Modifier.weight(1f))
        Button(onClick = settings, modifier = Modifier.fillMaxWidth()) { Text("Launcher settings") }
        OutlinedButton(onClick = androidSettings, modifier = Modifier.fillMaxWidth()) { Text("Android system settings") }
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
private fun SettingsPage(
    dark: Boolean, setDark: (Boolean) -> Unit, columns: Int, setColumns: (Int) -> Unit,
    setDefault: () -> Unit, wallpaper: () -> Unit, addWidget: () -> Unit, notifications: () -> Unit, back: () -> Unit, fg: Color
) {
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = back) { Icon(Icons.Default.ArrowBack, "Back", tint = fg) }
            Text("Settings", color = fg, fontSize = 27.sp, fontWeight = FontWeight.SemiBold)
        }
        Text("Personalise your launcher", color = fg.copy(alpha = .65f))
        Spacer(Modifier.height(12.dp))
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padding(vertical = 10.dp)) {
            Column(Modifier.weight(1f)) {
                Text("Dark mode", color = fg, fontWeight = FontWeight.Medium)
                Text("Launcher colour scheme", color = fg.copy(alpha = .6f), fontSize = 12.sp)
            }
            Switch(dark, setDark)
        }
        Text("Home screen grid", color = fg, fontWeight = FontWeight.Medium)
        SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
            (3..5).forEachIndexed { index, count ->
                SegmentedButton(selected = columns == count, onClick = { setColumns(count) },
                    shape = SegmentedButtonDefaults.itemShape(index, 3)) { Text("$count ×") }
            }
        }
        SettingItem("Wallpaper and style", "Choose an image from this device", Icons.Default.Wallpaper, fg, wallpaper)
        SettingItem("Add widget", "Choose a widget provided by an installed app", Icons.Default.Widgets, fg, addWidget)
        SettingItem("Notification access", "Open Android notification access settings", Icons.Default.Notifications, fg, notifications)
        SettingItem("Set as default launcher", "Choose Galaxy Experience as Home", Icons.Default.Apps, fg, setDefault)
        SettingItem("Gestures", "Swipe down: Quick panel · Swipe up: All apps", Icons.Default.Gesture, fg) {}
        SettingItem("Widgets", "Android widget hosting is not enabled in this build", Icons.Default.Widgets, fg) {}
        SettingItem("Android system settings", "Wi-Fi, Bluetooth, sound and display controls", Icons.Default.Settings, fg) {
            back()
        }
        Spacer(Modifier.weight(1f))
        Text("Galaxy Experience Launcher · v0.2.0", color = fg.copy(alpha = .5f), fontSize = 11.sp,
            modifier = Modifier.padding(bottom = 20.dp))
    }
}

@Composable
private fun SettingItem(title: String, subtitle: String, icon: androidx.compose.ui.graphics.vector.ImageVector,
                        fg: Color, action: () -> Unit) {
    Row(Modifier.fillMaxWidth().clickable { action() }.padding(vertical = 11.dp),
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

private fun readFolders(prefs: android.content.SharedPreferences): Map<String, Set<String>> = try {
    val array = JSONArray(prefs.getString("folders", "[]"))
    buildMap {
        for (i in 0 until array.length()) {
            val item = array.getJSONObject(i)
            val members = item.getJSONArray("packages")
            put(item.getString("name"), (0 until members.length()).map { members.getString(it) }.toSet())
        }
    }
} catch (_: Exception) { emptyMap() }

private fun discoverApps(context: Context): List<AppEntry> {
    val pm = context.packageManager
    val launchIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    return pm.queryIntentActivities(launchIntent, PackageManager.MATCH_ALL)
        .mapNotNull { info ->
            val pkg = info.activityInfo.packageName
            if (pkg == context.packageName) null else AppEntry(info.loadLabel(pm).toString(), pkg, info.loadIcon(pm))
        }.distinctBy { it.packageName }.sortedBy { it.title.lowercase() }
}
