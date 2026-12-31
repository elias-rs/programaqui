package androidx.compose.ui.draw

import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Shape

fun Modifier.clip(shape: Shape) = caixa("canto" to shape.canto, "corta" to true)
fun Modifier.alpha(a: Float) = caixa("opac" to a)
