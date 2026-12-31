// Compose de treino do Programaqui: as peças mais usadas, com os mesmos nomes do Jetpack Compose.
// Escrito do zero para as lições. Cada tela vira um desenho em texto, que o programa mostra no celular simulado.
package androidx.compose.runtime

import kotlin.reflect.KProperty

@Target(AnnotationTarget.FUNCTION, AnnotationTarget.TYPE, AnnotationTarget.PROPERTY_GETTER)
annotation class Composable

interface State<out T> { val value: T }
interface MutableState<T> : State<T> { override var value: T }
private class Guardado<T>(override var value: T) : MutableState<T>

fun <T> mutableStateOf(value: T): MutableState<T> = Guardado(value)
fun mutableIntStateOf(value: Int): MutableState<Int> = Guardado(value)
fun mutableFloatStateOf(value: Float): MutableState<Float> = Guardado(value)
fun <T> mutableStateListOf(vararg v: T): MutableList<T> = mutableListOf(*v)
fun <K, V> mutableStateMapOf(vararg p: Pair<K, V>): MutableMap<K, V> = mutableMapOf(*p)
operator fun <T> State<T>.getValue(o: Any?, p: KProperty<*>): T = value
operator fun <T> MutableState<T>.setValue(o: Any?, p: KProperty<*>, v: T) { value = v }

/** O que foi lembrado, achado pelo caminho de chamadas até aqui */
object Memoria {
    val lugares = HashMap<String, Pair<List<Any?>, Any?>>()
    val vezes = HashMap<String, Int>()
    var item = ""
    fun <T> pega(chaves: List<Any?>, faz: () -> T): T {
        val cam = item + Throwable().stackTrace.filter { it.className.startsWith("Main") }.joinToString(">") { "${it.methodName}:${it.lineNumber}" }
        val n = vezes.merge(cam, 1, Int::plus)
        val k = "$cam#$n"
        val v = lugares[k]
        @Suppress("UNCHECKED_CAST")
        if (v != null && v.first == chaves) return v.second as T
        return faz().also { lugares[k] = chaves to it }
    }
}
fun <T> remember(faz: () -> T): T = Memoria.pega(emptyList(), faz)
fun <T> remember(vararg chaves: Any?, faz: () -> T): T = Memoria.pega(chaves.toList(), faz)
fun <T> derivedStateOf(faz: () -> T): State<T> = object : State<T> { override val value get() = faz() }
