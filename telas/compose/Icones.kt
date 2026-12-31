package androidx.compose.material.icons

class ImageVector(val nome: String)
object Icons {
    object Default {
        val Favorite = ImageVector("heart.fill")
        val Star = ImageVector("star.fill")
        val Home = ImageVector("house.fill")
        val Add = ImageVector("plus")
        val Delete = ImageVector("trash")
        val Check = ImageVector("checkmark")
        val Person = ImageVector("person.fill")
        val Settings = ImageVector("gearshape.fill")
        val Search = ImageVector("magnifyingglass")
        val ShoppingCart = ImageVector("cart.fill")
        val Close = ImageVector("xmark")
        val Edit = ImageVector("pencil")
        val Phone = ImageVector("phone.fill")
        val Email = ImageVector("envelope.fill")
    }
    val Filled = Default
}
