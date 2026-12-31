package androidx.compose.ui

/** Uma peça desenhada */
class No(tipo: String, vararg p: Pair<String, Any?>) {
    val d = sortedMapOf<String, Any?>("t" to tipo).apply { p.forEach { (k, v) -> if (v != null) put(k, v) } }
    override fun toString() = d.entries.joinToString(",", "{", "}") { (k, v) -> aspas(k) + ":" + json(v) }
    private fun json(v: Any?): String = when (v) {
        is String -> aspas(v)
        is Float -> json(v.toDouble())
        is Double -> if (v == Math.rint(v) && Math.abs(v) < 1e9) v.toLong().toString() else (Math.round(v * 1000) / 1000.0).toString()
        is List<*> -> v.joinToString(",", "[", "]") { json(it) }
        else -> v.toString()
    }
    private fun aspas(t: String) = buildString {
        append('"')
        for (c in t) when {
            c == '"' || c == '\\' -> append('\\').append(c)
            c == '\n' -> append("\\n")
            c < ' ' -> append(' ')
            else -> append(c)
        }
        append('"')
    }
}
class Acao(val rotulo: String, val tipo: String, val faz: (String) -> Unit)
object Mesa {
    var atual = mutableListOf<No>()
    val acoes = mutableListOf<Acao>()
    fun registra(rotulo: String, tipo: String, faz: (String) -> Unit): Int { acoes.add(Acao(rotulo, tipo, faz)); return acoes.size - 1 }
    fun dentro(faz: () -> Unit): List<No> {
        val antes = atual
        atual = mutableListOf()
        faz()
        return atual.also { atual = antes }
    }
    fun poe(n: No, m: Modifier) { atual.add(m.aplica(n)) }
    fun rotulo(l: List<*>): String = l.map { n ->
        val d = (n as No).d
        if (d["t"] == "texto" || d["t"] == "icone") d["v"].toString() else (d["f"] as? List<*>)?.let { rotulo(it) } ?: ""
    }.filter { it.isNotEmpty() }.joinToString(" ")
}

/** Cada modificador envolve a peça. O primeiro da corrente é o de fora */
open class Modifier(val passos: List<(No) -> No> = emptyList()) {
    companion object : Modifier()
    fun mais(f: (No) -> No) = Modifier(passos + f)
    fun muda(f: (No) -> Unit) = mais { it.apply(f) }
    fun caixa(vararg p: Pair<String, Any?>) = mais { n ->
        No("caixa", *p, "f" to listOf(n)).also { if (n.d["cresce"] == true && p.none { x -> x.first == "larg" }) it.d["cresce"] = true; if (n.d.containsKey("peso_")) it.d["peso_"] = n.d["peso_"] }
    }
    fun then(o: Modifier) = Modifier(passos + o.passos)
    fun aplica(n: No) = passos.foldRight(n) { f, x -> f(x) }
}
class Alignment(val v: String) {
    class Horizontal(val v: String)
    class Vertical(val v: String)
    companion object {
        val Start = Horizontal("leading")
        val CenterHorizontally = Horizontal("center")
        val End = Horizontal("trailing")
        val Top = Vertical("top")
        val CenterVertically = Vertical("center")
        val Bottom = Vertical("bottom")
        val Center = Alignment("center")
        val TopStart = Alignment("topLeading")
        val TopCenter = Alignment("top")
        val TopEnd = Alignment("topTrailing")
        val CenterStart = Alignment("leading")
        val CenterEnd = Alignment("trailing")
        val BottomStart = Alignment("bottomLeading")
        val BottomCenter = Alignment("bottom")
        val BottomEnd = Alignment("bottomTrailing")
    }
}
