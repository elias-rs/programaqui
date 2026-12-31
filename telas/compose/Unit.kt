package androidx.compose.ui.unit

data class Dp(val value: Float)
data class TextUnit(val value: Float)
val Int.dp get() = Dp(toFloat())
val Double.dp get() = Dp(toFloat())
val Int.sp get() = TextUnit(toFloat())
