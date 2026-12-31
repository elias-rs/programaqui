package androidx.compose.foundation.layout

import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.Dp

class PaddingValues(val t: String = "0 0 0 0")
object Arrangement {
    open class Vertical(val v: String, val esp: Float = 0f)
    open class Horizontal(val v: String, val esp: Float = 0f)
    class Ambos(val v: String, val esp: Float = 0f)
    val Top = Vertical("start")
    val Bottom = Vertical("end")
    val Start = Horizontal("start")
    val End = Horizontal("end")
    val Center = Ambos("center")
    val SpaceBetween = Ambos("space-between")
    val SpaceEvenly = Ambos("space-evenly")
    val SpaceAround = Ambos("space-around")
    fun spacedBy(e: Dp) = Ambos("start", e.value)
}
object ColumnScope { fun Modifier.weight(p: Float) = muda { it.d["peso_"] = p }; fun Modifier.align(a: Alignment.Horizontal) = muda { it.d["eu"] = a.v } }
object RowScope { fun Modifier.weight(p: Float) = muda { it.d["peso_"] = p }; fun Modifier.align(a: Alignment.Vertical) = muda { it.d["eu"] = a.v } }
object BoxScope { fun Modifier.align(a: Alignment) = muda { it.d["eu"] = a.v } }

private fun arr(x: Any): Pair<String, Float> = when (x) {
    is Arrangement.Vertical -> x.v to x.esp
    is Arrangement.Horizontal -> x.v to x.esp
    is Arrangement.Ambos -> x.v to x.esp
    else -> "start" to 0f
}
@Composable
fun Column(modifier: Modifier = Modifier, verticalArrangement: Any = Arrangement.Top, horizontalAlignment: Alignment.Horizontal = Alignment.Start, content: @Composable ColumnScope.() -> Unit) {
    val (a, e) = arr(verticalArrangement)
    Mesa.poe(No("coluna", "al" to horizontalAlignment.v, "arr" to a, "esp" to e, "f" to Mesa.dentro { ColumnScope.content() }), modifier)
}
@Composable
fun Row(modifier: Modifier = Modifier, horizontalArrangement: Any = Arrangement.Start, verticalAlignment: Alignment.Vertical = Alignment.Top, content: @Composable RowScope.() -> Unit) {
    val (a, e) = arr(horizontalArrangement)
    Mesa.poe(No("linha", "al" to verticalAlignment.v, "arr" to a, "esp" to e, "f" to Mesa.dentro { RowScope.content() }), modifier)
}
@Composable
fun Box(modifier: Modifier = Modifier, contentAlignment: Alignment = Alignment.TopStart, content: @Composable BoxScope.() -> Unit = {}) =
    Mesa.poe(No("camadas", "al" to contentAlignment.v, "f" to Mesa.dentro { BoxScope.content() }), modifier)
@Composable
fun Spacer(modifier: Modifier) = Mesa.poe(No("nada"), modifier)

fun Modifier.padding(all: Dp) = caixa("pad" to "${all.value} ${all.value} ${all.value} ${all.value}")
fun Modifier.padding(horizontal: Dp = Dp(0f), vertical: Dp = Dp(0f)) = caixa("pad" to "${vertical.value} ${horizontal.value} ${vertical.value} ${horizontal.value}")
fun Modifier.padding(start: Dp = Dp(0f), top: Dp = Dp(0f), end: Dp = Dp(0f), bottom: Dp = Dp(0f)) = caixa("pad" to "${top.value} ${end.value} ${bottom.value} ${start.value}")
fun Modifier.padding(p: PaddingValues) = caixa("pad" to p.t)
fun Modifier.size(t: Dp) = caixa("larg" to t.value, "alt" to t.value)
fun Modifier.width(t: Dp) = caixa("larg" to t.value)
fun Modifier.height(t: Dp) = caixa("alt" to t.value)
fun Modifier.fillMaxWidth(p: Float = 1f) = caixa("maxL" to true, "cresce" to true, "parte" to p)
fun Modifier.fillMaxSize() = caixa("maxL" to true, "maxA" to true, "cresce" to true)
