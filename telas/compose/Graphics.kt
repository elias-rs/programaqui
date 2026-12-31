package androidx.compose.ui.graphics

open class Shape(val canto: Float)
val RectangleShape = Shape(0f)
class Color(val css: String) {
    constructor(argb: Long) : this("#%06x".format(argb and 0xffffff))
    fun copy(alpha: Float) = Color("color-mix(in srgb,$css ${(alpha * 100).toInt()}%,transparent)")
    companion object {
        val Red = Color("#f44336")
        val Blue = Color("#2196f3")
        val Green = Color("#4caf50")
        val Yellow = Color("#ffeb3b")
        val Gray = Color("#888888")
        val LightGray = Color("#cccccc")
        val DarkGray = Color("#444444")
        val Black = Color("#000000")
        val White = Color("#ffffff")
        val Magenta = Color("#e91e63")
        val Cyan = Color("#00bcd4")
        val Transparent = Color("transparent")
    }
}
