package androidx.compose.material3

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.ImageVector
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.*
import androidx.compose.ui.text.style.*
import androidx.compose.ui.unit.*

object MaterialTheme {
    object typography {
        val displaySmall = TextStyle(36.sp)
        val headlineLarge = TextStyle(32.sp)
        val headlineMedium = TextStyle(28.sp)
        val headlineSmall = TextStyle(24.sp)
        val titleLarge = TextStyle(22.sp)
        val titleMedium = TextStyle(16.sp, FontWeight.Medium)
        val bodyLarge = TextStyle(16.sp)
        val bodyMedium = TextStyle(14.sp)
        val bodySmall = TextStyle(12.sp)
        val labelLarge = TextStyle(14.sp, FontWeight.Medium)
    }
    object colorScheme {
        val primary = Color("#6750a4")
        val onPrimary = Color("#ffffff")
        val primaryContainer = Color("#eaddff")
        val secondary = Color("#625b71")
        val secondaryContainer = Color("#e8def8")
        val surface = Color("#fef7ff")
        val surfaceVariant = Color("#e7e0ec")
        val error = Color("#b3261e")
        val outline = Color("#79747e")
    }
}
@Composable
fun MaterialTheme(content: @Composable () -> Unit) = content()
@Composable
fun Surface(modifier: Modifier = Modifier, color: Color = Color("transparent"), shape: Shape = RectangleShape, content: @Composable () -> Unit) =
    Mesa.poe(No("caixa", "fundo" to color.css, "canto" to shape.canto, "f" to Mesa.dentro(content)), modifier)
@Composable
fun Text(text: String, modifier: Modifier = Modifier, color: Color? = null, fontSize: TextUnit? = null, fontWeight: FontWeight? = null, fontStyle: FontStyle? = null, textAlign: TextAlign? = null, textDecoration: TextDecoration? = null, style: TextStyle = TextStyle()) =
    Mesa.poe(No("texto", "v" to text, "frente" to color?.css, "tam" to (fontSize ?: style.fontSize)?.value, "peso" to (fontWeight ?: style.fontWeight)?.css, "ital" to if (fontStyle == FontStyle.Italic) true else null, "alT" to textAlign?.css, "risca" to if (textDecoration == TextDecoration.LineThrough) true else null), modifier)

class ButtonColors(val fundo: Color?, val frente: Color?)
object ButtonDefaults { fun buttonColors(containerColor: Color? = null, contentColor: Color? = null) = ButtonColors(containerColor, contentColor) }
private fun botao(estilo: String, onClick: () -> Unit, modifier: Modifier, enabled: Boolean, colors: ButtonColors?, content: @Composable RowScope.() -> Unit) {
    val f = Mesa.dentro { RowScope.content() }
    Mesa.poe(No("botao", "estilo" to estilo, "preso" to if (enabled) null else true, "tinta" to colors?.fundo?.css, "frente" to colors?.frente?.css, "f" to f, "id" to Mesa.registra(Mesa.rotulo(f), "toca") { if (enabled) onClick() }), modifier)
}
@Composable
fun Button(onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, colors: ButtonColors? = null, content: @Composable RowScope.() -> Unit) = botao("cheio", onClick, modifier, enabled, colors, content)
@Composable
fun OutlinedButton(onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, content: @Composable RowScope.() -> Unit) = botao("contorno", onClick, modifier, enabled, null, content)
@Composable
fun TextButton(onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, content: @Composable RowScope.() -> Unit) = botao("nada", onClick, modifier, enabled, null, content)
@Composable
fun IconButton(onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, content: @Composable () -> Unit) = botao("icone", onClick, modifier, enabled, null) { content() }
@Composable
fun FloatingActionButton(onClick: () -> Unit, modifier: Modifier = Modifier, content: @Composable () -> Unit) = botao("flutua", onClick, modifier, true, null) { content() }
@Composable
fun Icon(imageVector: ImageVector, contentDescription: String?, modifier: Modifier = Modifier, tint: Color? = null) =
    Mesa.poe(No("icone", "v" to imageVector.nome, "dica" to contentDescription, "frente" to tint?.css), modifier)

private fun nomes(f: (@Composable () -> Unit)?) = f?.let { Mesa.rotulo(Mesa.dentro(it)) } ?: ""
@Composable
fun TextField(value: String, onValueChange: (String) -> Unit, modifier: Modifier = Modifier, label: (@Composable () -> Unit)? = null, placeholder: (@Composable () -> Unit)? = null, singleLine: Boolean = false, enabled: Boolean = true) {
    val r = nomes(label).ifEmpty { nomes(placeholder) }
    Mesa.poe(No("campo", "dica" to r, "v" to value, "id" to Mesa.registra(r, "digita") { onValueChange(it) }), modifier)
}
@Composable
fun OutlinedTextField(value: String, onValueChange: (String) -> Unit, modifier: Modifier = Modifier, label: (@Composable () -> Unit)? = null, placeholder: (@Composable () -> Unit)? = null, singleLine: Boolean = false, enabled: Boolean = true) =
    TextField(value, onValueChange, modifier, label, placeholder, singleLine, enabled)
@Composable
fun Switch(checked: Boolean, onCheckedChange: ((Boolean) -> Unit)?, modifier: Modifier = Modifier) =
    Mesa.poe(No("chave", "on" to checked, "id" to Mesa.registra("chave", "liga") { onCheckedChange?.invoke(!checked) }), modifier)
@Composable
fun Checkbox(checked: Boolean, onCheckedChange: ((Boolean) -> Unit)?, modifier: Modifier = Modifier) =
    Mesa.poe(No("marca", "on" to checked, "id" to Mesa.registra("marca", "liga") { onCheckedChange?.invoke(!checked) }), modifier)
@Composable
fun Slider(value: Float, onValueChange: (Float) -> Unit, modifier: Modifier = Modifier, valueRange: ClosedFloatingPointRange<Float> = 0f..1f) =
    Mesa.poe(No("regua", "v" to value, "min" to valueRange.start, "max" to valueRange.endInclusive, "id" to Mesa.registra("régua", "desliza") { t -> t.toFloatOrNull()?.let { onValueChange(it.coerceIn(valueRange.start, valueRange.endInclusive)) } }), modifier)
@Composable
fun Card(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) =
    Mesa.poe(No("cartao", "f" to Mesa.dentro { ColumnScope.content() }), modifier)
@Composable
fun HorizontalDivider(modifier: Modifier = Modifier) = Mesa.poe(No("risco"), modifier)
@Composable
fun LinearProgressIndicator(progress: () -> Float, modifier: Modifier = Modifier) = Mesa.poe(No("progresso", "v" to progress()), modifier)
@Composable
fun TopAppBar(title: @Composable () -> Unit) = Mesa.poe(No("barra", "f" to Mesa.dentro(title)), Modifier)
@Composable
fun NavigationBar(content: @Composable RowScope.() -> Unit) = Mesa.poe(No("abas", "f" to Mesa.dentro { RowScope.content() }), Modifier)
@Composable
fun NavigationBarItem(selected: Boolean, onClick: () -> Unit, icon: @Composable () -> Unit, label: @Composable () -> Unit) {
    val r = Mesa.dentro(label)
    Mesa.poe(No("aba", "on" to selected, "f" to Mesa.dentro(icon) + r, "id" to Mesa.registra(Mesa.rotulo(r), "toca") { onClick() }), Modifier)
}
@Composable
fun Scaffold(modifier: Modifier = Modifier, topBar: @Composable () -> Unit = {}, bottomBar: @Composable () -> Unit = {}, floatingActionButton: @Composable () -> Unit = {}, content: @Composable (PaddingValues) -> Unit) =
    Mesa.poe(No("andaime", "alto" to Mesa.dentro(topBar), "f" to Mesa.dentro { content(PaddingValues()) }, "flutua" to Mesa.dentro(floatingActionButton), "baixo" to Mesa.dentro(bottomBar)), modifier)
