package androidx.compose.foundation.lazy

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.runtime.*
import androidx.compose.ui.*

class LazyListScope {
    fun item(content: @Composable () -> Unit) = content()
    fun <T> items(l: List<T>, key: ((T) -> Any)? = null, content: @Composable (T) -> Unit) = l.forEachIndexed { i, x ->
        val antes = Memoria.item
        Memoria.item = "$antes[${key?.invoke(x) ?: i}]"
        content(x)
        Memoria.item = antes
    }
    fun items(n: Int, content: @Composable (Int) -> Unit) = items((0 until n).toList(), null, content)
    fun <T> itemsIndexed(l: List<T>, content: @Composable (Int, T) -> Unit) = l.forEachIndexed { i, x -> content(i, x) }
}
@Composable
fun LazyColumn(modifier: Modifier = Modifier, verticalArrangement: Any = Arrangement.Top, content: LazyListScope.() -> Unit) {
    val e = (verticalArrangement as? Arrangement.Ambos)?.esp ?: 0f
    Mesa.poe(No("rola", "esp" to e, "f" to Mesa.dentro { LazyListScope().content() }), modifier)
}
@Composable
fun LazyRow(modifier: Modifier = Modifier, horizontalArrangement: Any = Arrangement.Start, content: LazyListScope.() -> Unit) {
    val e = (horizontalArrangement as? Arrangement.Ambos)?.esp ?: 0f
    Mesa.poe(No("rola", "lado" to true, "esp" to e, "f" to Mesa.dentro { LazyListScope().content() }), modifier)
}
