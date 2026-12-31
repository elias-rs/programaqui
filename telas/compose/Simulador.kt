import androidx.compose.runtime.*
import androidx.compose.ui.*

/** Mostra a tela e espera os toques. No Android, o lugar disto é o setContent */
fun mostraTela(conteudo: @Composable () -> Unit) {
    val sai = java.io.PrintStream(java.io.FileOutputStream(java.io.FileDescriptor.out), true, "UTF-8")
    fun pinta() {
        Mesa.acoes.clear()
        Memoria.vezes.clear()
        Memoria.item = ""
        val l = Mesa.dentro(conteudo)
        System.out.flush()
        sai.println("\u0001TELA" + (l.singleOrNull() ?: No("coluna", "al" to "leading", "esp" to 0f, "f" to l)))
    }
    pinta()
    while (true) {
        val linha = readlnOrNull() ?: break
        val verbo = linha.substringBefore(' ')
        val resto = linha.substringAfter(' ', "")
        // Pelo número da peça, com #, ou pelo rótulo dela
        val alvo = resto.substringBefore('|')
        val valor = resto.substringAfter('|', "")
        val a = if (alvo.startsWith("#")) Mesa.acoes.getOrNull(alvo.drop(1).toIntOrNull() ?: -1) else Mesa.acoes.firstOrNull { it.tipo == verbo && (alvo.isEmpty() || it.rotulo == alvo) }
        if (a == null) sai.println("\u0001SEM$alvo") else a.faz(valor)
        pinta()
    }
}
