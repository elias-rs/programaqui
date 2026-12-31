package androidx.compose.foundation

import androidx.compose.ui.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.unit.Dp

fun Modifier.background(color: Color, shape: Shape = RectangleShape) = caixa("fundo" to color.css, "canto" to shape.canto)
fun Modifier.border(width: Dp, color: Color, shape: Shape = RectangleShape) = caixa("borda" to "${width.value} ${color.css}", "canto" to shape.canto)
fun Modifier.clickable(onClick: () -> Unit) = muda { n -> n.d["id"] = Mesa.registra(Mesa.rotulo(listOf(n)), "toca") { onClick() } }
class ScrollState
fun rememberScrollState() = ScrollState()
fun Modifier.verticalScroll(s: ScrollState) = mais { No("rola", "f" to listOf(it)) }
